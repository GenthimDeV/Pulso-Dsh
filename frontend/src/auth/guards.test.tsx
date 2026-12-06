import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Me } from '../api/session'
import { RequireAuth, RequireRole } from './guards'

const auth = vi.hoisted(() => ({ value: { status: 'anonymous', user: null } as unknown }))
vi.mock('./AuthContext', () => ({ useAuth: () => auth.value }))

const me = (role: Me['role']): Me => ({
  id: 1,
  username: 'u',
  first_name: '',
  last_name: '',
  role,
  team: '',
})

function setAuth(status: 'loading' | 'authenticated' | 'anonymous', user: Me | null = null) {
  auth.value = { status, user }
}

function renderAt(path: string, publicHome?: React.ReactNode) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<p>LOGIN</p>} />
        <Route path="/sin-perfil" element={<p>SIN PERFIL</p>} />
        <Route path="/tickets" element={<p>MIS TICKETS</p>} />
        <Route element={<RequireAuth publicHome={publicHome} />}>
          <Route path="/" element={<p>HOME</p>} />
          <Route element={<RequireRole roles={['agent']} />}>
            <Route path="/agentes" element={<p>AGENTES</p>} />
          </Route>
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => setAuth('anonymous'))

describe('RequireAuth', () => {
  it('mientras restaura la sesión muestra la carga, sin redirigir', () => {
    setAuth('loading')
    renderAt('/agentes')
    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(screen.queryByText('LOGIN')).not.toBeInTheDocument()
  })

  it('anónimo en una ruta privada va a /login', () => {
    renderAt('/agentes')
    expect(screen.getByText('LOGIN')).toBeInTheDocument()
  })

  it('anónimo en / ve la landing pública en vez de redirigir', () => {
    renderAt('/', <p>LANDING</p>)
    expect(screen.getByText('LANDING')).toBeInTheDocument()
  })

  it('autenticado en / ve la página, no la landing', () => {
    setAuth('authenticated', me('agent'))
    renderAt('/', <p>LANDING</p>)
    expect(screen.getByText('HOME')).toBeInTheDocument()
  })
})

describe('RequireRole', () => {
  it('deja pasar al rol permitido', () => {
    setAuth('authenticated', me('agent'))
    renderAt('/agentes')
    expect(screen.getByText('AGENTES')).toBeInTheDocument()
  })

  it('el solicitante va a su inicio (/tickets)', () => {
    setAuth('authenticated', me('requester'))
    renderAt('/agentes')
    expect(screen.getByText('MIS TICKETS')).toBeInTheDocument()
  })

  it('un usuario sin perfil va a /sin-perfil', () => {
    setAuth('authenticated', me(null))
    renderAt('/agentes')
    expect(screen.getByText('SIN PERFIL')).toBeInTheDocument()
  })
})
