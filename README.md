# Music Discovery Platform

Spotify login, mood-based playlist generation via OpenAI, artist discovery, save-to-Spotify, and playlist history.

## Stack

- **Frontend** — React 18 + TypeScript + Tailwind (Vite), deployed on Vercel
- **Backend** — Node.js + Express + TypeScript, deployed on Railway
- **Database** — MongoDB Atlas
- **APIs** — Spotify Web API, OpenAI API

## Quick Start

```bash
# 1. Install all workspace dependencies
npm install

# 2. Configure environment
cp .env.example apps/backend/.env
# Edit apps/backend/.env with real credentials

# 3. Start both apps
npm run dev
```

Frontend: http://localhost:5173  
Backend: http://localhost:3000

## Workspace Scripts

```bash
npm run dev              # Start frontend + backend concurrently
npm run build            # Build shared → backend → frontend
npm test                 # Run all tests
npm run lint             # Lint all workspaces
```

## Project Structure

```
apps/frontend/     React + Vite app
apps/backend/      Express API server
packages/shared/   Shared TypeScript types and Zod schemas
docs/              Architecture decisions and API reference
```

See [docs/architecture.md](docs/architecture.md) for system design.
# musicApp
