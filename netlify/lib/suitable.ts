// Acesso à API do Suitable. Cada parte do site usa a própria chave.
const API_URL = 'https://api.suit.com.br';

interface Credentials {
  idVariable: string;
  secretVariable: string;
  scope: string;
}

type Query = Record<string, string | number>;

interface Page<T> {
  count: number;
  results: T[];
}

export class SuitableError extends Error {
  constructor(
    readonly status: number,
    path: string,
  ) {
    super(`Suitable respondeu ${status} em ${path}`);
  }
}

export const createSuitable = ({
  idVariable,
  secretVariable,
  scope,
}: Credentials) => {
  let cachedToken: { value: string; expiresAt: number } | undefined;

  const request = async (path: string, init: RequestInit) => {
    const response = await fetch(`${API_URL}${path}`, {
      ...init,
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      if (response.status === 401) cachedToken = undefined;
      throw new SuitableError(response.status, path.split('?')[0]);
    }
    return response.json();
  };

  const getToken = async () => {
    if (cachedToken && cachedToken.expiresAt > Date.now()) {
      return cachedToken.value;
    }
    const id = process.env[idVariable];
    const secret = process.env[secretVariable];
    if (!id || !secret) throw new Error(`${idVariable} não configurada`);

    const token = await request('/api/auth/token/', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        scope,
      }).toString(),
    });
    cachedToken = {
      value: token.access_token,
      // Renova um minuto antes de vencer
      expiresAt: Date.now() + (token.expires_in - 60) * 1000,
    };
    return cachedToken.value;
  };

  const get = async <T>(path: string, query: Query = {}): Promise<T> => {
    const token = await getToken();
    const search = new URLSearchParams(
      Object.entries(query).map(([key, value]) => [key, String(value)]),
    ).toString();
    return request(search ? `${path}?${search}` : path, {
      headers: { Authorization: `Bearer ${token}` },
    });
  };

  const getAll = async <T>(path: string, query: Query = {}): Promise<T[]> => {
    const load = (page: number) =>
      get<Page<T>>(path, { ...query, page, page_size: 100 });
    const firstPage = await load(1);
    // Usa o tamanho que veio, caso a API limite a menos do que o pedido
    const pages = Math.ceil(firstPage.count / (firstPage.results.length || 1));
    const others = await Promise.all(
      Array.from({ length: Math.max(0, pages - 1) }, (_, i) => load(i + 2)),
    );
    return [firstPage, ...others].flatMap((page) => page.results);
  };

  return { get, getAll };
};
