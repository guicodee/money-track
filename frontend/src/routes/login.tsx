import { createFileRoute, redirect } from '@tanstack/react-router'
import { AuthLayout, LoginForm } from '@/components/auth'
import { getSessionFn } from '@/server/auth'

export const Route = createFileRoute('/login')({
  beforeLoad: async () => {
    const { authenticated } = await getSessionFn()
    if (authenticated) throw redirect({ to: '/', search: { period: 'year' } })
  },
  head: () => ({ meta: [{ title: 'Entrar · Money Track' }] }),
  component: LoginPage,
})

function LoginPage() {
  return (
    <AuthLayout>
      <LoginForm />
    </AuthLayout>
  )
}