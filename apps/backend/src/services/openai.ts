import OpenAI from 'openai'
import { config } from '../config.js'

const openai = new OpenAI({ apiKey: config.OPENAI_API_KEY })

export interface MoodSeeds {
  seedGenres: string[]
  valence: number
  energy: number
  suggestedPlaylistName: string
}

export async function moodToSeeds(mood: string): Promise<MoodSeeds> {
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content:
          'You are a music expert. Given a mood description, return a JSON object with: seedGenres (array of 1-5 Spotify genre strings), valence (0-1 float, 0=sad, 1=happy), energy (0-1 float), suggestedPlaylistName (short creative name).',
      },
      { role: 'user', content: mood },
    ],
  })
  return JSON.parse(completion.choices[0].message.content ?? '{}') as MoodSeeds
}
