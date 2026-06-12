import axios from 'axios'
import { config } from '../config.js'
import { User, type IUser } from '../models/User.js'

const TOKEN_URL = 'https://accounts.spotify.com/api/token'

export async function exchangeCode(code: string, codeVerifier: string) {
  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: config.SPOTIFY_REDIRECT_URI,
    client_id: config.SPOTIFY_CLIENT_ID,
    code_verifier: codeVerifier,
  })
  const { data } = await axios.post<{
    access_token: string
    refresh_token: string
    expires_in: number
  }>(TOKEN_URL, body.toString(), {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  })
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresIn: data.expires_in,
  }
}

export async function getMe(accessToken: string) {
  const { data } = await axios.get<{
    id: string
    display_name: string
    email: string
    images: { url: string }[]
  }>('https://api.spotify.com/v1/me', {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  return data
}

export async function refreshAccessToken(user: IUser) {
  const body = new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: user.refreshToken,
    client_id: config.SPOTIFY_CLIENT_ID,
  })
  const { data } = await axios.post<{
    access_token: string
    expires_in: number
    refresh_token?: string
  }>(TOKEN_URL, body.toString(), {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  })
  const tokenExpiresAt = new Date(Date.now() + data.expires_in * 1000)
  await User.findByIdAndUpdate(user._id, {
    accessToken: data.access_token,
    tokenExpiresAt,
    ...(data.refresh_token ? { refreshToken: data.refresh_token } : {}),
  })
  return data.access_token
}

export async function getValidAccessToken(user: IUser): Promise<string> {
  const bufferMs = 60 * 1000
  if (user.tokenExpiresAt.getTime() - bufferMs > Date.now()) {
    return user.accessToken
  }
  return refreshAccessToken(user)
}

export class SpotifyService {
  private accessToken: string

  constructor(accessToken: string) {
    this.accessToken = accessToken
  }

  private get headers() {
    return { Authorization: `Bearer ${this.accessToken}` }
  }

  async getRecommendations(params: {
    seedGenres: string[]
    valence?: number
    energy?: number
    limit?: number
  }) {
    const { data } = await axios.get('https://api.spotify.com/v1/recommendations', {
      headers: this.headers,
      params: {
        seed_genres: params.seedGenres.join(','),
        target_valence: params.valence,
        target_energy: params.energy,
        limit: params.limit ?? 20,
      },
    })
    return data
  }

  async createPlaylist(userId: string, name: string, trackUris: string[]) {
    const { data: playlist } = await axios.post(
      `https://api.spotify.com/v1/users/${userId}/playlists`,
      { name, public: false },
      { headers: this.headers },
    )
    await axios.post(
      `https://api.spotify.com/v1/playlists/${playlist.id}/tracks`,
      { uris: trackUris },
      { headers: this.headers },
    )
    return playlist
  }
}
