const BOM = String.fromCharCode(0xfeff)

/** Escapa un valor CSV: comillas dobles y separadores/saltos de línea entre comillas. */
export function csvCell(value: string, separator: string): string {
  // Defensa contra inyección de fórmulas: Excel interpreta como fórmula lo que empieza por = + - @ (o tab/CR).
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return quote(safe, separator)
}

function quote(value: string, separator: string): string {
  const needsQuotes =
    value.includes(separator) || value.includes('"') || value.includes('\n') || value.includes('\r')
  return needsQuotes ? `"${value.replaceAll('"', '""')}"` : value
}

/** Texto CSV con BOM UTF-8 (para que Excel respete los acentos) y fin de línea CRLF. */
export function toCsv(rows: string[][], separator: string): string {
  const body = rows.map((row) => row.map((cell) => csvCell(cell, separator)).join(separator))
  return `${BOM}${body.join('\r\n')}\r\n`
}

export function downloadCsv(filename: string, content: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
