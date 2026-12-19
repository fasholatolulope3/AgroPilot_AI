# 🌱 FarmIQ — Agentic AI for Smarter Farming

**Smarter Farming. Better Decisions. Stronger Harvests.**

FarmIQ is an AI-powered agricultural decision-support platform designed to help smallholder farmers identify crop problems, understand potential diseases, access agricultural knowledge, monitor weather conditions, and make better-informed farming decisions.

Built with **Google Gemini, AI-powered image analysis, and agentic tool calling**, FarmIQ goes beyond answering agricultural questions. It investigates reported crop problems, asks follow-up questions, retrieves relevant agricultural information, checks live weather conditions, saves farm cases, schedules follow-ups, and escalates unresolved problems to agricultural experts.

Initially focused on farmers in **Kwara State, Nigeria**, FarmIQ is designed to expand across Nigeria and other African agricultural communities.

---

## ✨ Key Features

### 🤖 1. Agentic AI Agricultural Assistant

FarmIQ uses Google Gemini to power an agricultural AI agent that can reason through reported farming problems and use specialized tools to support its responses.

The agent can:

- Understand farmers' descriptions of crop problems.
- Analyse uploaded crop photographs.
- Ask follow-up questions when additional information is needed.
- Retrieve relevant agricultural knowledge.
- Access live weather information.
- Estimate farming costs using verified price data.
- Save agricultural cases.
- Schedule follow-up reminders.
- Escalate unresolved problems to agricultural experts.

The application displays tool execution results, including successful and failed operations, to provide greater transparency into the agent's workflow.

### 📸 2. AI-Powered Crop Problem Identification

Farmers can submit crop problems using photographs, descriptions, or videos.

FarmIQ uses Gemini's multimodal capabilities to analyse available visual evidence and provide AI-assisted assessments.

Capabilities include:

- Crop problem identification.
- Potential disease assessment.
- Visible symptom analysis.
- Possible causes.
- Recommended next steps.
- Agricultural knowledge references.
- Expert escalation when confidence or available evidence is insufficient.

AI-generated diagnoses are assessments, not guaranteed scientific confirmations.

### 🎥 3. Photo and Video Reporting

Farmers can report crop problems using four reporting options:

| Feature | Description |
|---|---|
| Take Photo | Capture images using a mobile device camera. |
| Upload Photo | Select existing photographs. |
| Record Video | Capture video using a supported device. |
| Upload Video | Submit existing video recordings. |

**Supported media formats**

- Images: JPG, PNG, WebP, HEIC.
- Videos: MP4, MOV, WebM, 3GP.

**Upload limits**

- Maximum 6 photographs per report.
- Maximum 10 MB per photograph.
- Maximum 2 videos per report.
- Maximum 100 MB per video.
- Maximum 30 seconds per video.

Additional capabilities:

- Upload progress indicators.
- Retry failed uploads.
- Remove selected media.
- Automatic browser-side image compression where supported.
- Server-side file validation.
- Private media storage.
- Automatic cleanup of unsent uploads after 24 hours.

**How video analysis works**

Videos are not sent directly to Gemini as video input. Instead, FarmIQ uses FFmpeg to extract up to 8 evenly spaced frames. These frames are submitted to Gemini alongside uploaded photographs for visual assessment.

Temporary extracted frames are deleted after processing.

### 🧠 4. Agricultural Knowledge Retrieval (RAG)

FarmIQ combines Gemini with a structured agricultural knowledge source to provide more context-aware recommendations.

The current knowledge retrieval system uses:

`server/data/knowledge.json`

The agent invokes `retrieveAgriculturalKnowledge` to find relevant information based on the reported crop and symptoms.

Current knowledge coverage includes:

- Cassava.
- Maize.
- Yam.
- General agricultural topics.

Crop names are matched using fuzzy matching to improve knowledge retrieval. For example, a farmer entering "corn" can be matched to "maize".

