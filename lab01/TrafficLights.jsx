import React from 'react'
import { captions, signals } from './signals.js'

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
