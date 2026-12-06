import React, { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Link, Route, Routes } from 'react-router-dom'
import { StaticDemo } from './lab01/TrafficLights.jsx'
import { LocalDemo } from './lab03/SignalPanel.jsx'
import { TrafficLightsProvider, TrafficPage, StatsPage } from './lab04/TrafficPages.jsx'
import { Layout } from './lab06/Layout.jsx'
import { AuthProvider, RequireAuth, Login } from './lab07/auth.jsx'
import { F1TrafficLightPage } from './assessment/F1TrafficLight.jsx'
import './lab06/styles.css'

const titles = [
  'Компонентна модель', 'Стан і події', 'Автоматичний цикл',
  'Маршрутизація', 'Google Apps Script', 'Система інтерфейсу',
  'Контроль доступу', 'Світлофор F1',
]
const requestedLab = Number(new URLSearchParams(location.search).get('lab') || 8)
const lab = titles[requestedLab - 1] && Number.isInteger(requestedLab) ? requestedLab : 8

function Home() {
  if (lab <= 3) return <><h1>Світлофор</h1>{lab === 1 ? <StaticDemo /> : <LocalDemo automatic={lab >= 3} />}</>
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
      <Route element={<Layout lab={lab} titles={titles} />}>
        <Route index element={<Home />} />
        {lab >= 4 && <>
          <Route path="traffic-light" element={<TrafficPage controls={lab < 7} persistence={lab >= 5} />} />
          <Route path="stats" element={<StatsPage />} />
        </>}
        {lab >= 7 && <>
          <Route path="login" element={<Login />} />
          <Route element={<RequireAuth />}>
            <Route path="control" element={<TrafficPage controls persistence />} />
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
        {lab >= 4 ? <TrafficLightsProvider persistence={lab >= 5}><AppRoutes /></TrafficLightsProvider> : <AppRoutes />}
      </HashRouter>
    </AuthProvider>
  </StrictMode>,
)
