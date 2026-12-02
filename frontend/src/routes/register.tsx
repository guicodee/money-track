import { createFileRoute, redirect } from '@tanstack/react-router'
import { AuthLayout, RegisterForm } from '@/components/auth'
import { getSessionFn } from '@/server/auth'

export const Route = createFileRoute('/register')({
  beforeLoad: async () => {
    const { authenticated } = await getSessionFn()
    if (authenticated) throw redirect({ to: '/', search: { period: 'year' } })
  },
  head: () => ({ meta: [{ title: 'Criar conta · Money Track' }] }),
  component: RegisterPage,
})

function RegisterPage() {
  return (
    <AuthLayout>
      <RegisterForm />
    </AuthLayout>
  )
}