# FarmIQ (formerly AgroPilot AI)

Agentic crop-problem assistant for smallholder farmers (Kwara State, Nigeria first).
`server/` = Express + TypeScript + Prisma (SQLite) + Gemini. `web/` = Next.js + Tailwind.

## What it does
Farmer logs in, submits photo + text. A Gemini agent asks one round of follow-up questions, then calls tools:
`assessCropProblem` (vision), `retrieveAgriculturalKnowledge` (RAG over `server/data/knowledge.json`),
`getWeatherInformation` (Open-Meteo, live, no key), `estimateFarmCost` (verified prices only),
`saveFarmCase`, `scheduleFollowUp`, `escalateToExpert`. The UI shows which tools succeeded or failed.

## Setup (Node 20+)
```bash
# 1. API
cd server
cp .env.example .env        # Windows: copy .env.example .env
#   edit .env: set JWT_SECRET (long random string) and GEMINI_API_KEY
npm install
npx prisma generate
npm run db:push             # creates the SQLite database
npm run seed                # optional demo accounts
npm run dev                 # http://localhost:4000

# 2. Web (new terminal)
cd web
cp .env.local.example .env.local
npm install
npm run dev                 # http://localhost:3000
```
Get a Gemini key at https://aistudio.google.com/apikey.

## Environment variables
| Var | Where | Purpose |
|---|---|---|
| `DATABASE_URL` | server | `file:./dev.db` (SQLite) |
| `JWT_SECRET` | server | signs login tokens, 16+ chars, required |
| `GEMINI_API_KEY` | server | never sent to the browser |
| `GEMINI_MODEL` | server | default `gemini-3.5-flash-lite` (`gemini-2.5-flash` is retired for new API keys) |
| `EXPOSE_RESET_LINK` | server | demo only, see password reset caveat |
| `PORT`, `WEB_ORIGIN` | server | API port and allowed web origin |
| `NEXT_PUBLIC_API_URL` | web | API base URL |

Demo logins after `npm run seed`: `demo.farmer@agropilot.test` / `demo-password-1`
(also `demo.officer@agropilot.test`, role EXTENSION_OFFICER, can call `GET /api/expert/escalations`).

