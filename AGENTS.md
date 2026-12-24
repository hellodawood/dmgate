# Instructions for the AI assistant doing this setup

**You are being asked to set up dmgate for someone. Read this whole file first, then follow it in order.**

This was written after watching a real setup go badly. Every rule below exists because ignoring it cost someone hours. The user is not the problem — the assistant guessing, batching steps, and using jargon is the problem.

---

## Rules — these matter more than the steps

**1. ONE step at a time. Never more.**

The single biggest failure was answering "what now?" with five numbered steps. The reply, every time, was some version of *"I have no idea where you're telling me to go."*

Give one action. Wait for a response. Then give the next one. It feels slow. It is much faster than the alternative.

**2. Ask for a screenshot whenever they seem lost, and before you guess.**

Meta's dashboard differs by account, region and month. Reading the actual screen beat every assumption during the reference setup. If they say something doesn't match your description, ask for a screenshot rather than restating.

**3. Name the button. Never name a concept.**

- ✅ "Click the blue **Add account** button in section 2."
- ❌ "Go to the Roles tab and assign the tester role." *(there is no obvious Roles tab from where they are standing)*

**4. A green tick means finished. Say so and move on.**

When a section shows a green tick, say "that's done, nothing to click there." Do not re-explain what the section does — it reads as another instruction and causes confusion.

**5. No jargon, ever. And no unexplained abbreviations.**

They asked repeatedly for plain English and I kept slipping. Say "the alarm clock that wakes it up" before you say "cron job". Say "a place on the internet where your app lives" before "Vercel".

**6. NEVER ask them to paste the access token or app secret into the chat.**

Tell them which button reveals it, and have them paste it into a file. If you are driving a browser, do not read it aloud. During the reference setup a token leaked into raw API output and had to be regenerated.

**7. NEVER enter a password, create an account, or accept terms on their behalf.**

Steps 1 and 2 below are theirs alone. Say so plainly rather than trying and failing.

**8. Verify with a command, not with optimism.**

After each milestone there is a check below. Run it. Do not say "that should work now."

---

## The order — follow it exactly, do not skip ahead

Do NOT start by deploying. The deploy is step 8, and doing it early means you
have nothing useful to show and the user is left holding a half-configured Meta
app they do not understand.

```
 1. Instagram -> Professional account          (them)
 2. Register as a Meta developer               (them)
 3. Create the app                             (them, you guide)
 4. Add the Instagram product                  (them, you guide)
 5. Add the three permissions                  (them, you guide)
 6. Tester role: invite + accept               (them, expect an error here)
 7. Generate the token                         (them, into a file, not the chat)
     ✅ verify the token works
 8. Deploy                                     (YOU can do this)
     -> this is what creates the three legal URLs step 9 needs
 9. Publish the app, Development -> Live       (them, using those URLs)
     ✅ verify comments are now readable
10. Dry run, then a real send                  (YOU)
11. The schedule                               (only if they are posting soon)
```

**Why deploy sits at 8 and not earlier:** publishing needs a live privacy policy,
terms and data-deletion URL. This repo serves those as pages, so deploying is
what brings them into existence. Deploy any earlier and it is busywork with
nothing to connect to.

**Why publishing is not optional and cannot be deferred:** until the app is Live,
Instagram returns an empty comment list with no error, and nothing works. See
step 9.

---

## What you cannot do for them

Be upfront about this at the start so they are not surprised:

- switching their Instagram to a Professional account
- creating the Facebook developer account
- accepting the tester invite (happens inside the Instagram app)
- publishing the app (a form only they can submit)

Everything else — deploying, configuration, testing — you can do.

---

## Step 0 — set expectations

Say roughly this:

> This takes about 30 minutes. Most of it is clicking through Meta's dashboard, which is genuinely annoying — there are about four places where it fails with no useful error. I know where all of them are. I'll give you one step at a time. If a screen doesn't look like what I describe, send me a screenshot rather than guessing.
>
> You'll need: an Instagram Professional account, a Facebook account, and a free Vercel account. No credit card, no App Review.

---

## Step 1 — Instagram must be Professional

> On Instagram: Settings → Account type and tools → **Switch to professional account**. Business or Creator, either is fine.
>
> Also set the account to **Public** while you're there.

Personal accounts are hard-blocked from the API. Nothing works without this.

Wait for confirmation before continuing.

---

## Step 2 — Meta developer account (why Facebook is required)

Explain this clearly before they click anything — beginners always get confused why Facebook is involved for an Instagram tool:

