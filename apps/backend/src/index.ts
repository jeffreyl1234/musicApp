import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import mongoose from 'mongoose'
import { config } from './config.js'
import authRoutes from './routes/auth.js'
import playlistRoutes from './routes/playlists.js'
import artistRoutes from './routes/artists.js'
import { errorHandler } from './middleware/errorHandler.js'

const app = express()

app.use(cors({ origin: config.FRONTEND_URL, credentials: true }))
app.use(express.json())
app.use(cookieParser())

app.use('/api/auth', authRoutes)
app.use('/api/playlists', playlistRoutes)
app.use('/api/artists', artistRoutes)

app.use(errorHandler)

async function start() {
  await mongoose.connect(config.MONGODB_URI)
  app.listen(config.PORT, () => {
    console.log(`Backend running on port ${config.PORT}`)
  })
}

start()
