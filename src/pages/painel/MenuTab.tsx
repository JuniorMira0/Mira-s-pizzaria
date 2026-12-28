import {
  Clock,
  type LucideIcon,
  MousePointerClick,
  Plug,
  Radio,
  Store,
  TrendingDown,
  Users,
} from 'lucide-react';
import { FUNNEL, type OnlineNow, type OnlineReport } from '@/lib/online-menu';
import { plural } from './format';
import {
  BAR_COLOR,
  BarList,
  CARD,
  Empty,
  HourChart,
  Loading,
  Note,
  Panel,
  Stat,
} from './parts';

const SOURCES: Record<string, string> = {
  '(direct)': 'Direto (link ou aplicativo)',
  '(not set)': 'Não identificado',
  'miraspizzaria.com.br': 'Site da Mira’s',
  siteoficial: 'Site da Mira’s',
  google: 'Google',
  'l.instagram.com': 'Instagram',
  'instagram.com': 'Instagram',
  'l.facebook.com': 'Facebook',
  'm.facebook.com': 'Facebook',
  'facebook.com': 'Facebook',
};

const percent = (part: number, whole: number) =>
  whole > 0 ? Math.round((part / whole) * 100) : 0;

const ActiveNow = ({
  label,
  icon: Icon,
  people,
}: {
  label: string;
  icon: LucideIcon;
  people: { last5: number; last30: number } | null | undefined;
}) => (
  <div>
    <p className="flex items-center gap-2 text-stone-300">
      <Icon aria-hidden className="h-4 w-4 text-brand-gold" />
      {label}
    </p>
    <p className="mt-1 text-5xl font-semibold tracking-tight">
      {people?.last5 ?? '–'}
    </p>
    <p className="mt-2 text-sm text-stone-300">
      {people
        ? `${plural(people.last30, 'pessoa', 'pessoas')} nos últimos 30 minutos`
        : 'Sem informação agora'}
    </p>
  </div>
);

