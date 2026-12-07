import React, { createContext, useContext, useEffect, useRef, useState } from 'react'
import { signals } from '../lab01/signals.js'
import { StatsBar } from '../lab02/StatsBar.jsx'
import { SignalPanel } from '../lab03/SignalPanel.jsx'
import { useTraffic } from '../lab03/useTraffic.js'
import { listTrafficLights, updateTrafficLightState } from '../lab05/src/api/trafficLightsApi.js'
import { StoragePanel } from '../lab05/StoragePanel.jsx'

export const TrafficContext = createContext(null)

export function TrafficLightsProvider({ children, persistence }) {
  const traffic = useTraffic()
  const { dispatch } = traffic
  const [retry, setRetry] = useState(0)
  const [load, setLoad] = useState({ status: persistence ? 'loading' : 'idle' })
  const [save, setSave] = useState({ status: 'idle' })
  const saving = useRef(false)

  useEffect(() => {
    if (!persistence) return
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
  }, [dispatch, persistence, retry])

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

export function TrafficPage({ controls = false, persistence }) {
  const traffic = useContext(TrafficContext)
  return (
    <>
      <h1>{controls ? 'Керування' : 'Світлофор'}</h1>
      <div className="panel-grid">
        <SignalPanel traffic={traffic} controls={controls} pending={traffic.load.status === 'loading'} />
        {persistence && <StoragePanel traffic={traffic} controls={controls} />}
      </div>
    </>
  )
}

export function StatsPage() {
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
