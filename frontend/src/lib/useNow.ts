import { useEffect, useState } from 'react'

/**
 * Reloj que se actualiza solo: devuelve `Date.now()` y se refresca cada `intervalMs`
 * (y al volver a la pestaña), para que los tiempos relativos y el SLA no se queden viejos.
 */
export function useNow(intervalMs = 30_000): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const tick = () => setNow(Date.now())
    const id = window.setInterval(tick, intervalMs)
    const onVisible = () => {
      if (document.visibilityState === 'visible') tick()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [intervalMs])
  return now
}
