import axios from 'axios'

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
