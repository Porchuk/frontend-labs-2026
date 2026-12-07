import React, { createContext, useContext, useState } from 'react'
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'

const demoUser = { username: 'operator', password: 'signal-demo', name: 'Оператор' }

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  function signIn(username, password) {
    if (username !== demoUser.username || password !== demoUser.password) return false
    setUser({ username: demoUser.username, name: demoUser.name })
    return true
  }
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
  const [password, setPassword] = useState('')
  const [invalid, setInvalid] = useState(false)
  const { signIn, isAuthenticated } = useContext(AuthContext)
  const location = useLocation()
  const navigate = useNavigate()
  const from = location.state?.from
  const destination = from ? { pathname: from.pathname, search: from.search, hash: from.hash } : '/control'
  if (isAuthenticated) return <Navigate to={destination} replace />
  return (
    <section className="panel login-panel">
      <h1>Навчальний вхід</h1>
      <p className="muted">Тестовий логін — operator, пароль — signal-demo.</p>
      <form onSubmit={event => {
        event.preventDefault()
        if (!signIn(name.trim(), password)) {
          setInvalid(true)
          return
        }
        navigate(destination, { replace: true })
      }}>
        <label htmlFor="login-name">Ім’я користувача</label>
        <input className="input input-bordered" id="login-name" value={name} autoComplete="username" maxLength={60}
          onChange={event => setName(event.target.value)} required />
        <label htmlFor="login-password">Пароль</label>
        <input className="input input-bordered" id="login-password" type="password"
          value={password} autoComplete="current-password" onChange={event => setPassword(event.target.value)} required />
        {invalid && <p className="alert alert-error" role="alert">Неправильне ім’я користувача або пароль.</p>}
        <button className="btn btn-primary" disabled={!name.trim() || !password}>Увійти</button>
      </form>
    </section>
  )
}
