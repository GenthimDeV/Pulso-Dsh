import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: ReactNode
  /** Línea de contexto bajo el título (periodo, recuento, descripción breve). */
  subtitle?: ReactNode
  /** Antetítulo opcional (sección, migas o estado) sobre el título. */
  eyebrow?: ReactNode
  /** Controles de la página alineados a la derecha (filtros, rango, botones). */
  actions?: ReactNode
}

/** Cabecera común de página: un único h1 por ruta, contexto y acciones en una sola franja. */
export function PageHeader({ title, subtitle, eyebrow, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <header className="min-w-0">
        {eyebrow && (
          <div className="mb-1.5 flex flex-wrap items-center gap-2 text-sm text-text-3">
            {eyebrow}
          </div>
        )}
        <h1 className="font-display text-2xl leading-tight font-semibold tracking-tight">
          {title}
        </h1>
        {subtitle && <p className="mt-1 text-sm text-text-3">{subtitle}</p>}
      </header>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
