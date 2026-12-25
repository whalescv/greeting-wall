# THE GREETING WALL
**Word Sanctuary FUTA · Christmas 2026**

A mobile-first, editorial Christmas greeting experience. This package contains the site, API routes, database setup, original decorative artwork and an original instrumental. There is no seeded greeting data, public registration, or membership database.

## 1. Preview the design without installing dependencies

Requires Node.js 22 or later. Open Terminal and navigate into this folder:

```bash
node scripts/preview.mjs
```

Open http://localhost:4173. The preview serves the same public HTML, CSS, modules and media used by the Next.js app. You can view the welcome experience, play music, navigate pages, choose templates, enter a greeting, and see the live card preview. The preview deliberately returns HTTP 503 for API requests: it does not save, approve or simulate real greetings. Google Fonts requires an internet connection; fallback fonts are used when unavailable.

## 2. Configure Supabase (one-time)

1. Create a dedicated project at https://supabase.com/dashboard. Do not reuse a production database without reviewing the schema.
2. Open SQL Editor, paste the entire contents of `supabase/schema.sql` and run it once. It creates three tables, indexes, a rate limiter function, constraints, grants and RLS. No seeded greetings are included.
3. In Authentication > Users, create an email/password user for each moderator. Disable public signups in Auth settings. Use strong, unique passwords and verified emails. Copy each user's UUID.
4. Run the following in SQL Editor for each authorised moderator, replacing the UUID:

```sql
insert into public.greeting_admins (user_id)
values ('YOUR-AUTH-USER-UUID');
```

To revoke moderator rights immediately, delete the relevant row in `greeting_admins`. Do not delete the greetings table or put credentials in frontend code.

5. In the project's Connect dialog / API Keys settings, copy its project URL, publishable key and secret key. Legacy anon/service-role JWT keys are also supported if those are what your project provides. Never send the secret key to clients or commit `.env.local`.

## 3. Run the actual app

```bash
cp .env.example .env.local
openssl rand -hex 32
```

Edit `.env.local` with the three Supabase values and the generated random string as `RATE_LIMIT_SECRET`. Use a stable random secret shared by all server instances. Then:

```bash
npm install
npm run dev
```

Open http://localhost:3000. Sign in at http://localhost:3000/admin using the moderator created above. Submit a test greeting from `/send`, confirm it is not publicly visible, approve it in `/admin`, then verify `/wall`, `/find` and its individual URL. Delete the test greeting afterwards.

`npm install` generates the lockfile. Commit it to your repository after checking `npm audit` and resolving any relevant issues. The package pins Next.js 16.5.2, the documented December 2026 security release, and uses compatible React 19 packages. The package lock could not be generated in the delivery environment because npm registry DNS was unavailable. Before launch run `npm run typecheck`, `npm test`, `npm run build` and `npm start`.

## 4. Deploy to Vercel

- Push this folder (not `.env.local` or `node_modules`) to a new GitHub repository.
- At https://vercel.com/new import the repository. Select **Next.js** and leave the build command/output directory at their defaults. Do not set the output directory to `public`.
- Set Node.js 22.x or another supported newer release, and add the four environment variables in Settings > Environment Variables: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `RATE_LIMIT_SECRET`. Configure production and preview deliberately; use a separate database for preview if others can access it.
- Deploy, open the resulting HTTPS URL and repeat the smoke checks in `QA.md` before sharing it with the church.
- Set Supabase Auth Site URL to the production domain if using Auth flows beyond the password login implemented here. For non-Vercel hosting, configure a trusted reverse proxy to overwrite forwarding headers and ensure the external host and Origin match.

## Architecture

