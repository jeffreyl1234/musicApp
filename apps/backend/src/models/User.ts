import mongoose, { Schema, Document } from 'mongoose'

export interface IUser extends Document {
  spotifyId: string
  displayName: string
  email: string
  avatarUrl?: string
  accessToken: string
  refreshToken: string
  tokenExpiresAt: Date
}

const UserSchema = new Schema<IUser>(
  {
    spotifyId: { type: String, required: true, unique: true },
    displayName: { type: String, required: true },
    email: { type: String, required: true },
    avatarUrl: String,
    accessToken: { type: String, required: true },
    refreshToken: { type: String, required: true },
    tokenExpiresAt: { type: Date, required: true },
  },
  { timestamps: true },
)

export const User = mongoose.model<IUser>('User', UserSchema)
