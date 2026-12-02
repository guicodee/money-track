import { z } from 'zod'

const email = z.string().trim().min(1, 'Informe seu e-mail').email('E-mail inválido')

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Informe sua senha'),
})

export const registerFields = z.object({
  name: z.string().trim().min(2, 'Informe seu nome').max(100, 'Use no máximo 100 caracteres'),
  email,
  password: z.string().min(8, 'A senha deve ter no mínimo 8 caracteres'),
  confirmPassword: z.string().min(1, 'Confirme sua senha'),
})

export const registerSchema = registerFields.refine((d) => d.password === d.confirmPassword, {
  message: 'As senhas não conferem',
  path: ['confirmPassword'],
})

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>