| Location | Purpose |
|---|---|
| `app/layout.tsx`, `app/[[...path]]/page.tsx` | Next.js App Router shell and public routes |
| `app/api/[...action]/route.ts` | Typed API handlers, moderation, submission, public read and Auth |
| `lib/server.ts` | Server-only REST calls, session cookies, authorisation, rate limiter |
| `lib/validation.mjs` | Shared validation and public-safe serialization, with TS declarations |
| `public/experience.js` | Reusable vanilla ES modules for navigation, form, gallery, search, sharing, administration |
| `public/cards.js` | Shared Canvas rendering for preview and downloadable PNG |
| `public/experience.css` | Bespoke editorial design system and responsive styling |
| `app/globals.css` | Tailwind integration; handcrafted CSS controls the visual identity |
| `supabase/schema.sql` | Database setup and access controls |
| `scripts/preview.mjs` | Read-only local design preview with explicitly disconnected API |
| `scripts/make-assets.py` | Source for original festive illustration and original instrumental (Python, NumPy, ffmpeg) |
| `tests/` | Node unit tests and a browser smoke test script |

The site deliberately uses a lightweight browser module frontend inside the Next.js shell rather than converting the entire UI into React components. The same UI can therefore run locally without installing Next.js. The backend is TypeScript and the frontend uses explicit reusable functions. Tailwind is wired in, but the main design is handcrafted CSS rather than utility-class-heavy markup.

### Routes

- `/`: immersive entrance, original instrumental, snowfall, three editorial acts and primary actions.
- `/send`: sender, one/multiple recipients or whole family, message, anonymity, three live templates, submission feedback.
- `/wall`: approved greetings only, public search, all/latest/featured, pagination.
- `/find`: name-based discovery; no sign-in required.
- `/greeting/<uuid>`: shareable public card, native share when available, WhatsApp link, copy-link and PNG download.
- `/admin`: protected email/password sign-in, review queue, approve/reject/delete/feature, private sender and submission dates.

### Public privacy and moderation

New submissions are always pending. The server discards client-provided status and feature flags. Public RLS exposes only approved rows; PostgreSQL column grants explicitly exclude `sender_name` and permit only the generated `public_sender_name` column. The public API serializer also strips private identity for anonymous greetings. Moderators are checked against an allowlist on every protected request after validating their Auth token. Auth access tokens remain in an HTTP-only, SameSite=Strict cookie and expire within one hour; moderators must sign in again when expired. Service credentials never reach the browser. Admin and submission requests require same-origin JSON. Rate limits are persisted in PostgreSQL: six submissions per IP hash per hour and a global cap of 300; login has its own limits. A honeypot and body-size cap add baseline protection. IP identifiers are HMAC hashed and rate rows older than two days are removed on rate checks. For a larger public rollout, add CAPTCHA/WAF, abuse reporting and operational monitoring; rate limiting is not a complete anti-bot solution.

Approved messages and recipient names are public, not confidential. Free-text matching is not identity verification; two members with the same name may see the same results. Users are warned not to include personal contact information. An anonymous sender could identify themselves in the message text, so moderators should check that before approval.

### Media and future editions

The festive scene is original vector artwork rather than a stock photo. The 47-second instrumental is an original synthesized composition generated for this project, with no third-party recording or samples. It can be used in this project without sourcing a commercial recording. Google Fonts (Cormorant Garamond, Manrope and Allura) are referenced via their public stylesheet; they are not bundled in this ZIP. The gold star is an edition mark, not the official church logo. No logo asset was supplied.

PNG export uses the same renderer as the on-screen cards at 1080 × 1350 (4:5). It is appropriate for social sharing and can be displayed on WhatsApp Status with padding; it is not a full-bleed 9:16 status design. Fonts are loaded before export, with fallbacks if unavailable. Web Share shares the URL; the downloaded image can be uploaded separately to Status. WhatsApp link sharing does not publish directly to Status.

The schema includes `edition` and `target`, and the template renderer is reusable. This edition is intentionally fixed to `christmas-2026` in `lib/validation.mjs` and the visible brand copy. Future occasions require configuration and creative assets, not a replacement of the submission or moderation architecture. There is no multi-edition management UI yet.

## Verification state

See `QA.md`. This is implemented source, not a live deployment. The Node validation tests and offline card rendering were run. Live Supabase, Next.js production compilation, browser/device tests and Vercel deployment are outstanding. Do not invite the community until the launch checklist passes.
