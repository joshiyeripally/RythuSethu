# RythuSetu AI — Bridging Farmers to Their Benefits

**Domain:** AI for Agriculture & Sustainability  
**Problem Statement:** *The Benefits Farmers Never Claim*

RythuSetu AI is a full-stack agricultural government-benefits discovery platform that helps farmers discover eligible central and state government schemes, understand deterministic eligibility rules transparently, prepare personalized document checklists, and get farmer-friendly explanations in **English** and **తెలుగు (Telugu)**.

---

## Core Principles

1. **Deterministic & Transparent Eligibility:** Eligibility (`ELIGIBLE`, `POSSIBLY ELIGIBLE`, `NOT ELIGIBLE`) is evaluated strictly by rule-based logic in `src/eligibility/engine.js` — never invented or overridden by AI.
2. **Honest Handling of Unknowns:** Missing farmer data or state/seasonal checks are never marked as failed conditions; they are clearly classified as `POSSIBLY ELIGIBLE` with the exact missing/pending items listed.
3. **Grounded Server-Side Gemini AI:** Google's Gemini API is called exclusively from the Express backend (`server/index.js`) using only verified scheme records and the farmer's deterministic evaluation. `GEMINI_API_KEY` is never exposed to frontend code.
4. **Demo Authentication & Local Data:** Sign-in uses a clearly labeled demo OTP (`123456`); no SMS or phone verification occurs. Profiles, saved schemes, and progress are stored only in the current browser's local storage.

---

## Tech Stack

- **Frontend:** React 19, Vite, React Router, Tailwind CSS v4, Lucide Icons
- **Backend:** Node.js, Express (serves `/api/ai/explain`, `/api/ai/chat`, `/api/health`, and production `dist/`)
- **Auth & Data:** Demo OTP (+91 number format) and browser local storage; no Firebase services
- **AI:** Google Gemini API (`gemini-3.5-flash-lite` default, server-side)
- **Testing:** Vitest

---

## Project Structure

```text
RythuSethu/
├── server/
│   └── index.js                 # Express server & server-side Gemini AI endpoints
├── src/
│   ├── components/              # Navbar, StatusBadge, ProtectedRoute
│   ├── context/                 # AuthContext, LanguageContext, SchemesContext
│   ├── data/                    # Verified schemes (schemes.js), Indian locations, demo profiles
│   ├── eligibility/             # Deterministic rule engine + Vitest unit tests
│   ├── i18n/                    # English & Telugu UI translations
│   ├── layouts/                 # MainLayout with responsive navigation & footer
│   ├── pages/                   # Landing, Login, Wizard, Dashboard, Schemes, Details, Checklist, AI Assistant, Saved, Profile, Settings, Admin
│   └── services/                # Local browser storage & AI client API services
├── .env.example                 # Required environment variable template
└── package.json
```

---

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Fill in the variables:

| Variable | Scope | Description |
| --- | --- | --- |
| `VITE_ADMIN_PHONES` | Frontend | Optional comma-separated demo admin phone numbers (e.g., `+919999999999`) |
| `PORT` | Server | Backend Express port (default `5000`) |
| `GEMINI_API_KEY` | Server Only | Google AI Studio Gemini API Key (never prefix with `VITE_`) |
| `GEMINI_MODEL` | Server Only | Gemini model name (default `gemini-3.5-flash-lite`) |

### 3. Configure Gemini AI

1. Generate an API key from [Google AI Studio](https://aistudio.google.com/).
2. Add `GEMINI_API_KEY=your_key_here` to `.env`.
3. Restart the backend server (`npm run dev`). Verify at `http://localhost:5000/api/health` that `"geminiConfigured": true`.

---

## Running Locally

Start both the Express API server (`http://localhost:5000`) and the Vite frontend (`http://localhost:5173`):

```bash
npm run dev
```

Run tests and production build:

```bash
npm test
npm run build
npm start
```

---

## Included Demo Test Profiles

On the `/login` page, demo OTP sign-in (`123456`; no SMS is sent and the phone number is not verified) and 5 sample farmer test cases are available:

1. **AP Small Landowner** — Eligible for multiple central & AP schemes (`PM-KISAN`, `APMIP`, `Soil Health Card`, etc.).
2. **Missing Information Farmer** — Missing tax/govt declarations trigger `POSSIBLY ELIGIBLE` rather than false rejection.
3. **Senior Tax-Paying Farmer (Age 63)** — Excluded by `PM-KISAN` tax rule, `Rythu Bima` (max age 59), and `PM-KMY` (max age 40 & max 2 ha).
4. **Tenant / Leased Farmer (AP)** — Excluded from landowner-only `PM-KISAN`, guided toward tenant-inclusive schemes (`PMFBY`, `AP Annadata Sukhibhava` with CCRC).
5. **Karnataka Farmer** — Excluded from AP/Telangana state schemes while retaining central scheme eligibility.
