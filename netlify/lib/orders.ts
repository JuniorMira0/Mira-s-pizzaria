// Pedidos e tempos do Suitable, guardados por dia no Netlify Blobs para
// consultar a API o mínimo possível.
import { getStore } from '@netlify/blobs';
import {
  businessDay,
  addDays,
  dayStart,
  parseStoreTime,
} from '../../src/lib/business-day';
import {
  measureOrder,
  type OrderRecord,
  type StatusChange,
} from '../../src/lib/order-times';
import { createSuitable } from './suitable';

/** Chave só de leitura do painel, separada da chave do cardápio */
export const suitable = createSuitable({
  idVariable: 'SUITABLE_PAINEL_CLIENT_ID',
  secretVariable: 'SUITABLE_PAINEL_CLIENT_SECRET',
  scope: 'order dashboard crm',
});

interface ApiOrder {
  id: number;
  display_number: string | null;
  status: string;
  order_type: string | null;
  source: string | null;
  created_at: string | null;
  scheduled_for: string | null;
  is_scheduled: boolean;
  total: string;
  motoboy: { name: string | null } | null;
  salon: { ordersheet: { status: string } | null } | null;
}

interface ApiChange {
  id: number;
  order_id: number;
  status: string;
  started_at: string | null;
  changed_by: { name: string | null } | null;
}

interface LiveDay {
  savedAt: number;
  orders: OrderRecord[];
  changes: StatusChange[];
}

const LIVE_CACHE_MS = 20_000;
/** Mude ao alterar o cálculo dos tempos, para refazer os dias guardados */
const STORE_VERSION = 1;

const store = () =>
  getStore({ name: `painel-v${STORE_VERSION}`, consistency: 'strong' });

const toChange = (change: ApiChange): StatusChange[] =>
  change.started_at
    ? [
        {
          id: change.id,
          orderId: change.order_id,
          status: change.status,
          at: parseStoreTime(change.started_at),
          by: change.changed_by?.name?.trim() || null,
        },
      ]
    : [];

/** Consumo interno fica parado na cozinha mesmo depois de fechar a comanda */
const realStatus = (order: ApiOrder) =>
  order.status !== 'cancelled' && order.salon?.ordersheet?.status === 'closed'
    ? 'delivered'
    : order.status;

const toRecord = (
  order: ApiOrder & { created_at: string },
  changes: readonly StatusChange[],
): OrderRecord => {
  // Só os campos listados saem daqui: nome, telefone e endereço do cliente não
  const base = {
    id: order.id,
    number: order.display_number ?? String(order.id),
    type: order.order_type,
    source: order.source,
    status: realStatus(order),
    createdAt: parseStoreTime(order.created_at),
    promisedAt: order.scheduled_for
      ? parseStoreTime(order.scheduled_for)
      : null,
    scheduled: order.is_scheduled,
    total: Number(order.total),
    motoboy: order.motoboy?.name?.trim() || null,
  };
  return { ...base, ...measureOrder(base, changes) };
};

const buildRecords = (
  orders: readonly ApiOrder[],
  changes: readonly StatusChange[],
) => {
  const byOrder = new Map<number, StatusChange[]>();
  for (const change of changes) {
    byOrder.set(change.orderId, [
      ...(byOrder.get(change.orderId) ?? []),
      change,
    ]);
  }
  return orders.flatMap((order) =>
    order.created_at
      ? [
          toRecord(
            { ...order, created_at: order.created_at },
            byOrder.get(order.id) ?? [],
          ),
        ]
      : [],
  );
};

const range = (day: string, prefix: 'created' | 'started') => ({
  [`${prefix}_from`]: new Date(dayStart(day)).toISOString(),
  [`${prefix}_to`]: new Date(dayStart(addDays(day, 1)) - 1).toISOString(),
});

const fetchOrders = (day: string) =>
  suitable.getAll<ApiOrder>('/api/order/list', range(day, 'created'));

/** Só as trocas mais novas que `lastId`; a API devolve da mais nova para a mais velha */
const fetchNewChanges = async (day: string, lastId: number) => {
  const changes: StatusChange[] = [];
  for (let page = 1; ; page += 1) {
    const { count, results } = await suitable.get<{
      count: number;
      results: ApiChange[];
    }>('/api/order/status-history/', {
      ...range(day, 'started'),
      page,
      page_size: 100,
    });
    changes.push(...results.flatMap(toChange));
    if (
      results.length === 0 ||
      page * 100 >= count ||
      results.some((change) => change.id <= lastId)
    ) {
      return changes;
    }
  }
};

export const getToday = async () => {
  const day = businessDay(Date.now());
  const key = `aberto/${day}`;
  const saved = (await store().get(key, { type: 'json' })) as LiveDay | null;
  if (saved && Date.now() - saved.savedAt < LIVE_CACHE_MS) {
    return { day, updatedAt: saved.savedAt, orders: saved.orders };
  }

  const known = saved?.changes ?? [];
  const lastId = known.reduce((max, change) => Math.max(max, change.id), 0);
  const savedAt = Date.now();
  const [orders, fresh] = await Promise.all([
    fetchOrders(day),
    lastId > 0
      ? fetchNewChanges(day, lastId)
      : suitable
          .getAll<ApiChange>(
            '/api/order/status-history/',
            range(day, 'started'),
          )
          .then((list) => list.flatMap(toChange)),
  ]);
  const changes = [
    ...new Map([...known, ...fresh].map((c) => [c.id, c])).values(),
  ];
  const records = buildRecords(orders, changes);
  const live: LiveDay = { savedAt, orders: records, changes };
  await store().setJSON(key, live);
  return { day, updatedAt: savedAt, orders: records };
};

/** Pedidos de um dia encerrado, ou null se ele ainda não foi guardado */
export const readClosedDay = async (day: string) =>
  (await store().get(`encerrado/${day}`, {
    type: 'json',
  })) as OrderRecord[] | null;

export const saveClosedDay = async (day: string) => {
  const orders = await fetchOrders(day);
  const changes =
    orders.length > 0
      ? (
          await suitable.getAll<ApiChange>(
            '/api/order/status-history/',
            range(day, 'started'),
          )
        ).flatMap(toChange)
      : [];
  const records = buildRecords(orders, changes);
  await store().setJSON(`encerrado/${day}`, records);
  return records;
};
