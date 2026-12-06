import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import i18n from '../i18n'
import { NewTicket } from './NewTicket'

const t = (key: string) => i18n.t(key)

type Handler = (url: URL, init: RequestInit) => Response
let handler: Handler
const posts: unknown[] = []

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status })
}

beforeEach(() => {
  posts.length = 0
  handler = (url, init) => {
    if (url.pathname.endsWith('/categories/'))
      return json(200, [
        { id: 7, name: 'Acceso' },
        { id: 8, name: 'Red' },
      ])
    if (init.method === 'POST') {
      posts.push(JSON.parse(String(init.body)))
      return json(201, { code: 'PUL-9' })
    }
    return json(404, {})
  }
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: string, init: RequestInit) => handler(new URL(input), init)),
  )
})
afterEach(() => vi.unstubAllGlobals())

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/tickets/nuevo']}>
        <Routes>
          <Route path="/tickets/nuevo" element={<NewTicket />} />
          <Route path="/tickets/:code" element={<p>DETALLE</p>} />
          <Route path="/tickets" element={<p>LISTA</p>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
  return userEvent.setup()
}

async function fillValid(user: ReturnType<typeof userEvent.setup>) {
  await screen.findByRole('option', { name: 'Acceso' })
  await user.type(screen.getByLabelText(t('newTicket.subject')), '  No entro  ')
  await user.selectOptions(screen.getByLabelText(t('newTicket.category')), 'Acceso')
  await user.selectOptions(
    screen.getByLabelText(t('newTicket.priority')),
    t('tickets.priority.high'),
  )
  await user.type(screen.getByLabelText(t('newTicket.description')), '  Falla el login  ')
}

describe('NewTicket', () => {
  it('con el formulario vacío marca los campos obligatorios y no envía nada', async () => {
    const user = setup()
    await screen.findByRole('option', { name: 'Acceso' })
    await user.click(screen.getByRole('button', { name: t('newTicket.submit') }))

    expect(screen.getAllByRole('alert')).toHaveLength(3)
    expect(screen.getByLabelText(t('newTicket.subject'))).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText(t('newTicket.category'))).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByText(t('newTicket.errors.pickCategory'))).toBeInTheDocument()
    expect(posts).toHaveLength(0)
  })

  it('texto solo con espacios cuenta como vacío', async () => {
    const user = setup()
    await screen.findByRole('option', { name: 'Acceso' })
    await user.type(screen.getByLabelText(t('newTicket.subject')), '   ')
    await user.click(screen.getByRole('button', { name: t('newTicket.submit') }))
    expect(screen.getByLabelText(t('newTicket.subject'))).toHaveAttribute('aria-invalid', 'true')
    expect(posts).toHaveLength(0)
  })

  it('envía los datos recortados y con la categoría numérica, y va al detalle', async () => {
    const user = setup()
    await fillValid(user)
    await user.click(screen.getByRole('button', { name: t('newTicket.submit') }))

    expect(await screen.findByText('DETALLE')).toBeInTheDocument()
    expect(posts).toEqual([
      { subject: 'No entro', description: 'Falla el login', category: 7, priority: 'high' },
    ])
  })

  it('muestra el error de campo que devuelve la API (400)', async () => {
    const base = handler
    handler = (url, init) =>
      init.method === 'POST' ? json(400, { subject: 'max_length' }) : base(url, init)
    const user = setup()
    await fillValid(user)
    await user.click(screen.getByRole('button', { name: t('newTicket.submit') }))

    expect(await screen.findByText(t('newTicket.errors.tooLong'))).toBeInTheDocument()
    expect(screen.getByLabelText(t('newTicket.subject'))).toHaveAttribute('aria-invalid', 'true')
    expect(screen.queryByText('DETALLE')).not.toBeInTheDocument()
  })

  it('con un fallo de red muestra el aviso general y conserva lo escrito', async () => {
    const base = handler
    handler = (url, init) => {
      if (init.method === 'POST') throw new TypeError('network')
      return base(url, init)
    }
    const user = setup()
    await fillValid(user)
    await user.click(screen.getByRole('button', { name: t('newTicket.submit') }))

    expect(await screen.findByText(t('errors.network'))).toBeInTheDocument()
    expect(screen.getByLabelText(t('newTicket.description'))).toHaveValue('  Falla el login  ')
  })

  it('si fallan las categorías, ofrece reintentar', async () => {
    const base = handler
    let fail = true
    handler = (url, init) =>
      url.pathname.endsWith('/categories/') && fail ? json(500, {}) : base(url, init)
    const user = setup()

    expect(await screen.findByText(new RegExp(t('newTicket.categoriesFailed')))).toBeInTheDocument()
    expect(screen.getByLabelText(t('newTicket.category'))).toBeDisabled()
    fail = false
    await user.click(screen.getByRole('button', { name: t('tickets.retry') }))
    await waitFor(() => expect(screen.getByLabelText(t('newTicket.category'))).toBeEnabled())
    expect(screen.getByRole('option', { name: 'Red' })).toBeInTheDocument()
  })
})
