import { Router } from 'express'

const router = Router()

router.get('/discover', (_req, res) => {
  res.json({ message: 'TODO: artist discovery based on listening history' })
})

export default router
