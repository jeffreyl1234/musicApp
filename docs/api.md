# API Reference

Base URL (dev): `http://localhost:3000/api`

All authenticated routes require the `session` httpOnly cookie set during OAuth.

---

## Auth

### `GET /auth/spotify/login`
Redirects browser to Spotify OAuth consent screen.

### `GET /auth/spotify/callback?code=...&state=...`
Exchanges auth code for tokens. Sets `session` cookie. Redirects to frontend.

### `GET /auth/me`
Returns current user.

**Response** `200`
```json
{ "spotifyId": "...", "displayName": "...", "email": "...", "avatarUrl": "..." }
```

### `POST /auth/logout`
Clears session cookie.

---

## Playlists

### `POST /playlists/generate`
Generates a playlist from a mood string.

**Body**
```json
{ "mood": "melancholic rainy evening" }
```

**Response** `200`
```json
{
  "tracks": [{ "id": "...", "name": "...", "artists": ["..."], "albumArt": "...", "previewUrl": "...", "durationMs": 210000, "spotifyUrl": "..." }],
  "suggestedName": "Rainy Window Sessions"
}
```

### `POST /playlists/save`
Saves a generated playlist to Spotify and persists it to MongoDB.

**Body**
```json
{ "tracks": [{ "id": "..." }], "name": "My Playlist", "mood": "..." }
```

**Response** `201`
```json
{ "playlistId": "...", "spotifyPlaylistId": "...", "spotifyUrl": "..." }
```

### `GET /playlists/history`
Returns the authenticated user's saved playlists.

**Response** `200`
```json
[{ "id": "...", "mood": "...", "name": "...", "tracks": [...], "savedToSpotify": true, "createdAt": "..." }]
```

---

## Artists

### `GET /artists/discover`
Returns artist recommendations based on the user's Spotify listening history.

**Response** `200`
```json
[{ "id": "...", "name": "...", "genres": ["..."], "imageUrl": "...", "spotifyUrl": "..." }]
```

---

## Error shape

All errors return:
```json
{ "error": "Human-readable message" }
```

Common codes: `400` validation, `401` unauthenticated, `403` forbidden, `500` server error.
