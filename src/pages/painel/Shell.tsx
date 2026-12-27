import { LogOut } from 'lucide-react';
import type { ReactNode } from 'react';
import { SECTIONS, type SectionId } from './sections';

const Logo = () => (
  <p className="font-huglove text-4xl text-white">
    Mira<span className="text-brand-red">'</span>s
  </p>
);

/** Menu lateral no computador; barra embaixo, perto do polegar, no celular */
const Shell = ({
  section,
  email,
  onSelect,
  onLogout,
  children,
}: {
  section: SectionId;
  email: string;
  onSelect: (section: SectionId) => void;
  onLogout: () => void;
  children: ReactNode;
}) => (
  <div className="lg:pl-60">
    <header className="flex items-center justify-between bg-brand-dark px-5 py-3 text-white lg:fixed lg:inset-y-0 lg:left-0 lg:w-60 lg:flex-col lg:items-stretch lg:p-5">
      <Logo />
      <div className="lg:border-t lg:border-white/15 lg:pt-4">
        <p
          className="hidden truncate text-sm text-stone-300 lg:block"
          title={email}
        >
          {email}
        </p>
        <button
          type="button"
          onClick={onLogout}
          className="flex h-11 items-center gap-2 rounded-xl text-sm font-medium text-stone-200 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
        >
          <LogOut aria-hidden className="h-4 w-4" />
          Sair
        </button>
      </div>
    </header>

    <nav
      aria-label="Áreas do painel"
      className="fixed inset-x-0 bottom-0 z-20 bg-brand-dark px-2 pb-[env(safe-area-inset-bottom)] lg:inset-x-auto lg:bottom-auto lg:left-0 lg:top-24 lg:w-60 lg:px-3"
    >
      <ul className="grid grid-cols-5 gap-1 py-2 lg:grid-cols-1">
        {SECTIONS.map(({ id, label, icon: Icon }) => (
          <li key={id}>
            <button
              type="button"
              aria-current={id === section ? 'page' : undefined}
              onClick={() => onSelect(id)}
              className={`flex w-full flex-col items-center gap-1 rounded-xl px-1 py-2 text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-gold lg:flex-row lg:gap-3 lg:px-3 lg:py-3 lg:text-sm ${
                id === section
                  ? 'bg-brand-red-dark text-white'
                  : 'text-stone-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon aria-hidden className="h-5 w-5" />
              {/* No celular não cabe o nome inteiro */}
              <span className="lg:hidden">{label.split(' ')[0]}</span>
              <span className="hidden lg:inline">{label}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>

    <div className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-12 lg:pt-8">
      {children}
    </div>
  </div>
);

export default Shell;
