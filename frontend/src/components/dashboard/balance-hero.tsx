import type { ReactNode } from 'react'
import { formatBRL, splitBRL } from '@/lib/format'

interface Props {
  total: number
  accountName: string
  periodResult: number
  periodLabel: string
  children?: ReactNode
}

export function BalanceHero({ total, accountName, periodResult, periodLabel, children }: Props) {
  const [main, cents] = splitBRL(total)
  const positive = periodResult >= 0

  return (
    <div className="flex flex-1 basis-[380px] flex-col justify-between gap-8">
      <div>
        <div className="eyebrow">Saldo atual · {accountName}</div>
        <div className="mt-5 text-[68px] font-medium leading-none">
          {main}
          <span className="text-faint">{cents}</span>
        </div>
        <div
          className={
            positive
              ? 'mt-5 inline-flex items-center gap-2.5 border border-income-line bg-income/10 px-3.5 py-2'
              : 'mt-5 inline-flex items-center gap-2.5 border border-expense-line bg-expense/10 px-3.5 py-2'
          }
        >
          <span aria-hidden className={positive ? 'text-income' : 'text-expense'}>
            {positive ? '▲' : '▼'}
          </span>
          <span className={`mono-label text-xs ${positive ? 'text-income' : 'text-expense'}`}>
            {positive ? '+' : '-'}
            {formatBRL(Math.abs(periodResult))} {periodLabel}
          </span>
        </div>
      </div>
      {children}
    </div>
  )
}