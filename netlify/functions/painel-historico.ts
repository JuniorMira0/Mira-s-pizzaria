// Pedidos dos dias já encerrados. Na primeira vez, busca poucos dias por
// chamada para respeitar o limite da API; `missing` diz quantos faltam.
import { businessDay, daysBetween, isDay } from '../../src/lib/business-day';
import type { OrderRecord } from '../../src/lib/order-times';
import { json, requireAdmin } from '../lib/auth';
import { readClosedDay, saveClosedDay } from '../lib/orders';

const MAX_DAYS = 62;
const ORDERS_PER_CALL = 150;
const NEW_DAYS_PER_CALL = 15;

export default requireAdmin(async (request) => {
  const { searchParams } = new URL(request.url);
  const from = searchParams.get('de');
  const to = searchParams.get('ate');
  if (!isDay(from) || !isDay(to))
    return json({ error: 'Período inválido' }, 400);
  if (to >= businessDay(Date.now())) {
    return json({ error: 'O período inclui um dia ainda aberto' }, 400);
  }
  if (Date.parse(to) - Date.parse(from) > MAX_DAYS * 24 * 60 * 60 * 1000) {
    return json({ error: 'Período muito longo' }, 400);
  }

  const days = daysBetween(from, to);
  const saved = await Promise.all(days.map(readClosedDay));
  const orders: OrderRecord[] = saved.flatMap((records) => records ?? []);
  const pending = days.filter((_, index) => saved[index] === null).reverse();

  let loaded = 0;
  let loadedOrders = 0;
  for (const day of pending.slice(0, NEW_DAYS_PER_CALL)) {
    if (loadedOrders >= ORDERS_PER_CALL) break;
    try {
      const records = await saveClosedDay(day);
      orders.push(...records);
      loaded += 1;
      loadedOrders += records.length;
    } catch (error) {
      // O que já foi guardado continua valendo; a próxima chamada segue daqui
      console.error(`Falha ao buscar ${day}:`, error);
      break;
    }
  }
  return json({ orders, missing: pending.length - loaded });
});

export const config = { path: '/api/painel/historico' };
