import { renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import i18n from './index'
import { isoWeek, useFormatters } from './format'

describe('isoWeek', () => {
  it.each([
    ['2026-01-01T12:00:00Z', 1],
    ['2026-11-14T12:00:00Z', 46],
    ['2026-12-31T12:00:00Z', 53],
    ['2027-01-03T12:00:00Z', 53], // domingo: aún semana 53 de 2026
    ['2027-01-04T12:00:00Z', 1],
  ])('%s → S%i', (date, week) => {
    expect(isoWeek(date)).toBe(week)
  })
})

describe('useFormatters', () => {
  const NOW = new Date('2026-12-06T12:00:00Z')
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    void i18n.changeLanguage('es')
  })
  afterEach(() => vi.useRealTimers())

  const fmt = () => renderHook(() => useFormatters()).result.current

  it('duration: la unidad más grande que quepa', () => {
    const { duration } = fmt()
    expect(duration(0)).toBe('< 1 min')
    expect(duration(-5000)).toBe('< 1 min')
    expect(duration(12 * 60_000)).toBe('12 min')
    expect(duration(3 * 3_600_000 + 20 * 60_000)).toBe('3 h 20 min')
    expect(duration(3 * 3_600_000)).toBe('3 h')
    expect(duration(50 * 3_600_000)).toBe('2 d')
  })

  it('relative: segundos, minutos, horas y días hacia el pasado', () => {
    const { relative } = fmt()
    expect(relative(new Date(NOW.getTime() - 5 * 60_000))).toBe('hace 5 minutos')
    expect(relative(new Date(NOW.getTime() - 2 * 3_600_000))).toBe('hace 2 horas')
    expect(relative(new Date(NOW.getTime() - 24 * 3_600_000))).toBe('ayer')
    expect(relative(NOW)).toBe('ahora')
  })

  it('number y date siguen el idioma activo', async () => {
    expect(fmt().number(1234.5)).toBe('1234,5')
    await i18n.changeLanguage('en')
    const en = fmt()
    expect(en.number(1234.5)).toBe('1,234.5')
    expect(en.duration(5 * 60_000)).toBe('5 min')
  })
})
