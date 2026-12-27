import { Star } from 'lucide-react';
import SectionHeading from '@/components/SectionHeading';

const testimonials = [
  {
    name: 'Karina',
    comment:
      'Primeira vez que pedi e fiquei muito satisfeita. A pizza estava deliciosa e chegou quentinha, vou pedir mais vezes.',
  },
  {
    name: 'Mário',
    comment:
      'Entrega rápida, embalagem excelente (nunca vi)... tudo bom, muito aprovado.',
  },
  { name: 'Fabiola', comment: 'Saborosa, quentinha, valor legal. RECOMENDO.' },
  { name: 'Jheniffer', comment: 'Pizza extremamente saborosa!!' },
  { name: 'Henrique', comment: 'Rápido e de qualidade muito boa.' },
  { name: 'Dânia', comment: 'Sempre ótimo.' },
];

const TestimonialsSection = () => (
  <section className="bg-brand-dark py-16 md:py-24">
    <div className="mx-auto max-w-7xl px-5">
      <SectionHeading dark kicker="Avaliações" title="Quem pediu, aprovou" />
      <ul
        tabIndex={0}
        aria-label="Avaliações de clientes"
        className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-4 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0"
      >
        {testimonials.map(({ name, comment }) => (
          <li
            key={name}
            className="flex w-[80%] shrink-0 snap-start flex-col rounded-3xl bg-white/[0.07] p-6 text-white md:w-auto"
          >
            <div
              role="img"
              aria-label="5 de 5 estrelas"
              className="flex gap-0.5 text-brand-gold"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} size={18} fill="currentColor" aria-hidden />
              ))}
            </div>
            <p className="mt-4 flex-1 leading-relaxed text-white/85">{comment}</p>
            <p className="mt-5 font-bold">{name}</p>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default TestimonialsSection;
