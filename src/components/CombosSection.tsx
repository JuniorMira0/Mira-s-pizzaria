import { ArrowRight } from 'lucide-react';
import SectionHeading from '@/components/SectionHeading';
import { useMenu } from '@/hooks/use-menu';
import { COMBOS, LINKS, QUINTA_DOCE, formatPrice } from '@/constants';

const CombosSection = () => {
  const { comboPrices } = useMenu();
  const combos = COMBOS.filter((combo) => combo.id in comboPrices);
  const hasQuintaDoce = QUINTA_DOCE.id in comboPrices;

  if (combos.length === 0 && !hasQuintaDoce) return null;

  return (
  <section id="combos" className="scroll-mt-20 bg-brand-cream py-16 md:py-24">
    <div className="mx-auto max-w-7xl px-5">
      <SectionHeading
        kicker="Combos"
        title="Já vem com a bebida"
        description="Pizza e Coca-Cola num pedido só."
      />
      <div className="grid gap-6 md:grid-cols-3">
        {combos.map((combo) => (
          <a
            key={combo.name}
            href={LINKS.orderOnline}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm transition-shadow hover:shadow-xl"
          >
            <div className="relative aspect-[4/3] overflow-hidden">
              <img
                src={combo.image}
                alt={combo.imageAlt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              {'badge' in combo && (
                <span className="absolute left-4 top-4 rounded-full bg-brand-gold px-3 py-1 text-xs font-bold text-brand-dark">
                  {combo.badge}
                </span>
              )}
            </div>
            <div className="flex flex-1 flex-col p-6">
              <h3 className="text-xl font-bold text-brand-dark">{combo.name}</h3>
              <p className="mt-2 flex-1 text-sm text-muted-foreground">
                {combo.description}
              </p>
              <div className="mt-5 flex items-center justify-between">
                <span>
                  <span className="block text-xs text-muted-foreground">
                    a partir de
                  </span>
                  <span className="text-2xl font-extrabold text-brand-red">
                    {formatPrice(comboPrices[combo.id])}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-dark px-4 py-2.5 text-sm font-semibold text-white transition-colors group-hover:bg-brand-red">
                  Pedir <ArrowRight size={16} aria-hidden />
                </span>
              </div>
            </div>
          </a>
        ))}
      </div>

      {hasQuintaDoce && (
      <div className="mt-6 grid items-center overflow-hidden rounded-3xl bg-brand-red text-white md:grid-cols-[1fr_380px]">
        <div className="p-8 md:p-12">
          <p className="font-semibold text-white/85">Toda quinta-feira</p>
          <h3 className="mt-2 text-3xl font-extrabold leading-tight md:text-5xl">
            Quinta Doce: broto por R$ 10
          </h3>
          <p className="mt-4 max-w-md text-white/90">
            Na compra de uma pizza de qualquer tamanho, a broto doce sai por
            apenas R$ 10,00.
          </p>
          <a
            href={LINKS.orderOnline}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-brand-dark transition-colors hover:bg-brand-gold"
          >
            Quero a minha <ArrowRight size={18} aria-hidden />
          </a>
        </div>
        <img
          src="/images/quinta-doce.webp"
          alt="Cartaz da promoção Quinta Doce: broto doce por R$ 10,00 na compra de qualquer pizza"
          width={900}
          height={900}
          loading="lazy"
          className="h-auto w-full"
        />
      </div>
      )}
    </div>
  </section>
  );
};

export default CombosSection;
