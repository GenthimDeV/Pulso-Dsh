import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  clearTokens,
  expireSession,
  getAccessToken,
  getRefreshToken,
  getSessionGeneration,
  onSessionExpired,
  setRefreshedTokens,
  startSession,
} from './tokens'

beforeEach(() => clearTokens())

describe('tokens', () => {
  it('startSession guarda el access en memoria y el refresh en localStorage', () => {
    startSession('a1', 'r1')
    expect(getAccessToken()).toBe('a1')
    expect(getRefreshToken()).toBe('r1')
    expect(localStorage.getItem('pulso.refresh')).toBe('r1')
  })

  it('startSession y clearTokens suben la generación', () => {
    const g0 = getSessionGeneration()
    startSession('a', 'r')
    const g1 = getSessionGeneration()
    clearTokens()
    expect(g1).toBe(g0 + 1)
    expect(getSessionGeneration()).toBe(g1 + 1)
  })

  it('una renovación de la misma generación escribe los tokens rotados', () => {
    startSession('a1', 'r1')
    const startedAt = getSessionGeneration()
    expect(setRefreshedTokens('a2', 'r2', startedAt)).toBe(true)
    expect(getAccessToken()).toBe('a2')
    expect(getRefreshToken()).toBe('r2')
  })

  it('una renovación de una generación anterior se descarta (no revive la sesión)', () => {
    startSession('a1', 'r1')
    const startedAt = getSessionGeneration()
    clearTokens() // logout mientras la renovación estaba en vuelo
    expect(setRefreshedTokens('a2', 'r2', startedAt)).toBe(false)
    expect(getAccessToken()).toBeNull()
    expect(getRefreshToken()).toBeNull()
  })

  it('una renovación vieja no pisa un login posterior', () => {
    startSession('a1', 'r1')
    const startedAt = getSessionGeneration()
    startSession('b1', 'rb1')
    expect(setRefreshedTokens('a2', 'r2', startedAt)).toBe(false)
    expect(getAccessToken()).toBe('b1')
    expect(getRefreshToken()).toBe('rb1')
  })

  it('clearTokens borra access y refresh', () => {
    startSession('a', 'r')
    clearTokens()
    expect(getAccessToken()).toBeNull()
    expect(localStorage.getItem('pulso.refresh')).toBeNull()
  })

  it('expireSession limpia y avisa a los oyentes; el aviso se puede cancelar', () => {
    const listener = vi.fn()
    const off = onSessionExpired(listener)
    startSession('a', 'r')
    expireSession()
    expect(listener).toHaveBeenCalledTimes(1)
    expect(getAccessToken()).toBeNull()
    off()
    expireSession()
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('sin localStorage la sesión sigue funcionando en memoria', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    expect(() => startSession('a', 'r')).not.toThrow()
    expect(getAccessToken()).toBe('a')
    spy.mockRestore()
  })
})