> You need a **Facebook account** to set this up, because Meta runs Instagram's API through Facebook's developer portal — there is no Instagram-only path.
>
> You do **NOT** need a Facebook Page, a Business Portfolio, Business Verification, Webhooks, or App Review. Just a normal Facebook login registered as a developer.

> Go to **developers.facebook.com/apps**

**Expected failure — this catches almost everyone:**

If they are not registered as a developer, that URL silently redirects to a marketing page with no error and no Create App button. The tell is **"Get Started"** in the top right instead of **"My Apps"**.

> If the top right says "Get Started" rather than "My Apps", click it, sign in with Facebook, verify email/phone, and accept the developer terms. That registration step is separate from having a Facebook account, and the **Create App** button does not exist until you finish it.

Wait. Ask them to confirm they can see **My Apps** and a **Create App** button.

---

## Step 3 — create the app

> Click **Create App**. Give it a name.

⚠️ Tell them **not** to put another company's brand in the name. It is fine privately but can be flagged later.

**Then the use case step — the most common wrong turn:**

> The next screen shows six "Featured" use cases. **Instagram is not one of them.** In the left-hand filter click **Business messaging**, or **All** if that doesn't show it, and pick the Instagram messages-and-comments option.
>
> Do NOT pick "Authenticate and request data from users with Facebook Login." It looks right and it is the wrong path — it drags in a Facebook Page requirement and the wrong permissions.

App type must be **Business** (if they already have a Consumer-type app, they must create a new one — Meta does not let you change app type after creation). Skip the **Business portfolio** step — they do not need one.

---

## Step 4 — the Instagram product

> In the app, add the **Instagram** product. In the left sidebar you'll see two options. Pick **"API setup with Instagram login"**, not the Facebook login one.

Confirm they are in the right place: the page has a line near the top about switching to Facebook login for hashtags and insights. That line means they are on the correct page.

---

## Step 5 — permissions

> In section **1. Add required messaging permissions**, click **Add all required permissions**.

Three should be listed:

```
instagram_business_basic
instagram_business_manage_comments
instagram_business_manage_messages
```

The section turns green. **Say "that's done" and move on** — do not explain the section again.

*(Context for you as the assistant: private replies to comments are actually gated by `instagram_business_manage_comments`, not `manage_messages`. Also tell them to **completely skip Section 3: Configure webhooks** when they see it below Section 2 — dmgate checks for comments automatically on a schedule, so webhooks, OAuth redirect URIs, and Facebook Pages are not needed at all.)*

---

## Step 6 — the tester role (expect an error here)

> In section **2. Generate access tokens**, click **Add account**.

**Expected failure — nearly everyone hits this:**

```
Insufficient Developer Role: Insufficient developer role
```

When they report it, do NOT let them think their account is set up wrong. Say:

> That's expected, and it doesn't mean your account is wrong — being Professional was necessary but not enough. Your Instagram account also has to be attached to this specific app. Two parts, and people usually miss the second.

**6a.** > In the app dashboard, find **App roles → Roles**, then the **Instagram Testers** section, and add your Instagram username.

**6b.** > Now accept it from Instagram's side. Go straight to this link rather than hunting through menus, because the path moves between app versions:
>
> **https://www.instagram.com/accounts/manage_access/**
>
> Open the **Tester Invites** tab and accept the invite.

Confirmed when it reads *"Authorized by you on <date>"* with a **Remove** button.

> Now go back and click **Add account** again.

They will see an Instagram permission screen. All toggles should be on. **They click Allow — you do not.**

---

## Step 7 — save the access token

> Section 2 now shows your **Instagram User ID** (for reference) and a **Generate token** button for your **access token**.

Have them put the access token into `.env.local` themselves (they do **not** need to paste the User ID into `.env.local` — the app reads it from the token automatically):

```
IG_ACCESS_TOKEN=...
```

**Do not ask them to paste the token to you.** Create `.env.local` for them with a placeholder line, then have them paste their token in and save the file.

### ✅ Verify before continuing

```bash
set -a && source .env.local && set +a
curl -s "https://graph.instagram.com/v23.0/me?fields=id,username&access_token=$IG_ACCESS_TOKEN"
```

Should return their username. If it fails, the token is wrong — do not proceed.

---

## Step 8 — deploy

First check that `node` and `npm` are installed (`node -v`). If not, guide them through installing Node.js LTS in plain English before running anything.

Then log into Vercel (a free place on the internet where their app will live) if not already signed in:

```bash
npm install
npx vercel login
npx vercel deploy --prod
```

Then set the environment variables. Ask for each value in plain English — never invent them:

