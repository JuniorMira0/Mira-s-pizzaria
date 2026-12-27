import { AlertTriangle, CheckCircle2, Clock, Timer } from 'lucide-react';
import { STAGES } from '@/constants/painel';
import { type OrderRecord, summarize } from '@/lib/order-times';
import { formatMinutes, plural } from './format';
import { groupByHour } from './hours';
import {
  BAR_COLOR,
  CARD,
  Change,
  Empty,
  HourChart,
  Note,
  Panel,
} from './parts';

const TimesTab = ({
  orders,
  previous,
}: {
  orders: readonly OrderRecord[];
  previous: readonly OrderRecord[] | null;
}) => {
  const results = STAGES.map((stage) => ({
    ...stage,
    time: summarize(orders.map((o) => o.times[stage.id])),
    before: previous && summarize(previous.map((o) => o.times[stage.id])),
  }));
  const total = results.find(({ id }) => id === 'total');
  const stages = results.filter(({ id }) => id !== 'total');
  if (!total || results.every(({ time }) => time === null)) {
    return (
      <div className={CARD}>
        <Empty icon={Timer}>
          Ainda sem pedidos medidos. Os tempos aparecem conforme os pedidos
          andam no Suitable.
        </Empty>
      </div>
    );
  }

  const over = ({ time, target }: (typeof results)[number]) =>
    time ? time.median / 60 - target : 0;
  const worst = [...stages].sort((a, b) => over(b) - over(a))[0];
  const hasBottleneck = over(worst) > 0;
  const HeadIcon = hasBottleneck ? AlertTriangle : CheckCircle2;

  const byHour = groupByHour(orders.filter((o) => o.times.total !== null)).map(
    ({ hour, orders: list }) => ({
      hour,
      value: Math.round(
        (summarize(list.map((o) => o.times.total))?.median ?? 0) / 60,
      ),
    }),
  );

  return (
    <div className="space-y-5">
      <section className="grid gap-6 rounded-3xl bg-brand-dark p-5 text-white sm:p-7 md:grid-cols-2">
        <div>
          <h2 className="text-stone-300">Do pedido até a entrega</h2>
          <p className="mt-1 text-5xl font-semibold tracking-tight">
            {total.time ? formatMinutes(total.time.median) : 'Sem dados'}
          </p>
          {total.time && (
            <p className="mt-3 text-sm text-stone-300">
              Meta de {total.target} min · 9 em cada 10 pedidos em até{' '}
              {formatMinutes(total.time.p90)}
            </p>
          )}
        </div>
        <div className="flex items-start gap-3 self-center rounded-2xl bg-white/10 p-4">
          <HeadIcon
            aria-hidden
            className="mt-0.5 h-5 w-5 shrink-0 text-brand-gold"
          />
          <div>
            <p className="font-medium">
              {hasBottleneck
                ? `Onde mais atrasa: ${worst.label}`
                : 'Todas as etapas dentro da meta'}
            </p>
            <p className="text-sm text-stone-300">
              {hasBottleneck && worst.time
                ? `Leva ${formatMinutes(worst.time.median)}, e a meta é ${worst.target} min.`
                : 'Nenhuma etapa está segurando os pedidos.'}
            </p>
          </div>
        </div>
      </section>

      <Panel title="Etapa por etapa" hint="O traço escuro marca a meta">
        <ol className="divide-y divide-stone-200">
          {stages.map(({ id, label, detail, target, time, before }) => {
            const minutes = time ? time.median / 60 : 0;
            // Mesma escala em todas as etapas, para comparar as barras
            const scale = Math.max(
              ...stages.map((s) =>
                Math.max(s.target, (s.time?.median ?? 0) / 60),
              ),
            );
            const onTarget = minutes <= target;
            const Icon = onTarget ? CheckCircle2 : Clock;
            return (
              <li
                key={id}
                className="grid gap-x-6 gap-y-3 py-5 first:pt-0 last:pb-0 md:grid-cols-[14rem_1fr_11rem] md:items-center"
              >
                <div>
                  <h3 className="font-semibold">{label}</h3>
                  <p className="text-sm text-stone-600">{detail}</p>
                </div>
                {time ? (
                  <>
                    <div>
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                        <p className="text-2xl font-semibold tracking-tight">
                          {formatMinutes(time.median)}
                        </p>
                        <p
                          className={`inline-flex items-center gap-1 text-sm font-medium ${onTarget ? 'text-green-800' : 'text-amber-800'}`}
                        >
                          <Icon aria-hidden className="h-4 w-4" />
                          {onTarget ? 'Dentro' : 'Acima'} da meta de {target}{' '}
                          min
                        </p>
                      </div>
                      <div
                        aria-hidden
                        className="relative mt-2 h-3 rounded-r bg-stone-100"
                      >
                        <div
                          className="h-3 rounded-r"
                          style={{
                            width: `${(minutes / scale) * 100}%`,
                            backgroundColor: BAR_COLOR,
                          }}
                        />
                        <div
                          className="absolute -inset-y-1 w-0.5 bg-brand-dark ring-2 ring-white"
                          style={{
                            left: `calc(${(target / scale) * 100}% - 2px)`,
                          }}
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-x-4 text-sm text-stone-600 md:block md:text-right">
                      <p>
                        <Change
                          current={time.median}
                          previous={before?.median}
                          lowerIsBetter
                        />
                      </p>
                      <p>9 em 10 em até {formatMinutes(time.p90)}</p>
                      <p>
                        {plural(time.count, 'pedido medido', 'pedidos medidos')}
                      </p>
                    </div>
                  </>
                ) : (
                  <Note>Ainda sem pedidos medidos.</Note>
                )}
              </li>
            );
          })}
        </ol>
      </Panel>

      {byHour.length > 0 && (
        <Panel
          title="Tempo total por hora do pedido"
          hint="Mostra em que horário a operação aperta"
        >
          <HourChart
            title="Tempo total"
            data={byHour}
            format={(minutes) => `${minutes} min`}
          />
        </Panel>
      )}
      <Note>
        Cada tempo é o do pedido do meio: metade foi mais rápida, metade mais
        lenta. Etapas puladas ou encerradas todas de uma vez no Suitable ficam
        fora da conta.
      </Note>
    </div>
  );
};

export default TimesTab;
