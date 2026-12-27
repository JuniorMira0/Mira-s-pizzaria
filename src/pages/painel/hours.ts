import type { OrderRecord } from '@/lib/order-times';
import { formatClock } from './format';

/** Agrupa pela hora do pedido, na ordem da noite, sem pular horas vazias */
export const groupByHour = (orders: readonly OrderRecord[]) => {
  // Madrugada vem depois das 23h
  const position = (order: OrderRecord) =>
    (Number(formatClock(order.createdAt).slice(0, 2)) + 19) % 24;
  const groups = new Map<number, OrderRecord[]>();
  for (const order of orders) {
    const key = position(order);
    groups.set(key, [...(groups.get(key) ?? []), order]);
  }
  if (groups.size === 0) return [];
  const first = Math.min(...groups.keys());
  const last = Math.max(...groups.keys());
  return Array.from({ length: last - first + 1 }, (_, index) => ({
    hour: `${(first + index + 5) % 24}h`,
    orders: groups.get(first + index) ?? [],
  }));
};
