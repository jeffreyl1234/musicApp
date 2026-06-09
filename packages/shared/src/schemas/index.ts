import { z } from 'zod'

export const moodRequestSchema = z.object({
  mood: z.string().min(1).max(200),
})

export const savePlaylistSchema = z.object({
  tracks: z.array(z.object({ id: z.string() })).min(1).max(50),
  name: z.string().min(1).max(100),
  mood: z.string().min(1),
})

export type MoodRequestInput = z.infer<typeof moodRequestSchema>
export type SavePlaylistInput = z.infer<typeof savePlaylistSchema>