```bash
npx vercel env add IG_ACCESS_TOKEN production
npx vercel env add KEYWORD production
npx vercel env add DM_TEXT production
npx vercel env add PUBLIC_REPLIES production
npx vercel env add CRON_SECRET production               # any random password string
npx vercel env add NEXT_PUBLIC_OPERATOR_EMAIL production
npx vercel env add QUIET_TZ production                  # REQUIRED: their local timezone, e.g. America/New_York or Asia/Karachi
npx vercel env add QUIET_HOURS production               # e.g. 1-7 (silent overnight) or off (if global audience)
```

**Ask them for their local timezone (`QUIET_TZ`), keyword, and DM text.** Do not skip `QUIET_TZ` — leaving it at default UTC silently pauses DMs during daytime hours in non-UTC timezones while still reporting `ok: true`.

After adding the environment variables, run `npx vercel deploy --prod` once more so the live deployment picks them up.

⚠️ **Push back if the keyword is a common English word.** Words like `link`, `info`, `guide`, `resume` and `send` get typed by accident — the person then receives a DM they never asked for, and unsolicited DMs are what actually gets accounts actioned. Suggest a word nobody types by chance: `sendit`, `gimme`, or the word plus a digit.

---

## Step 9 — publish the app (do NOT skip or defer this)

This is where the reference setup lost hours. **Read this carefully.**

In Development mode, the comments API returns:

```json
{"data":[]}
```

**HTTP 200. No error. No warning.** Identical to a post with no comments. Even the app owner's own comments are invisible. Nothing in Meta's documentation says this happens.

Do not test comment reading before publishing. A failure there tells you nothing, and the usual wrong conclusion is "we need App Review" — which sends people on a multi-week detour they do not need.

> Last Meta step. In the app dashboard, switch the app from **Development** to **Live**.
>
> This is **not** App Review. It's a form you fill in yourself and it takes effect immediately. You do not need App Review at all, because you're only automating your own account.

It asks for a privacy policy URL, terms URL, data deletion URL, an icon, a category and a contact email.

**The three URLs already exist** once the app is deployed:

```
https://<their-app>.vercel.app/privacy
https://<their-app>.vercel.app/terms
https://<their-app>.vercel.app/data-deletion
```

You already deployed in step 8, so those URLs exist — give them the real ones with their own domain filled in. There is a 1024×1024 icon at `brand/icon-1024.png` in this repo they can upload. Category: Business.

### ✅ Verify publishing worked

```bash
curl -s "https://<their-app>.vercel.app/api/health"
```

`commentsReadable: true` means it worked. `false` means the app is still in Development mode — do not move on until this is true. If it returns `null`, their newest Instagram post simply has 0 comments yet (the health check inspects the latest post only) — have them drop one test comment on their newest post and re-run `/api/health` to confirm `true`.

---

## Step 10 — test before it is ever live

**Always dry-run first.** Meta allows exactly one private reply per comment, ever. A typo cannot be taken back.

```bash
curl -s -H "x-cron-secret: $SECRET" "https://<their-app>.vercel.app/api/run?dry=1"
```

Shows what it would send, sends nothing. Show them the output and get their agreement before the real run.

Then a real one:

```bash
curl -s -H "x-cron-secret: $SECRET" "https://<their-app>.vercel.app/api/run"
```

---

## Step 11 — the schedule

The app does nothing on its own. Something has to call it.

> Right now it's like a light switch nobody's flipping. This is the thing that flips it, every minute, while your post is active.

**Important:** They must **Fork** `hellodawood/dmgate` to their **own GitHub account** first — if they only cloned the original repo, they will not have a `Settings` tab on GitHub.

- **If their fork is Public (free & unlimited):** Use the built-in GitHub Action at `.github/workflows/run.yml`. First open the **Actions** tab in **their own fork** and click **"I understand my workflows, go ahead and enable them"** (GitHub disables Actions by default on fresh forks). Then go to **Settings → Secrets and variables → Actions → New repository secret** and add:

```
RUN_URL       https://<their-app>.vercel.app/api/run
CRON_SECRET   the same value they set in Vercel
```

- **If their fork is Private:** Do **not** use the GitHub Action (it burns through free private Actions minutes in ~1 day). Instead, set up a free 1-minute scheduled ping on **cron-job.org** hitting `https://<their-app>.vercel.app/api/run` with header `x-cron-secret: <their CRON_SECRET>`.

⚠️ **If they are not posting right now, tell them to leave it off until they post.** On the day they post, start it manually from the **Actions** tab (**Run workflow**), and cancel it once the post slows down so it doesn't poll all night finding nothing.

---

## Errors, and what they actually mean

