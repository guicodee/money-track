import type { ReactNode } from 'react'
import { Label } from '@/components/ui/label'

interface Props {
  id: string
  label: string
  errors?: unknown[]
  aside?: ReactNode
  children: ReactNode
}

export function fieldError(errors?: unknown[]) {
  const first = errors?.[0]
  if (!first) return undefined
  return typeof first === 'string' ? first : (first as { message?: string }).message
}

export function FormField({ id, label, errors, aside, children }: Props) {
  const error = fieldError(errors)

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-4">
        <Label htmlFor={id}>{label}</Label>
        {aside}
      </div>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm text-expense">
          {error}
        </p>
      )}
    </div>
  )
}