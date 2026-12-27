import {
  checkGoogleLogin,
  createSession,
  isSameOrigin,
  json,
  startLogin,
} from '../lib/auth';

export default async (request: Request) => {
  try {
    if (request.method === 'GET') return startLogin();
    if (request.method !== 'POST' || !isSameOrigin(request)) {
      return json({ error: 'Acesso negado' }, 403);
    }
    const body = await request.json().catch(() => null);
    const credential = body?.credential;
    const email =
      typeof credential === 'string'
        ? await checkGoogleLogin(request, credential)
        : null;
    return email
      ? await createSession(email)
      : json({ error: 'Acesso negado' }, 403);
  } catch (error) {
    console.error('Falha no login do painel:', error);
    return json({ error: 'Login indisponível' }, 503);
  }
};

export const config = {
  path: '/api/painel/login',
  rateLimit: {
    windowLimit: 20,
    windowSize: 60,
    aggregateBy: ['ip', 'domain'],
  },
};
