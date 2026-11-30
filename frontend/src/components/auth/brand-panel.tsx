import Logo from '@/../public/logo.png'

const highlights = [
  { color: '#dfff2e', title: 'Contas', text: 'Saldo atualizado a cada movimentação.' },
  { color: '#3ddc84', title: 'Categorias', text: 'Veja para onde o dinheiro está indo.' },
  { color: '#4fd1f5', title: 'Transações', text: 'Pendentes são processadas automaticamente.' },
]

export function BrandPanel() {
  return (
    <aside className="hidden flex-col justify-between border-r border-line-soft bg-surface px-14 py-12 lg:flex">
      <img
        src={Logo}
        alt="Ícone"
        width={44}
        height={44}
      />

      <div>
        <div className="eyebrow">Controle financeiro pessoal</div>
        <h2 className="mt-5 max-w-[14ch] text-[clamp(44px,4.6vw,68px)] font-medium leading-[1.02] tracking-[-0.04em]">
          Seu dinheiro, conta a conta.
        </h2>

        <ul className="mt-12 max-w-md border-t border-line">
          {highlights.map((h) => (
            <li key={h.title} className="flex items-start gap-4 border-b border-line py-4">
              <span className="mt-2 size-[9px] shrink-0" style={{ background: h.color }} aria-hidden />
              <div>
                <div className="text-base font-medium">{h.title}</div>
                <div className="text-sm text-subtle">{h.text}</div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <p className="text-sm text-faint">Cada usuário enxerga somente os próprios dados.</p>
    </aside>
  )
}