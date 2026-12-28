import {
  AlertTriangle,
  Bike,
  CalendarClock,
  CheckCircle2,
  ChefHat,
  Clock,
  Flame,
  Hourglass,
  type LucideIcon,
  PackageCheck,
  Pizza,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatPrice } from '@/constants';
import { channelLabel, OPEN_STEPS, TARGETS } from '@/constants/painel';
import { isSale, type OrderRecord } from '@/lib/order-times';
import { formatClock, formatMinutes, plural } from './format';
import { CARD, Empty, Panel, Stat } from './parts';

const STEP_ICONS: readonly LucideIcon[] = [
  Hourglass,
  ChefHat,
  Flame,
  PackageCheck,
  Bike,
];

const stepIndex = (order: OrderRecord) =>
  OPEN_STEPS.findIndex(({ statuses }) => statuses.includes(order.status));

const isLate = (order: OrderRecord, now: number) =>
  order.promisedAt !== null && now > order.promisedAt;

/** Na retirada, pronto quer dizer que falta só o cliente buscar */
const waitsPickup = (order: OrderRecord) =>
  order.status === 'ready' && order.type !== 'delivery';

const isSlow = (order: OrderRecord, now: number) =>
  !waitsPickup(order) &&
  now - order.statusSince >
    TARGETS[OPEN_STEPS[stepIndex(order)].target] * 60_000;

/** Relógio que anda entre uma atualização e outra */
const useNow = () => {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 10_000);
    return () => clearInterval(timer);
  }, []);
  return now;
};

