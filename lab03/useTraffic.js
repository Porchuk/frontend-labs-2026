import { useEffect, useReducer } from 'react'
import { phases, initialState, trafficReducer } from '../lab02/trafficState.js'

export function useTraffic() {
  const [state, dispatch] = useReducer(trafficReducer, initialState)
  useEffect(() => {
    if (!state.running) return
    const timer = setInterval(() => dispatch({ type: 'tick' }), 2500)
    return () => clearInterval(timer)
  }, [state.running])

  return {
    ...state,
    dispatch,
    active: phases[state.phase],
    total: Object.values(state.counts).reduce((sum, count) => sum + count, 0),
    f1Locked: phases[state.phase] === 'green',
  }
}
