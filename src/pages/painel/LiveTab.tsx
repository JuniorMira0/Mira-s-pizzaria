import { AlertTriangle, Clock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { channelLabel, OPEN_STEPS, TARGETS } from '@/constants/painel';
import type { OrderRecord } from '@/lib/order-times';
import { formatClock, formatMinutes, plural } from './format';
import { DataTable, Note, Panel, Stat } from './parts';

const stepOf = (order: OrderRecord) =>
  OPEN_STEPS.find(({ statuses }) => statuses.includes(order.status));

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
  const step = stepOf(order);
  if (!step) return null;
  const inStep = (now - order.statusSince) / 1000;
  const late = order.promisedAt !== null && now > order.promisedAt;
  // Na retirada, pronto quer dizer que falta só o cliente buscar
  const waitingPickup = order.status === 'ready' && order.type !== 'delivery';
  const situation = waitingPickup
    ? 'Esperando o cliente'
    : order.status === 'ready'
      ? 'Pronto'
      : step.label;
  const slow = !waitingPickup && inStep > TARGETS[step.target] * 60;
  return (
    <li
      className={`rounded-xl border p-4 ${late ? 'border-red-300 bg-red-50' : 'bg-white'}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold">Nº {order.number}</p>
          <p className="text-sm text-stone-600">
            {channelLabel(order.source)} · {channelLabel(order.type)}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-lg font-semibold tabular-nums">
            {formatMinutes((now - order.createdAt) / 1000)}
          </p>
          <p className="text-xs text-stone-600">desde o pedido</p>
        </div>
      </div>
      <p className="mt-2 text-sm">
        {situation} há {formatMinutes(inStep)}
        {order.motoboy && ` · ${order.motoboy}`}
      </p>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {order.promisedAt !== null && (
          <span
            className={
              late
                ? 'inline-flex items-center gap-1 text-red-700'
                : 'text-stone-600'
            }
          >
            {late && <AlertTriangle aria-hidden className="h-4 w-4" />}
            {late
              ? `Passou do previsto (${formatClock(order.promisedAt)})`
              : `Previsto para ${formatClock(order.promisedAt)}`}
          </span>
        )}
        {slow && (
          <span className="inline-flex items-center gap-1 text-amber-800">
            <Clock aria-hidden className="h-4 w-4" />
            Etapa acima de {TARGETS[step.target]} min
          </span>
        )}
      </div>
    </li>
  );
};

const LiveTab = ({ orders }: { orders: readonly OrderRecord[] }) => {
  const now = useNow();
  const open = orders.filter(stepOf).sort((a, b) => a.createdAt - b.createdAt);
  const late = open.filter((o) => o.promisedAt !== null && now > o.promisedAt);
  const count = (status: string) =>
    orders.filter((order) => order.status === status).length;
  const scheduled = count('scheduled');

  const riders = new Map<string, OrderRecord[]>();
  for (const order of open) {
    if (order.status !== 'dispatched') continue;
    const name = order.motoboy ?? 'Sem motoboy informado';
    riders.set(name, [...(riders.get(name) ?? []), order]);
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Em aberto" value={String(open.length)}>
          {scheduled > 0 && plural(scheduled, 'agendado', 'agendados')}
        </Stat>
        <Stat label="Passaram do previsto" value={String(late.length)} />
        <Stat label="Finalizados hoje" value={String(count('delivered'))} />
        <Stat label="Cancelados hoje" value={String(count('cancelled'))} />
      </div>

      <Panel title="Onde estão os pedidos">
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {OPEN_STEPS.map(({ label, statuses }) => (
            <div key={label} className="flex flex-col-reverse justify-end">
              <dt className="text-sm text-stone-600">{label}</dt>
              <dd className="text-2xl font-semibold">
                {open.filter((o) => statuses.includes(o.status)).length}
              </dd>
            </div>
          ))}
        </dl>
      </Panel>

      <Panel title="Pedidos em aberto" hint="Do mais antigo para o mais novo">
        {open.length === 0 ? (
          <Note>Nenhum pedido em aberto agora.</Note>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {open.map((order) => (
              <OpenOrder key={order.id} order={order} now={now} />
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Motoboys na rua">
        {riders.size === 0 ? (
          <Note>Nenhum pedido na rua agora.</Note>
        ) : (
          <DataTable
            caption="Motoboys na rua"
            columns={['Motoboy', 'Pedidos', 'Na rua há']}
            rows={[...riders].map(([name, list]) => [
              name,
              String(list.length),
              formatMinutes(
                (now - Math.min(...list.map((o) => o.statusSince))) / 1000,
              ),
            ])}
          />
        )}
      </Panel>
    </div>
  );
};

export default LiveTab;
