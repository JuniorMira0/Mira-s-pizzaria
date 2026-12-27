import {
  FaWhatsapp,
  FaMapMarkerAlt,
  FaClock,
} from 'react-icons/fa';
import LocationMap from '@/components/LocationMap';
import PageHeader from '@/components/PageHeader';
import SEO from '@/components/SEO';
import { CONTACT_INFO, OPENING_HOURS } from '@/constants';
import {
  createBreadcrumbSchema,
  createWebPageSchema,
  organizationSchema,
} from '@/lib/seo';

const Contato = () => {
  const address = 'R. João Alencar Guimarães, 791, Santa Quitéria, Curitiba - PR';
  const description =
    'Endereço, WhatsApp e horário de funcionamento da Mira\'s Pizzaria em Curitiba. Fale conosco e peça seu delivery.';
  const googleMapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    address,
  )}`;
  const whatsappLink = `https://wa.me/${CONTACT_INFO.whatsappNumber}?text=${encodeURIComponent('Olá! Gostaria de mais informações.')}`;
  const contactItems = [
    {
      icon: FaWhatsapp,
      label: 'WhatsApp',
      value: CONTACT_INFO.whatsappFormatted,
      href: whatsappLink,
      external: true,
    },
    {
      icon: FaMapMarkerAlt,
      label: 'Endereço',
      value: address,
      href: googleMapsLink,
      external: true,
    },
    {
      icon: FaClock,
      label: 'Horário',
      value: `Todos os dias, ${OPENING_HOURS.opens} às ${OPENING_HOURS.closes}`,
    },
  ];
  const contactPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'Contato - Mira\'s Pizzaria',
    url: 'https://miraspizzaria.com.br/contato',
    mainEntity: {
      '@type': 'Restaurant',
      name: "Mira's Pizzaria",
      telephone: `+${CONTACT_INFO.whatsappNumber}`,
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'R. Joao Alencar Guimaraes, 791',
        addressLocality: 'Curitiba',
        addressRegion: 'PR',
        postalCode: '80310-420',
        addressCountry: 'BR',
      },
    },
  };

  const structuredData = [
    organizationSchema,
    createWebPageSchema('Contato Mira\'s Pizzaria', description, '/contato'),
    createBreadcrumbSchema([
      { name: 'Inicio', path: '/' },
      { name: 'Contato', path: '/contato' },
    ]),
    contactPageSchema,
  ];

  return (
    <>
      <SEO
        title="Contato e Localização | Mira's Pizzaria"
        description={description}
        canonical="/contato"
        keywords="contato pizzaria curitiba, telefone pizzaria, whatsapp pizzaria, endereco pizzaria santa quiteria"
        ogImage="/images/2.png"
        structuredData={structuredData}
      />

      <PageHeader
        title="Fale com a gente"
        description="Chame no WhatsApp ou passe aqui para retirar a sua pizza."
      />
      <div className="bg-brand-cream px-5 pb-20">
        <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-2">
          <ul className="-mt-12 space-y-7 rounded-3xl bg-white p-8 shadow-lg md:p-10">
            {contactItems.map(({ icon: Icon, label, value, href, external }) => (
              <li key={label} className="flex items-start gap-4">
                <Icon className="mt-1 shrink-0 text-xl text-brand-red" aria-hidden />
                <div>
                  <p className="text-sm text-muted-foreground">{label}</p>
                  {href ? (
                    <a
                      href={href}
                      {...(external
                        ? { target: '_blank', rel: 'noopener noreferrer' }
                        : {})}
                      className="text-lg font-semibold text-brand-dark hover:text-brand-red"
                    >
                      {value}
                    </a>
                  ) : (
                    <p className="text-lg font-semibold text-brand-dark">{value}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <div className="overflow-hidden rounded-3xl shadow-lg md:-mt-12">
            <LocationMap />
          </div>
        </div>
      </div>
    </>
  );
};

export default Contato;
