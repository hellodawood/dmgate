import { NextRequest, NextResponse } from 'next/server'
import {
  matchesKeyword,
  messageByteLength,
  fitsInMessage,
  pickVariant,
  parseVariants,
  loadRules,
  selectRule,
} from '@/lib/match'

/**
 * Comment keyword -> private reply. Stateless: nothing about anyone is stored.
 *
 * "Have I already answered this comment?" is answered by asking Instagram — read
 * the comment's replies and look for one of our own strings. Meta also refuses a
 * second private reply to the same comment, so that is the real backstop.
 *
 * Everything below is a guard against a specific way this breaks at volume.
 * See SAFETY.md for the reasoning behind each one.
 */

export const dynamic = 'force-dynamic'
export const maxDuration = 60

const API = 'https://graph.instagram.com/v23.0'

// ------------------------------------------------------------------ config
/**
 * One keyword, or many.
 *
 *   many:  KEYWORDS={"sendit":"link a","lens":"repo b|grab it b"}
 *   one:   KEYWORD=sendit  DM_TEXT="link a|sent! link a"
 *
 * DM variants matter because every DM being byte-identical is a fingerprint —
 * people compare screenshots, and pattern detection notices too.
 */
const RULES = loadRules(
  process.env.KEYWORDS,
  process.env.KEYWORD,
  process.env.DM_TEXT,
  'here you go: https://example.com',
)

// ------------------------------------------------------- looking like a person
/**
 * These exist because behaviour gets flagged even when every rule is followed.
 * Perfectly regular timing, a 100% response rate and round-the-clock activity
 * are machine signatures regardless of compliance.
 */

/** Gaps are randomised in this range rather than a fixed interval. */
const GAP_MIN_MS = Number(process.env.GAP_MIN_MS || 2500)
const GAP_MAX_MS = Number(process.env.GAP_MAX_MS || 9000)

/**
 * Let a comment sit before answering. Replying two seconds after every comment,
 * every time, is not something a human does.
 */
const MIN_COMMENT_AGE_SECONDS = Number(process.env.MIN_COMMENT_AGE_SECONDS || 45)

/**
 * Quiet hours. Nobody answers DMs at a steady clip at 4am every night.
 * Comments still get picked up in the morning — the 7-day window is generous.
 * Set QUIET_HOURS=off to disable.
 *
 * QUIET_TZ is an IANA zone (America/New_York, Europe/London, Asia/Tokyo).
 * It matters more than it looks: these hours used to be read as UTC, so a zone
 * a few hours east turned "1-7" into the whole local morning — exactly when a
 * post made overnight gets its comments, and nothing looks broken while it
 * happens. Leave it unset only if you actually live in UTC.
 */
const QUIET = (process.env.QUIET_HOURS || '1-7')
const QUIET_OFF = QUIET.toLowerCase() === 'off'
const [QUIET_FROM, QUIET_TO] = QUIET.split('-').map(Number)
const QUIET_TZ = process.env.QUIET_TZ || 'UTC'

/** Hour 0–23 in QUIET_TZ. Uses Intl so DST is handled rather than assumed. */
function hourInZone(): number {
  try {
    return Number(
      new Intl.DateTimeFormat('en-GB', {
        timeZone: QUIET_TZ, hour: 'numeric', hour12: false,
      }).format(new Date()),
    ) % 24
  } catch {
    // A typo'd zone must not mute sending forever — fall back to UTC.
    return new Date().getUTCHours()
  }
}

function inQuietHours(): boolean {
  if (QUIET_OFF || Number.isNaN(QUIET_FROM) || Number.isNaN(QUIET_TO)) return false
  const h = hourInZone()
  return QUIET_FROM <= QUIET_TO
    ? h >= QUIET_FROM && h < QUIET_TO
    : h >= QUIET_FROM || h < QUIET_TO      // wraps midnight
}

const jitter = () => GAP_MIN_MS + Math.floor(Math.random() * (GAP_MAX_MS - GAP_MIN_MS))


const PUBLIC_REPLIES = parseVariants(
  process.env.PUBLIC_REPLIES,
  "sent it over|check dms|just dm'd you|check your inbox|sent it|in your inbox",
)

// ------------------------------------------------------------------ limits
/** Meta's ceiling is 750 private replies/hour. Bursts are the risk, not volume. */
const MAX_SENDS_PER_RUN = Number(process.env.MAX_SENDS_PER_RUN || 12)

