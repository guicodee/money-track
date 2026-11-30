import { createFileRoute } from '@tanstack/react-router'
import {
  BalanceHero,
  CashflowChart,
  CategoryBreakdown,
  DashboardHeader,
  RecentTransactions,
  SummaryCards,
} from '@/components/dashboard'
import { periodLabels } from '@/lib/period'
import { getDashboardFn, getTransactionsFn } from '@/server/dashboard'
import type { Period } from '@/types/dashboard'

const PERIODS: Period[] = ['week', '30d', 'month', 'year']

export const Route = createFileRoute('/_authed/')({
  validateSearch: (s: Record<string, unknown>): { period: Period } => ({
    period: PERIODS.includes(s.period as Period) ? (s.period as Period) : 'year',
  }),
  loaderDeps: ({ search }) => ({ period: search.period }),
  loader: async ({ deps }) => {
    const [dashboard, feed] = await Promise.all([
      getDashboardFn({ data: { period: deps.period } }),
      getTransactionsFn({ data: { page: 1 } }),
    ])
    return { dashboard, feed }
  },
  component: DashboardPage,
})

function DashboardPage() {
  const { dashboard: data, feed } = Route.useLoaderData()
  const { period } = Route.useSearch()
  const navigate = Route.useNavigate()

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <DashboardHeader
        period={period}
        onPeriodChange={(p) => navigate({ search: { period: p } })}
        periodCaption={`${new Date().getFullYear()} · BRL`}
      />

      <main className="mx-auto flex max-w-[1360px] flex-col gap-14 px-10 py-12 max-sm:px-5">
        <section className="flex flex-wrap items-stretch gap-12">
          <BalanceHero
            total={data.account.balance}
            accountName={data.account.name}
            periodResult={data.income - data.expense}
            periodLabel={periodLabels[period]}
          />
          <CashflowChart data={data.cashflow} />
        </section>

        <SummaryCards income={data.income} expense={data.expense} />
        <CategoryBreakdown categories={data.categories} />
        <RecentTransactions initial={feed} />
      </main>
    </div>
  )
}