const OpenOrder = ({ order, now }: { order: OrderRecord; now: number }) => {
  const index = stepIndex(order);
  const step = OPEN_STEPS[index];
  const late = isLate(order, now);
  const situation = waitsPickup(order)
    ? 'Esperando o cliente'
    : order.status === 'ready'
      ? 'Pronto'
      : step.label;
  return (
    <li
      className={`rounded-2xl p-4 ring-1 ${late ? 'bg-red-50 ring-red-200' : 'bg-stone-50 ring-stone-200'}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-lg font-semibold">Nº {order.number}</p>
          <p className="text-sm text-stone-600">
            {channelLabel(order.source)} · {channelLabel(order.type)}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-2xl font-semibold tabular-nums tracking-tight">
            {formatMinutes((now - order.createdAt) / 1000)}
          </p>
          <p className="text-xs text-stone-600">desde o pedido</p>
        </div>
      </div>

      <div aria-hidden className="mt-4 grid grid-cols-5 gap-1">
        {OPEN_STEPS.map(({ label }, position) => (
          <span
            key={label}
            className={`h-1.5 rounded-full ${position <= index ? 'bg-brand-dark' : 'bg-stone-300'}`}
          />
        ))}
      </div>
      <p className="mt-2 text-sm font-medium">
        {situation} há {formatMinutes((now - order.statusSince) / 1000)}
        {order.motoboy && ` · ${order.motoboy}`}
      </p>

      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {order.promisedAt !== null && (
          <span
            className={`inline-flex items-center gap-1 ${late ? 'font-medium text-red-700' : 'text-stone-600'}`}
          >
            {late && <AlertTriangle aria-hidden className="h-4 w-4" />}
            {late ? 'Era para' : 'Previsto para'}{' '}
            {formatClock(order.promisedAt)}
          </span>
        )}
        {isSlow(order, now) && (
          <span className="inline-flex items-center gap-1 text-amber-800">
            <Clock aria-hidden className="h-4 w-4" />
            Meta da etapa: {TARGETS[step.target]} min
          </span>
        )}
      </div>
    </li>
  );
};

type Filter = 'late' | number | null;

const LiveTab = ({
  orders,
  pausedAt,
}: {
  orders: readonly OrderRecord[];
  pausedAt: number | null;
}) => {
  const clock = useNow();
  const now = pausedAt ?? clock;
  const [filter, setFilter] = useState<Filter>(null);
  const toggle = (next: Filter) => setFilter(filter === next ? null : next);

  const open = orders
    .filter((order) => stepIndex(order) >= 0)
    .sort((a, b) => a.createdAt - b.createdAt);
  const late = open.filter((order) => isLate(order, now));
  const shown =
    filter === null
      ? open
      : filter === 'late'
        ? late
        : open.filter((order) => stepIndex(order) === filter);
  const count = (status: string) =>
    orders.filter((order) => order.status === status).length;
  const revenue = orders
    .filter(isSale)
    .reduce((sum, { total }) => sum + total, 0);
  const scheduled = count('scheduled');

  const riders = new Map<string, OrderRecord[]>();
  for (const order of open) {
    if (order.status !== 'dispatched') continue;
    const name = order.motoboy ?? 'Sem motoboy informado';
    riders.set(name, [...(riders.get(name) ?? []), order]);
  }

  return (
    <div className="space-y-5">
      <section
        aria-label="Pedidos por etapa"
        className="rounded-3xl bg-brand-dark p-5 text-white sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xl font-semibold">
            {open.length === 0
              ? 'Nenhum pedido em aberto'
              : plural(open.length, 'pedido em aberto', 'pedidos em aberto')}
          </p>
          {late.length > 0 && (
            <button
              type="button"
              aria-pressed={filter === 'late'}
              onClick={() => toggle('late')}
              className={`inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold ${
                filter === 'late'
                  ? 'bg-white text-red-700'
                  : 'bg-brand-red-dark text-white hover:bg-red-800'
              }`}
            >
              <AlertTriangle aria-hidden className="h-4 w-4" />
              {plural(late.length, 'passou', 'passaram')} do horário
            </button>
          )}
        </div>
        <ol className="mt-5 grid gap-2 sm:grid-cols-5">
          {OPEN_STEPS.map(({ label }, index) => {
            const Icon = STEP_ICONS[index];
            const list = open.filter((order) => stepIndex(order) === index);
            const slow = list.filter((order) => isSlow(order, now)).length;
            const selected = filter === index;
            return (
              <li key={label}>
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggle(index)}
                  className={`flex h-full w-full items-center gap-3 rounded-2xl p-3 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-gold sm:flex-col sm:items-start sm:p-4 ${
                    selected
                      ? 'bg-white text-brand-dark'
                      : 'bg-white/10 hover:bg-white/20'
                  }`}
                >
                  <Icon
                    aria-hidden
                    className={`h-5 w-5 shrink-0 ${selected ? '' : 'text-brand-gold'}`}
                  />
                  <span className="order-last text-3xl font-semibold leading-none tabular-nums sm:order-none">
                    {list.length}
                  </span>
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="block font-medium">{label}</span>
                    <span
                      className={selected ? 'text-stone-600' : 'text-stone-300'}
                    >
                      {list.length === 0
                        ? 'Livre'
                        : slow > 0
                          ? `${slow} acima da meta`
                          : 'No ritmo'}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      <Panel
        title={
          filter === null
            ? 'Pedidos em aberto'
            : filter === 'late'
              ? 'Pedidos que passaram do horário'
              : `Pedidos em: ${OPEN_STEPS[filter].label}`
        }
        hint="Do mais antigo para o mais novo"
        action={
          filter !== null && (
            <button
              type="button"
              onClick={() => setFilter(null)}
              className="h-11 rounded-xl px-4 text-sm font-medium ring-1 ring-stone-300 hover:bg-stone-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-dark"
            >
              Ver todos
            </button>
          )
        }
      >
        {shown.length === 0 ? (
          <Empty icon={Pizza}>
            {filter === null
              ? 'Tudo entregue. Os próximos pedidos aparecem aqui sozinhos.'
              : 'Nenhum pedido aqui agora.'}
          </Empty>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {shown.map((order) => (
              <OpenOrder key={order.id} order={order} now={now} />
            ))}
          </ul>
        )}
      </Panel>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Motoboys na rua">
          {riders.size === 0 ? (
            <Empty icon={Bike}>Ninguém na rua agora.</Empty>
          ) : (
            <ul className="divide-y divide-stone-200">
              {[...riders].map(([name, list]) => (
                <li key={name} className="flex items-center gap-3 py-3">
                  <Bike aria-hidden className="h-5 w-5 shrink-0" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{name}</span>
                    <span className="text-sm text-stone-600">
                      {list.map(({ number }) => `Nº ${number}`).join(', ')}
                    </span>
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums">
                    {formatMinutes(
                      (now - Math.min(...list.map((o) => o.statusSince))) /
                        1000,
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <div className="grid grid-cols-2 content-start gap-3 sm:gap-5">
          <div className={`${CARD} col-span-2 p-5`}>
            <p className="text-sm text-stone-600">Vendido hoje</p>
            <p className="mt-1 text-3xl font-semibold tracking-tight">
              {formatPrice(revenue)}
            </p>
          </div>
          <Stat
            icon={CheckCircle2}
            label="Finalizados"
            value={String(count('delivered'))}
          />
          <Stat
            icon={XCircle}
            label="Cancelados"
            value={String(count('cancelled'))}
          />
          {scheduled > 0 && (
            <Stat
              icon={CalendarClock}
              label="Agendados"
              value={String(scheduled)}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveTab;
