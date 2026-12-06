import { signals } from '../lab01/signals.js'

export const phases = ['red', 'yellow', 'green', 'yellow']

export const initialState = {
  phase: 0,
  counts: { red: 0, yellow: 0, green: 0 },
  horizontal: false,
  running: false,
  f1: 'stop',
}

function withPhase(state, phase) {
  return { ...state, phase, f1: phases[phase] === 'green' ? 'stop' : state.f1 }
}

export function trafficReducer(state, action) {
  switch (action.type) {
    case 'select': {
      if (state.running || !signals.includes(action.signal)) return state
      const next = withPhase(state, phases.indexOf(action.signal))
      return { ...next, counts: { ...state.counts, [action.signal]: state.counts[action.signal] + 1 } }
    }
    case 'restore':
      return signals.includes(action.signal) ? withPhase(state, phases.indexOf(action.signal)) : state
    case 'tick':
      return state.running ? withPhase(state, (state.phase + 1) % phases.length) : state
    case 'run':
      return { ...state, running: action.running }
    case 'orient':
      return { ...state, horizontal: !state.horizontal }
    case 'f1':
      if (phases[state.phase] === 'green') return state
      return { ...state, f1: state.f1 === 'stop' ? 'start' : 'stop' }
    default:
      return state
  }
}
