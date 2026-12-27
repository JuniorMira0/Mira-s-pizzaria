import { FaWhatsapp, FaLaptop } from 'react-icons/fa';
import PageHeader from '@/components/PageHeader';
import SEO from '@/components/SEO';
import { LINKS, OPENING_HOURS } from '@/constants';
import ActionButton from '@/components/ui/ActionButton';
import {
  createBreadcrumbSchema,
  createWebPageSchema,
  organizationSchema,
} from '@/lib/seo';

const Delivery = () => {
  const description =
    'Peça sua pizza artesanal favorita da Mira\'s Pizzaria pelo site ou WhatsApp. Delivery rápido em Santa Quitéria e região.';

  const structuredData = [
    organizationSchema,
    createWebPageSchema('Delivery de Pizza em Curitiba', description, '/delivery'),
    createBreadcrumbSchema([
      { name: 'Inicio', path: '/' },
      { name: 'Delivery', path: '/delivery' },
    ]),
  ];

  return (
    <>
      <SEO
        title="Delivery de Pizza em Curitiba (Santa Quitéria)"
        description={description}
        canonical="/delivery"
        keywords="delivery, pizza, entrega, Santa Quitéria, Curitiba, WhatsApp, online"
        ogImage="/images/pizza-real-margherita.webp"
        structuredData={structuredData}
      />

      <PageHeader
        title="Peça sua Mira's em casa"
        description="Receba quentinha no conforto do seu lar ou retire no balcão."
      />
      <div className="bg-brand-cream px-5 pb-20">
        <div className="mx-auto flow-root max-w-6xl">
          <div className="-mt-12 rounded-3xl bg-white p-6 shadow-lg md:p-10">
            <h2 className="text-2xl font-bold text-brand-dark">
              Como você quer pedir?
            </h2>
            <div className="mt-6 flex flex-col gap-3 lg:flex-row">
              <ActionButton
                href={LINKS.orderOnline}
                icon={FaLaptop}
                text="Pedir Online"
                variant="primary"
              />

              <ActionButton
                href={LINKS.whatsappOrder}
                icon={FaWhatsapp}
                text="Pedir pelo WhatsApp"
                variant="whatsapp"
              />
            </div>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl bg-white p-8">
              <h3 className="text-xl font-bold text-brand-dark">Horário</h3>
              <p className="mt-2 text-muted-foreground">
                Todos os dias, {OPENING_HOURS.opens} às {OPENING_HOURS.closes}.
              </p>
            </div>
            <div className="rounded-3xl bg-white p-8">
              <h3 className="text-xl font-bold text-brand-dark">
                Área de entrega
              </h3>
              <p className="mt-2 text-muted-foreground">
                Santa Quitéria e região. Informe seu endereço no pedido para
                confirmar a entrega e a taxa. Tempo médio: 40 a 60 minutos.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Delivery;
