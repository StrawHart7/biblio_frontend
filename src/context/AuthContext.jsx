// src/context/AuthContext.jsx
import { createContext, useContext, useState } from 'react'
import { authService } from '../services'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('biblio_user')) }
    catch { return null }
  })

  const login = async (login, motDePasse) => {
    const { data } = await authService.login(login, motDePasse)
    if (data.success) {
      setUser(data.bibliothecaire)
      sessionStorage.setItem('biblio_user', JSON.stringify(data.bibliothecaire))
      return { ok: true }
    }
    return { ok: false, message: data.message || 'Identifiants invalides' }
  }

  const logout = () => {
    setUser(null)
    sessionStorage.removeItem('biblio_user')
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)