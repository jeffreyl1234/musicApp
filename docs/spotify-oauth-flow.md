# Spotify OAuth Flow

## Sequence

```
Browser          Frontend          Backend           Spotify
   │                │                  │                │
   │  Click Login   │                  │                │
   │───────────────►│                  │                │
   │                │  GET /auth/spotify/login          │
   │                │─────────────────►│                │
   │                │                  │  Generate PKCE │
   │                │                  │  code_verifier │
   │                │                  │  Store in session
   │       302 redirect to Spotify     │                │
   │◄──────────────────────────────────│                │
   │                │                  │                │
   │  User approves │                  │                │
   │────────────────────────────────────────────────────►
   │                │                  │                │
   │  Redirect to /api/auth/spotify/callback?code=...   │
   │◄────────────────────────────────────────────────────
   │                │  GET /auth/spotify/callback?code= │
   │────────────────────────────────►  │                │
   │                │                  │  POST /token   │
   │                │                  │───────────────►│
   │                │                  │  access_token  │
   │                │                  │  refresh_token │
   │                │                  │◄───────────────│
   │                │                  │                │
   │                │                  │  Upsert User in MongoDB
   │                │                  │  Sign JWT { userId, spotifyId }
   │                │                  │  Set-Cookie: session=<JWT>; HttpOnly
   │  302 → /       │                  │                │
   │◄────────────────────────────────── │                │
```

## Token Refresh Strategy

Spotify access tokens expire after 1 hour. The backend checks `tokenExpiresAt` before every Spotify API call. If expired (or within 5 minutes of expiry), it calls `POST /token` with the stored `refresh_token` and updates the User document in MongoDB. The browser never observes this — the session cookie remains the same.

## Registered Redirect URIs (Spotify Developer Dashboard)

Register one per environment:

| Environment | URI |
|---|---|
| Local dev | `http://localhost:3000/api/auth/spotify/callback` |
| Staging | `https://your-staging-backend.railway.app/api/auth/spotify/callback` |
| Production | `https://your-prod-backend.railway.app/api/auth/spotify/callback` |
