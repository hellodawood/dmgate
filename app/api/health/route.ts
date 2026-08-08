import { NextResponse } from 'next/server'

/**
 * Read-only status check. Sends nothing, changes nothing — safe to hit any time
 * and safe to leave unauthenticated, since it exposes no comment content and no
 * token.
 *
 * Exists because the main failure mode of this thing is silence: the token
 * expires after 60 days, or the cron stops firing, and nothing tells you. The
 * automation simply stops answering people and looks identical to "nobody
 * commented".
 */

export const dynamic = 'force-dynamic'

const API = 'https://graph.instagram.com/v23.0'

export async function GET() {
  const token = process.env.IG_ACCESS_TOKEN
  const out: Record<string, unknown> = {
    configured: {
      token: Boolean(token),
      keyword: process.env.KEYWORD || 'sendit',
      dmVariants: (process.env.DM_TEXT || '').split('|').filter(Boolean).length || 1,
      replyVariants: (process.env.PUBLIC_REPLIES || '').split('|').filter(Boolean).length || 8,
      quietHoursUTC: process.env.QUIET_HOURS || '1-7',
      cronSecretSet: Boolean(process.env.CRON_SECRET),
    },
    utcHour: new Date().getUTCHours(),
  }

  if (!token) {
    return NextResponse.json({ ok: false, problem: 'IG_ACCESS_TOKEN not set', ...out }, { status: 500 })
  }

  try {
    const r = await fetch(`${API}/me?fields=id,username&access_token=${encodeURIComponent(token)}`, {
      cache: 'no-store',
    })
    const j = await r.json()

    if (!r.ok) {
      // The single most likely cause after ~60 days.
      return NextResponse.json(
        {
          ok: false,
          problem: 'token rejected — most likely expired. Regenerate it in the Meta dashboard.',
          detail: j?.error?.message,
          ...out,
        },
        { status: 500 },
      )
    }

    // Can we still read comments? Publishing state or a permission change would
    // show up here rather than as a silent zero.
    let commentsReadable: boolean | null = null
    try {
      const media = await fetch(
        `${API}/me/media?fields=id,comments_count&limit=1&access_token=${encodeURIComponent(token)}`,
        { cache: 'no-store' },
      ).then(x => x.json())
      const first = media?.data?.[0]
      if (first?.comments_count) {
        const c = await fetch(
          `${API}/${first.id}/comments?fields=id&access_token=${encodeURIComponent(token)}`,
          { cache: 'no-store' },
        ).then(x => x.json())
        // Instagram reports a count but hands back nothing when the app is in
        // Development mode. That exact mismatch is the tell.
        commentsReadable = Array.isArray(c?.data) && c.data.length > 0
      }
    } catch {
      commentsReadable = null
    }

    return NextResponse.json({
      ok: true,
      account: j.username,
      commentsReadable,
      note:
        commentsReadable === false
          ? 'Instagram reports comments but returns none — app is probably back in Development mode'
          : undefined,
      ...out,
    })
  } catch (e) {
    return NextResponse.json({ ok: false, problem: (e as Error).message, ...out }, { status: 500 })
  }
}
