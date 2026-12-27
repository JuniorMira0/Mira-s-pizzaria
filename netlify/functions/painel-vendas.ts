import { daysBetween, isDay } from '../../src/lib/business-day';
import type { SalesReport } from '../../src/lib/sales-report';
import { json, requireAdmin } from '../lib/auth';
import { suitable } from '../lib/orders';

interface Channels {
  channels: {
    integration: string | null;
    order_type: string | null;
    sales: string;
    orders: number;
  }[];
}
interface TopProducts {
  products: { name: string; quantity: number; revenue: string }[];
}
interface Cancelled {
  orders: number;
  reasons: { reason: string; orders: number }[];
}
interface Ratings {
  score: number;
  reviews: number;
  latest_reviews: {
    review_id: number;
    score: number;
    comment: string | null;
    created_at: string;
  }[];
}
interface StockWarnings {
  supplies: {
    supply_id: number;
    name: string;
    unit: string;
    quantity: number;
    minimum_quantity: number;
  }[];
}

/** Um quadro que falhar fica vazio (null) sem derrubar os outros */
const optional = async <T, R>(promise: Promise<T>, map: (data: T) => R) => {
  try {
    return map(await promise);
  } catch (error) {
    console.error('Falha em um quadro de vendas:', error);
    return null;
  }
};

export default requireAdmin(async (request) => {
  const { searchParams } = new URL(request.url);
  const from = searchParams.get('de');
  const to = searchParams.get('ate');
  if (
    !isDay(from) ||
    !isDay(to) ||
    from > to ||
    daysBetween(from, to).length > 62
  ) {
    return json({ error: 'Período inválido' }, 400);
  }
  const period = { start_date: from, end_date: to };
  const board = <T>(name: string, query = {}) =>
    suitable.get<T>(`/api/dashboard/${name}/`, query);

  const [channels, products, cancelled, ratings, stock] = await Promise.all([
    optional(board<Channels>('sales-by-channel', period), (data) =>
      data.channels.map((channel) => ({
        integration: channel.integration,
        type: channel.order_type,
        sales: Number(channel.sales),
        orders: channel.orders,
      })),
    ),
    optional(board<TopProducts>('top-products', period), (data) =>
      data.products.map(({ name, quantity, revenue }) => ({
        name,
        quantity,
        revenue: Number(revenue),
      })),
    ),
    optional(board<Cancelled>('cancelled-orders', period), (data) => ({
      orders: data.orders,
      reasons: data.reasons.map(({ reason, orders }) => ({ reason, orders })),
    })),
    optional(board<Ratings>('ratings', period), (data) => ({
      score: data.score,
      reviews: data.reviews,
      // Sem o nome do cliente
      latest: data.latest_reviews.map((review) => ({
        id: review.review_id,
        score: review.score,
        comment: review.comment,
        createdAt: review.created_at,
      })),
    })),
    optional(board<StockWarnings>('stock-warnings'), (data) =>
      data.supplies.map((supply) => ({
        id: supply.supply_id,
        name: supply.name,
        unit: supply.unit,
        quantity: supply.quantity,
        minimum: supply.minimum_quantity,
      })),
    ),
  ]);

  const report: SalesReport = { channels, products, cancelled, ratings, stock };
  return json(report);
});

export const config = { path: '/api/painel/vendas' };
