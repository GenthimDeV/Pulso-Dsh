import { describe, expect, it } from 'vitest'
import { csvCell, toCsv } from './csv'

describe('csv', () => {
  it('csvCell solo entrecomilla cuando hace falta y duplica las comillas', () => {
    expect(csvCell('simple', ';')).toBe('simple')
    expect(csvCell('a;b', ';')).toBe('"a;b"')
    expect(csvCell('a,b', ';')).toBe('a,b')
    expect(csvCell('dice "hola"', ';')).toBe('"dice ""hola"""')
    expect(csvCell('línea1\nlínea2', ';')).toBe('"línea1\nlínea2"')
  })

  it('toCsv añade BOM UTF-8, separa con el separador y termina en CRLF', () => {
    const out = toCsv(
      [
        ['a', 'b'],
        ['1', 'x;y'],
      ],
      ';',
    )
    expect(out).toBe('﻿a;b\r\n1;"x;y"\r\n')
  })
})
