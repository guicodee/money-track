export type Currency = 'BRL' | 'USD'
export type OperationType = 'EXPENSE' | 'INCOME' | 'TRANSFER'
export type TransactionStatus = 'PENDING' | 'EFFECTIVE'

export interface AccountDto {
  id: number
  name: string
  currentBalance: string
  currency: Currency
  isActive: boolean
}

export interface TransactionDto {
  id: number
  description: string
  amount: string
  operationType: OperationType
  occurredAt: string
  status: TransactionStatus | null
  account: { id: number; name: string; isActive: boolean }
  category: { id: number; description: string; categoryType: string } | null
}

export interface PaginatedTransactionsDto {
  data: TransactionDto[]
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface AccountsResponseDto {
  data: AccountDto[]
}