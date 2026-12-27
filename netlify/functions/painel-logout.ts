import { endSession, isSameOrigin, json } from '../lib/auth';

export default async (request: Request) =>
  request.method === 'POST' && isSameOrigin(request)
    ? endSession()
    : json({ error: 'Acesso negado' }, 403);

export const config = { path: '/api/painel/logout' };
