import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { LINKS } from '@/constants';

const NAV_LINKS = [
  { label: 'Combos', to: '/#combos' },
  { label: 'Cardápio', to: '/#cardapio' },
  { label: 'Delivery', to: '/delivery' },
  { label: 'Sobre', to: '/sobre' },
  { label: 'Contato', to: '/contato' },
];

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  // Estas páginas não têm cabeçalho escuro atrás do menu
  const solid =
    scrolled ||
    menuOpen ||
    !['/', '/delivery', '/sobre', '/contato'].includes(pathname);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const goTo = (to: string) => {
    setMenuOpen(false);
    if (!to.includes('#')) window.scrollTo({ top: 0 });
  };

  return (
    <nav
      aria-label="Principal"
      className={`fixed top-0 z-50 w-full text-white ${
        menuOpen ? '' : 'transition-colors duration-300'
      } ${solid ? 'bg-brand-dark shadow-lg' : 'bg-transparent'}`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3">
        <Link
          to="/"
          onClick={() => goTo('/')}
          aria-label="Mira's Pizzaria, página inicial"
          className="font-huglove text-5xl"
        >
          Mira<span className="text-brand-red">'</span>s
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map(({ label, to }) => (
            <Link
              key={to}
              to={to}
              onClick={() => goTo(to)}
              className="text-sm font-medium text-white/80 transition-colors hover:text-white"
            >
              {label}
            </Link>
          ))}
          <a
            href={LINKS.orderOnline}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-brand-red px-5 py-2.5 text-sm font-bold transition-colors hover:bg-brand-red-dark"
          >
            Pedir agora
          </a>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <a
            href={LINKS.orderOnline}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-brand-red px-4 py-2.5 text-sm font-bold"
          >
            Pedir agora
          </a>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={menuOpen}
            aria-controls="menu-mobile"
            className="p-2.5"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          id="menu-mobile"
          className="border-t border-white/10 px-5 pb-5 pt-2 md:hidden"
        >
          {NAV_LINKS.map(({ label, to }) => (
            <Link
              key={to}
              to={to}
              onClick={() => goTo(to)}
              className="block py-3 text-lg font-semibold"
            >
              {label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
