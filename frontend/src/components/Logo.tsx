import { useTranslation } from 'react-i18next'

interface LogoProps {
  /** `full`: marca + wordmark; `mark`: solo la marca (con nombre accesible). */
  variant?: 'full' | 'mark'
  /** Color del wordmark según el fondo: `light` sobre el menú oscuro, `dark` sobre superficies claras. */
  tone?: 'light' | 'dark'
  className?: string
}

/** Marca: el mismo cuadrado con línea de pulso que el favicon (public/favicon.svg). */
function Mark({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false" className={className}>
      <rect width="32" height="32" rx="7" fill="var(--color-accent)" />
      <polyline
        points="5,17 11,17 14,10 18,23 21,14 23,17 27,17"
        fill="none"
        stroke="#fff"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Logo «Pulso». El nombre siempre llega al lector de pantalla como texto, nunca solo como dibujo. */
export function Logo({ variant = 'full', tone = 'dark', className = '' }: LogoProps) {
  const { t } = useTranslation()
  if (variant === 'mark') {
    return (
      <span className={`inline-flex ${className}`}>
        <Mark className="size-8" />
        <span className="sr-only">{t('app.name')}</span>
      </span>
    )
  }
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Mark className="size-8 shrink-0" />
      <span
        className={`font-display text-xl leading-none font-bold tracking-tight ${
          tone === 'light' ? 'text-white' : 'text-text'
        }`}
      >
        {t('app.name')}
      </span>
    </span>
  )
}
