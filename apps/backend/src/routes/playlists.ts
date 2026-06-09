import { Router } from 'express'

const router = Router()

router.post('/generate', (_req, res) => {
  res.json({ message: 'TODO: mood → OpenAI seeds → Spotify recommendations' })
})

router.post('/save', (_req, res) => {
  res.json({ message: 'TODO: create playlist on Spotify, persist to MongoDB' })
})

router.get('/history', (_req, res) => {
  res.json({ message: 'TODO: return saved playlists from MongoDB' })
})

export default router
