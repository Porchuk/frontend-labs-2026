import React, { StrictMode, createContext, useContext, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Link, NavLink, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { captions, signals, useTraffic } from './traffic.js'
import { listTrafficLights, updateTrafficLightState } from './trafficLightsApi.js'
import './styles.css'

const titles = [
  'Компонентна модель', 'Стан і події', 'Автоматичний цикл',
  'Маршрутизація', 'Google Apps Script', 'Система інтерфейсу',
  'Контроль доступу', 'Світлофор F1',
]
const requestedLab = Number(new URLSearchParams(location.search).get('lab') || 8)
const lab = titles[requestedLab - 1] && Number.isInteger(requestedLab) ? requestedLab : 8

const TrafficContext = createContext(null)
const AuthContext = createContext(null)

function Light({ color, active, onSelect, disabled }) {
  const lamp = <span className={`lamp lamp-${color}${active ? ' lit' : ''}`} aria-hidden="true" />
  if (!onSelect) {
    return <span className="lamp-view" role="img" aria-label={`${captions[color]}${active ? ', активний' : ''}`}>{lamp}</span>
  }
  return (
    <button type="button" className="lamp-button" aria-label={captions[color]}
      aria-pressed={Boolean(active)} disabled={disabled} onClick={() => onSelect(color)}>
      {lamp}
    </button>
  )
}

function TrafficLights({ orientation = 'vertical', active, onSelect, disabled }) {
  return (
    <div className={`signal-unit ${orientation}`} role="group" aria-label="Автомобільний світлофор">
      {signals.map(color => (
        <Light key={color} color={color} active={color === active}
          onSelect={onSelect} disabled={disabled} />
      ))}
    </div>
  )
}

function StaticDemo() {
  return (
    <div className="panel-grid">
      <section className="panel"><h2>Вертикальний</h2><TrafficLights active="red" /></section>
      <section className="panel"><h2>Горизонтальний</h2><TrafficLights orientation="horizontal" active="green" /></section>
    </div>
  )
}

function StatsBar({ counts, total, active }) {
  return (
    <dl className="measurements">
      {signals.map(color => (
        <div key={color}><dt>{captions[color]}</dt><dd>{counts[color]}</dd></div>
      ))}
      <div><dt>Всього</dt><dd>{total}</dd></div>
      <div><dt>Поточний сигнал</dt><dd className="text-value">{captions[active]}</dd></div>
    </dl>
  )
}

function SignalPanel({ traffic, controls = false, pending = false }) {
  const { active, horizontal, dispatch, running } = traffic
  return (
    <section className="panel">
      <h2>Автомобільний світлофор</h2>
      <TrafficLights orientation={horizontal ? 'horizontal' : 'vertical'} active={active}
        onSelect={controls ? signal => dispatch({ type: 'select', signal }) : undefined}
        disabled={running || pending} />
      <p className="signal-caption" aria-live="polite">Активний сигнал · <strong>{captions[active]}</strong></p>
      {controls && (
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-outline" disabled={pending} onClick={() => dispatch({ type: 'orient' })}>
            {horizontal ? 'Вертикальна орієнтація' : 'Горизонтальна орієнтація'}
          </button>
          {lab >= 3 && (
            <button className="btn btn-primary" disabled={pending}
              onClick={() => dispatch({ type: 'run', running: !running })}>
              {running ? 'Зупинити' : 'Запустити'}
            </button>
          )}
        </div>
      )}
      {lab >= 3 && <p className="muted">{running ? 'Автоматичний режим. Ручний вибір призупинено.' : 'Ручний режим'}</p>}
    </section>
  )
}

function LocalDemo() {
  const traffic = useTraffic()
  return (
    <div className="panel-grid">
      <SignalPanel traffic={traffic} controls />
      <section className="panel"><h2>Ручні натискання</h2><StatsBar {...traffic} /></section>
    </div>
  )
}

function TrafficLightsProvider({ children }) {
  const traffic = useTraffic()
  const { dispatch } = traffic
  const [retry, setRetry] = useState(0)
  const [load, setLoad] = useState({ status: lab >= 5 ? 'loading' : 'idle' })
  const [save, setSave] = useState({ status: 'idle' })
  const saving = useRef(false)

  useEffect(() => {
    if (lab < 5) return
    const controller = new AbortController()
    listTrafficLights(controller.signal).then(records => {
      if (controller.signal.aborted) return
      const record = records.find(item => item.id === 'main')
      if (!record || !signals.includes(record.currentSignal)) throw new Error('Запис main відсутній або має невідомий сигнал.')
      dispatch({ type: 'restore', signal: record.currentSignal })
      setLoad({ status: 'success', record })
    }).catch(error => {
      if (!controller.signal.aborted) setLoad({ status: 'error', message: error.message })
    })
    return () => controller.abort()
  }, [dispatch, retry])

  function reload() {
    setLoad({ status: 'loading' })
    setRetry(value => value + 1)
  }

  async function saveSignal() {
    if (saving.current || load.status === 'loading') return
    saving.current = true
    setSave({ status: 'loading' })
    try {
      const record = await updateTrafficLightState('main', traffic.active)
      if (record?.id !== 'main' || !signals.includes(record.currentSignal)) {
        throw new Error('Сервер повернув некоректний запис.')
      }
      setLoad({ status: 'success', record })
      setSave({ status: 'success', record })
    } catch (error) {
      setSave({ status: 'error', message: error.message })
    } finally {
      saving.current = false
    }
  }

  return <TrafficContext.Provider value={{ ...traffic, load, save, reload, saveSignal }}>{children}</TrafficContext.Provider>
}

function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const signIn = name => setUser({ name })
  const signOut = () => setUser(null)
  return <AuthContext.Provider value={{ user, isAuthenticated: Boolean(user), signIn, signOut }}>{children}</AuthContext.Provider>
}

