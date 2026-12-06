import React, { createContext, useContext, useState } from 'react'
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const signIn = name => setUser({ name })
  const signOut = () => setUser(null)
  return <AuthContext.Provider value={{ user, isAuthenticated: Boolean(user), signIn, signOut }}>{children}</AuthContext.Provider>
}

export function RequireAuth() {
  const { isAuthenticated } = useContext(AuthContext)
  const location = useLocation()
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />
}

export function Login() {
  const [name, setName] = useState('')
  const { signIn, isAuthenticated } = useContext(AuthContext)
  const location = useLocation()
  const navigate = useNavigate()
  const from = location.state?.from
  const destination = from ? { pathname: from.pathname, search: from.search, hash: from.hash } : '/control'
  if (isAuthenticated) return <Navigate to={destination} replace />
  return (
    <section className="panel login-panel">
      <h1>Навчальний вхід</h1>
      <p className="muted">Введіть ім’я, щоб відкрити панель керування.</p>
      <form onSubmit={event => {
        event.preventDefault()
        if (!name.trim()) return
        signIn(name.trim())
        navigate(destination, { replace: true })
      }}>
        <label htmlFor="login-name">Ім’я</label>
        <input className="input input-bordered" id="login-name" value={name} maxLength={60}
          onChange={event => setName(event.target.value)} required />
        <button className="btn btn-primary" disabled={!name.trim()}>Увійти</button>
      </form>
    </section>
  )
}
