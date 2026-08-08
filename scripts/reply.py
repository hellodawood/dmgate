#!/usr/bin/env python3
"""One-shot comment -> private reply, with no database.

Enough to prove the pipeline end to end before wiring up Supabase. Mirrors the
matching rules in lib/match.ts so behaviour carries over.

  python3 scripts/reply.py              # DRY RUN - shows what it would send
  python3 scripts/reply.py --send       # actually sends

State lives in scripts/.sent.json so a comment can never be answered twice.
That matters: Meta permits exactly ONE private reply per comment, ever. A
second attempt is rejected, and the first one cannot be taken back.
"""
import json
import os
import pathlib
import re
import sys
import time
import urllib.parse
import urllib.request
import zlib

# Some Pythons on macOS ship without a usable CA bundle and every HTTPS call
# dies with CERTIFICATE_VERIFY_FAILED. truststore verifies against the OS
# keychain instead. Harmless when certs already work.
try:
    import truststore
    truststore.inject_into_ssl()
except ImportError:
    try:
        import ssl, certifi
        ssl._create_default_https_context = lambda *a, **k: ssl.create_default_context(cafile=certifi.where())
    except ImportError:
        pass

ROOT = pathlib.Path(__file__).resolve().parent.parent
STATE = ROOT / "scripts" / ".sent.json"
API = "https://graph.instagram.com/v23.0"

# ---------------------------------------------------------------- config
KEYWORD = "sendit"

# Public replies, posted under their comment where everyone sees them.
#
# Rotated deliberately. Instagram treats repeated identical comments as a spam
# signal - post the same string forty times under your own reel and it starts
# hiding them or blocks the action outright. Varying the text keeps each reply
# looking like a separate human action, and stops the thread reading as a bot.
#
# Kept casual and slightly inconsistent on purpose. Polished identical copy is
# what gives it away.
PUBLIC_REPLIES = [
    "sent it over bro",
    "check dms",
    "i sent it. make sure to open too.",
    "nice check your dms",
    "sent it",
    "just dm'd you",
    "check your inbox",
    "sent, lmk if it doesn't come through",
]

# Private DM, sent to them only. This is where the link goes.
MESSAGE = "here you go: https://example.com"

# ---------------------------------------------------------------- safety
# Meta's ceiling is 750 private replies/hour per account. These sit well under
# it. The point is not the ceiling though - it is that firing 50 DMs in one
# burst is what looks automated and gets flagged, so sends are spaced out and
# capped per sweep.
SEND_DELAY_SECONDS = 4     # gap between individual sends
MAX_PER_SWEEP = 10         # most to send in one 60s pass
HOURLY_CAP = 60            # hard stop per rolling hour


def env() -> dict:
    out = {}
    for line in (ROOT / ".env.local").read_text().splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            k, _, v = line.partition("=")
            out[k.strip()] = v.strip()
    return out


def get(path: str, token: str, **params) -> dict:
    params["access_token"] = token
    url = f"{API}{path}?{urllib.parse.urlencode(params)}"
    with urllib.request.urlopen(url, timeout=30) as r:
        return json.loads(r.read())