Crops without corresponding knowledge entries are still accepted. The agent communicates when relevant guidance is unavailable and recommends seeking assistance from an agricultural extension officer.

The current knowledge entries are starter summaries and require verification against authoritative agricultural sources before production use.

### 🌦️ 5. Live Weather Intelligence

FarmIQ integrates with **Open-Meteo** to retrieve weather information without requiring an API key.

Weather capabilities include:

- Current temperature.
- Humidity.
- Seven-day weather forecast.
- Basic weather-related warnings.
- Location-based agricultural context.

Farmers provide their state, Local Government Area and community. Kwara State's 16 LGAs are available as location suggestions.

Optional GPS information is used for weather requests where provided.

Weather information is presented as supporting context for agricultural decisions, not as a guarantee of future conditions.

### 💰 6. Farm Cost Estimation

FarmIQ includes an agricultural cost estimation tool designed to provide information about farming expenses using verified price records.

The tool:

`estimateFarmCost`

Uses:

`server/data/prices.json`

Price records contain:

- Item name.
- Unit.
- Price in Nigerian Naira.
- Date recorded.
- Source of the price.

FarmIQ does not invent market prices. When a verified price is unavailable, the system returns an honest message indicating that the cost cannot currently be verified.

### 📋 7. Farm Case Management

Farmers can create and manage agricultural cases.

Implemented capabilities include:

- Case creation.
- Case history.
- Crop problem descriptions.
- AI assessments.
- Recommendations.
- Follow-up photographs.
- Progress updates.
- Case status tracking.
- Automatic escalation rules.
- In-app reminders.

Supported case statuses:

- Active.
- Improving.
- Unresolved.
- Escalated.
- Resolved.

**Automatic escalation**

FarmIQ includes deterministic escalation rules that do not depend entirely on the AI model.

For example:
- A farmer reporting that the condition is getting worse triggers escalation.
- Two consecutive reports indicating no improvement trigger escalation.

This provides an additional safety mechanism when a reported crop problem is not improving.

### 👨‍🌾 8. Farmer and Extension Officer Support

FarmIQ supports different user roles.

**Farmers**
- Register and authenticate.
- Manage their profiles.
- Submit crop reports.
- View their agricultural cases.
- Update case progress.
- Receive in-app reminders.

**Agricultural Extension Officers**
- Access the expert escalation API.
- Receive escalated agricultural cases through the available API functionality.

An administrative expert-review interface is not yet implemented.

---

## 🛠️ Technology Stack

FarmIQ uses a modern TypeScript-based architecture.

| Layer | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js, TypeScript |
| AI Model | Google Gemini API |
| AI Integration | Gemini function calling / tool calling |
| Database | SQLite |
| ORM | Prisma |
| Authentication | JWT |
| Weather | Open-Meteo API |
| Image Processing | Browser-side image processing |
| Video Processing | FFmpeg |
| Media Storage | Local server storage |
| Testing | TypeScript, smoke tests, live AI tests |

### Project Structure

```text
FarmIQ/
│
├── server/
│   ├── prisma/
│   │   └── schema.prisma
│   │
│   ├── data/
│   │   ├── knowledge.json
│   │   └── prices.json
│   │
│   ├── src/
│   │   ├── tools.ts
│   │   ├── weather.ts
│   │   ├── cases.ts
│   │   ├── inspect.ts
│   │   └── ...
│   │
│   ├── uploads/
│   ├── test-assets/
│   ├── .env.example
│   └── package.json
│
├── web/
│   ├── app/
│   ├── components/
│   ├── public/
│   ├── .env.local.example
│   └── package.json
│
└── README.md
```

---

## ⚙️ Getting Started

### Prerequisites

Before running FarmIQ locally, install:

- Node.js 20 or later.
- npm.
- Git.
- A Google Gemini API key.

### 1. Clone the repository

