import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { PageHeader } from './PageHeader'
import { PulseLine } from './PulseLine'

describe('PageHeader', () => {
  it('renderiza un único h1 con subtítulo y acciones', () => {
    render(
      <PageHeader title="Panel" subtitle="Últimos 7 días" actions={<button>Filtrar</button>} />,
    )
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { name: 'Panel' })).toBeInTheDocument()
    expect(screen.getByText('Últimos 7 días')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Filtrar' })).toBeInTheDocument()
  })
})

describe('PulseLine', () => {
  it('es decorativa: aria-hidden y no enfocable', () => {
    const { container } = render(<PulseLine />)
    const svg = container.querySelector('svg')
    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(svg).toHaveAttribute('focusable', 'false')
  })

  it('solo anima si se pide y dibuja línea plana sin latido', () => {
    const { container, rerender } = render(<PulseLine />)
    expect(container.querySelector('.animate-pulse-trace')).toBeNull()
    rerender(<PulseLine animated />)
    expect(container.querySelector('.animate-pulse-trace')).not.toBeNull()
    rerender(<PulseLine beat={false} />)
    expect(container.querySelector('polyline')).toHaveAttribute('points', '0,12 120,12')
  })
})
