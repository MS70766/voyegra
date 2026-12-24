# Voyagera

Voyagera is a full-stack travel planning, booking, and heritage-guide web platform structured as a polyglot monorepo. It integrates a React single-page application, a Node.js/Express core API backed by MongoDB and PostgreSQL (via Prisma), and a Python/FastAPI service for heritage Q&A, itinerary planning, destination recommendations, and neural voice narration.

## Live Deployments

- **Web Frontend:** https://voyegra-zx6y.vercel.app/
- **Core API (Express):** https://voyegra.vercel.app/api/health
- **AI Engine (FastAPI):** https://voyegra-mqho.vercel.app/health
- **Source Repository:** https://github.com/MS70766/voyegra

In production, the web application routes backend requests through Vercel rewrites using `/api` (`VITE_API_BASE`) and `/ai` (`VITE_AI_BASE`).

## Architecture Overview

The repository separates client presentation, transactional API logic, and AI/speech processing into three independently deployable applications:

| Directory | Runtime and Primary Stack | Responsibilities | Hosting |
| --- | --- | --- | --- |
| `apps/web` | React 18, Vite 7, Tailwind CSS, React Router, Leaflet | User interface, client routing, client-side caching, interactive maps, audio playback | Vercel |
| `apps/api-core` | Node.js, Express, MongoDB, PostgreSQL (Prisma) | Health checks, catalog endpoints, guide listings, authentication rate limiting, checkout and booking history | Vercel |
| `apps/ai-engine` | Python, FastAPI, Uvicorn, Pydantic, PyMongo, `google-genai`, `edge-tts` | Verified heritage archive retrieval, quiz-based destination recommendations, itinerary generation, neural MP3 narration | Vercel |

Dual-database persistence separates catalog and heritage document storage (MongoDB) from relational guide, user, and booking records (PostgreSQL managed through Prisma schema generation).

## Core Features

- **Heritage Guide Assistant (`/book-guide`):** Queries a curated heritage archive stored in MongoDB through `POST /ask`. Supports two output formats (`points` and `storyline`), destination quick-select chips populated from `GET /monuments`, browser speech-to-text input via the Web Speech API, and live human guide browsing/booking alongside the assistant.
- **Neural Storyteller Narration (`POST /speak`):** Converts retrieved heritage answers into natural spoken MP3 audio (`audio/mpeg`) using `edge-tts`. When `storyMode` is enabled, Google Gemini rewrites verified source notes into an 85-to-125-word spoken narration without adding external facts, then passes the sanitized script to Microsoft Edge neural Indian-English voices (`en-IN-NeerjaExpressiveNeural` for expressive narration and `en-IN-NeerjaNeural` as a calmer voice option and automatic fallback).
- **Accommodation Search and Booking (`/accommodation`):** Displays hotels fetched from the backend catalog with location search, image carousel navigation, `localStorage` fallback caching with a 24-hour TTL and payload sanitization, and checkout integration.
- **Flights Module (`/flights`):** Lists flight options mapped from MongoDB with filtering, sorting, per-class fare breakdowns (Economy, Business, First), checkout integration, INR formatting via `formatINR` (`Intl.NumberFormat('en-IN')`), client-side flight bookmarking (`localStorage`), and side-by-side comparison across up to three selected flights.
- **Destination Recommendations and Planning:** Includes a multi-step preference quiz backed by `POST /recommend-quiz` (with a continent-indexed fallback catalog if model output fails), itinerary planning via `POST /plan-itinerary`, interactive Leaflet maps (`RealWorldMap.jsx`, `/interactive-maps`, `/location`), route planning, and informational travel guides.
- **Authentication and Account Views:** Provides sign-in, sign-up, password recovery, profile, and booking history views with token storage in `apiClient.js` and credentialed requests.

## Engineering and Reliability Design

### Client Networking and Caching (`apps/web/src/lib/apiClient.js`)

