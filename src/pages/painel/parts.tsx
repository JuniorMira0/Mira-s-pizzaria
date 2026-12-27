import { ArrowDown, ArrowUp, type LucideIcon, Minus } from 'lucide-react';
import { type ReactNode, useId } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';

/** Cor única das barras; contraste 5:1 sobre branco */
export const BAR_COLOR = '#b45309';

/** Cartão branco usado em todo o painel */
export const CARD =
  'min-w-0 rounded-3xl bg-white shadow-sm ring-1 ring-stone-200/70';

export const Panel = ({
  title,
  hint,
  action,
  children,
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
  children: ReactNode;
}) => {
  const id = useId();
  return (
    <section aria-labelledby={id} className={`${CARD} p-5 sm:p-6`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id={id} className="text-lg font-semibold">
            {title}
          </h2>
          {hint && <p className="text-sm text-stone-600">{hint}</p>}
        </div>
        {action}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
};

export const Note = ({ children }: { children: ReactNode }) => (
  <p className="text-sm text-stone-600">{children}</p>
);

export const Empty = ({
  icon: Icon,
  children,
}: {
  icon: LucideIcon;
  children: ReactNode;
}) => (
  <div className="flex flex-col items-center gap-3 py-8 text-center text-sm text-stone-600">
    <span className="rounded-full bg-brand-cream p-3 text-brand-dark">
      <Icon aria-hidden className="h-6 w-6" />
    </span>
    {children}
  </div>
);

/** Aviso que o leitor de tela anuncia */
export const Alert = ({ children }: { children: ReactNode }) => (
  <p
    role="status"
    className="rounded-2xl bg-amber-100 px-4 py-3 text-sm text-amber-950"
  >
    {children}
  </p>
);

export const Loading = () => (
  <div role="status" className="space-y-5">
    <span className="sr-only">Carregando...</span>
    <Skeleton className="h-36 rounded-3xl bg-stone-200" />
    <div className="grid gap-5 sm:grid-cols-3">
      <Skeleton className="h-28 rounded-3xl bg-stone-200" />
      <Skeleton className="h-28 rounded-3xl bg-stone-200" />
      <Skeleton className="h-28 rounded-3xl bg-stone-200" />
    </div>
    <Skeleton className="h-64 rounded-3xl bg-stone-200" />
  </div>
);

export const Stat = ({
  icon: Icon,
  label,
  value,
  children,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  children?: ReactNode;
}) => (
  <div className={`${CARD} p-4 sm:p-5`}>
    <p className="flex items-center gap-2 text-sm text-stone-600">
      <Icon aria-hidden className="h-4 w-4 shrink-0" />
      {label}
    </p>
    <p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p>
    {children && <div className="mt-1 text-sm text-stone-600">{children}</div>}
  </div>
);

/** Variação contra o período anterior */
export const Change = ({
  current,
  previous,
  lowerIsBetter = false,
}: {
  current: number;
  previous: number | null | undefined;
  lowerIsBetter?: boolean;
}) => {
  if (!previous) return <span>Sem comparação</span>;
  const percent = Math.round((current / previous - 1) * 100);
  if (percent === 0) {
    return (
      <span className="inline-flex items-center gap-1">
        <Minus aria-hidden className="h-4 w-4" /> Igual
      </span>
    );
  }
  const Icon = percent > 0 ? ArrowUp : ArrowDown;
  const good = percent < 0 === lowerIsBetter;
  return (
    <span
      className={`inline-flex items-center gap-1 ${good ? 'text-green-800' : 'text-red-700'}`}
    >
      <Icon aria-hidden className="h-4 w-4" />
      {Math.abs(percent)}% {percent > 0 ? 'maior' : 'menor'}
    </span>
  );
};

export interface BarItem {
  key: string;
  label: string;
  value: number;
  display: string;
}

/** Ranking com barra; o valor fica sempre escrito */
export const BarList = ({ items }: { items: readonly BarItem[] }) => {
  const max = Math.max(...items.map(({ value }) => value));
  return (
    <ul className="space-y-3">
      {items.map(({ key, label, value, display }) => (
        <li key={key}>
          <div className="flex justify-between gap-4 text-sm">
            <span className="min-w-0 break-words">{label}</span>
            <span className="shrink-0 tabular-nums">{display}</span>
          </div>
          <div
            aria-hidden
            className="mt-1.5 h-2.5 rounded-r"
            style={{
              width: `${max > 0 ? (value / max) * 100 : 0}%`,
              backgroundColor: BAR_COLOR,
            }}
          />
        </li>
      ))}
    </ul>
  );
};

export const DataTable = ({
  caption,
  columns,
  rows,
}: {
  caption: string;
  columns: readonly string[];
  rows: readonly (readonly string[])[];
}) => (
  <div className="overflow-x-auto">
    <table className="w-full text-left text-sm">
      <caption className="sr-only">{caption}</caption>
      <thead className="border-b text-stone-600">
        <tr>
          {columns.map((column, index) => (
            <th
              key={column}
              scope="col"
              className={`py-2 pr-4 font-medium last:pr-0 ${index > 0 ? 'text-right' : ''}`}
            >
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y">
        {rows.map(([name, ...values]) => (
          <tr key={name}>
            <th scope="row" className="py-2.5 pr-4 font-medium">
              {name}
            </th>
            {values.map((value, index) => (
              <td
                key={columns[index + 1]}
                className="whitespace-nowrap py-2.5 pr-4 text-right tabular-nums last:pr-0"
              >
                {value}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/** Barras por hora, com a mesma informação em tabela */
export const HourChart = ({
  title,
  data,
  format,
}: {
  title: string;
  data: readonly { hour: string; value: number }[];
  format: (value: number) => string;
}) => (
  <>
    <div className="h-56" aria-hidden>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={[...data]}
          margin={{ top: 8, right: 0, bottom: 0, left: 0 }}
          accessibilityLayer={false}
        >
          <CartesianGrid vertical={false} stroke="#e7e5e4" />
          <XAxis
            dataKey="hour"
            tickLine={false}
            axisLine={{ stroke: '#d6d3d1' }}
            tick={{ fill: '#57534e', fontSize: 12 }}
          />
          <YAxis
            allowDecimals={false}
            tickFormatter={format}
            tickLine={false}
            axisLine={false}
            width={56}
            tick={{ fill: '#57534e', fontSize: 12 }}
          />
          <Tooltip
            cursor={{ fill: '#f5f5f4' }}
            formatter={(value: number) => [format(value), title]}
            itemStyle={{ color: '#181310' }}
            contentStyle={{ borderRadius: 12, border: '1px solid #e7e5e4' }}
            isAnimationActive={false}
          />
          <Bar
            dataKey="value"
            fill={BAR_COLOR}
            radius={[4, 4, 0, 0]}
            maxBarSize={36}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
    <details className="mt-3 text-sm">
      <summary className="cursor-pointer text-stone-600">Ver em tabela</summary>
      <DataTable
        caption={title}
        columns={['Hora', title]}
        rows={data.map(({ hour, value }) => [hour, format(value)])}
      />
    </details>
  </>
);
