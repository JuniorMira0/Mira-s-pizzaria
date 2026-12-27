import { json, requireAdmin } from '../lib/auth';

export default requireAdmin(async (_request, email) => json({ email }));

export const config = { path: '/api/painel/sessao' };
