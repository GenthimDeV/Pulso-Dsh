import { useTranslation } from 'react-i18next'
import { useHealth } from '../api/health'
import { PulseLine } from './PulseLine'

/**
 * Estado de la API como señal viva: latido mientras responde, línea plana si cae.
 * El texto siempre acompaña al trazo (nunca solo color ni solo forma).
 */
export function ApiStatus() {
  const { t } = useTranslation()
  const { isError, isSuccess } = useHealth()
  const state = isSuccess ? 'online' : isError ? 'offline' : 'checking'
  const tone = isSuccess ? 'text-st-resolved' : isError ? 'text-chart-urgent' : 'text-chart-low'
  return (
    <p className="flex items-center gap-2 text-xs text-slate-300" aria-live="polite">
      <PulseLine animated={isSuccess} beat={!isError} className={`h-3 w-9 shrink-0 ${tone}`} />
      {t('server.api')}: {t(`server.${state}`)}
    </p>
  )
}
