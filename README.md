# SafeVoice

A private, voice-first way to report gender-based violence (GBV), built for people in IDP camps in north-east Nigeria. A survivor presses record, speaks, and gets a reference code. She does not give her name, create an account, or type anything. A trained case worker then reads or listens to the report.

The site opens in Hausa and can be switched to English. It is built to work on weak connections and shared phones.

## How it works

**For the survivor**

1. She opens the site and presses "Report safely".
2. She sees a short list of what will happen and chooses "I agree". Nothing is saved before this.
3. She records up to 5 minutes, listens back, and answers a few quick questions (age group, what happened, when).
4. She gets a reference code like `SVR-ABCD-WXYZ`, shown once.
5. Later she types the code on the status page. It shows only the latest update and its date. A wrong or unknown code gives the same message, so nobody can find out which codes exist.

**After the report is sent**

- A computer program turns the voice into text (Cloudflare Workers AI, Whisper) and suggests a risk level. Both can be wrong, especially for Hausa. The suggestion is always labelled as coming from a computer.
- A case worker listens to the recording, reads the text, and decides. A person always reads or listens to every report.
- Reports from people under 18 are marked for extra care.
- Case workers take, update and close cases. Every staff action is written to an audit log. The log does not hold report text.
- Reports are deleted automatically after 24 months by a daily job.

**Safety features**

- A red Exit button is always on screen. It closes SafeVoice and goes to another page.
- No name, phone number or account is asked for.
- Only one entry is kept in the browser history. This lowers the traces left behind but does not guarantee that nothing can be found on a phone.
- The theme choice is kept in `sessionStorage`, so it is cleared when the tab closes.
- The site can be added to a phone's home screen under the plain name "Notes", with a plain notebook icon, so the icon does not give the survivor away. The service worker keeps only fixed code and icon files. It never keeps pages, API answers, reports or recordings. Test installs from the main address, not from a long per-deploy address.

## Pages

| Route | Who | What |
| --- | --- | --- |
| `/` | Everyone | Landing page, Hausa by default, English switch, light and dark |
| `/guides` | Everyone | Short guides on how SafeVoice works |
| `/start`, `/consent`, `/report` | Survivors | Language, consent, record and send |
| `/status` | Survivors | Check a report with the reference code |
| `/login` | Staff | Sign in |
| `/dashboard`, `/inbox`, `/report/[id]` | Case workers | Work the cases |
| `/accounts` | Admins | Manage staff accounts |

## Stack

Next.js 16 (App Router), TypeScript, Prisma with Postgres on Neon, Tailwind CSS 4, Zod, Supabase Storage (S3 interface) for recordings, Cloudflare Workers AI for transcription and the risk suggestion, hosted on Vercel in the London region (to sit next to the database).

## Run it locally

1. Install Node.js and run `npm install`. This also runs `prisma generate`.
2. Copy `.env.example` to `.env` and fill in every value. Never commit `.env`.
3. Apply the Prisma schema to your database and seed the first accounts.
4. Run `npm run dev` and open http://localhost:3000.

Checks before you commit:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Environment variables

The app checks these at start-up and will not build if one is missing.

