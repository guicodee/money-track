import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { formatSignedBRL } from '@/lib/format'
import { groupByDay } from '@/lib/transactions'
import { getTransactionsFn } from '@/server/dashboard'
import type { TransactionsPage } from '@/types/dashboard'
import { SectionHeading } from './section-heading'
import { TransactionRow } from './transaction-row'
import { useServerFn } from '@tanstack/react-start'

const INITIAL = 10
const STEP = 5

export function RecentTransactions({ initial }: { initial: TransactionsPage }) {
  const [items, setItems] = useState(initial.items)
  const [page, setPage] = useState(initial.page)
  const [visible, setVisible] = useState(INITIAL)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)

  const getTransactions = useServerFn(getTransactionsFn)

  const { totalPages, total } = initial
  const remaining = total - visible
  const days = groupByDay(items.slice(0, visible))

  async function showMore() {
    const next = await getTransactions({ data: { page: page + 1 } })
    if (!next) return

    const target = visible + STEP
    if (target <= items.length || page >= totalPages) {
      setVisible(target)
      return
    }

    setLoading(true)
    setError(false)
    try {
      const next = await getTransactionsFn({ data: { page: page + 1 } })
      setItems((prev) => [...prev, ...next.items.filter((n) => !prev.some((p) => p.id === n.id))])
      setPage(next.page)
      setVisible(target)
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section>
      <SectionHeading eyebrow="Movimentações" title="Transações recentes" />

      <ScrollArea className="h-[560px] border-t border-line">
        <div className="pr-4">
          {days.length === 0 && (
            <p className="mono-label py-10 text-center text-xs text-faint">Nenhuma transação ainda</p>
          )}
          {days.map((d, i) => (
            <div key={d.date}>
              {d.week !== days[i - 1]?.week && (
                <div className="mono-label border-b border-line bg-surface px-4 py-2 text-xs text-subtle">
                  Semana de {d.week}
                </div>
              )}
              <div className="flex flex-wrap gap-6 border-b border-line py-6">
                <div className="basis-[150px]">
                  <div className="text-5xl font-medium leading-none tracking-[-0.04em] text-accent">{d.day}</div>
                  <div className="mono-label mt-2 text-xs text-subtle">{d.label}</div>
                  <div className={`mono-label mt-1 text-xs ${d.total > 0 ? 'text-income' : 'text-subtle'}`}>
                    {formatSignedBRL(d.total)}
                  </div>
                </div>
                <div className="flex flex-1 basis-[360px] flex-col gap-0.5">
                  {d.items.map((t) => (
                    <TransactionRow key={t.id} transaction={t} />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      <div className="border-t border-line pt-4">
        {remaining > 0 ? (
          <Button
            variant="outline"
            className="mono-label w-full rounded-none"
            onClick={showMore}
            disabled={loading}
          >
            {loading ? 'Carregando…' : `Ver mais ${Math.min(STEP, remaining)} de semanas anteriores`}
          </Button>
        ) : (
          <p className="mono-label py-2 text-center text-xs text-faint">Fim do histórico disponível</p>
        )}
        {error && (
          <p role="alert" className="mono-label mt-2 text-center text-xs text-expense">
            Não foi possível carregar. Tente novamente.
          </p>
        )}
      </div>
    </section>
  )
}