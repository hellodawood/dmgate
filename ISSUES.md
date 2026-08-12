# ISSUES

Symptom → root cause → fix. Only verified fixes go in here.

---

**Automation never fired on its own; only manual runs worked**
→ Two faults stacked. (1) Every `schedule` run failed with `RUN_URL secret is not set` — the secrets were added at 19:46, after all five scheduled runs. (2) The deeper one: `cron: '*/5'` was not running every 5 minutes. Measured fire times were 15:34, 16:29, 17:28, 18:25, 19:32 — roughly hourly. GitHub throttles scheduled workflows on low-activity repos.
→ Fixed at `.github/workflows/run.yml` — one long run polling every 60s for 5½ hours, chained by a `concurrency` group, instead of many short runs. Verified: Vercel access logs show `GET /api/run 200` at 61-second intervals with the local machine confirmed silent via `pgrep`.

**Poller ran all night, comments matched, nothing was sent**
→ `QUIET_HOURS=1-7` was evaluated with `getUTCHours()`. If your zone is offset from UTC, that window lands on the wrong local hours — far enough east and it covers the whole morning, exactly when a post made overnight collects its comments. The endpoint returns `{"skipped":"quiet hours"}` and looks healthy the whole time: `ok: true`, HTTP 200.
→ Fixed at `app/api/run/route.ts` — added `QUIET_TZ` (IANA zone, DST-aware via `Intl`). Verified: with the zone set, the same endpoint stopped skipping and sent the backlog.
→ The skip response now reports `zone` and `localHour` alongside `utcHour`. Reporting only the UTC hour is what let this hide — the number looked plausible either way.

**`vercel deploy` rejected the project outright**
→ Added `vercel.json` with `"schedule": "*/5 * * * *"`. Hobby accounts are capped at one cron per day; the whole deploy errors rather than the cron being ignored.
→ Removed `vercel.json`. Production was unaffected — the failed deploy never replaced the running one.

**`gh run view --log` returns nothing useful mid-run**
→ GitHub only publishes logs when a run completes. For a long-running poller that means the log is invisible for hours.
→ Verify from the receiving end instead: `npx vercel logs <url>` shows each inbound `/api/run` hit with a timestamp. Kill any local poller and check `pgrep` first, or you cannot tell which machine the traffic came from.

**`timeout` is not available on macOS**
→ Not in the base install; it's part of GNU coreutils.
→ Use a background command plus a deadline inside the script, not `timeout`.
