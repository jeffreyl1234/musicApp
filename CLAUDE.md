# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Music Discovery Platform — Spotify login, mood-based playlist generation via OpenAI, artist discovery, save-to-Spotify, and playlist history. Monorepo with a React/TypeScript frontend and Node.js/Express/TypeScript backend.

## Monorepo Structure

```
apps/frontend/    — React + TypeScript + Tailwind (Vite)
apps/backend/     — Node.js + Express + TypeScript
packages/shared/  — Shared TypeScript types and Zod schemas (imported by both)
docs/             — Architecture decisions and API docs
```

Root `package.json` uses **npm workspaces** (`"workspaces": ["apps/*", "packages/*"]`). Run workspace scripts from the root with `npm run <script> -w apps/frontend` or `npm run <script> -w apps/backend`.

## Commands

```bash
# Root
npm install                        # Install all workspace dependencies

# Frontend (apps/frontend)
npm run dev -w apps/frontend       # Vite dev server
npm run build -w apps/frontend     # Production build
npm run lint -w apps/frontend      # ESLint
npm run test -w apps/frontend      # Vitest

# Backend (apps/backend)
npm run dev -w apps/backend        # tsx watch mode (ESM-native)
npm run build -w apps/backend      # tsc compile to dist/
npm run test -w apps/backend       # Jest
npm run test -- --testPathPattern=<file>   # Run single test file
```

## Key Architecture Decisions

**Auth flow**: Spotify OAuth 2.0 PKCE handled entirely on the backend. The frontend receives a short-lived session token (JWT stored in httpOnly cookie); it never touches Spotify tokens directly.

**Mood → Playlist pipeline**: Frontend sends a mood string → backend calls OpenAI to generate seed genres/attributes → backend queries Spotify Recommendations API → returns track list to frontend. OpenAI is an implementation detail hidden behind the backend; the frontend only knows about `/api/playlists/generate`.

**MongoDB usage**: Stores playlist history per user (Spotify user ID as the key) and cached mood→seed mappings to reduce OpenAI calls. Spotify is the source of truth for track metadata — never replicate it.

**Environment variables**: Backend reads from `.env` (never committed). Frontend reads only `VITE_API_URL` pointing at the backend. All secrets (Spotify client secret, OpenAI key, MongoDB URI) live in the backend only.

## API Shape (backend routes)

```
POST /api/auth/spotify/callback    — exchange code, set session cookie
GET  /api/auth/me                  — return current user info
POST /api/playlists/generate       — { mood: string } → track list
POST /api/playlists/save           — save generated playlist to Spotify
GET  /api/playlists/history        — user's saved playlists from MongoDB
```

## TypeScript Config

Both workspaces use strict mode. Shared types (e.g., `Playlist`, `Track`, `User`) should live in `apps/backend/src/types/` and be imported by the frontend via a future `packages/shared` workspace — do not duplicate type definitions.