| Name | Purpose |
| --- | --- |
| `DATABASE_URL` | Pooled database connection |
| `DIRECT_URL` | Direct database connection, used by Prisma for schema changes |
| `ENCRYPTION_KEY` | Encrypts sensitive stored data. The same key must be used with the same database, or existing data becomes unreadable |
| `JWT_SECRET` | Signs staff sign-in tokens |
| `CRON_SECRET` | Lets only the scheduled job call the deletion route |
| `DEFAULT_CAMP_ID` | The camp that new reports are assigned to |
| `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | Recording storage |
| `CLOUDFLARE_ACCOUNT_ID`, `AI_API_KEY` | Transcription and risk suggestion |
| `SEED_ADMIN_PASSWORD`, `SEED_CASEWORKER_PASSWORD` | Passwords for the first staff accounts |

## Deploying

Deployed on Vercel. Add every variable above in the project settings for both Production and Preview. `vercel.json` pins the region to London and schedules the deletion job (`/api/cron/delete-expired-reports`, daily at 02:00 UTC). Vercel sends `CRON_SECRET` to that route automatically. Without it the route returns 401.

## Security measures in place

- Staff sign-in tokens are `httpOnly` cookies, and the staff pages are gated in `proxy.ts`.
- Rate limits: sign-in (by IP and by email), session creation, report sending, and the status check.
- Content Security Policy and other headers in `next.config.ts` (no framing, no content sniffing, no referrer, microphone only for the site itself, camera and location off).
- The status page gives the same answer for a wrong code and an unknown code.
- Dependency check with `npm audit` is clean at the time of writing.

## Before real use

The live site is a working test deployment. Do not take real reports until every item here is done.

- [ ] Replace the demo staff accounts (`admin@demo.safevoice.test`, `caseworker@demo.safevoice.test`) with real staff, then deactivate the demo ones and remove the `SEED_*` values from Vercel.
- [ ] Replace the `Demo IDP Camp` record with the real camp's name and region.
- [ ] Set `CONTACT_EMAIL` in `lib/site.ts`.
- [ ] Get a native Hausa speaker to review the landing page, guides and status text.
- [ ] Add a password change and "forgot password" flow for staff.
- [ ] Agree with the camp's GBV case management partner who receives referrals, and add them as referral partners.
- [ ] Do not use the `dev` database branch for the live site.
- [ ] Have a trained GBV case management professional review the risk criteria in `lib/ai/classify.ts`.

## Known gaps and limits

This list is on purpose. Read it before relying on the app.

**Safety and privacy**

- **The rate limits are best-effort.** They are counted in memory on each Vercel server copy, and they reset when that copy stops. They slow an attacker down but are not a hard limit. A shared store such as Redis is the fix.
- **The script policy allows `'unsafe-inline'`.** Next.js adds small inline scripts to every page. A strict policy needs a nonce set in `proxy.ts`, which makes every page render on each visit.
- **The status endpoint is public by design.** It is protected by the rate limit and by giving the same answer for any wrong code.
- **Staff can lock each other out for 15 minutes** by typing wrong passwords for a known email. This was chosen over allowing unlimited guesses.
- **There is no password change or "forgot password" flow yet.**
- **Identity and contact tables have no link back to the report, and no cascade deletes.** This needs fixing before those tables are used.
- **Audit entries for survivor actions use a system user** as a workaround, because there is no staff user to record.
- `CRON_SECRET` is read directly from `process.env`, not through the checked settings in `lib/env.ts`.

**What is not built yet**

- Auto-retry of failed transcription (no automatic retries; staff press retry).
- Escalation timers, partner referral records, and the escalation admin pages.
- A safety rating after a report. It is blocked by a missing `SurveyResponse` table.
- Reporting without a connection. The site can be added to the home screen, but sending a report still needs data. Offline, the app shows a plain "no connection" page.
- Dark mode on the survivor screens. The public landing page has it.
- The parity test between English and Hausa text.

**Where the build differs from the plan**

- The AI provider is Cloudflare Workers AI, and recording storage is Supabase Storage (S3 interface). The original plan named other providers.
- The recording is sent in one request with the form answers, not as chunked uploads straight to storage. A 5 minute recording is about 1.2 MB, under the 4.5 MB request limit on Vercel.
- Reports from ages 15 to 17 are flagged as child protection. This deviates from RULE-38 in the project rules.
- Reports the program could not classify (`UNCLASSIFIED`) are not shown at the top of the inbox (RULE-33).

**Text and language**

- **Transcripts in Hausa are less accurate than in English.** The case worker must always listen.
- **The Hausa text for the landing page, guides and status page was not written by a native speaker and must be reviewed before launch.**
- On a first visit the page may flash in English for a moment before switching to Hausa.
- The risk suggestion is never LOW unless the survivor said it was a long time ago, the report is in English, and enough text was heard. Hausa and other non-English reports are rated at least MEDIUM. The risk criteria in `lib/ai/classify.ts` are a draft.

**Hosting**

- Neon and Supabase free plans go to sleep when unused. The first request after a quiet period can fail or be slow.
- Local development and the live site currently share one database.
- The contact email on the landing page is not set yet (`CONTACT_EMAIL` in `lib/site.ts`), so the page shows a "coming soon" line.
