import React, { useContext } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { AuthContext } from '../lab07/auth.jsx'

export function Layout({ lab, titles }) {
  const { user, isAuthenticated, signOut } = useContext(AuthContext)
  const navigate = useNavigate()
  return (
    <div className="site-shell">
      <header className="masthead">
        <Link className="brand" to="/">Світлофор</Link>
        {lab >= 4 && (
          <nav aria-label="Навігація застосунку">
            <NavLink to="/traffic-light">Сигнали</NavLink>
            <NavLink to="/stats">Статистика</NavLink>
            {lab >= 7 && (isAuthenticated ? <>
              <NavLink to="/control">Керування</NavLink>
              {lab === 8 && <NavLink to="/f1-traffic-light">Світлофор F1</NavLink>}
              <button className="btn btn-sm btn-outline" aria-label={`Вийти (${user.name})`} onClick={() => {
                signOut()
                navigate('/', { replace: true })
              }}>Вийти</button>
            </> : <NavLink to="/login">Увійти</NavLink>)}
          </nav>
        )}
      </header>
      <main>
        <p className="checkpoint">{lab === 8 ? 'Залікова робота' : `Лабораторна ${lab} · ${titles[lab - 1]}`}</p>
        <Outlet />
      </main>
      <LabNavigation lab={lab} titles={titles} />
    </div>
  )
}

export function LabNavigation({ lab, titles }) {
  return (
    <footer>
      <nav aria-label="Лабораторні роботи">
        {titles.map((title, index) => (
          <a key={title} href={`?lab=${index + 1}`} aria-current={lab === index + 1 ? 'page' : undefined}
            title={title}>{index === 7 ? 'Залікова' : `ЛР ${index + 1}`}</a>
        ))}
      </nav>
    </footer>
  )
}
