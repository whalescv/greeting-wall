# Quality assurance and launch checklist

## Verified in delivery environment

- Node syntax checks for the browser modules and preview server.
- Five unit tests: validation, multiple/family targeting, tampered fields, invalid submissions, public anonymous identity serialization, search escaping and pagination.
- Preview HTTP endpoint returns the site; API returns explicit 503 instead of false success.
- Original MP3 verified as readable, approximately 46.9 seconds.
- Offline Canvas renderer generated a 1080 × 1350 example PNG. This used available fallback fonts, not a browser rendering of Google Fonts.
- TypeScript sources checked for syntax using TypeScript transpilation (not full dependency-aware type checking).

## Blockers / not verified

- The npm registry could not be reached (DNS EAI_AGAIN); no install, lockfile, dependency audit, typecheck or Next.js production build could be completed.
- Local Chromium policy blocked all HTTP navigation (`ERR_BLOCKED_BY_ADMINISTRATOR`). The included Playwright test is unexecuted beyond the navigation attempt, so mobile layout, audio activation, browser downloads, sharing and navigation are not certified.
- No dedicated Supabase project/credentials were supplied. SQL has not been executed and database/Auth/RLS/API behavior is not verified live.
- Vercel hosting has not been configured and there is no public URL.

## Run locally

```bash
npm install
npm test
npm run typecheck
npm run build
npm start
```

For the optional browser UI test, install Playwright and Pillow in a Python environment, have Chromium installed, and run the design preview on port 4173. The included script uses `/usr/bin/chromium` by default; set `CHROMIUM_PATH` to your local executable if different. The browser test intercepts API responses only within the test browser, to exercise the success UI; it never populates the real site or database. Screenshots and a test PNG are saved in `GW_SCREENSHOTS` (defaults to the current directory).

```bash
python -m pip install playwright Pillow
# In terminal 1:
node scripts/preview.mjs
# In terminal 2:
GW_SCREENSHOTS=./qa-output CHROMIUM_PATH=/path/to/chromium python tests/browser-check.py
```

## Production smoke checks (use a dedicated Supabase project)

- Desktop and mobile: entry with music, silent entry, pause/resume, navigation without music interruption, reduced motion, keyboard focus, no horizontal overflow (320px, 390px, tablet and desktop). Check Safari/iOS and Chrome/Android directly.
- Submit an individual, family and multiple-recipient greeting. Verify invalid fields/overlong messages and spam limiter. Confirm no duplicate requests from double clicking.
- In the pending queue, check timestamps, private sender and message. Confirm a public search cannot see pending/rejected greetings or their UUID pages.
- Approve a greeting, feature/unfeature it, verify latest/all/featured views and recipient search including several recipients.
- Verify public API response has `sender_name: null` for an anonymous greeting. With the publishable key, attempt to select `sender_name` directly or update status and confirm access is denied. Check the anonymous sender cannot be found in the shared page or PNG.
- Sign in with an account absent from `greeting_admins`; protected routes must deny access. Revoke an authorised user's row; their next moderation request must fail. Verify expired cookies and logout.
- Try direct POST from a different Origin and confirm 403. Verify rate limits using a staging database. Run Supabase security and performance advisors and inspect API exposure/grants.
- Open a real approved greeting URL on another device and verify share, copy, WhatsApp link and PNG. Confirm all three templates render all long names and 360-character messages without overlap. Check actual Google Fonts and mobile contrast.
- Reject and delete test greetings. Confirm removed URLs stop working. Review moderation ownership and data retention before publishing.
