import { Router } from 'express'

const router = Router()

router.get('/spotify/login', (_req, res) => {
  res.json({ message: 'TODO: redirect to Spotify OAuth' })
})

router.get('/spotify/callback', (_req, res) => {
  res.json({ message: 'TODO: exchange code, set session cookie' })
})

router.get('/me', (_req, res) => {
  res.json({ message: 'TODO: return current user from session' })
})

router.post('/logout', (_req, res) => {
  res.clearCookie('session')
  res.json({ ok: true })
})

export default router
