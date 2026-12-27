import { daysBetween, isDay } from '../../src/lib/business-day';
import {
  FUNNEL,
  type OnlineReport,
  ORDER_CLICK,
} from '../../src/lib/online-menu';
import { readProperties, runReport, toPairs } from '../lib/analytics';
import { json, requireAdmin } from '../lib/auth';
import { optional } from '../lib/optional';

export default requireAdmin(async (request) => {
  const { searchParams } = new URL(request.url);
  const from = searchParams.get('de');
  const to = searchParams.get('ate');
  if (
    !isDay(from) ||
    !isDay(to) ||
    from > to ||
    daysBetween(from, to).length > 62
  ) {
    return json({ error: 'Período inválido' }, 400);
  }

  const properties = readProperties();
  if (!properties) {
    const empty: OnlineReport = {
      configured: false,
      funnel: null,
      hours: null,
      sources: null,
      site: null,
    };
    return json(empty);
  }

  const people = (property: string, dimension?: string, extra = {}) =>
    runReport(property, 'runReport', {
      dateRanges: [{ startDate: from, endDate: to }],
      metrics: [{ name: 'totalUsers' }],
      ...(dimension && { dimensions: [{ name: dimension }] }),
      ...extra,
    });
  const onlyEvents = (values: readonly string[]) => ({
    dimensionFilter: {
      filter: { fieldName: 'eventName', inListFilter: { values } },
    },
  });

  const { menu, site } = properties;
  const [funnel, hours, sources, siteVisits] = await Promise.all([
    optional(
      people(menu, 'eventName', onlyEvents(FUNNEL.map(({ event }) => event))),
      (report) => {
        const byEvent = new Map(toPairs(report));
        return FUNNEL.map(({ event }) => byEvent.get(event) ?? 0);
      },
    ),
    optional(people(menu, 'hour'), (report) =>
      toPairs(report).map(([hour, count]) => ({
        hour: Number(hour),
        people: count,
      })),
    ),
    optional(
      people(menu, 'sessionSource', {
        orderBys: [{ metric: { metricName: 'totalUsers' }, desc: true }],
        limit: 8,
      }),
      (report) =>
        toPairs(report).map(([name, count]) => ({ name, people: count })),
    ),
    site
      ? optional(
          Promise.all([
            people(site),
            people(site, 'eventName', onlyEvents([ORDER_CLICK])),
          ]),
          ([visits, clicks]) => ({
            // Sem dimensão, o total vem na única linha
            people: toPairs(visits)[0]?.[1] ?? 0,
            orderClicks: toPairs(clicks)[0]?.[1] ?? 0,
          }),
        )
      : null,
  ]);
  const report: OnlineReport = {
    configured: true,
    funnel,
    hours,
    sources,
    site: siteVisits,
  };
  return json(report);
});

export const config = { path: '/api/painel/acessos' };