```bash
git clone YOUR_PUBLIC_GITHUB_REPOSITORY_URL
cd FarmIQ
```

### 2. Configure the backend

Navigate to the server directory:

```bash
cd server
```

Create your environment file:

```bash
cp .env.example .env
```

On Windows Command Prompt:

```cmd
copy .env.example .env
```

Configure the required environment variables.

### 3. Backend environment variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | SQLite database connection. |
| `JWT_SECRET` | Secret used to sign authentication tokens. |
| `GEMINI_API_KEY` | Google Gemini API authentication key. |
| `GEMINI_MODEL` | Gemini model used by the AI agent. |
| `EXPOSE_RESET_LINK` | Enables demo password-reset link exposure. |
| `PORT` | Backend server port. |
| `WEB_ORIGIN` | Allowed frontend origin for CORS. |

Example configuration:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="replace-with-a-long-random-secret"
GEMINI_API_KEY="your-gemini-api-key"
GEMINI_MODEL="your-supported-gemini-model"
PORT=4000
WEB_ORIGIN="http://localhost:3000"
EXPOSE_RESET_LINK="false"
```

**Important:** Use a currently supported Gemini model identifier in `GEMINI_MODEL`. Never expose your Gemini API key in frontend code or commit your `.env` file.

Get a Gemini API key:

https://aistudio.google.com/apikey

### 4. Install backend dependencies

```bash
npm install
```

Generate the Prisma client:

```bash
npx prisma generate
```

Create the database:

```bash
npm run db:push
```

Optionally populate demo accounts:

```bash
npm run seed
```

Start the backend:

```bash
npm run dev
```

Backend runs at:

```text
http://localhost:4000
```

### 5. Configure the frontend

Open another terminal and navigate to the frontend:

```bash
cd web
```

Create the environment file:

```bash
cp .env.local.example .env.local
```

Configure the backend URL:

```env
NEXT_PUBLIC_API_URL="http://localhost:4000"
```

Install dependencies:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at:

```text
http://localhost:3000
```

You should now be able to access FarmIQ locally.

---

## 🔐 Authentication and Demo Accounts

FarmIQ includes:

- User registration.
- User login.
- JWT-based authentication.
- Farmer profile management.
- Password reset functionality.

After running the database seed command, the following development accounts are available:

| Role | Email | Password |
|---|---|---|
| Demo Farmer | `demo.farmer@agropilot.test` | `demo-password-1` |
| Extension Officer | `demo.officer@agropilot.test` | Seed-defined password |

The extension officer account has access to the escalation API:

```http
GET /api/expert/escalations
```

**Password reset limitation:** No email or SMS delivery provider is currently connected. Reset links are printed in the server console and are returned to the browser only when `EXPOSE_RESET_LINK=true`.

Demo accounts are for local development and testing only. Do not use these credentials in production.

---

## 🔒 Media Security and Validation

FarmIQ implements server-side media validation and access controls.

Media files are stored under:

```text
server/uploads/<userId>/
```

Uploaded files are:

- Associated with their respective users through a Media database table.
- Validated using their actual file content rather than relying exclusively on file extensions.
- Accessible only to their owners or through a time-limited signed link.
- Served using signed links with a 15-minute validity period.

Additional protections include:

- Duplicate report submission protection.
- File size validation.
- Image and video format validation.
- Ownership checks for media and agricultural cases.

The application uses local disk storage at present. Production deployments require persistent storage or an object-storage service.

---

## 🧪 Testing

FarmIQ includes automated smoke tests and live Gemini integration tests.

### 1. Run the smoke tests

Start the backend with reset-link exposure enabled for the relevant development test:

```bash
EXPOSE_RESET_LINK=true npm run dev
```

In another terminal:

```bash
npm run test:smoke
```

On Windows PowerShell:

```powershell
$env:EXPOSE_RESET_LINK="true"
npm run dev
```

The smoke test suite runs more than 80 checks against the live API and database without calling Gemini.

Coverage includes:

- Registration and input validation.
- Login and authentication.
- Profile updates.
- Password reset security.
- Case ownership and authorization.
- Reminder ownership.
- Media access restrictions.
- Case progress updates.
- Status transitions.
- Automatic escalation rules.
- Reminder scheduling.
- Dashboard counts.
- Live weather integration.

The tests create and delete their own test users.

### 2. Run live Gemini integration tests

```bash
npm run test:live
```

This test sends four real agricultural reports through the running server to Gemini:

1. Photo-based crop report with video.
2. Video-only report with a custom crop.
3. Blurry photograph.
4. Text-only report.

The test uses CC0 photographs from Wikimedia Commons.

Additional test assets and information:

```text
server/test-assets/README.md
```

The generated videos are slideshows built from the photographs, not actual field recordings.

Remove leftover test users and their files:

```bash
npx tsx src/inspect.ts --clean
```

### 3. Run TypeScript checks

Backend:

```bash
npm run typecheck
```

Frontend:

```bash
npx tsc --noEmit
```

### 4. Manual AI testing

Some scenarios depend on live Gemini model behaviour and must be tested manually through the application.

Recommended scenarios:

- Clear crop photograph.
- Unclear or blurry photograph.
- Follow-up questions.
- Structured agricultural recommendations.
- Knowledge retrieval.
- Weather tool execution.
- Successful case saving.
- Expert escalation.

---

## 🚀 Deployment

FarmIQ uses a separate frontend and backend deployment architecture.

### Frontend — Vercel

Deploy the `web/` directory using Vercel.

Configure:

```env
NEXT_PUBLIC_API_URL=https://your-backend-domain.com
```

Replace the example URL with the actual deployed API address.

### Backend — Railway or Render

Deploy the `server/` directory using Railway or Render.

Configure:

```env
DATABASE_URL=your-production-database-url
JWT_SECRET=your-production-secret
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=your-supported-gemini-model
WEB_ORIGIN=https://your-frontend-domain.com
PORT=4000
EXPOSE_RESET_LINK=false
```

**Production deployment considerations:**

1. Switch the Prisma database provider from SQLite to PostgreSQL.
2. Configure a production PostgreSQL database.
3. Generate and deploy the Prisma client.
4. Apply the database schema.
5. Configure the frontend origin correctly for CORS.
6. Configure persistent media storage or integrate Cloudinary, S3 or an equivalent object-storage service.
7. Keep API keys and secrets on the backend.
8. Use HTTPS.
9. Connect an email provider before enabling production password-reset workflows.

The current implementation stores uploads on local disk. Do not deploy it on an ephemeral filesystem without configuring persistent storage.

---

## 🏗️ Architecture and Agent Workflow

FarmIQ follows an agentic architecture in which Gemini can select and invoke specialized backend tools to complete agricultural tasks.

### Agent workflow

```mermaid
flowchart TD
    A[Farmer submits crop problem] --> B[Backend receives report]
    B --> C[Gemini AI Agent]
    C --> D{More information needed?}
    D -->|Yes| E[Ask follow-up questions]
    E --> C
    D -->|No| F[Select appropriate tools]
    F --> G[Assess crop problem]
    F --> H[Retrieve agricultural knowledge]
    F --> I[Get live weather]
    F --> J[Estimate farm cost]
    G --> K[Combine tool results]
    H --> K
    I --> K
    J --> K
    K --> L[Generate agricultural assessment]
    L --> M[Save farm case]
    M --> N[Schedule follow-up]
    N --> O{Requires expert attention?}
    O -->|Yes| P[Escalate to expert]
    O -->|No| Q[Display recommendations]
    P --> Q
