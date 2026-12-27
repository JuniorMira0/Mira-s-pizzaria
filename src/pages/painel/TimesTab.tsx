import { CheckCircle2, Clock } from 'lucide-react';
import { STAGES } from '@/constants/painel';
import { type OrderRecord, summarize } from '@/lib/order-times';
import { formatMinutes, plural } from './format';
import { groupByHour } from './hours';
import { Change, HourChart, Note, Panel } from './parts';

const TimesTab = ({
  orders,
  previous,
}: {
  orders: readonly OrderRecord[];
  previous: readonly OrderRecord[] | null;
}) => {
  const byHour = groupByHour(orders.filter((o) => o.times.total !== null)).map(
    ({ hour, orders: list }) => ({
      hour,
      value: Math.round(
        (summarize(list.map((o) => o.times.total))?.median ?? 0) / 60,
      ),
    }),
  );
  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {STAGES.map(({ id, label, detail, target }) => {
          const time = summarize(orders.map((o) => o.times[id]));
          const before =
            previous && summarize(previous.map((o) => o.times[id]));
          const onTarget = time !== null && time.median <= target * 60;
          return (
            <section
              key={id}
              className="rounded-2xl border bg-white p-4 sm:p-5"
            >
              <h2 className="font-semibold">{label}</h2>
              <p className="text-sm text-stone-600">{detail}</p>
              {time ? (
                <>
                  <p className="mt-3 text-3xl font-semibold">
                    {formatMinutes(time.median)}
                  </p>
                  <p
                    className={`mt-1 inline-flex items-center gap-1 text-sm ${onTarget ? 'text-green-800' : 'text-amber-800'}`}
                  >
                    {onTarget ? (
                      <CheckCircle2 aria-hidden className="h-4 w-4" />
                    ) : (
                      <Clock aria-hidden className="h-4 w-4" />
                    )}
                    {onTarget ? 'Dentro' : 'Acima'} da meta de {target} min
                  </p>
                  <dl className="mt-3 space-y-1 border-t pt-3 text-sm">
                    <div className="flex justify-between gap-3">
                      <dt className="text-stone-600">9 em cada 10 até</dt>
                      <dd>{formatMinutes(time.p90)}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-stone-600">Comparação</dt>
                      <dd>
                        <Change
                          current={time.median}
                          previous={before?.median}
                          lowerIsBetter
                        />
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-stone-600">Medidos</dt>
                      <dd>{plural(time.count, 'pedido', 'pedidos')}</dd>
                    </div>
                  </dl>
                </>
              ) : (
                <p className="mt-3 text-sm text-stone-600">
                  Ainda sem pedidos medidos.
                </p>
              )}
            </section>
          );
        })}
      </div>
      <Panel
        title="Tempo total por hora do pedido"
        hint="Mostra em que horário a operação aperta"
      >
        {byHour.length === 0 ? (
          <Note>Ainda sem pedidos medidos.</Note>
        ) : (
          <HourChart
            title="Tempo total"
            data={byHour}
            format={(minutes) => `${minutes} min`}
          />
        )}
      </Panel>
      <Note>
        O número grande é o tempo do pedido do meio: metade foi mais rápida,
        metade mais lenta. Etapas puladas ou encerradas todas de uma vez no
        Suitable ficam fora da conta.
      </Note>
    </div>
  );
};

export default TimesTab;
