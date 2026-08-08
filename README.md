# keyword-dm

Someone comments a word on your Instagram post. They get a DM. That's it.

Free, self-hosted, and it does **not** need Meta App Review.

```
comment "resume"  →  DM: "here you go: yourlink.com"
                  →  public reply under their comment: "sent it over"
```

This is the one feature people pay ManyChat $40/month for. It's about 300 lines.

---

## Why this one

There are other open-source versions. Two things are different here.

**It documents the setup honestly.** [SETUP.md](SETUP.md) walks every wall Meta puts in front of you, in the order you hit them, with the direct URLs. Including the one that isn't written down anywhere else: in Development mode, Instagram's API returns an **empty comment list with no error at all**. Not a permission error — just silence. That one costs people hours.

**It stores nothing.** No database. No copy of anyone's comments. "Have I already replied to this?" is answered by asking Instagram, not by keeping records on people.

---

## What you need

| | |
|---|---|
| Instagram | a **Professional** account (Business or Creator) — personal accounts are blocked from the API |
| Facebook | an account, to create the Meta app. Instagram's API is run through Facebook's developer system. |
| Hosting | Vercel free tier |
| Scheduling | GitHub Actions free tier |
| Money | none |
| Time | ~30 minutes, most of it clicking through Meta's dashboard |

**You do NOT need:** App Review, business verification, a Facebook Page, a database, or a credit card.

---

## Setup

### Using an AI assistant? Point it at [AGENTS.md](AGENTS.md) first.

That file is written for the assistant, not for you. It tells it to give you one
step at a time, to ask for a screenshot instead of guessing, to skip the jargon,
and exactly where Meta fails with no useful error. It exists because the first
setup went badly in all four of those ways.

```
Read AGENTS.md in this repo and set this up for me, following it exactly.
```

### Doing it yourself?

**Read [SETUP.md](SETUP.md).** It's the actual guide. Short version:

1. Instagram → switch to a Professional account
2. Create a Meta app (type: **Business**)
3. Add the Instagram product → **"API setup with Instagram login"** (not the Facebook one)
4. Add the three permissions, add your account as an Instagram Tester, **accept the invite on Instagram**
5. Generate a token
6. Deploy this repo to Vercel, set the environment variables below
7. **Publish the app** (Development → Live). This is a form, not a review.
8. Add the two GitHub secrets so the schedule runs

Step 4 is where everyone gets `Insufficient Developer Role`, and step 7 is where everyone gets an empty comment list. Both are covered in detail.

---

## Configuration

Environment variables, set in Vercel:

| variable | required | what it does |
|---|---|---|
| `IG_ACCESS_TOKEN` | **yes** | from the Meta dashboard. Expires every 60 days. |
| `KEYWORD` | | the word to watch for. Default `resume`. |
| `DM_TEXT` | | the DM. Separate variants with `\|`. |
| `PUBLIC_REPLIES` | | replies posted under the comment, separated by `\|`. |
| `CRON_SECRET` | | any random string. Stops strangers triggering your automation. |
| `QUIET_HOURS` | | UTC hours to stay silent, e.g. `1-7`. `off` to disable. |
| `MIN_COMMENT_AGE_SECONDS` | | wait this long before replying. Default 45. |
| `MAX_SENDS_PER_RUN` | | default 12. |
| `POSTS_TO_SCAN` | | how many recent posts to watch. Default 2. |
| `NEXT_PUBLIC_OPERATOR_EMAIL` | | contact shown on your privacy/terms pages. |

Multiple variants, so replies aren't identical every time:

```
DM_TEXT="here you go: yoursite.com|sent! here it is: yoursite.com|all yours: yoursite.com"
PUBLIC_REPLIES="sent it over|check dms|just dm'd you|in your inbox"
```

---

## Endpoints

| route | what it's for |
|---|---|
| `/api/run` | does the work. Called by the schedule. Needs `x-cron-secret`. |
| `/api/run?dry=1` | **dry run** — shows what it would send, sends nothing |
| `/api/health` | is it alive? Catches an expired token and Development mode. |
| `/privacy` `/terms` `/data-deletion` | the three legal pages Meta demands before you can publish |

Those legal pages ship as part of the app on purpose: deploying satisfies Meta's publish requirements, so you never have to go and generate a privacy policy somewhere.

**Always dry-run first.** Meta allows exactly one private reply per comment, ever. A typo can't be taken back.

---

## The things worth knowing

Each of these cost real time to find out.

**You cannot cold-DM a commenter.** Having their user ID from the comment doesn't entitle you to message them. Commenting does not open a messaging window — nor does liking, following, or viewing a story. The only route is a **private reply** addressed to the `comment_id`. One per comment, within 7 days.

**That private reply doesn't open a window either.** They have to act on it before you can send anything else. This is why creators put a button in the first message — a tap opens the 24-hour window. It isn't decoration, it's the mechanism.

**Delivery depends on whether they follow you.** Followers get it in their Inbox. Non-followers get it in Requests, where most people never look. That's why you see "must be following" in captions — it's a platform constraint, not a growth hack.

**The permission is `manage_comments`, not `manage_messages`.** Counterintuitive, and the thing people get wrong.

**In Development mode the comments API returns `{"data":[]}` with HTTP 200.** No error. No warning. Indistinguishable from a post with no comments. Publish the app and they appear. This is the single most expensive thing to discover on your own.

**1000 BYTES, not characters.** Emoji cost 4 each.

**Instagram flags repeated identical comments as spam.** Post the same public reply 200 times and it starts hiding them. Rotate variants.

**The public reply is load-bearing.** It's how this remembers who it already answered. Skip it and the same comment gets retried forever, eventually starving new commenters. This was a real bug in this repo — throttling replies to 1-in-3 quietly broke dedupe.

**Instagram only returns ~25 comments per page.** Without pagination a viral post silently serves the first 25 people and ignores everyone else.

---

## Not getting your account actioned

The mechanism is sanctioned — this is Meta's official API and their documented endpoint. What gets people in trouble is behaviour.

Built in:

- randomised gaps between sends, not a fixed interval
- won't reply to a comment younger than 45 seconds
- quiet hours overnight
- rotating reply and DM variants
- one DM per person per run, however many times they comment
- stops the run entirely on a rate-limit or permission error
- default caps well under Meta's 750/hour

Up to you:

- **Pick a keyword nobody types by accident.** `resume` is a real word — "just updated my resume" gets an unsolicited DM. `resume2` can't happen by accident. Unsolicited DMs are the thing that actually gets accounts actioned.
- Send what you promised, nothing else. No follow-up drip.
- Don't raise the caps because you can.

---

## Development

```bash
npm install
npm test          # matching logic
npm run verify    # typecheck + tests
npm run dev
```

There's also `scripts/reply.py` — a standalone version with no hosting and no deploy, for testing the whole flow from your laptop before you commit to any of this.

---

## Licence

MIT. See [LICENSE](LICENSE).

Public posts only, on an account you own. This uses Meta's official API with permissions you grant yourself. It doesn't scrape, doesn't log in as you, and doesn't touch accounts you don't control.
