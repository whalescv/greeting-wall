# Greeting Wall Christmas update
1. Extract this ZIP to Downloads. Open Terminal in your existing `greeting-wall` project folder.
2. Run `bash ~/Downloads/greeting-wall-update/apply-update.sh`.
3. If you already created the database, open Supabase SQL Editor and execute the contents of `supabase/upgrade-card-templates.sql` once. This updates only the card-template check constraint. If you have not created the tables, use the updated `supabase/schema.sql` instead, not both.
4. Start `npm run dev` or use `node scripts/preview.mjs` for a design-only preview. Hard refresh (Cmd+Shift+R). If snowfall is disabled, check the footer's motion toggle and the OS reduced-motion setting.
5. Test sending a new design in the live app, approve it, and download it. Deploy via your existing GitHub/Vercel workflow.

No new npm dependencies. Four MP3 files are bundled. Existing greeting IDs, messages, approval states, sender privacy, environment files and credentials remain untouched. The original card IDs are retained. The patch stops on locally changed tracked files unless explicitly overridden, and backs up replaced files.

Verified: six validation tests, JS syntax, all ten canvas designs rendered at 1080x1350 in isolated Chromium, 66 flakes with active animation and responsive form width at 390px, anonymous card label. The normal browser navigation is blocked by the environment; production build, live database constraint and playback on an actual phone are not verified. The contact sheet uses fallback fonts, not downloaded Google Fonts. Four MP3s were generated and duration-checked, not auditioned. Original vector artwork inspired by contemporary Christmas stationery rather than copied from third-party templates.
