import type { ReactNode } from 'react'

const W = 100
const H = 32
const PAD = 3

/**
 * Mini tendencia en SVG (sin librería). Decorativa: el dato real va en el texto de la celda.
 * Los huecos (`null`) se saltan uniendo los puntos conocidos; con menos de dos puntos no se pinta.
 */
export function Sparkline({
  values,
  className = '',
}: {
  values: (number | null)[]
  className?: string
}) {
  const known = values
    .map((value, index) => ({ value, index }))
    .filter((point): point is { value: number; index: number } => point.value !== null)
  if (known.length < 2) return null
  const max = Math.max(...known.map((p) => p.value))
  const min = Math.min(...known.map((p) => p.value))
  const span = max - min || 1
  const last = Math.max(values.length - 1, 1)
  const coords = known.map(
    (p) => [(p.index / last) * W, H - PAD - ((p.value - min) / span) * (H - PAD * 2)] as const,
  )
  const line = coords.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ')
  const firstX = ((known[0]?.index ?? 0) / last) * W
  const lastX = ((known.at(-1)?.index ?? last) / last) * W
  const area = `M${firstX},${H} L${line.replaceAll(' ', ' L')} L${lastX},${H} Z`
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
      className={`h-8 w-24 shrink-0 overflow-visible ${className}`}
    >
      <path d={area} fill="currentColor" opacity={0.1} />
      <polyline
        points={line}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

type Tone = 'bad' | 'good' | 'neutral'
const CHIP_TONES: Record<Tone, string> = {
  bad: 'bg-prio-urgent-bg text-prio-urgent',
  good: 'bg-[#e0f4ee] text-[#0b6553]',
  neutral: 'bg-prio-low-bg text-text-2',
}

export function Chip({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${CHIP_TONES[tone]}`}
    >
      {children}
    </span>
  )
}

/** Tira de KPIs: un solo panel con celdas separadas por líneas (2×2 en tablet, 1×4 en escritorio). */
export function KpiStrip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section
      aria-label={label}
      className="grid gap-px overflow-hidden rounded-panel border border-line bg-line shadow-panel sm:grid-cols-2 xl:grid-cols-4"
    >
      {children}
    </section>
  )
}

export function KpiCell({
  title,
  chip,
  value,
  note,
  trend,
}: {
  title: string
  chip?: ReactNode
  value: string
  note: ReactNode
  trend?: ReactNode
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2 bg-surface px-5 py-4">
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[0.8125rem] font-medium text-text-2">{title}</span>
        {chip}
      </div>
      <div className="flex items-end justify-between gap-3">
        <span className="font-display text-3xl leading-none font-bold tracking-tight tabular-nums">
          {value}
        </span>
        {trend}
      </div>
      <span className="text-xs text-text-3">{note}</span>
    </div>
  )
}
