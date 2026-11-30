import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api, onUnauthorized, tokenExpiresAt, tokenStore } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(tokenStore.get()))
  const [sessionMessage, setSessionMessage] = useState('')

  const logout = useCallback(async ({ silent = false, message = '' } = {}) => {
    if (!silent && tokenStore.get()) {
      await api('/auth/logout', { method: 'POST' }).catch(() => {})
    }
    tokenStore.clear()
    setUser(null)
    setSessionMessage(message)
  }, [])

  const acceptToken = useCallback((response) => {
    tokenStore.set(response.token.access_token)
    setUser(response.data)
    setSessionMessage('')
    return response.data
  }, [])

  const login = useCallback(
    async (email, password) => acceptToken(await api('/auth/login', { method: 'POST', body: { email, password }, auth: false })),
    [acceptToken],
  )

  const register = useCallback(
    async (fields) => acceptToken(await api('/auth/register', { method: 'POST', body: fields, auth: false })),
    [acceptToken],
  )

  useEffect(() => {
    onUnauthorized(() => logout({ silent: true, message: 'Your session has expired. Please log in again.' }))
  }, [logout])

  useEffect(() => {
    const token = tokenStore.get()
    if (!token) {
      return
    }
    if (tokenExpiresAt(token) <= Date.now()) {
      logout({ silent: true, message: 'Your session has expired. Please log in again.' })
      setLoading(false)
      return
    }
    api('/auth/me')
      .then((response) => setUser(response.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [logout])

  useEffect(() => {
    const token = tokenStore.get()
    if (!user || !token) {
      return
    }
    const timer = setTimeout(
      () => logout({ silent: true, message: 'Your session has expired. Please log in again.' }),
      Math.max(tokenExpiresAt(token) - Date.now(), 0),
    )
    return () => clearTimeout(timer)
  }, [user, logout])

  const value = useMemo(
    () => ({ user, setUser, loading, login, register, logout, sessionMessage }),
    [user, loading, login, register, logout, sessionMessage],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
