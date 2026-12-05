# AGRONOVA — The Intelligence Behind Every Harvest

AGRONOVA is an AI-powered agricultural intelligence and farm management platform built for Indian farmers, farm managers, and agricultural communities.

## Key Capabilities

- **Immersive Emerald Glassmorphic Dashboard**: Aerial farmland backdrop, collapsible 12-item navigation sidebar, global search, quick-action launcher, and responsive mobile drawer.
- **Farm Field Monitoring Visualization**: Interactive aerial plot overlay with field health scores, moisture markers, and floating field inspection popovers (explicitly labelled as a demonstration overlay when live satellite telemetry is not connected).
- **Field Health Overview & Soil Health Summary**: Transparent composite scoring from documented indicators plus manual/lab NPK & pH test logging with instant agronomic recommendations.
- **Weather Intelligence**: Configurable location with farming-specific advisories (irrigation suitability, rainfall expectation, spraying window, crop weather risk) powered by OpenWeatherMap (with clearly labelled sample fallback when unconfigured).
- **AI Crop Doctor**: Multimodal leaf/crop image screening powered server-side via Gemini (`@google/genai`), returning preliminary condition assessment, confidence, visual symptoms, next steps, prevention, and KVK escalation guidance.
- **Multilingual AI Farming Assistant**: Floating conversational assistant supporting **English**, **हिन्दी (Hindi)**, and **বাংলা (Bengali)** with farm context awareness.
- **Indian Mandi Market Intelligence**: Crop-wise & APMC market-wise comparison across Indian states with historical price charts, connected to `data.gov.in` Agmarknet (with clearly labelled sample fallback when unconfigured).
- **Complete Farm Operations Suite**: Dedicated functional pages for Crop Management, Field Monitoring, Soil Health, Weather Intelligence, Smart Irrigation, Equipment Management, Market Prices, AI Crop Doctor, Reports & Analytics (CSV/JSON export), Alerts & Notifications, and Settings.

## Quick Start (Local Development)

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment template:
   ```bash
   cp .env.example .env.local
   ```
   > **Note:** AGRONOVA works out of the box with a persistent local JSON store (`data/agronova-db.json`) and a 1-click **Demo Farmer** session (`demo@agronova.in` / `Agronova@2026`). Add your API keys in `.env.local` to activate live Gemini AI, OpenWeatherMap, Agmarknet Mandi feeds, and Supabase persistence.
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000).

## Environment Variables (`.env.example`)

| Variable | Purpose | Required? |
| --- | --- | --- |
| `AGRONOVA_SESSION_SECRET` | HMAC secret for signed session cookies | Recommended in production |
| `GEMINI_API_KEY` | Server-side Gemini AI for Crop Doctor & Multilingual Assistant | Optional (demo fallback if unset) |
| `GEMINI_MODEL` | Gemini model ID (default `gemini-2.5-flash`) | Optional |
| `OPENWEATHER_API_KEY` | Live weather & 5-day forecast API | Optional (sample fallback if unset) |
| `DATA_GOV_IN_API_KEY` | Live Indian Agmarknet mandi price API | Optional (sample fallback if unset) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Optional |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key | Optional |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-only) | Optional |

## Supabase Setup

Run `supabase/schema.sql` inside your Supabase SQL Editor to provision all 14 tables, indexes, foreign keys, and Row Level Security (`RLS`) policies.

## Production Build

```bash
npm run build
npm run start
```
