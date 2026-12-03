import { api } from '#/lib/api/server'
import type { AccountDto, PaginatedTransactionsDto } from '@/lib/api-types'
import { buildDashboard, toTransaction } from '@/lib/mappers'
import { periodRange, sixMonthsStart } from '@/lib/period'
import type { Period, TransactionsPage } from '@/types/dashboard'
import { createServerFn } from '@tanstack/react-start'
import { requireAccessToken } from './session'

const MAX_PAGES = 50

async function fetchAllTransactions(token: string, from: string, to: string) {
  const apiUrl = (page: number) => `/transactions?startDate=${from}&endDate=${to}&page=${page}`
  const first = await api<PaginatedTransactionsDto>(apiUrl(1), { token })
  const extra = Math.max(Math.min(first.totalPages, MAX_PAGES) - 1, 0)
  const rest = await Promise.all(
    Array.from({ length: extra }, (_, i) => api<PaginatedTransactionsDto>(apiUrl(i + 2), { token })),
  )
  
  return [first, ...rest].flatMap((p) => p.data)
}

export const getDashboardFn = createServerFn()
  .validator((d: { period: Period }) => d)
  .handler(async ({ data }) => {
    const token = await requireAccessToken()
    const range = periodRange(data.period)
    const windowStart = sixMonthsStart()
    const from = range.from < windowStart ? range.from : windowStart

    const [account, transactions] = await Promise.all([
      api<AccountDto>('/accounts/me', { token }),
      fetchAllTransactions(token, from, range.to),
    ])

    return buildDashboard(account, transactions, range)
  })

export const getTransactionsFn = createServerFn()
  .validator((d: { page: number }) => d)
  .handler(async ({ data }): Promise<TransactionsPage> => {
    const token = await requireAccessToken()
    const { 
      data: transactions, 
      page, 
      totalPages, 
      total 
    } = await 
      api<PaginatedTransactionsDto>(`/transactions?page=${data.page}`, { token })

    return {
      items: transactions.map(toTransaction),
      page: page,
      totalPages: totalPages,
      total: total,
    }
  })