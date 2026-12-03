import type { AccountDto, TransactionDto } from '@/lib/api-types'
import { sixMonthsStart } from '@/lib/period'
import type { Account, DashboardData, Transaction } from '@/types/dashboard'
import { fromCents, toCents } from './format'

const PALETTE = ['#dfff2e', '#4fd1f5', '#c9a0ff', '#3ddc84', '#7c83ff', '#ff7a68', '#ffb547', '#f2f3f7']
const MAX_CATEGORIES = 7

export function toAccount(dto: AccountDto): Account {
  return { id: String(dto.id), name: dto.name, balance: Number(dto.currentBalance) }
}

export function toTransaction(dto: TransactionDto): Transaction {
  const value = Math.abs(fromCents(toCents(dto.amount)))

  return {
    id: String(dto.id),
    title: dto.description,
    category: dto.category?.description ?? (dto.operationType === 'TRANSFER' ? 'Transferência' : 'Sem categoria'),
    amount: dto.operationType === 'EXPENSE' ? -value : value,
    type: dto.operationType,
    date: dto.occurredAt.slice(0, 10),
    pending: dto.status === 'PENDING',
  }
}

function monthKeys() {
  const start = sixMonthsStart()
  let y = Number(start.slice(0, 4))
  let m = Number(start.slice(5, 7))

  return Array.from({ length: 6 }, () => {
    const key = `${y}-${String(m).padStart(2, '0')}`
    m += 1

    if (m > 12) { m = 1; y += 1 }

    return key
  })
}

function monthName(key: string) {
  const raw = new Intl.DateTimeFormat('pt-BR', { month: 'short', timeZone: 'UTC' })
    .format(new Date(`${key}-01T00:00:00Z`))
    .replace('.', '')
    
  return raw.charAt(0).toUpperCase() + raw.slice(1)
}

export function buildDashboard(
  accountDto: AccountDto,
  txDtos: TransactionDto[],
  range: { from: string; to: string },
): DashboardData {
  let income = 0
  let expense = 0
  const byCategory = new Map<string, number>()
  const byMonth = new Map<string, { income: number; expense: number }>()

  for (const transaction of txDtos) {
    if (transaction.status === 'PENDING' || transaction.operationType === 'TRANSFER') continue

    const cents = Math.abs(toCents(transaction.amount))
    const date = transaction.occurredAt.slice(0, 10)
    const isIncome = transaction.operationType === 'INCOME'

    const month = byMonth.get(date.slice(0, 7)) ?? { income: 0, expense: 0 }
    if (isIncome) month.income += cents
    else month.expense += cents
    byMonth.set(date.slice(0, 7), month)

    if (date >= range.from && date <= range.to) {
      if (isIncome) income += cents
      else {
        expense += cents
        const name = transaction.category?.description ?? 'Sem categoria'
        byCategory.set(name, (byCategory.get(name) ?? 0) + cents)
      }
    }
  }

  const sorted = [...byCategory.entries()].sort((a, b) => b[1] - a[1])
  const top = sorted.slice(0, MAX_CATEGORIES)
  const others = sorted.slice(MAX_CATEGORIES).reduce((sum, [, v]) => sum + v, 0)

  if (others > 0) top.push(['Outras', others])

  return {
    account: toAccount(accountDto),
    income: fromCents(income),
    expense: fromCents(expense),
    cashflow: monthKeys().map((key) => {
      const m = byMonth.get(key) ?? { income: 0, expense: 0 }

      return { month: monthName(key), income: fromCents(m.income), expense: fromCents(m.expense) }
    }),
    categories: top.map(([name, cents], i) => ({
      id: `cat-${i}`,
      name,
      color: PALETTE[i],
      total: fromCents(cents),
    })),
  }
}