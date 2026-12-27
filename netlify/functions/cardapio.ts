// Entrega ao site o cardápio atual do Suitable.
// Exige SUITABLE_CLIENT_ID e SUITABLE_CLIENT_SECRET nas variáveis de ambiente
// da Netlify, de uma chave que tenha só o escopo "menu".
import { toSiteMenu, type SuitableCategory } from '../../src/lib/suitable-menu';
import { createSuitable } from '../lib/suitable';

const suitable = createSuitable({
  idVariable: 'SUITABLE_CLIENT_ID',
  secretVariable: 'SUITABLE_CLIENT_SECRET',
  scope: 'menu',
});

export default async () => {
  try {
    const categories = await suitable.getAll<SuitableCategory>('/api/menu/');
    return Response.json(toSiteMenu(categories), {
      headers: {
        'Cache-Control': 'public, max-age=0, must-revalidate',
        // Consulta o Suitable no máximo a cada 5 minutos
        'Netlify-CDN-Cache-Control':
          'public, durable, max-age=300, stale-while-revalidate=3600',
      },
    });
  } catch (error) {
    console.error('Falha ao buscar o cardápio:', error);
    return Response.json(
      { error: 'Cardápio indisponível' },
      { status: 502, headers: { 'Cache-Control': 'no-store' } },
    );
  }
};
