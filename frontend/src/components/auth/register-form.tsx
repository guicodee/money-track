import { useState } from 'react'
import { useForm } from '@tanstack/react-form'
import { useNavigate } from '@tanstack/react-router'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { registerFields, registerSchema } from '@/lib/schemas/auth'
import { registerFn } from '@/server/auth'
import { PasswordInput } from './password-input'
import { FormField } from '../ui/field'

interface FieldLike {
  state: { value: string; meta: { errors: unknown[] } }
  handleBlur: () => void
  handleChange: (value: string) => void
}

function fieldProps(field: FieldLike, id: string, onEdit: () => void) {
  const invalid = field.state.meta.errors.length > 0
  return {
    id,
    name: id,
    value: field.state.value,
    onBlur: field.handleBlur,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      field.handleChange(e.target.value)
      onEdit()
    },
    'aria-invalid': invalid,
    'aria-describedby': invalid ? `${id}-error` : undefined,
  }
}

export function RegisterForm() {
  const navigate = useNavigate()
  const [serverError, setServerError] = useState<string | null>(null)
  const clearError = () => setServerError(null)

  const form = useForm({
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
    validators: { onSubmit: registerSchema },
    onSubmit: async ({ value }) => {
      setServerError(null)
      try {
        const res = await registerFn({ data: value })
        if (!res.ok) {
          setServerError(res.message)
          return
        }
        if (res.loggedIn) await navigate({ to: '/', search: { period: 'year' } })
        else await navigate({ to: '/login' })
      } catch {
        setServerError('Não foi possível criar a conta agora. Tente novamente.')
      }
    },
  })

  return (
    <>
      <div>
        <div className="eyebrow">Cadastro</div>
        <h1 className="mb-2 mt-3.5 text-[44px] font-medium leading-[1.05] tracking-[-0.03em]">Criar conta</h1>
        <p className="text-base text-subtle">Preencha os dados para começar a organizar suas finanças.</p>
      </div>

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          e.stopPropagation()
          form.handleSubmit()
        }}
        className="flex flex-col gap-8"
      >
        <div className="flex flex-col gap-5">
          <form.Field name="name" validators={{ onBlur: registerFields.shape.name }}>
            {(field) => (
              <FormField id="name" label="Nome" errors={field.state.meta.errors}>
                <Input
                  {...fieldProps(field, 'name', clearError)}
                  autoComplete="name"
                  placeholder="Seu nome"
                />
              </FormField>
            )}
          </form.Field>

          <form.Field name="email" validators={{ onBlur: registerFields.shape.email }}>
            {(field) => (
              <FormField id="email" label="E-mail" errors={field.state.meta.errors}>
                <Input
                  {...fieldProps(field, 'email', clearError)}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="voce@email.com"
                />
              </FormField>
            )}
          </form.Field>

          <form.Field name="password" validators={{ onBlur: registerFields.shape.password }}>
            {(field) => (
              <FormField id="password" label="Senha" errors={field.state.meta.errors}>
                <PasswordInput
                  {...fieldProps(field, 'password', clearError)}
                  autoComplete="new-password"
                  placeholder="Mínimo de 8 caracteres"
                />
              </FormField>
            )}
          </form.Field>

          <form.Field
            name="confirmPassword"
            validators={{
              onBlur: ({ value, fieldApi }) => {
                if (!value) return 'Confirme sua senha'
                return value !== fieldApi.form.getFieldValue('password') ? 'As senhas não conferem' : undefined
              },
            }}
          >
            {(field) => (
              <FormField id="confirmPassword" label="Confirmar senha" errors={field.state.meta.errors}>
                <PasswordInput
                  {...fieldProps(field, 'confirmPassword', clearError)}
                  autoComplete="new-password"
                  placeholder="Repita a senha"
                />
              </FormField>
            )}
          </form.Field>
        </div>

        {serverError && (
          <div role="alert" className="border border-expense-line bg-expense/10 px-4 py-3 text-sm text-expense">
            {serverError}
          </div>
        )}

        <form.Subscribe selector={(s) => s.isSubmitting}>
          {(isSubmitting) => (
            <Button type="submit" size="lg" disabled={isSubmitting} className="w-full rounded-none">
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden />
                  Criando conta…
                </>
              ) : (
                'Criar conta →'
              )}
            </Button>
          )}
        </form.Subscribe>
      </form>

      <p className="mt-4 text-center text-[15px] text-subtle">
        Já tem conta?{' '}
        <a href="/login" className="font-medium text-accent no-underline hover:underline">
          Entrar
        </a>
      </p>
    </>
  )
}