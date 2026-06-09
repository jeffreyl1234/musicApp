export interface Track {
    id: string;
    name: string;
    artists: string[];
    albumName: string;
    albumArt: string;
    previewUrl: string | null;
    durationMs: number;
    spotifyUrl: string;
}
export interface Playlist {
    id: string;
    mood: string;
    name: string;
    tracks: Track[];
    savedToSpotify: boolean;
    spotifyPlaylistId?: string;
    createdAt: string;
}
export interface User {
    spotifyId: string;
    displayName: string;
    email: string;
    avatarUrl?: string;
}
export interface MoodRequest {
    mood: string;
}
export interface GeneratedPlaylist {
    tracks: Track[];
    suggestedName: string;
}
