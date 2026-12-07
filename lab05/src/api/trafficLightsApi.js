import { gasUrl } from '../../gas-url.js'

const endpoint = import.meta.env.VITE_GAS_URL || gasUrl

async function request(url, init) {
  const response = await fetch(url, init)
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const payload = await response.json()
  if (!payload.ok) throw new Error(payload.error?.message || 'Помилка GAS')
  return payload.data
}

function webAppUrl() {
  if (!endpoint) throw new Error('URL розгорнутого Google Apps Script ще не налаштовано.')
  return new URL(endpoint)
}

export async function listTrafficLights(signal) {
  const url = webAppUrl()
  url.searchParams.set('action', 'list')
  const data = await request(url, { signal, cache: 'no-store' })
  return data.trafficLights
}

export async function updateTrafficLightState(id, currentSignal) {
  const data = await request(webAppUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action: 'updateState', id, currentSignal }),
  })
  return data.trafficLight
}
