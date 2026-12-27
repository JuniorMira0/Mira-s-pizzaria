import PageHeader from '@/components/PageHeader';
import SEO from '@/components/SEO';
import { LINKS, BUSINESS_INFO } from '@/constants';
import {
  createBreadcrumbSchema,
  createWebPageSchema,
  organizationSchema,
} from '@/lib/seo';

const Sobre = () => {
  const description = `Descubra a história e a paixão da ${BUSINESS_INFO.name} por ingredientes frescos e pizzas artesanais. Localizada em Santa Quitéria, Curitiba, desde ${BUSINESS_INFO.foundedYear}.`;

  const structuredData = [
    organizationSchema,
    createWebPageSchema('Sobre a Mira\'s Pizzaria', description, '/sobre'),
    createBreadcrumbSchema([
      { name: 'Inicio', path: '/' },
      { name: 'Sobre', path: '/sobre' },
    ]),
  ];

  return (
    <>
      <SEO
        title="Sobre Nós - Tradição e Sabor em Curitiba"
        description={description}
        canonical="/sobre"
        keywords="sobre, história, pizzaria, Santa Quitéria, Curitiba, ingredientes frescos, pizzas artesanais"
        ogImage="/images/pizza-real-margherita.webp"
        structuredData={structuredData}
      />

      <div className="min-h-screen bg-brand-cream">
        <PageHeader
          title="Sobre a Mira's Pizzaria"
          description="Pizza artesanal em Santa Quitéria, Curitiba, desde 2022."
        />

        <div className="py-16 px-6">
          <div className="max-w-7xl mx-auto space-y-16">
            <section className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-extrabold mb-4 text-brand-dark">
                  Nossa Paixão por Pizza
                </h2>
                <p className="text-lg text-brand-dark/80 mb-4">
                  Bem-vindo à {BUSINESS_INFO.name}! Desde{' '}
                  {BUSINESS_INFO.foundedYear}, somos dedicados a oferecer as
                  melhores pizzas da região, combinando receitas tradicionais
                  com um toque de criatividade.
                </p>
                <p className="text-lg text-brand-dark/80">
                  Nossa história é construída sobre a base de ingredientes
                  frescos, massa artesanal e um amor genuíno por reunir pessoas
                  ao redor de uma boa mesa.
                </p>
              </div>
              <div>
                <img
                  src="/images/pizza-real-2.jpeg"
                  alt="Pizza artesanal da Mira's em tábua de madeira"
                  className="rounded-3xl shadow-lg w-full max-h-96 object-cover h-auto"
                />
              </div>
            </section>

            <section className="text-center">
              <h2 className="text-3xl font-extrabold mb-10 text-brand-dark">
                Por que escolher a Mira's?
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="bg-white p-8 rounded-3xl">
                  <h3 className="text-xl font-semibold mb-2">
                    Ingredientes Frescos
                  </h3>
                  <p className="text-muted-foreground">
                    Selecionamos rigorosamente os melhores e mais frescos
                    ingredientes para garantir o sabor autêntico.
                  </p>
                </div>
                <div className="bg-white p-8 rounded-3xl">
                  <h3 className="text-xl font-semibold mb-2">
                    Atendimento Excepcional
                  </h3>
                  <p className="text-muted-foreground">
                    Nossa missão é proporcionar momentos deliciosos com um
                    serviço amigável e eficiente.
                  </p>
                </div>
                <div className="bg-white p-8 rounded-3xl">
                  <h3 className="text-xl font-semibold mb-2">
                    Delivery e Retirada
                  </h3>
                  <p className="text-muted-foreground">
                    Entregamos em Santa Quitéria e região, ou você retira a sua
                    pizza quentinha no balcão.
                  </p>
                </div>
              </div>
            </section>

            <section className="text-center bg-brand-red text-white py-14 px-6 rounded-3xl">
              <h2 className="text-3xl font-semibold mb-4">
                Experimente Nossas Delícias!
              </h2>
              <p className="text-lg mb-6 max-w-2xl mx-auto">
                Pelo delivery ou retirando no balcão, temos a pizza perfeita
                esperando por você.
              </p>
              <a
                href={LINKS.orderOnline}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block bg-white text-brand-red font-bold py-3 px-8 rounded-full shadow-md hover:bg-gray-100 transition duration-300"
              >
                Ver Cardápio
              </a>
            </section>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sobre;
