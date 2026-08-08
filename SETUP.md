# Setup

> **If you are an AI assistant helping someone through this: read the box at the bottom first.**

Meta's setup has about five places where it silently fails or hides the thing you need. Every one below was hit for real, in order. Direct URLs are given wherever the menus move around.

Total time if nothing goes wrong: ~20 minutes.

---

## 0. Instagram must be a Professional account

Instagram app → Settings → Account type and tools → **Switch to professional account**. Business or Creator both work.

Personal accounts are hard-blocked from the API. Nothing below works without this.

**Also set the account to Public** while you're there.

---

## 1. Register as a Meta developer

Go to **https://developers.facebook.com/apps/**

**Gotcha:** if you are not registered as a developer, this URL silently redirects you to a marketing homepage with a **"Get Started"** button in the top right. There is no error, no explanation, and no Create App button anywhere.

The tell: top right says **"Get Started"** instead of **"My Apps"**.

Fix: click **Get Started**, sign in, accept the developer terms, verify email or phone. Then the same URL shows "My Apps" and a green **Create App** button.

You need a Facebook account for this. Instagram's API is administered through Facebook's developer system — there is no Instagram-only path.

---

## 2. Create the app

**Create App** → app name → Next.

**Use cases step — this is where people pick the wrong thing.**

Six "Featured" use cases are shown and **none of them is the one you want**. Instagram is not in the featured list.

In the left filter, click **Business messaging**, or **All** if that doesn't surface it. Choose the Instagram messages-and-comments use case.

**Do NOT pick "Authenticate and request data from users with Facebook Login."** It looks plausible and it is the wrong path — it pulls in a Facebook Page requirement and a completely different permission set.

Skip the **Business portfolio** step. You do not need one.

App type should be **Business**. If you already have a Consumer-type app, create a new one — the type cannot be changed after creation.

**Naming:** avoid putting another company's brand in the app name. Fine for private use, but it can be flagged if you ever submit for review.

---

## 3. Instagram product → the right setup path

In the app, add the **Instagram** product.

In the left sidebar under the Instagram API use case you will see two options:

- **API setup with Instagram login** ← this one
- API setup with Facebook login

Pick **Instagram login**. It needs no Facebook Page, no page access token, and no `pages_*` permissions.

You're on the right page if there's a line near the top reading roughly *"if you want to be able to track hashtags and insights, switch to the API setup with Facebook login"* — that's the Instagram-login page telling you what you're giving up. You don't need hashtags or insights.

---

## 4. Add the permissions

Section **1. Add required messaging permissions** → click **Add all required permissions**.

It should list exactly three:

```
instagram_business_basic
instagram_business_manage_comments
instagram_business_manage_messages
```

The section header turns green with a tick when done. **Green means finished — there is nothing left to click there.**

Note: the private reply is gated by `manage_comments`, the **comments** scope, not the messages scope. Counterintuitive, and worth knowing if you ever have to justify permissions.

---

## 5. The "Insufficient Developer Role" wall

Section **2. Generate access tokens** → **Add account**.

Most people get redirected to a black Instagram error page:

```
Insufficient Developer Role: Insufficient developer role
```

**This does not mean your account is set up wrong.** Being a Professional account is necessary but not sufficient. Your Instagram account also has to be attached to *this specific app* as a tester.

Two parts, both required:

**5a. Send the invite (Meta side)**

App dashboard → **App roles** / **Roles** → **Instagram Testers** section → add your Instagram username.

**5b. Accept the invite (Instagram side)**

This is the step that gets lost, because the menu path differs across Instagram versions and recent updates moved it under Accounts Center. Skip the menus and go straight to:

**https://www.instagram.com/accounts/manage_access/**

Tabs: Active · Expired · Removed · **Tester Invites**. Open **Tester Invites**, accept the one from your app.

Confirmed when the entry reads *"Authorized by you on <date>"* with a **Remove** button under it.

Now go back and click **Add account** again. It works.

---

## 6. Copy the two values

Section 2 now shows your **Instagram User ID** and lets you generate an **access token**.

```bash
# keyword-dm/.env.local
IG_USER_ID=...
IG_ACCESS_TOKEN=...
```

The token lasts **60 days**. `/api/ig/refresh-token` renews it automatically — if you skip wiring up that cron, this stops working in two months with no warning.

**Never paste the token or app secret into a chat window.** Either can read and send DMs on your account. Copy them from the dashboard into the file yourself.

---

## 6.5 You can test WITHOUT going Live — read this before doing any of section 7

Development mode is a **role filter, not a blackout**. Meta's webhooks doc states it directly:

