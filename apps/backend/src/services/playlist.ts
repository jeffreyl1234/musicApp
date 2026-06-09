import { SpotifyService } from './spotify.js'
import { moodToSeeds } from './openai.js'
import type { GeneratedPlaylist, Track } from '@music-app/shared'

export async function generatePlaylistFromMood(
  mood: string,
  spotifyAccessToken: string,
): Promise<GeneratedPlaylist & { suggestedName: string }> {
  const seeds = await moodToSeeds(mood)
  const spotify = new SpotifyService(spotifyAccessToken)
  const recommendations = await spotify.getRecommendations({
    seedGenres: seeds.seedGenres,
    valence: seeds.valence,
    energy: seeds.energy,
    limit: 20,
  })

  const tracks: Track[] = recommendations.tracks.map((t: any) => ({
    id: t.id,
    name: t.name,
    artists: t.artists.map((a: any) => a.name),
    albumName: t.album.name,
    albumArt: t.album.images[0]?.url ?? '',
    previewUrl: t.preview_url,
    durationMs: t.duration_ms,
    spotifyUrl: t.external_urls.spotify,
  }))

  return { tracks, suggestedName: seeds.suggestedPlaylistName }
}
