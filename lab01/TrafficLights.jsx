import React from 'react'
import { signals } from './signals.js'

import { Light } from './Light.jsx'

export function TrafficLights({ orientation = 'vertical', active, onSelect, disabled }) {
  return (
    <div className={`signal-unit ${orientation}`} role="group" aria-label="Автомобільний світлофор">
      {signals.map(color => (
        <Light key={color} color={color} active={color === active}
          onSelect={onSelect} disabled={disabled} />
      ))}
    </div>
  )
}

export function StaticDemo() {
  return (
    <div className="panel-grid">
      <section className="panel"><h2>Вертикальний</h2><TrafficLights active="red" /></section>
      <section className="panel"><h2>Горизонтальний</h2><TrafficLights orientation="horizontal" active="green" /></section>
    </div>
  )
}
