import { FaWhatsapp } from 'react-icons/fa';
import { ArrowRight, Clock, MapPin } from 'lucide-react';
import { CONTACT_INFO, LINKS, OPENING_HOURS } from '@/constants';

const Hero = () => (
  <section className="relative overflow-hidden bg-brand-dark text-white">
    <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-28 md:min-h-[680px] md:grid-cols-2 md:pb-20 md:pt-32">
      <div className="relative z-10">
        <h1 className="text-[2.6rem] font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-7xl">
          Pizza artesanal,
          <span className="block text-brand-gold">quentinha na sua casa.</span>
        </h1>
        <p className="mt-5 max-w-md text-white/75 md:text-lg">
          Mais de 70 sabores, da calabresa à broto de chocolate. Você escolhe, a
          gente assa na hora e entrega.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a
            href={LINKS.orderOnline}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-red px-7 py-4 font-bold text-white transition-colors hover:bg-brand-red-dark"
          >
            Pedir online
            <ArrowRight size={18} aria-hidden />
          </a>
          <a
            href={LINKS.whatsappOrder}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 px-7 py-4 font-bold text-white transition-colors hover:bg-white/10"
          >
            <FaWhatsapp size={20} aria-hidden />
            Pedir no WhatsApp
          </a>
        </div>
        <ul className="mt-8 flex flex-col gap-2 text-sm text-white/70 sm:flex-row sm:gap-6">
          <li className="flex items-center gap-2">
            <Clock size={16} className="text-brand-gold" aria-hidden />
            Todos os dias, {OPENING_HOURS.opens} às {OPENING_HOURS.closes}
          </li>
          <li className="flex items-center gap-2">
            <MapPin size={16} className="text-brand-gold" aria-hidden />
            {CONTACT_INFO.address.neighborhood}, {CONTACT_INFO.address.city}
          </li>
        </ul>
      </div>
      <div className="relative mx-auto aspect-square w-full max-w-[560px]">
        <img
          src="/images/hero-pizza.webp"
          alt="Pizza artesanal da Mira's com requeijão, servida em tábua de madeira"
          width={1000}
          height={1333}
          fetchPriority="high"
          className="h-full w-full rounded-full object-cover object-[50%_48%] shadow-2xl ring-8 ring-white/5"
        />
      </div>
    </div>
  </section>
);

export default Hero;