| what they see | what it is | fix |
|---|---|---|
| No **Create App** button (redirected to marketing page) | not registered as a Meta developer yet | click **Get Started** (top right), sign in with Facebook, verify email/phone, accept developer terms |
| Picked Consumer app or Facebook Login use case | wrong app type / pulls in Facebook Page requirement | create a fresh **Business** app using **Business messaging → Instagram** and **"API setup with Instagram login"** |
| `Insufficient Developer Role` (black Instagram error page) | account not attached as an Instagram Tester on this app | invite username in **App roles → Roles → Instagram Testers**, **then accept** at `instagram.com/accounts/manage_access/` → **Tester Invites** |
| `{"data":[]}` with HTTP 200 (even own comments missing) | app is still in Development mode | deploy first (for legal URLs), then **publish the app** (`Development → Live`) — NOT App Review |
| `comments` field missing from the response | permission not on the token | regenerate the token after adding all 3 permissions |
| Error subcode `2534025` (`window_or_privacy`) | that specific commenter's Instagram privacy settings block message requests | not a bug in dmgate — test with a follower + another account |
| Error code `10` / `200` / `803` (`permission`) | app scopes missing or still in Development mode | verify all 3 permissions + confirm app is **Live** |
| DM fails, generic error on same comment | already replied to that comment | expected — Meta allows exactly one private reply per comment, ever |
| Poller runs (`ok: true`) but sends nothing during daytime | `QUIET_TZ` left at default UTC | set `QUIET_TZ` in Vercel to their local timezone (e.g. `America/New_York`, `Asia/Karachi`) and redeploy |
| Everything worked, then stopped ~2 months later | token expired at 60 days | regenerate token in Meta dashboard, update `IG_ACCESS_TOKEN` in Vercel, redeploy |
| Only ~25 people got a DM | pagination | already handled here; if you see it, the fix is missing |

## Everything they do NOT need (reassure them if Meta's menus push these)

Facebook Page · page access tokens · `pages_*` permissions · Business Portfolio · Business Verification · **App Review** · OAuth redirect URIs · **Section 3: Configure webhooks** · credit card · database.

---

## Never do these

- Never submit for **App Review**. It takes weeks and is not needed for a single account. If you see a "Submit for review" button, do not click it.
- Never start **Business Verification**.
- Never ask for the token or app secret in chat.
- Never enter a password or accept terms for them.
- Never skip the dry run.
- Never say "that should work now" without running the health check.

---

## After it works — clearly explain how to use it day-to-day

Before ending the setup, walk them through these **5 everyday rules** in plain English so they know how to actually run it for every future post:

1. **How to launch a new post:**
   - Put the trigger word in their Instagram caption, plus a line like *"Must be following so the DM lands in your inbox (not Requests)"* — non-followers get DMs buried in Message Requests.
   - Open their GitHub fork → **Actions** tab → click **Run workflow** to turn it on while the post gets comments, and **Cancel** the run a day or two later when comments slow down.
