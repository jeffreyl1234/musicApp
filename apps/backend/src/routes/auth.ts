import crypto from 'crypto'
import { Router, type Response } from 'express'
import jwt from 'jsonwebtoken'
import { config } from '../config.js'
import { User } from '../models/User.js'
import { exchangeCode, getMe } from '../services/spotify.js'
import { requireAuth, type AuthRequest } from '../middleware/auth.js'

const router = Router()

const SPOTIFY_SCOPES = [
  'user-read-private',
  'user-read-email',
  'playlist-modify-private',
  'playlist-modify-public',
].join(' ')

const PKCE_COOKIE_OPTS = {
  httpOnly: true,
  secure: config.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  maxAge: 10 * 60 * 1000,
}

router.get('/spotify/login', (_req, res: Response) => {
  const codeVerifier = crypto.randomBytes(32).toString('base64url')
  const codeChallenge = crypto.createHash('sha256').update(codeVerifier).digest('base64url')
  const state = crypto.randomBytes(16).toString('base64url')

  res.cookie('pkce_verifier', codeVerifier, PKCE_COOKIE_OPTS)
  res.cookie('oauth_state', state, PKCE_COOKIE_OPTS)

  const params = new URLSearchParams({
    client_id: config.SPOTIFY_CLIENT_ID,
    response_type: 'code',
    redirect_uri: config.SPOTIFY_REDIRECT_URI,
    code_challenge_method: 'S256',
    code_challenge: codeChallenge,
    state,
    scope: SPOTIFY_SCOPES,
  })

  res.redirect(`https://accounts.spotify.com/authorize?${params}`)
})

router.get('/spotify/callback', async (req, res: Response) => {
  const { code, state, error } = req.query as Record<string, string>

  if (error) {
    res.redirect(`${config.FRONTEND_URL}/login?error=${encodeURIComponent(error)}`)
    return
  }

  const savedState = req.cookies?.oauth_state as string | undefined
  const codeVerifier = req.cookies?.pkce_verifier as string | undefined

  res.clearCookie('oauth_state')
  res.clearCookie('pkce_verifier')

  if (!code || !state || state !== savedState || !codeVerifier) {
    res.redirect(`${config.FRONTEND_URL}/login?error=state_mismatch`)
    return
  }

  try {
    const tokens = await exchangeCode(code, codeVerifier)
    const spotifyUser = await getMe(tokens.accessToken)

    const tokenExpiresAt = new Date(Date.now() + tokens.expiresIn * 1000)
    const user = await User.findOneAndUpdate(
      { spotifyId: spotifyUser.id },
      {
        displayName: spotifyUser.display_name,
        email: spotifyUser.email,
        avatarUrl: spotifyUser.images?.[0]?.url,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        tokenExpiresAt,
      },
      { upsert: true, new: true },
    )

    if (!user) {
      res.redirect(`${config.FRONTEND_URL}/login?error=upsert_failed`)
      return
    }

    const sessionToken = jwt.sign(
      { userId: user._id.toString(), spotifyId: user.spotifyId },
      config.JWT_SECRET,
      { expiresIn: '7d' },
    )

    res.cookie('session', sessionToken, {
      httpOnly: true,
      secure: config.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })

    res.redirect(config.FRONTEND_URL)
  } catch {
    res.redirect(`${config.FRONTEND_URL}/login?error=auth_failed`)
  }
})

router.get('/me', requireAuth, async (req: AuthRequest, res: Response) => {
  const user = await User.findById(req.userId).select('spotifyId displayName email avatarUrl')
  if (!user) {
    res.status(404).json({ error: 'User not found' })
    return
  }
  res.json({
    spotifyId: user.spotifyId,
    displayName: user.displayName,
    email: user.email,
    avatarUrl: user.avatarUrl,
  })
})

router.post('/logout', (_req, res: Response) => {
  res.clearCookie('session')
  res.json({ ok: true })
})

export default router
