import { json, requireAdmin } from '../lib/auth';
import { getToday } from '../lib/orders';

export default requireAdmin(async () => json(await getToday()));

export const config = { path: '/api/painel/operacao' };
