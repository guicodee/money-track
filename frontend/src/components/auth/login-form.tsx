import { useState } from 'react'
import { useForm } from '@tanstack/react-form'
import { useNavigate } from '@tanstack/react-router'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { loginSchema } from '@/lib/schemas/auth'
import { loginFn } from '@/server/auth'
import { PasswordInput } from './password-input'
import { FormField } from '../ui/field'

export function LoginForm() {
  const navigate = useNavigate()
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: { email: '', password: '' },
    validators: { onBlur: loginSchema, onSubmit: loginSchema },
    onSubmit: async ({ value }) => {
      setServerError(null)
      try {
        const res = await loginFn({ data: value })
        if (!res.ok) {
          setServerError(res.message)
          return
        }
        await navigate({ to: '/', search: { period: 'year' } })
      } catch {
        setServerError('Não foi possível entrar agora. Tente novamente.')
      }
    },
  })

  return (
    <>
      <div className="eyebrow">Acesso</div>
      <h1 className="mb-2 mt-3 text-4xl font-normal tracking-[-0.025em]">Entrar na sua conta</h1>
      <p className="mb-10 text-subtle">Use o e-mail e a senha do seu cadastro.</p>

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          e.stopPropagation()
          form.handleSubmit()
        }}
        className="flex flex-col gap-6"
      >
        <form.Field name="email">
          {(field) => {
            const invalid = field.state.meta.errors.length > 0
            return (
              <FormField id="email" label="E-mail" errors={field.state.meta.errors}>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="voce@email.com"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => {
                    field.handleChange(e.target.value)
                    setServerError(null)
                  }}
                  aria-invalid={invalid}
                  aria-describedby={invalid ? 'email-error' : undefined}
                />
              </FormField>
            )
          }}
        </form.Field>

        <form.Field name="password">
          {(field) => {
            const invalid = field.state.meta.errors.length > 0
            return (
              <FormField id="password" label="Senha" errors={field.state.meta.errors}>
                <PasswordInput
                  id="password"
                  name="password"
                  autoComplete="current-password"
                  placeholder="Sua senha"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => {
                    field.handleChange(e.target.value)
                    setServerError(null)
                  }}
                  aria-invalid={invalid}
                  aria-describedby={invalid ? 'password-error' : undefined}
                />
              </FormField>
            )
          }}
        </form.Field>

        {serverError && (
          <div role="alert" className="border border-expense-line bg-expense/10 px-4 py-3 text-sm text-expense">
            {serverError}
          </div>
        )}

        <form.Subscribe selector={(s) => s.isSubmitting}>
          {(isSubmitting) => (
            <Button type="submit" disabled={isSubmitting} className="mono-label h-11 w-full rounded-none">
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden />
                  Entrando…
                </>
              ) : (
                'Entrar'
              )}
            </Button>
          )}
        </form.Subscribe>
      </form>

      <p className="mt-8 text-sm text-subtle">
        Ainda não tem conta?{' '}
        <a href="/register" className="text-accent underline-offset-4 hover:underline">
          Criar conta
        </a>
      </p>
    </>
  )
}