- **In-memory cache and request deduplication:** Caches cacheable `GET` responses (`/catalog/*`, `/guides`, `/monuments`) in memory for 5 minutes and deduplicates concurrent in-flight `GET` requests to the same URL.
- **Persistent stale-while-revalidate fallback:** Stores cacheable `GET` payloads in `localStorage` for up to 24 hours so transient network outages or offline states degrade gracefully to prior cached results.
- **Retry and timeout handling:** Applies a 28-second default request timeout via `AbortController`, performs a single retry (650 ms delay) strictly on idempotent `GET` requests for network, timeout, or transient HTTP errors (`429`, `502`, `503`, `504`), and sanitizes non-JSON error responses such as gateway HTML pages.
- **Cache invalidation:** Automatically clears matching in-memory and persistent cache entries after mutating requests to `/guides` or `/catalog`.

### Speech Synthesis Pipeline (`apps/ai-engine/app/main.py`)

- **Fact-grounded text sanitization:** Strips fenced code blocks, HTML tags, URLs, and markdown syntax, and expands abbreviations (`sq. km`, `km`, century notation, `e.g.`, `i.e.`, `etc.`) prior to synthesis.
- **Bounded LRU audio cache:** Stores generated MP3 payloads in an in-memory `OrderedDict` keyed by SHA-256 hash of voice, city, mode, and input text, bounded by both entry count (24 items) and memory footprint (8 MB). Responses expose `X-Voice-Cache` and `X-Voice-Used` headers.
- **Timeout budgeting and client cancellation:** Enforces an 8-second timeout on narration rewriting and a 14-second timeout on TTS generation. The frontend cancels superseded requests with `AbortController`, caches up to 10 audio blobs in memory, and hides narration controls on error or status messages.

### Backend Resilience and Fault Isolation

- **Express API (`apps/api-core/src/index.js`):** Configures credentialed CORS using a comma-separated `FRONTEND_URL` allowlist, applies authentication rate limiting (`15` requests per 60-second window) with current timestamps, and serves `GET /api/health` with `Cache-Control: no-store` returning HTTP `503` when MongoDB is unreachable.
- **UI error isolation (`apps/web/src/components/ErrorBoundary.jsx`):** Wraps the application shell and route tree (resetting automatically on pathname change) so runtime exceptions display a recovery interface rather than a blank screen.
- **Input validation:** Enforces non-blank text checks on `SpeakRequest` via Pydantic `field_validator` and validates incoming catalog/guide cache shapes on the client.

## Repository Structure

```text
voyegra/
├── apps/
│   ├── web/
│   │   ├── index.html
│   │   ├── package.json
│   │   └── src/
│   │       ├── App.jsx
│   │       ├── global.css
│   │       ├── components/
│   │       │   ├── ErrorBoundary.jsx
│   │       │   ├── GuidePaymentForm.jsx
│   │       │   ├── HotelBookingPayment.jsx
│   │       │   ├── RealWorldMap.jsx
│   │       │   ├── VoyageraChatbot.jsx
│   │       │   ├── VoyageraFooter.jsx
│   │       │   ├── VoyageraHeroSlideshow.jsx
│   │       │   ├── VoyageraNavbar.jsx
│   │       │   ├── VoyageraVisitorPath.jsx
│   │       │   └── ui/
│   │       ├── lib/
│   │       │   ├── apiClient.js
│   │       │   ├── currency.js
│   │       │   └── demo-storage.js
│   │       └── pages/
│   │           ├── Accommodation.jsx
│   │           ├── AIRecommendations.jsx
│   │           ├── BookGuide.jsx
│   │           ├── BookingHistory.jsx
│   │           ├── Destinations.jsx
│   │           ├── Flights.jsx
│   │           ├── InteractiveMaps.jsx
│   │           ├── Location.jsx
│   │           ├── Profile.jsx
│   │           ├── RoutePlanning.jsx
│   │           ├── SignIn.jsx
│   │           ├── SignUp.jsx
│   │           └── (additional informational and legal pages)
│   ├── api-core/
│   │   ├── package.json
│   │   └── src/
│   │       ├── index.js
│   │       ├── config/
│   │       │   └── db.js
│   │       └── routes/
│   │           ├── catalog.routes.js
│   │           └── checkout.routes.js
│   └── ai-engine/
│       ├── requirements.txt
│       └── app/
│           └── main.py
└── README.md
```

## API Endpoints

