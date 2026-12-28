import { type OnlineNow, toFunnel } from '../../src/lib/online-menu';
import { readProperties, runReport, toPairs } from '../lib/analytics';
import { json, requireAdmin } from '../lib/auth';
import { optional } from '../lib/optional';

const activePeople = (property: string) =>
  optional(
    runReport(property, 'runRealtimeReport', {
      metrics: [{ name: 'activeUsers' }],
      minuteRanges: [
        { name: 'last5', startMinutesAgo: 4, endMinutesAgo: 0 },
        { name: 'last30', startMinutesAgo: 29, endMinutesAgo: 0 },
      ],
    }),
    (report) => {
      const people = new Map(toPairs(report));
      return {
        last5: people.get('last5') ?? 0,
        last30: people.get('last30') ?? 0,
      };
    },
  );

/** Sem período informado, o Google usa os últimos 30 minutos */
const liveFunnel = (property: string) =>
  optional(
    runReport(property, 'runRealtimeReport', {
      dimensions: [{ name: 'eventName' }],
      metrics: [{ name: 'activeUsers' }],
    }),
    (report) => toFunnel(toPairs(report)),
  );

export default requireAdmin(async () => {
  const properties = readProperties();
  const [menu, site, funnel] = await Promise.all([
    properties && activePeople(properties.menu),
    properties?.site ? activePeople(properties.site) : null,
    properties && liveFunnel(properties.menu),
  ]);
  const now: OnlineNow = {
    configured: properties !== null,
    menu,
    site,
    funnel,
  };
  return json(now);
});

export const config = { path: '/api/painel/online' };
