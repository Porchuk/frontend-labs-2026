import React from 'react'
import { captions, signals } from '../lab01/signals.js'

export function StatsBar({ counts, total, active }) {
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
