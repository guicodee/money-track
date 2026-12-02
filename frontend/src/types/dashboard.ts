export type Period = 'week' | '30d' | 'month' | 'year'
export type OperationType = 'EXPENSE' | 'INCOME' | 'TRANSFER'

export interface Account {
  id: string
  name: string
  balance: number
}

export interface MonthlyCashflow {
  month: string
  income: number
  expense: number
}

export interface CategoryExpense {
  id: string
  name: string
  color: string
  total: number
}

export interface Transaction {
  id: string
  title: string
  category: string
  amount: number
  type: OperationType
  date: string
  pending: boolean
}

export interface TransactionDay {
  date: string
  day: string
  label: string
  week: string
  total: number
  items: Transaction[]
}

export interface TransactionsPage {
  items: Transaction[]
  page: number
  totalPages: number
  total: number
}

export interface DashboardData {
  account: Account
  cashflow: MonthlyCashflow[]
  categories: CategoryExpense[]
  income: number
  expense: number
}