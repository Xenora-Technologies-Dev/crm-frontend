# Aquasafe CRM Frontend

Next.js 15 + TypeScript + Tailwind + Shadcn-style UI + React Query + Axios + Zustand.

## Structure

```
src/
  app/              # Next.js App Router pages
  components/       # UI, layout, dashboard widgets
  services/         # API clients
  hooks/            # React Query & auth hooks
  store/            # Zustand stores
  lib/              # Axios, utilities
  types/            # TypeScript types
```

## Setup

```bash
cd frontend
cp .env.example .env.local
# NEXT_PUBLIC_API_URL=http://localhost:3000/api

npm install
npm run dev
```

Open http://localhost:3000 — login at `/login`, dashboard at `/dashboard`.

Default API credentials (after backend seed): `admin@aquasafe.ae` / `Admin@12345`
