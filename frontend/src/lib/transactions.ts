import { todayISO } from '@/lib/period'
import type { Transaction, TransactionDay } from '@/types/dashboard'

const fmt = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', ...options })
    .format(new Date(`${iso}T00:00:00Z`))
    .replace(/\./g, '')

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

function shift(iso: string, days: number) {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

function dayLabel(date: string) {
  const today = todayISO()
  const weekday = cap(fmt(date, { weekday: 'short' }))
  const month = fmt(date, { month: 'short' })
  if (date === today) return `Hoje · ${weekday} ${month}`
  if (date === shift(today, -1)) return `Ontem · ${weekday} ${month}`
  return `${weekday} · ${month}`
}

function weekLabel(date: string) {
  const dow = (new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7
  const start = shift(date, -dow)
  const end = shift(start, 6)
  const d = (iso: string) => fmt(iso, { day: '2-digit' })
  const m = (iso: string) => fmt(iso, { month: 'short' })
  return m(start) === m(end)
    ? `${d(start)} – ${d(end)} ${m(end)}`
    : `${d(start)} ${m(start)} – ${d(end)} ${m(end)}`
}

export function groupByDay(items: Transaction[]): TransactionDay[] {
  const days: TransactionDay[] = []

  for (const t of items) {
    const counts = t.type !== 'TRANSFER' && !t.pending
    const contribution = counts ? t.amount : 0
    const last = days.at(-1)

    if (last && last.date === t.date) {
      last.items.push(t)
      last.total += contribution
    } else {
      days.push({
        date: t.date,
        day: t.date.slice(8, 10),
        label: dayLabel(t.date),
        week: weekLabel(t.date),
        total: contribution,
        items: [t],
      })
    }
  }

  return days
}