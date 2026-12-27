import { Receipt, ShoppingBag, Star, XCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { formatPrice } from '@/constants';
import { channelLabel } from '@/constants/painel';
import { isSale, type OrderRecord } from '@/lib/order-times';
import type { SalesReport } from '@/lib/sales-report';
import { plural } from './format';
import { groupByHour } from './hours';
import {
  BarList,
  Change,
  DataTable,
  HourChart,
  Note,
  Panel,
  Stat,
} from './parts';

const totals = (orders: readonly OrderRecord[]) => {
  const sales = orders.filter(isSale);
  const revenue = sales.reduce((sum, { total }) => sum + total, 0);
  return {
    sales,
    revenue,
    ticket: sales.length > 0 ? revenue / sales.length : 0,
  };
};

const SalesTab = ({
  orders,
  previous,
  report,
  failed,
}: {
  orders: readonly OrderRecord[];
  previous: readonly OrderRecord[] | null;
  report: SalesReport | undefined;
  failed: boolean;
}) => {
  const now = totals(orders);
  const before = previous && totals(previous);
  const cancelled = orders.filter((o) => o.status === 'cancelled').length;
  const byHour = groupByHour(now.sales).map(({ hour, orders: list }) => ({
    hour,
    value: list.length,
  }));

  /** Quadro que depende do relatório do Suitable */
  const board = <K extends keyof SalesReport>(
    key: K,
    render: (data: NonNullable<SalesReport[K]>) => ReactNode,
  ) => {
    const data = report?.[key];
    if (data) return render(data);
    return (
      <Note>
        {report || failed
          ? 'Não foi possível carregar agora.'
          : 'Carregando...'}
      </Note>
    );
  };

  return (
    <div className="space-y-5">
      <section className="rounded-3xl bg-brand-dark p-5 text-white sm:p-7">
        <h2 className="text-stone-300">Faturamento</h2>
        <p className="mt-1 text-4xl font-semibold tracking-tight sm:text-5xl">
          {formatPrice(now.revenue)}
        </p>
        <p className="mt-3 inline-flex rounded-full bg-white px-3 py-1 text-sm font-medium text-brand-dark">
          <Change current={now.revenue} previous={before?.revenue} />
        </p>
      </section>
      <div className="grid gap-3 sm:grid-cols-3 sm:gap-5">
        <Stat
          icon={ShoppingBag}
          label="Pedidos vendidos"
          value={now.sales.length.toLocaleString('pt-BR')}
        >
          <Change current={now.sales.length} previous={before?.sales.length} />
        </Stat>
        <Stat
          icon={Receipt}
          label="Ticket médio"
          value={formatPrice(now.ticket)}
        >
          <Change current={now.ticket} previous={before?.ticket} />
        </Stat>
        <Stat icon={XCircle} label="Cancelados" value={String(cancelled)}>
          {orders.length > 0 &&
            `${Math.round((cancelled / orders.length) * 100)}% dos pedidos`}
        </Stat>
      </div>

      <Panel title="Pedidos por hora">
        {byHour.length === 0 ? (
          <Note>Nenhuma venda no período.</Note>
        ) : (
          <HourChart title="Pedidos" data={byHour} format={String} />
        )}
      </Panel>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="min-w-0 space-y-5">
          <Panel title="Vendas por canal">
            {board('channels', (channels) =>
              channels.length === 0 ? (
                <Note>Nenhuma venda no período.</Note>
              ) : (
                <BarList
                  items={[...channels]
                    .sort((a, b) => b.sales - a.sales)
                    .map(({ integration, type, sales, orders: count }) => ({
                      key: `${integration}-${type}`,
                      label: integration ?? `Loja · ${channelLabel(type)}`,
                      value: sales,
                      display: `${formatPrice(sales)} · ${plural(count, 'pedido', 'pedidos')}`,
                    }))}
                />
              ),
            )}
          </Panel>
          <Panel title="Motivos de cancelamento">
            {board('cancelled', ({ reasons }) =>
              reasons.length === 0 ? (
                <Note>Nenhum cancelamento no período.</Note>
              ) : (
                <BarList
                  items={reasons.map(({ reason, orders: count }) => ({
                    key: reason,
                    label: reason || 'Sem motivo informado',
                    value: count,
                    display: String(count),
                  }))}
                />
              ),
            )}
          </Panel>
          <Panel title="Avaliações">
            {board('ratings', ({ score, reviews, latest }) =>
              reviews === 0 ? (
                <Note>Nenhuma avaliação no período.</Note>
              ) : (
                <>
                  <p className="flex items-center gap-2">
                    <Star
                      aria-hidden
                      className="h-6 w-6 fill-brand-gold text-brand-gold"
                    />
                    <span className="text-3xl font-semibold tracking-tight">
                      {score.toLocaleString('pt-BR', {
                        maximumFractionDigits: 1,
                      })}
                    </span>{' '}
                    em {plural(reviews, 'avaliação', 'avaliações')}
                  </p>
                  <ul className="mt-3 divide-y text-sm">
                    {latest.map((review) => (
                      <li key={review.id} className="py-2">
                        <span className="font-medium">Nota {review.score}</span>
                        {review.comment && (
                          <span className="break-words">
                            : {review.comment}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </>
              ),
            )}
          </Panel>
        </div>
        <Panel title="Mais vendidos">
          {board('products', (products) =>
            products.length === 0 ? (
              <Note>Nenhuma venda no período.</Note>
            ) : (
              <BarList
                items={[...products]
                  .sort((a, b) => b.quantity - a.quantity)
                  .slice(0, 10)
                  .map(({ name, quantity }) => ({
                    key: name,
                    label: name,
                    value: quantity,
                    display: quantity.toLocaleString('pt-BR'),
                  }))}
              />
            ),
          )}
        </Panel>
      </div>

      <Panel
        title="Estoque baixo"
        hint="Situação de agora, em qualquer período"
      >
        {board('stock', (stock) =>
          stock.length === 0 ? (
            <Note>Nenhum item abaixo do mínimo.</Note>
          ) : (
            <DataTable
              caption="Estoque baixo"
              columns={['Item', 'Tem', 'Mínimo']}
              rows={stock.map(({ name, quantity, minimum, unit }) => [
                name,
                `${quantity.toLocaleString('pt-BR')} ${unit}`,
                `${minimum.toLocaleString('pt-BR')} ${unit}`,
              ])}
            />
          ),
        )}
      </Panel>
    </div>
  );
};

export default SalesTab;
