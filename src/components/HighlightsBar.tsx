import { Bike, Flame, Leaf, Star } from 'lucide-react';

const HIGHLIGHTS = [
  { icon: Bike, title: 'Entrega ou retirada' },
  { icon: Flame, title: 'Assada na hora' },
  { icon: Leaf, title: 'Ingredientes frescos' },
  { icon: Star, title: 'Nota 5 dos clientes' },
];

const HighlightsBar = () => (
  <section aria-label="Diferenciais" className="bg-brand-gold text-brand-dark">
    <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-3 px-5 py-5 md:flex md:justify-between">
      {HIGHLIGHTS.map(({ icon: Icon, title }) => (
        <li
          key={title}
          className="flex items-center gap-2 text-sm font-semibold md:text-base"
        >
          <Icon size={20} className="shrink-0" aria-hidden />
          {title}
        </li>
      ))}
    </ul>
  </section>
);

export default HighlightsBar;
