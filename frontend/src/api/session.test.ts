import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { login, logout, restoreSession } from './session'
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  onSessionExpired,
  startSession,
} from './tokens'
import { apiFetch } from './client'

const ME = { id: 1, username: 'ana', first_name: 'Ana', last_name: 'X', role: 'agent', team: 'T' }

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status })
}

type Handler = (url: URL, init: RequestInit) => Response | Promise<Response>
let handler: Handler
const calls: { path: string; init: RequestInit }[] = []

beforeEach(() => {
  clearTokens()
  calls.length = 0
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: string, init: RequestInit) => {
      const url = new URL(input)
      calls.push({ path: url.pathname.replace(/^.*\/api\/v1/, ''), init })
      return handler(url, init)
    }),
  )
})
afterEach(() => vi.unstubAllGlobals())

const paths = () => calls.map((c) => c.path)

describe('login', () => {
  it('guarda los tokens y devuelve el perfil', async () => {
    handler = (url) =>
      url.pathname.endsWith('/auth/token/')
        ? json(200, { access: 'A', refresh: 'R' })
        : json(200, ME)
    await expect(login('ana', 'pw')).resolves.toMatchObject({ username: 'ana' })
    expect(getAccessToken()).toBe('A')
    expect(getRefreshToken()).toBe('R')
  })

  it('si /me falla, no deja una sesión a medias', async () => {
    handler = (url) =>
      url.pathname.endsWith('/auth/token/')
        ? json(200, { access: 'A', refresh: 'R' })
        : json(500, {})
    await expect(login('ana', 'pw')).rejects.toBeTruthy()
    expect(getAccessToken()).toBeNull()
    expect(getRefreshToken()).toBeNull()
  })
})

describe('restoreSession', () => {
  it('sin refresh guardado no hay sesión y no llama a la red', async () => {
    handler = () => json(200, {})
    await expect(restoreSession()).resolves.toBeNull()
    expect(calls).toHaveLength(0)
  })

  it('renueva con el refresh guardado y rota el refresh', async () => {
    localStorage.setItem('pulso.refresh', 'R1')
    handler = (url) =>
      url.pathname.endsWith('/auth/token/refresh/')
        ? json(200, { access: 'A2', refresh: 'R2' })
        : json(200, ME)
    await expect(restoreSession()).resolves.toMatchObject({ id: 1 })
    expect(getRefreshToken()).toBe('R2')
    expect(getAccessToken()).toBe('A2')
  })

  it('con el refresh rechazado limpia los tokens y devuelve null', async () => {
    localStorage.setItem('pulso.refresh', 'MALO')
    handler = () => json(401, { detail: 'x' })
    await expect(restoreSession()).resolves.toBeNull()
    expect(getRefreshToken()).toBeNull()
  })

  it('con la red caída conserva el refresh (puede seguir siendo válido)', async () => {
    localStorage.setItem('pulso.refresh', 'R1')
    handler = () => {
      throw new TypeError('network')
    }
    await expect(restoreSession()).rejects.toBeTruthy()
    expect(getRefreshToken()).toBe('R1')
  })
})

describe('logout', () => {
  it('limpia el estado local aunque el servidor falle y avisa con el refresh', async () => {
    startSession('A', 'R')
    handler = () => json(500, {})
    await expect(logout()).resolves.toBeUndefined()
    expect(getAccessToken()).toBeNull()
    expect(getRefreshToken()).toBeNull()
    expect(paths()).toEqual(['/auth/logout/'])
    expect(JSON.parse(String(calls[0]?.init.body))).toEqual({ refresh: 'R' })
  })

  it('sin refresh no llama al servidor', async () => {
    handler = () => json(200, {})
    await logout()
    expect(calls).toHaveLength(0)
  })
})

describe('apiFetch: 401 y renovación', () => {
  it('renueva y reintenta una vez con el token nuevo', async () => {
    startSession('VIEJO', 'R1')
    handler = (url, init) => {
      if (url.pathname.endsWith('/auth/token/refresh/'))
        return json(200, { access: 'NUEVO', refresh: 'R2' })
      const auth = (init.headers as Record<string, string>).Authorization
      return auth === 'Bearer NUEVO' ? json(200, { ok: true }) : json(401, {})
    }
    await expect(apiFetch('/tickets/')).resolves.toEqual({ ok: true })
    expect(paths()).toEqual(['/tickets/', '/auth/token/refresh/', '/tickets/'])
  })

  it('dos 401 simultáneos comparten una sola renovación', async () => {
    startSession('VIEJO', 'R1')
    handler = (url, init) => {
      if (url.pathname.endsWith('/auth/token/refresh/'))
        return json(200, { access: 'NUEVO', refresh: 'R2' })
      const auth = (init.headers as Record<string, string>).Authorization
      return auth === 'Bearer NUEVO' ? json(200, {}) : json(401, {})
    }
    await Promise.all([apiFetch('/a/'), apiFetch('/b/')])
    expect(paths().filter((p) => p === '/auth/token/refresh/')).toHaveLength(1)
  })

  it('con el refresh rechazado expulsa la sesión', async () => {
    startSession('VIEJO', 'R1')
    const expired = vi.fn()
    const off = onSessionExpired(expired)
    handler = () => json(401, {})
    await expect(apiFetch('/tickets/')).rejects.toMatchObject({ status: 401 })
    expect(expired).toHaveBeenCalledTimes(1)
    expect(getRefreshToken()).toBeNull()
    off()
  })
})
