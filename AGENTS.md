# Instructions for the AI assistant doing this setup

**You are being asked to set up keyword-dm for someone. Read this whole file first, then follow it in order.**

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

## Step 2 — Meta developer account

> Go to **developers.facebook.com/apps**

**Expected failure — this catches almost everyone:**

If they are not registered as a developer, that URL silently redirects to a marketing page. There is no error. The tell is **"Get Started"** in the top right instead of **"My Apps"**.

> If the top right says "Get Started" rather than "My Apps", click it, sign in, and accept the developer terms. That registration step is separate from having a Facebook account, and the Create App button doesn't exist until you've done it.

Wait. Ask them to confirm they can see **My Apps** and a **Create App** button.

---

## Step 3 — create the app

> Click **Create App**. Give it a name.

⚠️ Tell them **not** to put another company's brand in the name. It is fine privately but can be flagged later.

**Then the use case step — the most common wrong turn:**

> The next screen shows six "Featured" use cases. **Instagram is not one of them.** In the left-hand filter click **Business messaging**, or **All** if that doesn't show it, and pick the Instagram messages-and-comments option.
>
> Do NOT pick "Authenticate and request data from users with Facebook Login." It looks right and it is the wrong path — it drags in a Facebook Page requirement.

App type must be **Business**. Skip the Business portfolio step.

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

## Step 7 — collect the two values

> Section 2 now shows your **Instagram User ID** and lets you generate an **access token**.

Have them put both into `.env.local` themselves:

```
IG_ACCESS_TOKEN=...
```

**Do not ask them to paste the token to you.** Create the file for them with a placeholder line, then have them fill it in.

### ✅ Verify before continuing

```bash
curl -s "https://graph.instagram.com/v23.0/me?fields=id,username&access_token=$TOKEN"
```

Should return their username. If it fails, the token is wrong — do not proceed.

---

## Step 8 — deploy

```bash
npm install
npx vercel deploy --prod
```

Then set the environment variables. You can do this for them:

```bash
npx vercel env add IG_ACCESS_TOKEN production
npx vercel env add KEYWORD production
npx vercel env add DM_TEXT production
npx vercel env add PUBLIC_REPLIES production
npx vercel env add CRON_SECRET production          # any random string
npx vercel env add NEXT_PUBLIC_OPERATOR_EMAIL production
```

**Ask them for the keyword and the DM text.** Do not invent them.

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

`commentsReadable: true` means it worked. `false` means the app is still in Development mode — do not move on until this is true.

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

> Right now it's like a light switch nobody's flipping. This is the thing that flips it, every few minutes, forever.

The GitHub Action is already in the repo at `.github/workflows/run.yml`. They add two secrets under repo Settings → Secrets and variables → Actions:

```
RUN_URL       https://<their-app>.vercel.app/api/run
CRON_SECRET   the same value they set in Vercel
```

⚠️ **If they are not posting right now, tell them to skip this.** It would wake up hundreds of times a day and find nothing. Suggest turning it on the day they post, using the manual **Run** button in the Actions tab. That is also safer — nothing runs unattended.

---

## Errors, and what they actually mean

| what they see | what it is | fix |
|---|---|---|
| No **Create App** button | not registered as a developer | click Get Started, top right |
| `Insufficient Developer Role` | account not a tester on this app | invite in Roles, **then accept** at `instagram.com/accounts/manage_access/` |
| `{"data":[]}` with HTTP 200 | app is in Development mode | publish the app |
| comments field missing from the response | permission not on the token | regenerate the token after adding permissions |
| DM fails, generic error | already replied to that comment | expected — one reply per comment, ever |
| Everything worked, then stopped ~2 months later | token expired at 60 days | regenerate it, update the env var |
| Only ~25 people got a DM | pagination | already handled here; if you see it, the fix is missing |

---

## Never do these

- Never submit for **App Review**. It takes weeks and is not needed for a single account. If you see a "Submit for review" button, do not click it.
- Never start **Business Verification**.
- Never ask for the token or app secret in chat.
- Never enter a password or accept terms for them.
- Never skip the dry run.
- Never say "that should work now" without running the health check.

---

## After it works

Tell them these, because each one bites later:

- **The token expires in 60 days.** `/api/health` reports it. Nothing else warns you — it just quietly stops answering people.
- **Non-followers get the DM in their Requests folder**, where most people never look. That's a platform rule, not a bug, and it's why creators write "must be following" in captions.
- **Only send what you promised.** No follow-up sequences. The whole safety of this rests on people having asked.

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
