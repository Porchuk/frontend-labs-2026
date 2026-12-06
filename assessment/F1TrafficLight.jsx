import React, { useContext, useEffect } from 'react'
import { SignalPanel } from '../lab03/SignalPanel.jsx'
import { TrafficContext } from '../lab04/TrafficPages.jsx'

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

export function F1TrafficLightPage() {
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
