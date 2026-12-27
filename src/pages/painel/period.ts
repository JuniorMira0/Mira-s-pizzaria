import { addDays, businessDay } from '@/lib/business-day';
import type { OrderRecord } from '@/lib/order-times';

export const PERIODS = [
  { id: 'hoje', label: 'Hoje', versus: 'mesmo horário da semana passada' },
  { id: 'ontem', label: 'Ontem', versus: 'mesmo dia da semana anterior' },
  { id: '7d', label: '7 dias', versus: '7 dias anteriores' },
  { id: '30d', label: '30 dias', versus: '30 dias anteriores' },
] as const;

export type PeriodId = (typeof PERIODS)[number]['id'];

interface Range {
  from: string;
  to: string;
}

/** Datas do período e da comparação. 7 e 30 dias vão até ontem, só dias completos */
export const periodRanges = (
  period: PeriodId,
  today: string,
): { current: Range; previous: Range } => {
  const yesterday = addDays(today, -1);
  if (period === 'hoje' || period === 'ontem') {
    const day = period === 'hoje' ? today : yesterday;
    const before = addDays(day, -7);
    return {
      current: { from: day, to: day },
      previous: { from: before, to: before },
    };
  }
  const length = period === '7d' ? 7 : 30;
  const from = addDays(today, -length);
  return {
    current: { from, to: yesterday },
    previous: { from: addDays(from, -length), to: addDays(from, -1) },
  };
};

export const ordersIn = (orders: readonly OrderRecord[], { from, to }: Range) =>
  orders.filter((order) => {
    const day = businessDay(order.createdAt);
    return day >= from && day <= to;
  });
