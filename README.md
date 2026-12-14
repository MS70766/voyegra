# Voyegra — Full-Stack AI Travel & Heritage Platform

Voyegra is a polyglot travel discovery, booking, and heritage intelligence platform combining a React/Vite frontend, an Express/Prisma/PostgreSQL transactional API, and a Python FastAPI/Gemini RAG engine backed by MongoDB.

## Architecture

1. **`apps/web` (React 19, Vite, Tailwind CSS, Leaflet):**
   - Flight comparison & hotel catalog in INR (`₹`) with hosted MockGateway checkout.
   - Local guide discovery, time-slot reservation, and cancellation.
   - Interactive world map powered by Esri tiles and MongoDB heritage markers with PostgreSQL saved pins.
   - Immutable PostgreSQL booking ledger (`/booking-history`) with audit-safe status transitions (`PENDING`, `CONFIRMED`, `CANCELED`, `FAILED`).
2. **`apps/api-core` (Node.js, Express 5, Prisma, PostgreSQL, Mongoose):**
   - HTTP-only JWT authentication with login audit logs.
   - Lock-free Compare-And-Swap (`updateMany`) guide slot reservations.
   - MockGateway checkout session initialization, verification, and cancellation.
3. **`apps/ai-engine` (Python, FastAPI, Google GenAI, MongoDB):**
   - Intent-routed concierge (`/ask`) separating flight catalog queries, hotel queries, and cosine-similarity RAG over embedded Indian heritage records (`upsc_knowledge`).
   - 10-step preference quiz engine (`/recommend-quiz`) and day-by-day itinerary generator (`/plan-itinerary`).

## Local Setup

1. Copy `.env.example` to `.env` in `apps/api-core` and `apps/ai-engine` and populate your PostgreSQL, MongoDB Atlas, Gemini API, and MockGateway keys.
2. Install dependencies:
   - `pnpm install` (root / `apps/web` and `apps/api-core`)
   - `cd apps/ai-engine && python -m venv venv && .\venv\Scripts\pip install -r requirements.txt`
3. Start all three services:
   - `apps/api-core`: `node --watch src/index.js` (port `5000`)
   - `apps/ai-engine`: `.\venv\Scripts\python.exe -m uvicorn app.main:app --port 8000 --reload` (port `8000`)
   - `apps/web`: `pnpm dev` (port `5173`)

## Vercel Deployment (3-Project Monorepo Setup)

Import this GitHub repository into Vercel three times with different Root Directories:
1. **`voyegra-api`** (`Root Directory: apps/api-core`) — Add `apps/api-core/.env` variables.
2. **`voyegra-ai`** (`Root Directory: apps/ai-engine`) — Add `apps/ai-engine/.env` variables.
3. **`voyegra-web`** (`Root Directory: apps/web`) — Update the two backend URLs in `apps/web/vercel.json` to match your deployed `voyegra-api` and `voyegra-ai` domains, then set `FRONTEND_URL` on both backend projects to your `voyegra-web` URL.