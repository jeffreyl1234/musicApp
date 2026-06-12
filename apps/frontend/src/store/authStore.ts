import { create } from 'zustand'
import type { User } from '@music-app/shared'

interface AuthState {
  user: User | null
  status: 'idle' | 'loading' | 'authenticated' | 'unauthenticated'
  setUser: (user: User) => void
  clearUser: () => void
  setLoading: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  status: 'idle',
  setUser: (user) => set({ user, status: 'authenticated' }),
  clearUser: () => set({ user: null, status: 'unauthenticated' }),
  setLoading: () => set({ status: 'loading' }),
}))
