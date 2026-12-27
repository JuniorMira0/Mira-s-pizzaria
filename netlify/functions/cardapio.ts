// Entrega ao site o cardápio atual do Suitable.
// Exige SUITABLE_CLIENT_ID e SUITABLE_CLIENT_SECRET nas variáveis de ambiente
// da Netlify, de uma chave que tenha só o escopo "menu".
import {
  toSiteMenu,
  type SuitableCategory,
} from '../../src/lib/suitable-menu';

const API_URL = 'https://api.suit.com.br';

let cachedToken: { value: string; expiresAt: number } | undefined;

const request = async (path: string, init: RequestInit) => {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) {
    if (response.status === 401) cachedToken = undefined;
    throw new Error(`Suitable respondeu ${response.status} em ${path}`);
  }
  return response.json();
};

const getToken = async () => {
  if (cachedToken && cachedToken.expiresAt > Date.now()) {
    return cachedToken.value;
  }
  const { SUITABLE_CLIENT_ID: id, SUITABLE_CLIENT_SECRET: secret } =
    process.env;
  if (!id || !secret) throw new Error('Chave do Suitable não configurada');

  const token = await request('/api/auth/token/', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      scope: 'menu',
    }).toString(),
  });
  cachedToken = {
    value: token.access_token,
    // Renova um minuto antes de vencer
    expiresAt: Date.now() + (token.expires_in - 60) * 1000,
  };
  return cachedToken.value;
};

const fetchCategories = async () => {
  const token = await getToken();
  const categories: SuitableCategory[] = [];
  for (let page = 1; ; page += 1) {
    const { count, results } = await request(
      `/api/menu/?page=${page}&page_size=100`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    categories.push(...results);
    if (results.length === 0 || categories.length >= count) return categories;
  }
};

export default async () => {
  try {
    return Response.json(toSiteMenu(await fetchCategories()), {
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
