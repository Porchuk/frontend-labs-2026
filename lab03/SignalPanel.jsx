import React from 'react'
import { TrafficLights } from '../lab01/TrafficLights.jsx'
import { captions } from '../lab01/signals.js'
import { StatsBar } from '../lab02/StatsBar.jsx'
import { useTraffic } from './useTraffic.js'

export function SignalPanel({ traffic, controls = false, pending = false, automatic = true }) {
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
          {automatic && (
            <button className={running ? 'btn btn-error btn-outline' : 'btn btn-primary'} disabled={pending}
              onClick={() => dispatch({ type: 'run', running: !running })}>
              {running ? 'Зупинити' : 'Запустити'}
            </button>
          )}
        </div>
      )}
      {automatic && <p className="muted">{running ? 'Автоматичний режим. Ручний вибір призупинено.' : 'Ручний режим'}</p>}
    </section>
  )
}

export function LocalDemo({ automatic }) {
  const traffic = useTraffic()
  return (
    <div className="panel-grid">
      <SignalPanel traffic={traffic} controls automatic={automatic} />
      <section className="panel"><h2>Ручні натискання</h2><StatsBar {...traffic} /></section>
    </div>
  )
}
