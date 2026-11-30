import type { ReactNode } from 'react'
import Logo from '@/../public/logo.png'
import { BrandPanel } from './brand-panel'

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen bg-canvas text-ink lg:grid-cols-[1.1fr_1fr]">
      <BrandPanel />
      <main className="flex items-center justify-center px-6 py-12 sm:px-10">
        <div className="w-full max-w-[420px]">
          <div className="mb-12 lg:hidden">
            <img
              src={Logo}
              alt="Ícone"
              width={44}
              height={44}
            />
          </div>
          {children}
        </div>
      </main>
    </div>
  )
}