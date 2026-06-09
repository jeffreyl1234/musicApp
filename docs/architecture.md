# Architecture

## System Overview

```
Browser
  │  Vite dev proxy / production domain
  ▼
React Frontend (Vercel)
  │  HTTPS + httpOnly cookie (session JWT)
  ▼
Express Backend (Railway)
  ├── MongoDB Atlas  — playlist history, user sessions
  ├── Spotify Web API — OAuth tokens, recommendations, playlist write
  └── OpenAI API      — mood text → seed genres + audio features
```

## Key Decisions

### ADR-1: Spotify tokens never reach the browser
All OAuth token exchange, storage, and refresh happen on the backend. The browser only receives a short-lived JWT in an httpOnly cookie. This eliminates XSS-based token theft as an attack surface.

### ADR-2: OpenAI as a translation layer, not a generator
OpenAI does not generate track lists directly — it converts a freeform mood string into structured Spotify audio feature parameters (valence, energy, seed genres). Spotify's Recommendations API does the actual music selection. This avoids hallucinated track data and keeps Spotify as the source of truth.

### ADR-3: MongoDB stores snapshots, not references
Playlist history stores a full snapshot of track metadata (name, artists, album art) at save time, not Spotify track IDs. This ensures history remains readable even if tracks are removed from Spotify.

### ADR-4: packages/shared as the type contract
`Track`, `Playlist`, `User`, and all Zod request schemas live in `packages/shared`. Both workspaces import from there. Type drift between frontend and backend is a compile error, not a runtime surprise.

## Auth Flow (Spotify OAuth PKCE)

See [spotify-oauth-flow.md](spotify-oauth-flow.md) for the full sequence.

Short version:
1. User clicks "Login with Spotify" → backend redirects to Spotify with PKCE verifier
2. Spotify redirects to `/api/auth/spotify/callback` with auth code
3. Backend exchanges code for access + refresh tokens, upserts User in MongoDB
4. Backend signs a JWT `{ userId, spotifyId }`, sets it as an httpOnly cookie
5. Frontend receives the cookie — all subsequent `/api` requests attach it automatically

## Mood → Playlist Pipeline

```
POST /api/playlists/generate { mood: "rainy evening, nostalgic" }
  │
  ├─ openai.ts:moodToSeeds()
  │    → { seedGenres: ["indie", "ambient"], valence: 0.2, energy: 0.3, name: "..." }
  │
  └─ spotify.ts:getRecommendations()
       → { tracks: [...20 Track objects] }
  │
  ◄─ GeneratedPlaylist { tracks, suggestedName }
```
