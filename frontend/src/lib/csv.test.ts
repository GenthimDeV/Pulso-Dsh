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

  it('csvCell neutraliza celdas que Excel interpretaría como fórmula', () => {
    expect(csvCell('=SUM(A1)', ';')).toBe("'=SUM(A1)")
    expect(csvCell('+1', ';')).toBe("'+1")
    expect(csvCell('-2', ';')).toBe("'-2")
    expect(csvCell('@cmd', ';')).toBe("'@cmd")
    expect(csvCell('=a;b', ';')).toBe(`"'=a;b"`)
    expect(csvCell('a=b', ';')).toBe('a=b')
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