> "Apps in development mode can only receive test notifications initiated through the app dashboard or notifications initiated by people who have a role on the app."
> — https://developers.facebook.com/docs/graph-api/webhooks/

The same rule governs the read APIs. So in Development mode:

- comments from people **with a role on your app** → visible
- comments from **everyone else** → silently filtered out, returned as `{"data": []}` with **HTTP 200 and no error**

That silent empty array is the trap. Nothing tells you the data is being withheld. It is indistinguishable from a post with no comments.

**To test the whole pipeline tonight, with no privacy policy, no icon and no Live toggle:**

1. App Dashboard → **App roles → Roles → Add people → Instagram Tester** → the second account's username.
2. On that account: Instagram → Settings → Apps and websites → **Tester invites** → Accept.
3. Confirm the status in Roles shows **Active**, not Pending. The account must also be a professional (Business/Creator) account.
4. Comment your keyword from it, then poll `GET /{media-id}/comments`. It appears.

**Why other projects tell you Live is mandatory:** they use **webhooks**. Instagram's webhooks page requires Live *and* Advanced Access for the `comments` field, and Advanced Access means App Review. This project **polls on a timer** instead, which keeps the whole thing inside Standard Access and sidesteps that entirely. That is the main reason polling was chosen.

Go Live when you want comments from people who *aren't* testers to work — i.e. when you actually launch. Not before you've proven the pipeline.

---

## 7. Going Live (only when you want real users' comments to work)

App dashboard → flip the app from Development to **Live**. Needs a public HTTPS privacy policy URL, a 1024×1024 icon, a category, and a business email.

**Live mode is not App Review.** It's a self-service form, minutes not weeks.

**Do this before your first real test.** Development mode restricts apps to role users, and whether that also blocks *sending* to a stranger is unresolved in Meta's docs. If you test in Dev mode and it fails, you cannot tell whether the cause is the toggle or a genuine permission problem — and the usual conclusion is "I need App Review", which sends you on a multi-week detour you didn't need.

You do **not** need App Review to automate your own account. Meta's Standard Access covers apps used by people with roles on them. Advanced Access is only required for accounts you don't own.

---

## 8. Skip webhooks

Section **3. Configure webhooks** — ignore it.

This project polls every 60 seconds instead. The private-reply window is 7 days, so a minute of latency is irrelevant, and polling needs no public endpoint, no signature verification, and sidesteps the ambiguity about whether the comments webhook requires Advanced Access.

---

## 9. The go/no-go test

1. Confirm the app is **Live**.
2. Set `automation_enabled = true` and `dry_run = false` in `ig_account`.
3. From a **different** account that does **not** follow you, comment your keyword.
4. Watch `/admin`.

| result | meaning |
|---|---|
| `sent` | works. Note whether it landed in Inbox or Requests. |
| `window_or_privacy` (subcode 2534025) | that person's privacy settings block message requests. Nothing overrides it. |
| `permission` (code 10 / 200 / 803) | app misconfigured — scopes or app mode. Not per-recipient. |

**Test three recipients, not one** — a follower, a non-follower, and a second non-follower. A single failure proves nothing; the same error across all three proves a lot.

---

## Everything you do NOT need

Facebook Page · page access tokens · `pages_*` permissions · Business portfolio · business verification · **App Review** · privacy policy review · screencasts · Data Protection Assessment · OAuth redirect URIs · webhooks

---

<a name="for-assistants"></a>

## For the AI assistant helping with this

Setup was watched being done by a real person. What actually went wrong:

**Give ONE step at a time.** The single biggest failure was answering "what now?" with five numbered steps. The reply every time was some version of *"I have no idea where you're telling me to go."* Give one action, wait, then give the next.

**Ask for a screenshot instead of guessing.** Meta's UI shifts between accounts and versions. Reading the actual screen beat every assumption.

**Green tick means done.** When a section shows a green tick, say "that's finished, nothing to click" — don't restate what the section is for, it reads as another instruction.

**Name the button.** "Click the blue Add account button in section 2" works. "Go to the Roles tab and assign the tester role" does not — there is no obvious Roles tab from where they're standing.

**Use direct URLs.** Menu paths inside Instagram move constantly. `instagram.com/accounts/manage_access/` worked instantly after several minutes of failed menu-hunting.

**Anticipate `Insufficient Developer Role`.** Nearly everyone hits it. The instinct is that the account isn't Professional — it usually is. It's the tester role, and it needs both halves: invite sent on Meta, invite accepted on Instagram.

**Never ask for the access token or app secret.** If you're driving a browser, tell them which button reveals it and let them copy it. Don't read it into the conversation.

**Never enter passwords, create accounts, or accept terms on their behalf.** Steps 0 and 1 are theirs. Say so plainly rather than trying and failing.
