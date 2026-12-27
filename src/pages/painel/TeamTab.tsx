import type { StageId, OrderRecord } from '@/lib/order-times';
import { summarize } from '@/lib/order-times';
import { formatMinutes } from './format';
import { DataTable, Note, Panel } from './parts';

const ROLES: readonly {
  title: string;
  hint: string;
  stage: StageId;
  person: 'prepBy' | 'ovenBy' | 'motoboy';
}[] = [
  {
    title: 'Montagem',
    hint: 'Conta para quem passou o pedido para o forno',
    stage: 'prep',
    person: 'prepBy',
  },
  {
    title: 'Forno e embalagem',
    hint: 'Conta para quem marcou o pedido como pronto',
    stage: 'oven',
    person: 'ovenBy',
  },
  {
    title: 'Motoboys',
    hint: 'Do despacho até marcar entregue. A distância pesa no tempo',
    stage: 'delivery',
    person: 'motoboy',
  },
];

const TeamTab = ({ orders }: { orders: readonly OrderRecord[] }) => (
  <div className="space-y-6">
    {ROLES.map(({ title, hint, stage, person }) => {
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
      return (
        <Panel key={stage} title={title} hint={hint}>
          {rows.length === 0 ? (
            <Note>Ainda sem pedidos medidos.</Note>
          ) : (
            <DataTable
              caption={title}
              columns={['Nome', 'Pedidos', 'Tempo típico', '9 em 10 até']}
              rows={rows.map(({ name, time }) => [
                name,
                String(time.count),
                formatMinutes(time.median),
                formatMinutes(time.p90),
              ])}
            />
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
