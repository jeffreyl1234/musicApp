import mongoose, { Schema, Document } from 'mongoose'

interface TrackSnapshot {
  trackId: string
  name: string
  artists: string[]
  albumArt: string
}

export interface IPlaylist extends Document {
  userId: string
  mood: string
  name: string
  tracks: TrackSnapshot[]
  savedToSpotify: boolean
  spotifyPlaylistId?: string
}

const PlaylistSchema = new Schema<IPlaylist>(
  {
    userId: { type: String, required: true, index: true },
    mood: { type: String, required: true },
    name: { type: String, required: true },
    tracks: [
      {
        trackId: String,
        name: String,
        artists: [String],
        albumArt: String,
      },
    ],
    savedToSpotify: { type: Boolean, default: false },
    spotifyPlaylistId: String,
  },
  { timestamps: true },
)

export const Playlist = mongoose.model<IPlaylist>('Playlist', PlaylistSchema)