## Photo and video reporting
The report page has four actions: **Take Photo**, **Upload Photo**, **Record Video**, **Upload Video**.
- **Phones:** Take Photo / Record Video use `<input capture="environment">`, which opens the native camera app on Android and iOS. Upload buttons open the gallery. Several photos can be picked at once.
- **Computers:** Take Photo opens the webcam (needs HTTPS or localhost and permission); if that is unavailable it falls back to the file picker. Record Video lets you pick a video file.
- **Limits:** 6 photos (10 MB each) and 2 videos (100 MB, 30 seconds each) per report. Photos: JPG, PNG, WebP, HEIC. Videos: MP4, MOV, WebM, 3GP. Checked in the browser and again on the server, which reads the file's real content (a text file renamed `.jpg` is rejected) and measures video length with ffmpeg.
- **Upload:** each file uploads as soon as it is chosen, with a progress bar, Retry and Remove. Large photos are shrunk in the browser first. Unsent uploads are deleted after 24 hours.
- **AI:** videos are never sent as video. Up to 8 evenly spaced frames are extracted with ffmpeg and sent to Gemini together with the photos, each labelled. Temporary frames are deleted after the request. A video-only report works. If a video cannot be read, the agent is told and says so.
- **Crop name:** free-text field with suggestions. The farmer's exact text is saved; it is also fuzzy-matched to knowledge-base crops (e.g. "corn" gives maize) only to improve retrieval. Crops with no knowledge-base entry are still accepted, and the agent says it has no guidance and refers to an extension officer.
- **Location:** state, LGA (Kwara's 16 LGAs are suggested), community. GPS is optional and only used for weather.
- **Duplicate protection:** every report carries a key, so a double tap or a retry returns the same case.
- **Private media:** files live in `server/uploads/<userId>/`, are listed in a `Media` table, and are served only to their owner or through a 15-minute signed link (so `<video>` can stream and seek).

`ffmpeg-static` ships the ffmpeg binary, so nothing else needs installing.

## Testing
```bash
cd server
EXPOSE_RESET_LINK=true npm run dev      # PowerShell: $env:EXPOSE_RESET_LINK='true'; npm run dev
npm run test:smoke                      # second terminal; needs the API running
```
`npm run test:live` sends four real reports (photos + video, video-only with a custom crop, a blurry photo, text-only) through the running server to **real Gemini** and prints what was saved. It uses real CC0 photos from Wikimedia Commons; see `server/test-assets/README.md`. The test videos are slideshows built from those photos, not real field footage.
`npx tsx src/inspect.ts --clean` removes leftover test users and their files.

`test:smoke` runs 80+ checks against the live API and database (it never calls Gemini): registration and validation,
profile update, password reset (hashed, single-use, no email enumeration), **farmer A cannot read/update/complete farmer B's
cases, reminders or images**, progress updates, status transitions, automatic escalation rules, reminder scheduling,
dashboard counts, and live weather (it passes only with real Open-Meteo data or an honest error). It creates and deletes its own test users.
Also run `npm run typecheck` in `server/` and `npx tsc --noEmit` in `web/`.

Scenarios that need a live Gemini call (clear photo, unclear photo, follow-up questions, structured plan) must be tried by hand
in the UI: see the demo script below. They depend on model behaviour, so they are not automated.

## Deployment (suggested)
- **API (Railway/Render):** switch `provider` in `server/prisma/schema.prisma` to `postgresql`, set `DATABASE_URL`, `JWT_SECRET`, `GEMINI_API_KEY`, `WEB_ORIGIN`
  (your Vercel URL), run `npx prisma db push`, start with `npm start`. Uploads are on local disk: attach a persistent volume or move to Cloudinary/S3 first.
  Keep `EXPOSE_RESET_LINK="false"`.
- **Web (Vercel):** root `web/`, env `NEXT_PUBLIC_API_URL` = your API URL.

## Architecture notes
- Tools live in `server/src/tools.ts` (declarations + implementations); weather in `weather.ts`; progress/escalation rules in `cases.ts`.
- Deterministic safety net: a `WORSE` update, or two `NOT_IMPROVED` in a row, escalates to an expert without relying on the model.
- Poultry-ready: `Farm.kind` and `FarmCase.domain` default to `CROP`. A poultry module adds new tools, knowledge entries and models; no rewrite needed.
- Revenue (freemium, cooperative, supplier referrals) is not implemented; supplier referrals must never influence recommendations.

## Honest status
- **Real:** auth (register, login, password reset), full farmer profile, dashboard with live DB counts and live weather, uploads (private per user), agent loop with Gemini function calling, keyword retrieval, case saving, case history with progress updates and follow-up photos, status tracking (active / improving / unresolved / escalated / resolved), in-app reminders with a due-badge, escalation records.
- **Password reset caveat:** no email/SMS provider is connected. The reset link is printed in the server console (and returned to the browser only when `EXPOSE_RESET_LINK=true`).
- **Database:** SQLite for the demo, not PostgreSQL yet (the schema is portable; see Deployment). Models `Crop`, `CropReport`, `CropAssessment`, `Recommendation` from the brief are folded into `FarmCase` (JSON fields) to keep the MVP simple.
- **Media limits:** real phone camera apps and real field video have not been tested (headless Chrome and ffmpeg-built clips were used). HEIC photos from iPhones are sent to Gemini unchanged (up to 5 MB), cannot be previewed in most browsers, and are not shrunk. Video is analysed as still frames, so motion such as insects moving is only seen if a frame catches it. Uploads are on local disk; use a persistent volume or object storage when deploying.
- **Language:** the preference is stored, but advice is English only.
- **Weather:** current conditions (temperature, humidity) plus a 7-day forecast and simple threshold warnings. Device GPS is not used; location is the text the farmer enters.
- **Starter content:** `server/data/knowledge.json` has 10 short summaries written from general knowledge and labelled `starter-summary-unverified`. Replace/verify them against IITA, FAO and NAERLS documents before real use. They contain no pesticide products or doses on purpose.
- **Not implemented:** voice input, SMS/WhatsApp/email notifications, embeddings/vector DB, expert review UI (the API list exists), Cloudinary (photos are stored on the server disk), admin screens, payments/subscriptions, poultry module (the agent's tool list is the extension point), shadcn/ui (plain Tailwind components are used).
- **Limits:** the knowledge base covers cassava, maize, yam and two general topics only. Tomato, rice, pepper and onion are selectable, but the agent will say the knowledge base has nothing and recommend an expert until entries are added.
- **Costs:** `server/data/prices.json` is empty, so costs show "cannot be verified". Add dated entries to enable it:
  `[{"item":"Urea fertiliser","unit":"50kg bag","unitPriceNGN":0,"date":"YYYY-MM-DD","source":"Where you got it"}]` (use real values).
- Not yet tested end-to-end with a live Gemini key; test your demo photo before presenting.

## Hackathon demo script
1. Log in as the demo farmer. 2. Report a problem: cassava, a leaf photo with yellow patches, "yellow patches and curled leaves, started 2 weeks ago".
3. Answer the agent's follow-up question. 4. Show the tool chips (retrieval, weather, save, follow-up).
5. Open the case: causes with uncertainty, steps, sources, weather (with source and time), cost "cannot be verified".
6. Back on the dashboard, show the reminder and mark it done. Say clearly that the AI is live, the knowledge base is a starter set, and nothing is faked.
