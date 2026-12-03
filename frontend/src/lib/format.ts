const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function formatBRL(value: number) {
  return brl.format(value)
}

export function formatBRLWhole(value: number) {
  return brl.format(Math.trunc(value)).replace(/,00$/, '')
}

export function splitBRL(value: number): [string, string] {
  const full = formatBRL(value)
  const i = full.lastIndexOf(',')

  return [full.slice(0, i), full.slice(i)]
}

export function formatSignedBRL(value: number) {
  return `${value < 0 ? '–' : '+'}${formatBRL(Math.abs(value))}`
}

export function formatCompactNet(value: number) {
  const k = (Math.abs(value) / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })

  return `${value < 0 ? '-' : '+'}${k}k`
}

export function toCents(value: string): number {
  const v = value.trim()
  const negative = v.startsWith('-')
  const [int, dec = ''] = v.replace('-', '').split('.')
  const cents = Number(int) * 100 + Number(dec.padEnd(2, '0').slice(0, 2))
  
  return negative ? -cents : cents
}

export const fromCents = (cents: number) => cents / 100