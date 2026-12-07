import React from 'react'
import { captions } from './signals.js'

const lampClasses = { red: 'lamp-red', yellow: 'lamp-yellow', green: 'lamp-green' }

export function Light({ color, active, onSelect, disabled }) {
  const lamp = <span className={`lamp ${lampClasses[color]}${active ? ' lit' : ''}`} aria-hidden="true" />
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