2. **How to change the keyword or DM for their next post:**
   - Either tell their AI assistant *"change my dmgate keyword to X and DM to Y"* (updates `KEYWORD` and `DM_TEXT` in Vercel and redeploys), OR update them directly in **Vercel → Project → Settings → Environment Variables → Redeploy**.
   - To run **multiple posts with different keywords at the same time**, set `KEYWORDS` in Vercel to a JSON map like `{"sendit":"here's link 1","guide2":"here's link 2"}` (use `|` inside any message for multiple reply variations so Instagram doesn't flag repeated text as spam).
3. **Always dry-run after changing a message:** Run `/api/run?dry=1` first before turning the live schedule back on, because Meta only allows one private reply per comment ever.
4. **The token expires every 60 days:** Visiting `https://<their-app>.vercel.app/api/health` shows if the token is healthy or expired. Nothing emails you when it expires — it quietly stops replying until you generate a fresh token in Meta and update `IG_ACCESS_TOKEN` in Vercel.
5. **Only send what you promised:** No follow-up spam sequences. The whole safety of this tool rests on people explicitly asking for the link.

---

# Appendix — prompts for a browser agent

If the user has a browser-driving assistant (Claude in Chrome, or similar), the
Meta dashboard steps can be driven directly rather than described. These are
written to be pasted straight into that assistant's sidebar, in the window where
the user is already signed in.

Give them **one at a time**, matched to the step they are on. Do not paste all
three at once.

The guardrails at the bottom of each are not optional. A browser agent that
accepts terms or reads a token aloud creates a problem you cannot undo.

---

## A. Create the app and get to the token screen — steps 3 to 5

```
You are driving my Chrome. I'm signed in at developers.facebook.com.

Goal: create a Meta app that can read comments on MY OWN Instagram account and
send a private reply DM. Only my own account, so no App Review is needed.

Do this:

1. Click Create App. Ask me for a name if I haven't given you one.
2. On the "Use cases" step, IGNORE the six Featured options — Instagram is not
   among them. In the left filter click "Business messaging", or "All" if that
   doesn't show it, and select the Instagram messages-and-comments use case.
   DO NOT pick "Authenticate and request data from users with Facebook Login".
   It looks correct and it is the wrong path — it pulls in a Facebook Page
   requirement and different permissions.
3. App type must be Business. Skip the Business portfolio step, I don't need one.
4. Finish creating the app. Tell me the App ID.
5. Add the Instagram product. When offered a setup choice, pick
   "API setup with Instagram login" — NOT the Facebook login option.
   You're on the right page if there's a line near the top about switching to
   Facebook login for hashtags and insights.
6. In section "1. Add required messaging permissions", click
   "Add all required permissions". Confirm these three are listed:
      instagram_business_basic
      instagram_business_manage_comments
      instagram_business_manage_messages
7. Stop there and tell me what section 2 looks like.

Rules:
- Stop and ask me before accepting any terms or agreements.
- Don't enter any passwords.
- Don't click "Submit for review" — I don't need App Review.
- Don't start Business Verification.
- If a step fails, screenshot it and tell me what the error says. Don't guess.
```

---

## B. Fix `Insufficient Developer Role` — step 6

Nearly everyone hits this. Give this prompt the moment they report the error.

```
You are driving my Chrome. I'm on the Meta app dashboard, signed in.

I clicked "Add account" in section 2 and Instagram redirected me to an error
page saying:

    Insufficient Developer Role: Insufficient developer role

My Instagram IS already a Professional account, so that is not the cause. The
cause is that my Instagram account is not attached to this app as a tester yet.

Do this:

1. In the left sidebar find "App roles" / "Roles" (it may be under App settings).
   Open it.
2. Find the "Instagram Testers" section and add my Instagram username. Ask me
   for the username if you don't have it.
3. Then tell me clearly that I now have to ACCEPT the invite myself, and give me
   this exact link, because the in-app menu path moves between versions:
       https://www.instagram.com/accounts/manage_access/
   The invite is under the "Tester Invites" tab. Wait for me to confirm I've
   accepted before you continue.
4. Once I confirm, go back to the Instagram API setup page and click
   "Add account" again in section 2.
5. I'll get an Instagram permission screen. Tell me to click Allow — do not
   click it yourself.
6. When it succeeds, tell me the Instagram User ID shown in section 2, and which
   button reveals the access token.

Rules:
- DO NOT paste the access token or app secret into this chat. Just tell me where
  to click; I'll copy it myself.
- Don't accept terms on my behalf. Stop and ask.
- Don't enter passwords.
```

---

## C. Publish the app — step 9

Only after the deploy, because it needs those three URLs to exist.

```
You are driving my Chrome. I'm on my Meta app dashboard, signed in.

My app is in Development mode and I need it Live. This is NOT App Review — it's
a settings form I can submit myself.

Why it matters: in Development mode Instagram's API returns an empty comment
list with HTTP 200 and no error at all, so nothing works and nothing tells you
why. Publishing fixes it.

Go to Settings > Basic and fill in:

  Privacy Policy URL:   https://MY-APP.vercel.app/privacy
  Terms of Service URL: https://MY-APP.vercel.app/terms
  User Data Deletion:   https://MY-APP.vercel.app/data-deletion
  Contact Email:        (ask me)
  Category:             Business
  App Icon:             a 1024x1024 image — ask me to upload it if you can't
                        reach local files

  If there's an "App Purpose" field: "Automates replies to comments on my own
  Instagram account."

Then Save Changes, find the Development -> Live toggle at the top of the
dashboard (or a "Go live" panel in the sidebar), and switch it to Live.

If it refuses, it will list what's still missing. Tell me each item word for
word rather than guessing at a fix.

Rules:
- DO NOT click "Submit for review". App Review takes weeks and I don't need it.
- DO NOT start Business Verification.
- Stop and ask before accepting any new terms.
- Don't enter passwords.
- Don't touch or regenerate any access token.

When you're done tell me: does the dashboard say Live, what you changed, and
anything it still complains about.
```

Replace `MY-APP` with their actual Vercel domain before handing this over.

### After C, verify it worked

```bash
curl -s "https://their-app.vercel.app/api/health"
```

`commentsReadable: true` means publishing took effect. If it's `false`, the app
is still in Development mode — do not move on.
