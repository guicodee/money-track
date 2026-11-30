import { splitBRL } from '@/lib/format'

const SAMPLE = { balance: 35972.25, accounts: 3, income: 43400, expense: 13447.39 }

export function BalancePreview() {
  const [main, cents] = splitBRL(SAMPLE.balance)

  return (
    <div aria-hidden className="max-w-[420px] border border-line bg-canvas px-7 py-6 max-md:hidden">
      <div className="flex justify-between">
        <span className="mono-label text-xs text-subtle">Saldo acumulado</span>
        <span className="mono-label text-xs text-faint">{SAMPLE.accounts} contas</span>
      </div>

      <div className="mb-[18px] mt-3 text-[40px] font-medium tracking-[-0.035em]">
        {main}
        <span className="text-faint">{cents}</span>
      </div>

      <div className="flex h-1.5 gap-0.5">
        <div className="bg-income" style={{ flex: `${SAMPLE.income} 1 0` }} />
        <div className="bg-expense" style={{ flex: `${SAMPLE.expense} 1 0` }} />
      </div>

      <div className="mono-label mt-3 flex justify-between text-[11px]">
        <span className="text-income">▲ Entrada</span>
        <span className="text-expense">▼ Gasto</span>
      </div>
    </div>
  )
}