```

### Available agent tools

The implementations are primarily located in:

```text
server/src/tools.ts
```

| Tool | Responsibility |
|---|---|
| `assessCropProblem` | Analyse crop photographs and reported symptoms. |
| `retrieveAgriculturalKnowledge` | Retrieve relevant agricultural knowledge. |
| `getWeatherInformation` | Retrieve live weather information. |
| `estimateFarmCost` | Calculate costs using verified price records. |
| `saveFarmCase` | Save the agricultural case. |
| `scheduleFollowUp` | Schedule a farmer follow-up. |
| `escalateToExpert` | Escalate cases requiring expert attention. |

Additional implementation files:

- `server/src/weather.ts` — Weather integration.
- `server/src/cases.ts` — Case management, progress and escalation rules.
- `server/src/tools.ts` — Agent tool definitions and implementations.

### Deterministic safety mechanisms

FarmIQ does not rely entirely on AI decisions for important case-management transitions.

Certain escalation conditions are handled deterministically by backend logic.

This includes worsening crop conditions and repeated reports of no improvement.

This approach helps make case management more predictable and reduces dependence on model-generated decisions.

---

## 🌍 Roadmap

FarmIQ is designed as an extensible agricultural intelligence platform.

Planned improvements include:

- [ ] Expanded agricultural knowledge base verified against authoritative sources.
- [ ] Multilingual agricultural recommendations.
- [ ] Voice input and spoken AI responses.
- [ ] SMS, WhatsApp and email notifications.
- [ ] Agricultural expert review dashboard.
- [ ] Cloud-based media storage.
- [ ] Vector search and embedding-based knowledge retrieval.
- [ ] Advanced farm management.
- [ ] Poultry farming assistance.
- [ ] Cooperative and organization accounts.
- [ ] Freemium subscriptions and premium plans.
- [ ] Paystack payment integration.
- [ ] Agricultural supplier marketplace.
- [ ] Expanded crop disease coverage.

### Extensible for poultry farming

The existing data model includes:

```text
Farm.kind
FarmCase.domain
```

Both currently default to `CROP`.

This provides an extension point for future agricultural domains, including poultry farming.

A future poultry module can introduce specialized knowledge, tools and data models without requiring a complete rewrite of the existing crop-focused agent.

---

## ⚠️ Current Implementation Status and Limitations

FarmIQ is an evolving MVP. The following distinctions are important.

### Implemented

- Registration and login.
- JWT authentication.
- Password reset workflow.
- Farmer profile management.
- Dashboard with database-backed counts.
- Live weather integration.
- Gemini-powered agent loop and function calling.
- Crop image analysis integration.
- Agricultural knowledge retrieval.
- Photo and video reporting.
- FFmpeg video-frame extraction.
- Private per-user media storage.
- Agricultural case creation and history.
- Progress updates and follow-up photographs.
- Case status management.
- In-app reminders.
- Deterministic escalation rules.
- Expert escalation API.
- Duplicate report protection.
- Automated smoke tests and live Gemini test suite.

### Partially implemented or limited

**Agricultural knowledge:** The current knowledge base contains 10 short starter summaries covering cassava, maize, yam and two general topics. These are labelled `starter-summary-unverified` and require verification against IITA, FAO and NAERLS resources.

**Crop coverage:** Tomato, rice, pepper and onion can be selected, but corresponding knowledge entries are not yet available. The agent should communicate this limitation and recommend expert assistance.

**Language:** Language preference is stored, but agricultural advice is currently English-only.

**Weather:** Current conditions, humidity, temperature and a seven-day forecast are supported. Location is based on information supplied by the farmer; automatic device GPS detection is not implemented.

**Farm costs:** `server/data/prices.json` is currently empty. Cost estimates therefore return an honest unavailable or unverified response.

**Password reset:** No email or SMS provider is connected. Reset links are exposed through the development workflow described above.

**Media storage:** Files are stored locally rather than in Cloudinary or another object-storage service.

**Video analysis:** Videos are analysed through extracted still frames. Motion-based events may be missed if they do not appear in the extracted frames.

**HEIC images:** HEIC photographs are sent to Gemini unchanged, subject to the existing size limit. Browser previews may not work, and browser-side compression is not applied to these files.

**Device testing:** Real mobile camera and field-video workflows have not been fully validated on physical devices. Development testing used browser tooling and generated video clips.

### Not yet implemented

- Voice input and spoken AI responses.
- SMS, WhatsApp and email notifications.
- Vector database and embedding-based retrieval.
- Expert review interface.
- Cloudinary integration.
- Dedicated administrative screens.
- Subscription management and real payments.
- Poultry farming module.
- Fully localized agricultural advice.

### Pricing data format

To enable verified cost estimates, add sourced and dated records to:

```text
server/data/prices.json
```

Example:

```json
[
  {
    "item": "Urea fertiliser",
    "unit": "50kg bag",
    "unitPriceNGN": 0,
    "date": "YYYY-MM-DD",
    "source": "Verified supplier or market source"
  }
]
```

Replace the example values with genuine, verified market information before using the data.

---

## 💡 Business Model and Future Sustainability

FarmIQ is designed with a potential freemium business model.

Planned revenue opportunities include:

- Free and premium farmer subscriptions.
- Agricultural cooperative subscriptions.
- NGO and enterprise partnerships.
- Agricultural expert consultations.
- Verified agricultural supplier referrals.

Subscription management, payment processing and monetization infrastructure are not yet implemented.

Any future supplier referral model must preserve the independence of agricultural recommendations. Commercial relationships must not influence crop diagnosis or recommended treatments.

---

## 🎬 Hackathon Demonstration Guide

The following scenario demonstrates the intended end-to-end agricultural assistance workflow.

### Demo scenario: Cassava leaf problem

**Step 1 — Farmer authentication**

Log in using the seeded demo farmer account.

**Step 2 — Submit a crop report**

Select cassava and upload a photograph showing yellow patches on the leaves.

Add the description:

"Yellow patches and curled leaves, started 2 weeks ago."

**Step 3 — AI investigation**

Allow FarmIQ's Gemini-powered agent to analyse the submitted information.

Answer any follow-up questions.

**Step 4 — Demonstrate agent tools**

Show the tool execution indicators for:

- Crop assessment.
- Agricultural knowledge retrieval.
- Weather information.
- Case saving.
- Follow-up scheduling.

**Step 5 — Review the assessment**

Open the saved case and demonstrate:

- Potential causes with appropriate uncertainty.
- Recommended next steps.
- Available agricultural knowledge.
- Weather information and source.
- Cost information, including the unavailable status when prices cannot be verified.

**Step 6 — Demonstrate case management**

Return to the dashboard, show the scheduled reminder and mark it as completed.

**Demonstration note:** Explain that Gemini provides live AI-powered assistance, while the current agricultural knowledge base is a limited starter collection that still requires verification.

Do not present unavailable features or simulated operations as completed functionality.

---

## 🤝 Contributing

Contributions, suggestions and feedback are welcome.

If you would like to improve FarmIQ:

1. Fork the repository.
2. Create a feature branch.
3. Implement your changes.
4. Run the relevant tests.
5. Submit a pull request with a clear explanation.

Please preserve existing security, data ownership and agricultural safety mechanisms.

---

## 🔐 Security

- Never commit API keys or environment files.
- Keep Gemini credentials on the backend.
- Use strong JWT secrets.
- Validate uploaded media.
- Preserve user-level access controls.
- Avoid exposing private agricultural reports.
- Use HTTPS in production.

For security concerns, please contact the project maintainers through the repository's appropriate private reporting channel.

---

## 📄 License

No open-source license has been specified yet. Unless a license is added to the repository, all rights remain with the respective copyright holder.

---

## 🌱 FarmIQ

**Smarter Farming. Better Decisions. Stronger Harvests.**

Building accessible agricultural intelligence for farmers across Africa.