### Core API (`apps/api-core`, served under `/api`)

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Verifies MongoDB connectivity; returns `200` when healthy or `503` when degraded |
| `GET` | `/api/guides?limit=50` | Lists guide records from PostgreSQL |
| `GET` | `/api/checkout/my-bookings?type=GUIDE` | Retrieves authenticated user bookings filtered by type |
| `*` | `/api/catalog/*` | Catalog routes for flights and accommodations |
| `*` | `/api/checkout/*` | Booking and checkout endpoints |

### AI Engine (`apps/ai-engine`, proxied under `/ai`)

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/health` | Returns service health status |
| `GET` | `/monuments` | Lists monuments from MongoDB for heritage city lookup |
| `POST` | `/ask` | Answers heritage queries with `points` or `storyline` formatting |
| `POST` | `/plan-itinerary` | Generates structured trip itineraries |
| `POST` | `/recommend-quiz` | Produces up to three destination recommendations from quiz preferences |
| `POST` | `/speak` | Synthesizes neural MP3 narration (`audio/mpeg`) with LRU caching |

## Local Development Setup

### Prerequisites

- Node.js (LTS recommended) and `pnpm`
- Python 3.10+ with `venv`
- Accessible MongoDB and PostgreSQL instances, plus a Google Gemini API key

### Environment Configuration

Configure `.env` files in each workspace using the variable names referenced by that service:

- **`apps/web`:** `VITE_API_BASE` (defaults to `/api`), `VITE_AI_BASE` (defaults to `/ai`)
- **`apps/api-core`:** `FRONTEND_URL` (single origin or comma-separated list; defaults to `http://localhost:5173`), plus the MongoDB and PostgreSQL connection variables expected by `src/config/db.js` and Prisma
- **`apps/ai-engine`:** `FRONTEND_URL` (defaults to `http://localhost:5173`), `PORT` (defaults to `8000`), optional `UVICORN_RELOAD` (`false` by default), plus MongoDB and Gemini API credentials

### 1. Web Frontend (`apps/web`)

```bash
cd apps/web
pnpm install
pnpm dev
```

Production build commands:

```bash
pnpm build:web   # Outputs static SPA bundle to dist/spa
pnpm build       # Runs build:web and build:api
pnpm start       # Runs node dist/api/node-build.mjs
```

### 2. Core API (`apps/api-core`)

```bash
cd apps/api-core
npm install      # Runs postinstall: prisma generate
npm run build    # Regenerates Prisma client
node src/index.js
```

### 3. AI Engine (`apps/ai-engine`)

```bash
cd apps/ai-engine
python -m venv venv
# Windows PowerShell:
.\venv\Scripts\Activate.ps1
# macOS/Linux:
# source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

## Verification and Testing

- **Frontend unit test runner:** `pnpm test` in `apps/web` (`vitest --run`)
- **Frontend formatting:** `pnpm format.fix` in `apps/web` (`prettier --write .`)
- **Core API syntax check:** `node --check apps/api-core/src/index.js`
- **AI Engine bytecode compile check:** `python -m py_compile apps/ai-engine/app/main.py`

## Known Limitations and Planned Improvements

- **Unofficial TTS upstream:** `edge-tts` communicates with Microsoft Edge's online read-aloud service rather than a billed API with an SLA. Production deployments requiring guaranteed uptime should migrate synthesis to a managed TTS provider.
- **Cross-region deployment latency:** Observed `X-Vercel-Id` headers show edge routing through `bom1` (Mumbai) while the Python function executes in `iad1` (US East). Co-locating compute regions with the primary database region is expected to lower API latency.
- **Currency migration completeness:** Primary flight listings and checkout totals are moving to `formatINR`, while legacy fallback flight objects, `AIRecommendations.jsx`, `Destinations.jsx`, `RoutePlanning.jsx`, and `TravelInsurance.jsx` still contain USD-denominated static values or an approximate fixed conversion factor (`82`).
- **Automated test coverage:** Vitest is configured in `apps/web`, while `apps/api-core` and `apps/ai-engine` currently lack automated test suites.
- **Module size and cleanup:** `apps/ai-engine/app/main.py` (~1,200 lines) and `apps/web/src/pages/BookGuide.jsx` (~1,150 lines) are candidates for decomposition into smaller modules, and several unused starter components remain under `apps/web/src/components/`.
- **Licensing:** No `LICENSE` file is currently included in the repository.