function RequireAuth() {
  const { isAuthenticated } = useContext(AuthContext)
  const location = useLocation()
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />
}

function Login() {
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

function StoragePanel({ traffic, controls }) {
  const { load, save, reload, saveSignal } = traffic
  return (
    <section className="panel">
      <h2>Збережений сигнал</h2>
      {load.status === 'loading' && <p className="alert" role="status">Завантаження з Google Sheet…</p>}
      {load.status === 'success' && <p className="alert" role="status">У таблиці · {captions[load.record.currentSignal]}</p>}
      {load.status === 'error' && (
        <div className="alert alert-error" role="alert">
          <span>Читання не вдалося. {load.message}</span>
          <button className="btn btn-sm" disabled={save.status === 'loading'} onClick={reload}>Повторити</button>
        </div>
      )}
      {controls && <>
        <button className="btn btn-primary" onClick={saveSignal}
          disabled={load.status === 'loading' || save.status === 'loading'}>
          {save.status === 'loading' ? 'Збереження…' : 'Зберегти поточний сигнал'}
        </button>
        {save.status === 'loading' && <p role="status">Очікуємо підтвердження сервера…</p>}
        {save.status === 'success' && <p className="alert alert-success" role="status">Збережено · {captions[save.record.currentSignal]}</p>}
        {save.status === 'error' && <p className="alert alert-error" role="alert">Збереження не підтверджено. {save.message}</p>}
      </>}
    </section>
  )
}

function TrafficPage({ controls = false }) {
  const traffic = useContext(TrafficContext)
  return (
    <>
      <h1>{controls ? 'Керування' : 'Світлофор'}</h1>
      <div className="panel-grid">
        <SignalPanel traffic={traffic} controls={controls} pending={traffic.load.status === 'loading'} />
        {lab >= 5 && <StoragePanel traffic={traffic} controls={controls} />}
      </div>
    </>
  )
}

function StatsPage() {
  const traffic = useContext(TrafficContext)
  return (
    <>
      <h1>Статистика</h1>
      <div className="panel-grid">
        <section className="panel"><h2>Ручні натискання</h2><StatsBar {...traffic} /></section>
        <section className="panel">
          <h2>Поточний режим</h2>
          <p>{traffic.running ? 'Автоматичний' : 'Ручний'}</p>
          <p>{traffic.horizontal ? 'Горизонтальна' : 'Вертикальна'} орієнтація</p>
        </section>
      </div>
    </>
  )
}

function F1TrafficLight({ state }) {
  const stopped = state === 'stop'
  return (
    <div className="race-signal" role="img" aria-label={stopped ? 'Стоп, червоні вогні' : 'Старт, зелені вогні'}>
      {Array.from({ length: 5 }, (_, index) => (
        <span key={index} className={`lamp lamp-${stopped ? 'red' : 'green'} lit`} />
      ))}
    </div>
  )
}

function F1TrafficLightPage() {
  const traffic = useContext(TrafficContext)
  const { dispatch, f1, f1Locked } = traffic

  useEffect(() => {
    if (f1Locked) return
    const timer = setInterval(() => dispatch({ type: 'f1' }), 10000)
    return () => clearInterval(timer)
  }, [dispatch, f1Locked])

  return (
    <>
      <h1>Світлофор F1</h1>
      <div className="panel-grid">
        <SignalPanel traffic={traffic} />
        <section className="panel">
          <h2>Стартові вогні</h2>
          <F1TrafficLight state={f1} />
          <p className="signal-caption" aria-live="polite">Стан · <strong>{f1 === 'stop' ? 'Стоп' : 'Старт'}</strong></p>
          <button className="btn btn-primary" disabled={f1Locked}
            aria-describedby={f1Locked ? 'f1-lock' : undefined} onClick={() => dispatch({ type: 'f1' })}>
            {f1 === 'stop' ? 'Подати сигнал старту' : 'Подати сигнал стоп'}
          </button>
          {f1Locked && <p id="f1-lock" className="muted">Керування F1 заблоковано, поки автомобільний світлофор зелений.</p>}
        </section>
      </div>
    </>
  )
}

function Layout() {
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
      <footer>
        <nav aria-label="Лабораторні роботи">
          {titles.map((title, index) => (
            <a key={title} href={`?lab=${index + 1}`} aria-current={lab === index + 1 ? 'page' : undefined}
              title={title}>{index === 7 ? 'Залікова' : `ЛР ${index + 1}`}</a>
          ))}
        </nav>
      </footer>
    </div>
  )
}

