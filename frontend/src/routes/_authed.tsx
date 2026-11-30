import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { getSessionFn } from '@/server/auth'

export const Route = createFileRoute('/_authed')({
  beforeLoad: async () => {
    const { authenticated } = await getSessionFn()
    if (!authenticated) throw redirect({ to: '/login' })
  },
  component: () => <Outlet />,
})