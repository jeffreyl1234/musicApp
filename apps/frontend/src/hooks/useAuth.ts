import { useEffect } from 'react'
import { useAuthStore } from '../store/authStore'
import client from '../api/client'

export function useAuth() {
  const { user, status, setUser, clearUser, setLoading } = useAuthStore()

  useEffect(() => {
    if (status !== 'idle') return
    setLoading()
    client
      .get('/auth/me')
      .then((res) => setUser(res.data))
      .catch(() => clearUser())
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return {
    user,
    isLoading: status === 'idle' || status === 'loading',
    isAuthenticated: status === 'authenticated',
  }
}