/**
 * The public reply is NOT optional, and throttling it was a bug worth recording.
 *
 * It is the dedupe marker. Storing nothing means "have I answered this?" is
 * answered by looking for our own reply under the comment. Skip the reply and
 * the comment looks unanswered forever: every run retries it, Meta refuses the
 * duplicate DM, and the time budget drains on already-served people while new
 * commenters are never reached. On a viral reel that fails silently at exactly
 * the wrong moment.
 *
 * Volume is controlled by the send rate instead, which caps replies at the same
 * time. Rotation across variants is what stops it reading as spam.
 */
const PUBLIC_REPLY_RATE = 1

/** How many posts back to scan. A viral reel is the newest one. */
const POSTS_TO_SCAN = Number(process.env.POSTS_TO_SCAN || 2)

/** Pagination bound. Without this we only ever see the first ~25 comments. */
const MAX_COMMENT_PAGES = Number(process.env.MAX_COMMENT_PAGES || 8)

/** Vercel kills the function at 60s. Stop early and leave the rest to next run. */
const TIME_BUDGET_MS = 45_000

/** Meta's private reply window. Older comments can never be answered. */
const REPLY_WINDOW_DAYS = 7

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))





async function ig(path: string, token: string, params: Record<string, string> = {}) {
  const url = new URL(`${API}${path}`)
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v)
  url.searchParams.set('access_token', token)
  const r = await fetch(url.toString(), { cache: 'no-store' })
  const j = await r.json()
  if (!r.ok) throw Object.assign(new Error(j?.error?.message || 'ig error'), { body: j })
  return j
}

interface Comment { id: string; text?: string; username?: string; timestamp?: string }

/** Walk every page. Without this, a viral reel is invisible past comment ~25. */
async function allComments(mediaId: string, token: string, deadline: number): Promise<Comment[]> {
  const out: Comment[] = []
  let after: string | undefined
  for (let page = 0; page < MAX_COMMENT_PAGES; page++) {
    if (Date.now() > deadline) break
    const params: Record<string, string> = { fields: 'id,text,username,timestamp', limit: '50' }
    if (after) params.after = after
    const res = await ig(`/${mediaId}/comments`, token, params)
    out.push(...(res.data || []))
    after = res.paging?.cursors?.after
    if (!res.paging?.next || !after) break
  }
  return out
}

