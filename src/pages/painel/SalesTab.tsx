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
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Faturamento" value={formatPrice(now.revenue)}>
          <Change current={now.revenue} previous={before?.revenue} />
        </Stat>
        <Stat label="Pedidos vendidos" value={String(now.sales.length)}>
          <Change current={now.sales.length} previous={before?.sales.length} />
        </Stat>
        <Stat label="Ticket médio" value={formatPrice(now.ticket)}>
          <Change current={now.ticket} previous={before?.ticket} />
        </Stat>
        <Stat label="Cancelados" value={String(cancelled)}>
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

      <div className="grid gap-6 lg:grid-cols-2">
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
                <p>
                  <span className="text-2xl font-semibold">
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
                        <span className="break-words">: {review.comment}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </>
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
