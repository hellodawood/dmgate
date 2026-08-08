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
# openchat/.env.local
IG_USER_ID=...
IG_ACCESS_TOKEN=...
```

The token lasts **60 days**. Nothing renews it automatically — put a reminder in your calendar. `/api/health` reports how it's doing, and when it expires the automation simply stops answering people with no warning at all.

**Never paste the token or app secret into a chat window.** Either can read and send DMs on your account. Copy them from the dashboard into the file yourself.

---

## 6.5 You cannot skip publishing — this was measured, not assumed

Meta's docs suggest Development mode is a **role filter**: apps in development
"can only receive notifications initiated by people who have a role on the app."
Read that way, adding a tester should make their comments visible without
publishing.

**It does not work.** Tested on a real account:

- post reported `comments_count: 4`
- `GET /{media-id}/comments` returned `{"data":[]}` — HTTP 200, no error
- **the app owner's own comment was invisible too**, and they hold every role
- same result across 10 posts and 4 API versions
- asking for `comments` as a nested field returned the field **missing entirely**
  from the response, which is how Meta signals a permission it will not serve

Publishing the app fixed it instantly. All comments appeared.

So: **do not test comment reading before publishing.** A failure at that point
tells you nothing, and the usual wrong conclusion is "we need App Review" — a
multi-week detour you do not need.

If another project's docs tell you Development mode is enough, they are either
using webhooks (different rules) or they never tested it on a real account.

## 7. Going Live — required, not optional

App dashboard → flip the app from Development to **Live**. Needs a public HTTPS privacy policy URL, a 1024×1024 icon, a category, and a business email.

**Live mode is not App Review.** It's a self-service form, minutes not weeks.

**Do this before your first real test.** See 6.5 — until the app is Live the comments API hands back nothing at all, with no error to explain why.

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
