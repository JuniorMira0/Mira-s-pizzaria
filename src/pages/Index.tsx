import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Hero from '@/components/Hero';
import CombosSection from '@/components/CombosSection';
import SectionHeading from '@/components/SectionHeading';
import HighlightsBar from '@/components/HighlightsBar';
import MenuSection from '@/components/MenuSection';
import TestimonialsSection from '@/components/TestimonialsSection';
import LocationMap from '@/components/LocationMap';
import SEO from '@/components/SEO';
import { CONTACT_INFO, LINKS, OPENING_HOURS } from '@/constants';
import { Helmet } from 'react-helmet-async';
import {
  createBreadcrumbSchema,
  createWebPageSchema,
  organizationSchema,
  restaurantSchema,
  websiteSchema,
} from '@/lib/seo';

const homeDescription =
  'Pizzaria em Curitiba (Santa Quitéria) com pizzas artesanais, ingredientes frescos e delivery rápido todos os dias.';

const homeStructuredData = [
  websiteSchema,
  organizationSchema,
  restaurantSchema,
  createWebPageSchema(
    "Mira's Pizzaria - Delivery de Pizzas Artesanais em Curitiba",
    homeDescription,
    '/',
  ),
  createBreadcrumbSchema([{ name: 'Inicio', path: '/' }]),
];

const Index = () => {
  const { hash, key } = useLocation();

  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    }
  }, [hash, key]);

  return (
    <>
      <SEO
        title="Mira's Pizzaria - Delivery de Pizzas Artesanais em Curitiba"
        description={homeDescription}
        canonical="/"
        keywords="pizzaria curitiba, pizza artesanal, delivery santa quiteria, pedir pizza online, miras pizzaria"
        ogImage="/images/1.png"
        structuredData={homeStructuredData}
      />

      <Helmet>
        <link
          rel="preload"
          fetchPriority="high"
          as="image"
          href="/images/hero-pizza.webp"
          type="image/webp"
        />
      </Helmet>

      <Hero />
      <HighlightsBar />
      <CombosSection />
      <MenuSection />
      <TestimonialsSection />

      <section className="bg-brand-cream py-16 md:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 md:grid-cols-[1fr_1.4fr] md:gap-12">
          <div>
            <SectionHeading kicker="Onde estamos" title="Retire no balcão" />
            <address className="-mt-4 space-y-1 not-italic text-brand-dark md:text-lg">
              <p>{CONTACT_INFO.address.street}</p>
              <p>
                {CONTACT_INFO.address.neighborhood}, {CONTACT_INFO.address.city}{' '}
                - {CONTACT_INFO.address.state}
              </p>
              <p>
                Todos os dias, {OPENING_HOURS.opens} às {OPENING_HOURS.closes}
              </p>
              <p>
                <a
                  href={LINKS.whatsappOrder}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-brand-red hover:underline"
                >
                  WhatsApp {CONTACT_INFO.whatsappFormatted}
                </a>
              </p>
            </address>
          </div>
          <div className="overflow-hidden rounded-3xl">
            <LocationMap />
          </div>
        </div>
      </section>
    </>
  );
};

export default Index;