function Home() {
  if (lab <= 3) return <><h1>Світлофор</h1>{lab === 1 ? <StaticDemo /> : <LocalDemo />}</>
  return (
    <section className="panel overview">
      <h1>Світлофор</h1>
      <p>Переглядайте активний сигнал і статистику ручних натискань.</p>
      <Link className="btn btn-primary" to="/traffic-light">Переглянути сигнали</Link>
      {lab >= 7 && <Link className="btn btn-outline" to="/control">Панель керування</Link>}
    </section>
  )
}

function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        {lab >= 4 && <>
          <Route path="traffic-light" element={<TrafficPage controls={lab < 7} />} />
          <Route path="stats" element={<StatsPage />} />
        </>}
        {lab >= 7 && <>
          <Route path="login" element={<Login />} />
          <Route element={<RequireAuth />}>
            <Route path="control" element={<TrafficPage controls />} />
            {lab === 8 && <Route path="f1-traffic-light" element={<F1TrafficLightPage />} />}
          </Route>
        </>}
        <Route path="*" element={<section className="panel"><h1>Сторінку не знайдено</h1><Link to="/">На головну</Link></section>} />
      </Route>
    </Routes>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <HashRouter>
        {lab >= 4 ? <TrafficLightsProvider><AppRoutes /></TrafficLightsProvider> : <AppRoutes />}
      </HashRouter>
    </AuthProvider>
  </StrictMode>,
)
