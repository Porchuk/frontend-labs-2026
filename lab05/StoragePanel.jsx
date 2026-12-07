import React from 'react'
import { captions } from '../lab01/signals.js'

export function StoragePanel({ traffic, controls }) {
  const { load, save, reload, saveSignal } = traffic
  return (
    <section className="panel">
      <h2>Збережений сигнал</h2>
      {load.status === 'loading' && <p className="alert" role="status"><span className="loading loading-spinner" aria-hidden="true" />Завантаження з Google Sheet…</p>}
      {load.status === 'success' && <p className="alert" role="status">У таблиці · {captions[load.record.currentSignal]}</p>}
      {load.status === 'error' && (
        <div className="alert alert-error" role="alert">
          <span>Читання не вдалося. {load.message}</span>
          <button className="btn btn-sm" disabled={save.status === 'loading'} onClick={reload}>Повторити</button>
        </div>
      )}
      {controls && <>
        <button className="btn btn-primary" onClick={saveSignal} aria-busy={save.status === 'loading'}
          disabled={load.status === 'loading' || save.status === 'loading'}>
          {save.status === 'loading' ? 'Збереження…' : 'Зберегти поточний сигнал'}
        </button>
        {save.status === 'loading' && <p className="alert" role="status"><span className="loading loading-spinner" aria-hidden="true" />Очікуємо підтвердження сервера…</p>}
        {save.status === 'success' && <p className="alert alert-success" role="status">Збережено · {captions[save.record.currentSignal]}</p>}
        {save.status === 'error' && <p className="alert alert-error" role="alert">Збереження не підтверджено. {save.message}</p>}
      </>}
    </section>
  )
}
