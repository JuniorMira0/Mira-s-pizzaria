import { Bike, ChefHat, Flame, type LucideIcon } from 'lucide-react';
import { TARGETS } from '@/constants/painel';
import { type OrderRecord, type StageId, summarize } from '@/lib/order-times';
import { formatMinutes, plural } from './format';
import { BAR_COLOR, Empty, Note, Panel } from './parts';

const ROLES: readonly {
  title: string;
  icon: LucideIcon;
  hint: string;
  stage: StageId;
  person: 'prepBy' | 'ovenBy' | 'motoboy';
}[] = [
  {
    title: 'Montagem',
    icon: ChefHat,
    hint: 'Conta para quem passou o pedido para o forno',
    stage: 'prep',
    person: 'prepBy',
  },
  {
    title: 'Forno e embalagem',
    icon: Flame,
    hint: 'Conta para quem marcou o pedido como pronto',
    stage: 'oven',
    person: 'ovenBy',
  },
  {
    title: 'Motoboys',
    icon: Bike,
    hint: 'Do despacho até marcar entregue. A distância pesa no tempo',
    stage: 'delivery',
    person: 'motoboy',
  },
];

const TeamTab = ({ orders }: { orders: readonly OrderRecord[] }) => (
  <div className="space-y-5">
    {ROLES.map(({ title, icon, hint, stage, person }) => {
      const people = new Map<string, (number | null)[]>();
      for (const order of orders) {
        const name = order[person];
        if (name) {
          people.set(name, [...(people.get(name) ?? []), order.times[stage]]);
        }
      }
      const rows = [...people]
        .flatMap(([name, times]) => {
          const time = summarize(times);
          return time ? [{ name, time }] : [];
        })
        .sort((a, b) => b.time.count - a.time.count);
      const slowest = Math.max(...rows.map(({ time }) => time.median));
      return (
        <Panel
          key={stage}
          title={title}
          hint={`${hint}. Meta: ${TARGETS[stage]} min`}
        >
          {rows.length === 0 ? (
            <Empty icon={icon}>Ainda sem pedidos medidos.</Empty>
          ) : (
            <ul className="grid gap-x-10 gap-y-6 md:grid-cols-2">
              {rows.map(({ name, time }) => (
                <li key={name} className="flex items-center gap-4">
                  <span
                    aria-hidden
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-cream text-lg font-semibold uppercase"
                  >
                    {name.charAt(0)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="truncate font-medium capitalize">{name}</p>
                      <p className="shrink-0 text-xl font-semibold tracking-tight">
                        {formatMinutes(time.median)}
                      </p>
                    </div>
                    <div
                      aria-hidden
                      className="mt-1.5 h-2.5 rounded-r"
                      style={{
                        width: `${(time.median / slowest) * 100}%`,
                        backgroundColor: BAR_COLOR,
                      }}
                    />
                    <p className="mt-1.5 text-sm text-stone-600">
                      {plural(time.count, 'pedido', 'pedidos')} · 9 em 10 em até{' '}
                      {formatMinutes(time.p90)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      );
    })}
    <Note>
      O nome vem do usuário que mudou o status no Suitable. Se duas pessoas usam
      o mesmo login, elas aparecem juntas.
    </Note>
  </div>
);

export default TeamTab;
