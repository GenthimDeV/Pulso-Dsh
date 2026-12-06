/** Trazo de la marca: línea plana con un único latido en el centro (mismo dibujo que el favicon). */
const POINTS = '0,12 46,12 51,12 55,4 61,20 65,8 68,12 73,12 120,12'
const FLAT = '0,12 120,12'

interface PulseLineProps {
  className?: string
  /** Dibuja el latido en bucle (se detiene con prefers-reduced-motion). */
  animated?: boolean
  /** `false` dibuja la línea plana (sin latido), p. ej. API caída. */
  beat?: boolean
}

/**
 * Motivo decorativo «Pulso». Siempre aria-hidden: nunca transmite información por sí solo.
 * Se estira al ancho del contenedor sin deformar el grosor del trazo; el color sale de `currentColor`.
 */
export function PulseLine({ className = '', animated = false, beat = true }: PulseLineProps) {
  return (
    <svg
      viewBox="0 0 120 24"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <polyline
        points={beat ? POINTS : FLAT}
        pathLength={100}
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        strokeDasharray={animated ? 100 : undefined}
        className={animated ? 'animate-pulse-trace' : undefined}
      />
    </svg>
  )
}
