import type { Period } from '@/types/dashboard'

const TZ = 'America/Sao_Paulo'

export function todayISO(now = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: TZ }).format(now)
}

function shift(iso: string, days: number) {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

export function periodRange(period: Period) {
  const to = todayISO()
  const from =
    period === 'week' ? shift(to, -6)
    : period === '30d' ? shift(to, -29)
    : period === 'month' ? `${to.slice(0, 8)}01`
    : `${to.slice(0, 4)}-01-01`
  return { from, to }
}

export function sixMonthsStart() {
  const to = todayISO()
  let y = Number(to.slice(0, 4))
  let m = Number(to.slice(5, 7)) - 5
  if (m < 1) { m += 12; y -= 1 }
  return `${y}-${String(m).padStart(2, '0')}-01`
}

export const periodLabels: Record<Period, string> = {
  week: 'na semana',
  '30d': 'em 30 dias',
  month: 'no mês',
  year: 'no ano',
}