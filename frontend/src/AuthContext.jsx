import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import api from './api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('hireSmartUser')) } catch { return null }
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const onSessionExpired = () => setUser(null)
    window.addEventListener('hire-smart-session-expired', onSessionExpired)
    const token = localStorage.getItem('hireSmartToken')
    if (!token) {
      setLoading(false)
      return () => window.removeEventListener('hire-smart-session-expired', onSessionExpired)
    }
    api.get('/auth/me').then(({ data }) => {
      setUser(data)
      localStorage.setItem('hireSmartUser', JSON.stringify(data))
    }).catch(() => {
      localStorage.removeItem('hireSmartToken')
      localStorage.removeItem('hireSmartUser')
      setUser(null)
    }).finally(() => setLoading(false))
    return () => window.removeEventListener('hire-smart-session-expired', onSessionExpired)
  }, [])

  const signIn = (auth) => {
    localStorage.setItem('hireSmartToken', auth.access_token)
    localStorage.setItem('hireSmartUser', JSON.stringify(auth.user))
    setUser(auth.user)
  }

  const signOut = () => {
    localStorage.removeItem('hireSmartToken')
    localStorage.removeItem('hireSmartUser')
    setUser(null)
  }

  const value = useMemo(() => ({ user, loading, signIn, signOut }), [user, loading])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