def post_public_reply(token: str, comment_id: str, message: str) -> dict:
    """Public reply, posted underneath their comment. Visible to everyone.

    Separate mechanism from the DM, and unlimited - unlike the private reply,
    which is one per comment forever.
    """
    data = urllib.parse.urlencode({"message": message, "access_token": token}).encode()
    req = urllib.request.Request(f"{API}/{comment_id}/replies", data=data, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return {"ok": True, "body": json.loads(r.read())}
    except urllib.error.HTTPError as e:
        return {"ok": False, "status": e.code, "body": json.loads(e.read() or b"{}")}


def post_reply(token: str, ig_id: str, comment_id: str, text: str) -> dict:
    """The one call the whole product rests on.

    Addressed to the comment, never to the user - holding someone's user id
    does not entitle you to message them. This is the documented carve-out.
    """
    body = json.dumps({
        "recipient": {"comment_id": comment_id},
        "message": {"text": text},
    }).encode()
    req = urllib.request.Request(
        f"{API}/{ig_id}/messages?access_token={urllib.parse.quote(token)}",
        data=body, headers={"Content-Type": "application/json"}, method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return {"ok": True, "body": json.loads(r.read())}
    except urllib.error.HTTPError as e:
        return {"ok": False, "status": e.code, "body": json.loads(e.read() or b"{}")}


def normalise(text: str) -> str:
    t = (text or "").lower()
    t = re.sub(r"@[\w.]+", " ", t)                 # mentions are not the keyword
    t = re.sub(r"[^0-9a-z\s']", " ", t)            # strip emoji and punctuation
    return re.sub(r"\s+", " ", t).strip()


def matches(text: str, keyword: str) -> bool:
    """Whole-word match, so 'sendit' does not fire on 'senditover'."""
    return re.search(rf"(?:^|\s){re.escape(keyword.lower())}(?:\s|$)", normalise(text)) is not None


def sweep(token: str, ig_id: str, username: str, sent: dict, send: bool, latest_only: bool) -> int:
    """One pass over the account's comments. Returns how many matched."""
    media = get("/me/media", token, fields="id,permalink,comments_count", limit=10).get("data", [])
    if latest_only:
        media = media[:1]
    hits = 0
    sent_this_sweep = 0

    for m in media:
        if not m.get("comments_count"):
            continue
        try:
            comments = get(f"/{m['id']}/comments", token,
                           fields="id,text,username,timestamp").get("data", [])
        except Exception as exc:
            print(f"  could not read comments on {m['id']}: {exc}", flush=True)
            continue

        for c in comments:
            if not matches(c.get("text", ""), KEYWORD):
                continue
            if (c.get("username") or "").lower() == username.lower():
                continue

            hits += 1
            cid, who = c["id"], c.get("username") or "(hidden)"
            body = (c.get("text") or "")[:50]

            if cid in sent:
                continue

            if send:
                if sent_this_sweep >= MAX_PER_SWEEP:
                    print(f"  sweep cap ({MAX_PER_SWEEP}) reached — rest go next pass", flush=True)
                    return hits
                recent = [t for t in sent.get("_times", []) if time.time() - t < 3600]
                if len(recent) >= HOURLY_CAP:
                    print(f"  hourly cap ({HOURLY_CAP}) reached — pausing sends", flush=True)
                    return hits
                if sent_this_sweep:
                    time.sleep(SEND_DELAY_SECONDS)

            if not send:
                print(f"  MATCH @{who}: {body!r}", flush=True)
                variant = PUBLIC_REPLIES[zlib.crc32(cid.encode()) % len(PUBLIC_REPLIES)]
                print(f"        public reply -> {variant}", flush=True)
                print(f"        DM           -> {MESSAGE}", flush=True)
                continue

            res = post_reply(token, ig_id, cid, MESSAGE)
            if res["ok"]:
                sent[cid] = "ok"
                sent.setdefault("_times", []).append(time.time())
                sent["_times"] = [x for x in sent["_times"] if time.time() - x < 3600]
                STATE.write_text(json.dumps(sent, indent=1))
                sent_this_sweep += 1
                print(f"  DM SENT  @{who}: {body!r}", flush=True)
                variant = PUBLIC_REPLIES[zlib.crc32(cid.encode()) % len(PUBLIC_REPLIES)]
                pub = post_public_reply(token, cid, variant)
                if pub["ok"]:
                    print(f"  REPLIED  publicly: {variant!r}", flush=True)
                else:
                    e = pub["body"].get("error", {})
                    print(f"  public reply failed (DM went): {e.get('message')}", flush=True)
            else:
                err = res["body"].get("error", {})
                # Mark it done so a permanent failure is not retried forever.
                if err.get("error_subcode") in (2534025, 2534037) or err.get("code") == 100:
                    sent[cid] = f"failed:{err.get('error_subcode') or err.get('code')}"
                    STATE.write_text(json.dumps(sent, indent=1))
                print(f"  FAIL  @{who}: {body!r}", flush=True)
                print(f"        code={err.get('code')} subcode={err.get('error_subcode')} {err.get('message')}", flush=True)
    return hits


def main() -> int:
    send = "--send" in sys.argv
    loop = "--loop" in sys.argv
    latest_only = "--latest" in sys.argv
    cfg = env()
    token = cfg.get("IG_ACCESS_TOKEN", "")
    if not token or token.startswith("PASTE"):
        print("no token in .env.local")
        return 1

    me = get("/me", token, fields="id,username")
    ig_id, username = me["id"], me.get("username", "")
    print(f"account   : @{username}")
    print(f"keyword   : {KEYWORD!r}")
    print(f"mode      : {'LIVE SEND' if send else 'DRY RUN (nothing will be sent)'}")
    if "[PUT YOUR LINK" in MESSAGE and send:
        print("\nrefusing to send: MESSAGE still has the placeholder in it")
        return 1
    print()

    sent = json.loads(STATE.read_text()) if STATE.exists() else {}

    if not loop:
        hits = sweep(token, ig_id, username, sent, send, latest_only)
        print(f"\n{hits} comment(s) matched {KEYWORD!r}", flush=True)
        if hits and not send:
            print("re-run with --send to actually deliver", flush=True)
        return 0

    print("watching. ctrl-c to stop.\n", flush=True)
    while True:
        try:
            sweep(token, ig_id, username, sent, send, latest_only)
        except Exception as exc:
            # A transient API hiccup must never kill the watcher.
            print(f"  sweep error (continuing): {exc}", flush=True)
        time.sleep(60)


if __name__ == "__main__":
    raise SystemExit(main())
