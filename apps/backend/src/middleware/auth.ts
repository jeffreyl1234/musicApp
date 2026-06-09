import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { config } from '../config.js'

export interface AuthRequest extends Request {
  userId?: string
  spotifyId?: string
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const token = req.cookies?.session as string | undefined
  if (!token) {
    res.status(401).json({ error: 'Unauthorized' })
    return
  }
  try {
    const payload = jwt.verify(token, config.JWT_SECRET) as { userId: string; spotifyId: string }
    req.userId = payload.userId
    req.spotifyId = payload.spotifyId
    next()
  } catch {
    res.status(401).json({ error: 'Invalid session' })
  }
}