export async function GET(req: NextRequest) {
  const started = Date.now()
  const deadline = started + TIME_BUDGET_MS

  const secret = process.env.CRON_SECRET
  if (secret) {
    const auth = req.headers.get('authorization')
    if (req.headers.get('x-cron-secret') !== secret && auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: 'unauthorised' }, { status: 401 })
    }
  }

  const token = process.env.IG_ACCESS_TOKEN
  if (!token) return NextResponse.json({ error: 'IG_ACCESS_TOKEN not set' }, { status: 500 })

  // A message over the limit would fail on every single send, forever.
  const tooLong = RULES.flatMap(r => r.dms).find(t => !fitsInMessage(t))
  if (tooLong) {
    return NextResponse.json(
      { error: `a DM variant is ${messageByteLength(tooLong)} bytes, Meta's limit is 1000` },
      { status: 500 },
    )
  }

  // Quiet hours. A steady cadence at 4am every night is a machine signature.
  if (inQuietHours() && process.env.DRY_RUN !== 'true') {
    return NextResponse.json({
      ok: true, skipped: 'quiet hours',
      // Report the zone and BOTH hours. Reporting only the UTC hour is how the
      // UTC/local mix-up stayed invisible while nothing was being sent.
      window: QUIET, zone: QUIET_TZ, localHour: hourInZone(), utcHour: new Date().getUTCHours(),
    })
  }
  const dryRun = process.env.DRY_RUN === 'true' || req.nextUrl.searchParams.get('dry') === '1'

  const log: string[] = []
  let sent = 0
  let publicReplies = 0
  let matched = 0
  let skippedDone = 0
  let skippedExpired = 0
  let skippedTooFresh = 0

  /** One DM per PERSON per run, not per comment. Someone commenting three times
   *  in impatience must not receive three DMs — that is the spam pattern. */
  const peopleThisRun = new Set<string>()

  try {
    const me = await ig('/me', token, { fields: 'id,username' })
    const myId: string = me.id
    const myName: string = (me.username || '').toLowerCase()

    const media = await ig('/me/media', token, {
      fields: 'id,comments_count,timestamp',
      limit: String(POSTS_TO_SCAN),
    })

    for (const m of media.data || []) {
      if (!m.comments_count) continue
      if (Date.now() > deadline) { log.push('time budget reached'); break }

      const comments = await allComments(m.id, token, deadline)
      log.push(`post ${m.id}: ${comments.length} comments read (count says ${m.comments_count})`)

      // Newest first. If a backlog of already-answered comments builds up, the
      // per-run time budget must not drain on them before new arrivals are seen.
      comments.sort((a, b) => String(b.timestamp || '').localeCompare(String(a.timestamp || '')))

      for (const c of comments) {
        if (Date.now() > deadline) { log.push('time budget reached mid-post'); break }
        const rule = selectRule(c.text || '', RULES)
        if (!rule) continue
        if ((c.username || '').toLowerCase() === myName) continue   // never answer yourself

        matched++

        // Past 7 days Meta will refuse regardless — do not spend an attempt.
        if (c.timestamp) {
          const age = Date.now() - new Date(c.timestamp).getTime()
          if (age > REPLY_WINDOW_DAYS * 86_400_000) { skippedExpired++; continue }
          // Too fresh: answering within seconds, every time, is not human.
          if (age < MIN_COMMENT_AGE_SECONDS * 1000) { skippedTooFresh++; continue }
        }

        const who = (c.username || '').toLowerCase()
        if (who && peopleThisRun.has(who)) { skippedDone++; continue }

        if (sent >= MAX_SENDS_PER_RUN) { log.push('send cap reached, rest go next run'); break }

        // Dedupe by asking Instagram. Matched on TEXT: the replies edge does not
        // return a username even when asked, so a username check silently never
        // matches and every comment would be retried forever.
        let alreadyDone = false
        try {
          const replies = await ig(`/${c.id}/replies`, token, { fields: 'id,text' })
          alreadyDone = (replies.data || []).some((r: { text?: string }) =>
            PUBLIC_REPLIES.includes((r.text || '').trim()),
          )
        } catch {
          alreadyDone = true                    // cannot verify -> do not risk a duplicate
        }
        if (alreadyDone) { skippedDone++; continue }

        if (dryRun) {
          log.push(`WOULD SEND to ${c.id} (@${c.username || 'hidden'})`)
          sent++
          if (who) peopleThisRun.add(who)
          continue
        }

        if (sent) await sleep(jitter())

        // DM first. It is the irreversible one, so a failure must never leave a
        // public reply promising something that was never delivered.
        const dm = await fetch(`${API}/${myId}/messages?access_token=${encodeURIComponent(token)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ recipient: { comment_id: c.id }, message: { text: pickVariant(c.id, rule.dms, 7) } }),
        })

        if (!dm.ok) {
          const e = await dm.json().catch(() => ({}))
          const code = e?.error?.code
          const sub = e?.error?.error_subcode
          log.push(`DM failed ${c.id}: code=${code} sub=${sub}`)
          // A permission or rate error is systemic, not per-recipient. Stop the
          // run rather than hammering the same failure down the whole queue.
          if (code === 4 || code === 17 || code === 32 || code === 10 || code === 200) {
            log.push('systemic error — halting run')
            break
          }
          continue
        }

        sent++
        if (who) peopleThisRun.add(who)

        // Public reply is throttled hard: it is the flagging risk, not the DM.
        {
          const variant = pickVariant(c.id, PUBLIC_REPLIES, 1)
          const pub = await fetch(`${API}/${c.id}/replies`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({ message: variant, access_token: token }),
          })
          if (pub.ok) {
            publicReplies++
          } else {
            // No marker means this comment will be retried next run. Say so
            // loudly rather than letting it rot into a silent retry loop.
            log.push(`public reply FAILED for ${c.id} — will retry next run`)
          }
        }
      }
    }

    return NextResponse.json({
      ok: true,
      dryRun,
      keywords: RULES.map(r => r.keyword),
      matched,
      sent,
      publicReplies,
      skippedAlreadyDone: skippedDone,
      skippedExpired,
      skippedTooFresh,
      ms: Date.now() - started,
      log,
    })
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: (e as Error).message, sent, ms: Date.now() - started, log },
      { status: 500 },
    )
  }
}