const Funnel = ({ steps }: { steps: readonly number[] }) => {
  const losses = steps.map((people, index) =>
    index === 0 ? 0 : Math.max(0, steps[index - 1] - people),
  );
  const worst = losses.indexOf(Math.max(...losses));
  return (
    <ol className="space-y-5">
      {FUNNEL.map(({ event, label }, index) => (
        <li key={event}>
          <div className="flex items-baseline justify-between gap-4">
            <span className="font-medium">{label}</span>
            <span className="shrink-0 tabular-nums">
              <span className="text-xl font-semibold">
                {steps[index].toLocaleString('pt-BR')}
              </span>
              <span className="ml-2 text-sm text-stone-600">
                {percent(steps[index], steps[0])}%
              </span>
            </span>
          </div>
          <div aria-hidden className="mt-1.5 h-3 rounded-r bg-stone-100">
            <div
              className="h-3 rounded-r"
              style={{
                width: `${Math.min(100, percent(steps[index], steps[0]))}%`,
                backgroundColor: BAR_COLOR,
              }}
            />
          </div>
          {losses[index] > 0 && (
            <p
              className={`mt-1.5 flex items-center gap-1 text-sm ${index === worst ? 'font-medium text-red-700' : 'text-stone-600'}`}
            >
              <TrendingDown aria-hidden className="h-4 w-4" />
              {plural(losses[index], 'pessoa saiu', 'pessoas saíram')} antes
              desta etapa
              {index === worst && ' (maior perda)'}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
};

const MenuTab = ({
  now,
  report,
  failed,
}: {
  now: OnlineNow | undefined;
  report: OnlineReport | undefined;
  failed: boolean;
}) => {
  if (now?.configured === false || report?.configured === false) {
    return (
      <div className={CARD}>
        <Empty icon={Plug}>
          Falta liberar o acesso do painel ao Google Analytics.
        </Empty>
      </div>
    );
  }
  if (!report && !failed) return <Loading />;

  const unavailable = <Note>Não foi possível carregar agora.</Note>;
  const steps = report?.funnel;
  const site = report?.site;
  const people = new Map(report?.hours?.map((h) => [h.hour, h.people]));
  // Começa às 5h para a madrugada ficar depois das 23h
  const hours = Array.from({ length: 24 }, (_, index) => (index + 5) % 24);
  const used = hours.filter((hour) => people.has(hour));
  const byHour = hours
    .slice(hours.indexOf(used[0]), hours.indexOf(used[used.length - 1]) + 1)
    .map((hour) => ({ hour: `${hour}h`, value: people.get(hour) ?? 0 }));

  const sources = new Map<string, number>();
  for (const { name, people: count } of report?.sources ?? []) {
    const label = SOURCES[name] ?? name;
    sources.set(label, (sources.get(label) ?? 0) + count);
  }

  return (
    <div className="space-y-5">
      <section className="rounded-3xl bg-brand-dark p-5 text-white sm:p-7">
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          <Radio aria-hidden className="h-5 w-5 text-brand-gold" />
          Online agora
        </h2>
        <p className="text-sm text-stone-300">
          Pessoas ativas nos últimos 5 minutos
        </p>
        <div className="mt-5 grid gap-6 sm:grid-cols-2">
          <ActiveNow
            label="No site de pedidos"
            icon={Store}
            people={now?.menu}
          />
          <ActiveNow
            label="No site da pizzaria"
            icon={Users}
            people={now?.site}
          />
        </div>
        <h3 className="mt-7 border-t border-white/15 pt-5 font-medium">
          O que fizeram no site de pedidos nos últimos 30 minutos
        </h3>
        {now?.funnel ? (
          <dl className="mt-3 grid gap-2 sm:grid-cols-5">
            {FUNNEL.map(({ event, label }, index) => (
              <div
                key={event}
                className="flex items-center justify-between gap-3 rounded-2xl bg-white/10 p-3 sm:flex-col-reverse sm:items-start sm:justify-end sm:p-4"
              >
                <dt className="text-sm text-stone-200">{label}</dt>
                <dd className="text-3xl font-semibold leading-none tabular-nums">
                  {now.funnel?.[index]}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-2 text-sm text-stone-300">Sem informação agora</p>
        )}
      </section>

      <Panel
        title="Do cardápio até o pedido no período"
        hint="Quantas pessoas chegaram em cada etapa e onde desistiram"
        action={
          steps &&
          steps[0] > 0 && (
            <p className="rounded-full bg-brand-cream px-4 py-2 text-sm font-medium">
              {percent(steps[steps.length - 1], steps[0])}% fecharam o pedido
            </p>
          )
        }
      >
        {!steps ? (
          unavailable
        ) : steps.every((count) => count === 0) ? (
          <Empty icon={Clock}>
            O Google ainda não liberou os totais deste período. Enquanto isso,
            acompanhe os últimos 30 minutos no quadro acima.
          </Empty>
        ) : (
          <Funnel steps={steps} />
        )}
      </Panel>

      <Panel title="Acessos ao site de pedidos por hora">
        {!report?.hours ? (
          unavailable
        ) : used.length === 0 ? (
          <Note>Ainda sem acessos neste período.</Note>
        ) : (
          <HourChart title="Pessoas" data={byHour} format={String} />
        )}
      </Panel>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Panel
          title="De onde as pessoas vêm"
          hint="Antes de abrir o site de pedidos"
        >
          {!report?.sources ? (
            unavailable
          ) : sources.size === 0 ? (
            <Note>Ainda sem acessos neste período.</Note>
          ) : (
            <BarList
              items={[...sources]
                .sort((a, b) => b[1] - a[1])
                .map(([name, count]) => ({
                  key: name,
                  label: name,
                  value: count,
                  display: plural(count, 'pessoa', 'pessoas'),
                }))}
            />
          )}
        </Panel>
        <div className="grid gap-5 sm:grid-cols-2">
          <Stat
            icon={Users}
            label="Visitaram o site da pizzaria"
            value={site ? site.people.toLocaleString('pt-BR') : '–'}
          >
            {!site && 'Sem informação'}
          </Stat>
          <Stat
            icon={MousePointerClick}
            label="Clicaram em Pedir"
            value={site ? site.orderClicks.toLocaleString('pt-BR') : '–'}
          >
            {site
              ? `${percent(site.orderClicks, site.people)}% de quem visitou`
              : 'Sem informação'}
          </Stat>
        </div>
      </div>
      <Note>
        Conta só o site de pedidos da Mira's. Quem olha a loja dentro do iFood
        ou do 99Food não aparece. “Agora” é ao vivo, mas os totais de hoje podem
        atrasar algumas horas no Google. Alguns celulares bloqueiam a contagem,
        então os números podem ficar um pouco abaixo do real.
      </Note>
    </div>
  );
};

export default MenuTab;
