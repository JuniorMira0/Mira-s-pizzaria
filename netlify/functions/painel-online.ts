import type { OnlineNow } from '../../src/lib/online-menu';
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

export default requireAdmin(async () => {
  const properties = readProperties();
  const [menu, site] = await Promise.all([
    properties && activePeople(properties.menu),
    properties?.site ? activePeople(properties.site) : null,
  ]);
  const now: OnlineNow = { configured: properties !== null, menu, site };
  return json(now);
});

export const config = { path: '/api/painel/online' };
