import { formatBRL, formatSignedBRL } from '@/lib/format'
import type { Transaction } from '@/types/dashboard'

export function TransactionRow({ transaction: t }: { transaction: Transaction }) {
  const isTransfer = t.type === 'TRANSFER'
  const color = isTransfer ? 'text-subtle' : t.amount > 0 ? 'text-income' : 'text-ink'

  return (
    <div className="flex items-center justify-between gap-4 border border-line bg-surface px-4 py-3">
      <div>
        <div className="text-[17px] font-medium">{t.title}</div>
        <div className="mono-label mt-[3px] flex items-center gap-2 text-[11px] text-faint">
          {t.category}
          {t.pending && <span className="border border-accent-line px-1.5 text-[10px] text-accent">Pendente</span>}
        </div>
      </div>
      <div className={`text-[19px] ${color}`}>{isTransfer ? formatBRL(t.amount) : formatSignedBRL(t.amount)}</div>
    </div>
  )
}