import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import SectionHeading from '@/components/SectionHeading';
import { LINKS, formatPrice } from '@/constants';
import type { FlavorCategory } from '@/data/flavors';
import { useMenu } from '@/hooks/use-menu';

const CATEGORIES: { id: FlavorCategory; label: string }[] = [
  { id: 'carnes', label: 'Carnes e calabresa' },
  { id: 'frango', label: 'Frango' },
  { id: 'queijos', label: 'Queijos e vegetais' },
  { id: 'doces', label: 'Doces' },
];

const INITIAL_COUNT = 12;

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const MenuSection = () => {
  const menu = useMenu();
  const [selectedSize, setSelectedSize] = useState('Grande');
  // Se o tamanho escolhido sair do cardápio, volta para o primeiro
  const sizeIndex = Math.max(
    0,
    menu.sizes.findIndex((size) => size.name === selectedSize),
  );
  const [category, setCategory] = useState<FlavorCategory>('carnes');
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);

  const search = normalize(query.trim());
  const flavors = useMemo(
    () =>
      menu.flavors.filter(
        (flavor) =>
          flavor.prices[sizeIndex] != null &&
          (search
            ? normalize(`${flavor.name} ${flavor.description}`).includes(search)
            : flavor.category === category),
      ),
    [menu.flavors, sizeIndex, search, category],
  );
  const visible = showAll || search ? flavors : flavors.slice(0, INITIAL_COUNT);

  return (
    <section id="cardapio" className="scroll-mt-20 bg-white py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-5">
        <SectionHeading
          kicker="Cardápio"
          title="Monte a sua pizza"
          description="Escolha o tamanho para ver o preço de cada sabor."
        />

        <div
          role="group"
          aria-label="Tamanho da pizza"
          className="grid grid-cols-3 gap-2 md:gap-4"
        >
          {menu.sizes.map((size, index) => {
            const active = index === sizeIndex;
            return (
              <button
                key={size.name}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedSize(size.name)}
                className={`rounded-2xl border-2 p-3 text-left transition-colors md:p-6 ${
                  active
                    ? 'border-brand-red bg-brand-red text-white'
                    : 'border-border bg-white text-brand-dark hover:border-brand-red'
                }`}
              >
                <span className="block font-bold md:text-2xl">{size.name}</span>
                <span
                  className={`mt-1 block text-xs md:text-sm ${
                    active ? 'text-white/90' : 'text-muted-foreground'
                  }`}
                >
                  {size.slices} fatias,{' '}
                  {size.flavors === 1 ? '1 sabor' : `até ${size.flavors} sabores`}
                </span>
                <span className="mt-3 block text-xs md:text-sm">
                  desde{' '}
                  <strong className="block text-base md:inline md:text-lg">
                    {formatPrice(size.priceFrom)}
                  </strong>
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="group"
            aria-label="Tipo de sabor"
            className="flex flex-wrap gap-2"
          >
            {CATEGORIES.map(({ id, label }) => {
              const active = !search && category === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setCategory(id);
                    setQuery('');
                    setShowAll(false);
                  }}
                  className={`rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-brand-dark text-white'
                      : 'bg-muted text-brand-dark hover:bg-brand-gold/40'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <label className="relative block lg:w-80">
            <span className="sr-only">Buscar sabor ou ingrediente</span>
            <Search
              size={18}
              aria-hidden
              className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar sabor ou ingrediente"
              className="w-full rounded-full border border-border bg-white py-3 pl-11 pr-4 text-base outline-none focus:border-brand-red focus:ring-2 focus:ring-brand-red/20"
            />
          </label>
        </div>

        <ul className="mt-8 grid gap-x-10 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((flavor) => (
            <li
              key={flavor.name}
              className="flex items-start justify-between gap-4 border-b border-border py-4"
            >
              <div>
                <h3 className="font-bold text-brand-dark">{flavor.name}</h3>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {flavor.description}
                </p>
              </div>
              <span className="shrink-0 font-bold tabular-nums text-brand-red">
                {formatPrice(flavor.prices[sizeIndex])}
              </span>
            </li>
          ))}
        </ul>

        <p aria-live="polite" className="mt-6 text-muted-foreground empty:hidden">
          {flavors.length === 0
            ? 'Nenhum sabor encontrado. Tente outro ingrediente.'
            : ''}
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          {visible.length < flavors.length && (
            <button
              type="button"
              onClick={() => setShowAll(true)}
              className="rounded-full border-2 border-brand-dark px-6 py-3 font-bold text-brand-dark transition-colors hover:bg-brand-dark hover:text-white"
            >
              Ver mais {flavors.length - visible.length} sabores
            </button>
          )}
          <a
            href={LINKS.orderOnline}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-red px-6 py-3 font-bold text-white transition-colors hover:bg-brand-red-dark"
          >
            Montar meu pedido <ArrowRight size={18} aria-hidden />
          </a>
        </div>
        <p className="mt-6 text-sm text-muted-foreground">
          Com mais de um sabor, vale o preço do sabor mais caro.
          {menu.edgePrice !== null &&
            ` Borda recheada a partir de ${formatPrice(menu.edgePrice)}.`}
        </p>
      </div>
    </section>
  );
};

export default MenuSection;
