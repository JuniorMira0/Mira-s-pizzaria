// Tempos de cada etapa do pedido, calculados pelas trocas de status do Suitable.
// Código puro: roda na função da Netlify e no navegador.

export type StageId =
  'queue' | 'prep' | 'oven' | 'dispatch' | 'delivery' | 'total';

export interface StatusChange {
  id: number;
  orderId: number;
  status: string;
  /** Milissegundos desde 1970 */
  at: number;
  by: string | null;
}

/** Pedido sem nenhum dado do cliente */
export interface OrderRecord {
  id: number;
  number: string;
  type: string | null;
  source: string | null;
  status: string;
  createdAt: number;
  promisedAt: number | null;
  scheduled: boolean;
  total: number;
  motoboy: string | null;
  /** Quem montou e quem tirou do forno e embalou */
  prepBy: string | null;
  ovenBy: string | null;
  /** Quando entrou no status atual */
  statusSince: number;
  /** Segundos em cada etapa; null quando não dá para medir */
  times: Record<StageId, number | null>;
}

/** Status pulados no Suitable são gravados com duração quase zero */
const SKIPPED_SECONDS = 2;

/** Status que não contam como venda, como nos relatórios do Suitable */
const NOT_SALES = new Set([
  'cancelled',
  'abandoned',
  'scheduled',
  'changed',
  'exchanged',
  'transferred',
  'pending_payment',
]);

/** Pedido de valor zero é consumo interno, não venda */
export const isSale = (order: Pick<OrderRecord, 'status' | 'total'>) =>
  order.total > 0 && !NOT_SALES.has(order.status);

const SYSTEM_USER = 'Rotinas Suitable';

const person = (change: StatusChange | undefined) =>
  change?.by && change.by !== SYSTEM_USER ? change.by : null;

export const measureOrder = (
  order: Pick<OrderRecord, 'type' | 'status' | 'createdAt' | 'scheduled'>,
  orderChanges: readonly StatusChange[],
): Pick<OrderRecord, 'times' | 'prepBy' | 'ovenBy' | 'statusSince'> => {
  const changes = [...orderChanges].sort((a, b) => a.at - b.at || a.id - b.id);
  const first = (status: string) => changes.find((c) => c.status === status);
  const seconds = (from?: StatusChange, to?: StatusChange) =>
    from && to ? (to.at - from.at) / 1000 : null;

  const accepted = first('accepted');
  const preparing = first('preparing');
  const finishing = first('finishing');
  const ready = first('ready');
  const dispatched = first('dispatched');
  const delivered = first('delivered');

  const inQueue = seconds(accepted, preparing);
  const inPrep = seconds(preparing, finishing);
  const inOven = seconds(finishing, ready);
  const inDispatch = seconds(ready, dispatched);
  const onRoad = seconds(dispatched, delivered);

  const real = (value: number | null) =>
    value !== null && value > SKIPPED_SECONDS;
  // Se a etapa seguinte foi pulada, o tempo dela está somado nesta: não serve.
  // Sem etapa seguinte registrada, o pedido ainda está nela.
  const measured = (value: number | null, next: number | null) =>
    real(value) && (next === null || real(next)) ? value : null;

  const isDelivery = order.type === 'delivery';
  const oven = measured(inOven, isDelivery ? inDispatch : null);
  const delivery = isDelivery && real(onRoad) ? onRoad : null;
  const end = isDelivery
    ? delivery !== null && delivered
    : oven !== null && ready;

  const current = changes.filter((c) => c.status === order.status);

  return {
    prepBy: person(finishing),
    ovenBy: person(ready),
    statusSince: current[0]?.at ?? order.createdAt,
    times: {
      queue: order.scheduled ? null : measured(inQueue, inPrep),
      prep: measured(inPrep, inOven),
      oven,
      dispatch: isDelivery ? measured(inDispatch, onRoad) : null,
      delivery,
      total: end && !order.scheduled ? (end.at - order.createdAt) / 1000 : null,
    },
  };
};

export interface TimeSummary {
  /** Metade dos pedidos ficou abaixo deste tempo, em segundos */
  median: number;
  /** 90% dos pedidos ficaram abaixo deste tempo, em segundos */
  p90: number;
  /** Pedidos medidos */
  count: number;
}

const percentile = (sorted: readonly number[], fraction: number) => {
  const position = (sorted.length - 1) * fraction;
  const low = Math.floor(position);
  const high = Math.ceil(position);
  return sorted[low] + (sorted[high] - sorted[low]) * (position - low);
};

export const summarize = (
  values: readonly (number | null)[],
): TimeSummary | null => {
  const sorted = values
    .filter((value): value is number => value !== null)
    .sort((a, b) => a - b);
  if (sorted.length === 0) return null;
  return {
    median: percentile(sorted, 0.5),
    p90: percentile(sorted, 0.9),
    count: sorted.length,
  };
};
