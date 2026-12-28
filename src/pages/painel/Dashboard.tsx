import { MoonStar, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { OPENING_HOURS } from '@/constants';
import { businessDay } from '@/lib/business-day';
import {
  useDeniedAccess,
  useHistory,
  useLogout,
  useManualRefresh,
  useOnlineNow,
  useOnlineReport,
  useSales,
  useToday,
} from './api';
import { formatClock, plural } from './format';
import LiveTab from './LiveTab';
import MenuTab from './MenuTab';
import { Alert, Loading } from './parts';
import { ordersIn, PERIODS, type PeriodId, periodRanges } from './period';
import SalesTab from './SalesTab';
import { SECTIONS } from './sections';
import Shell from './Shell';
import { useStoreOpen } from './store-hours';
import TeamTab from './TeamTab';
import TimesTab from './TimesTab';

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const Dashboard = ({ email }: { email: string }) => {
  // Área e período ficam no endereço: recarregar a página não perde o lugar
  const [params, setParams] = useSearchParams();
  const section =
    SECTIONS.find(({ id }) => id === params.get('area')) ?? SECTIONS[0];
  const period =
    PERIODS.find(({ id }) => id === params.get('periodo')) ?? PERIODS[0];
  const go = (area: string, periodo: PeriodId) => {
    setParams({ area, periodo }, { replace: true });
  };
  const [logoutFailed, setLogoutFailed] = useState(false);
  const logout = useLogout();
  const storeOpen = useStoreOpen();
  const { loading, refresh } = useManualRefresh();

  const today = useToday();
  const day = today.data?.day ?? businessDay(Date.now());
  const isLive = section.id === 'agora';
  const isMenu = section.id === 'cardapio';
  const usesHistory = !isLive && !isMenu;
  const isToday = period.id === 'hoje';
  const { current, previous } = periodRanges(period.id, day);
  const history = useHistory(
    previous.from,
    isToday ? previous.to : current.to,
    usesHistory,
  );
  const sales = useSales(current.from, current.to, section.id === 'vendas');
  const onlineNow = useOnlineNow(isMenu);
  const online = useOnlineReport(current.from, current.to, isMenu);
  useDeniedAccess([
    today.error,
    history.error,
    sales.error,
    onlineNow.error,
    online.error,
  ]);

  // Enquanto faltam dias, a comparação daria um resultado errado
  const complete = history.data?.missing === 0;
  const past = history.data?.orders ?? [];
  const orders = isToday
    ? today.data?.orders
    : history.data && ordersIn(past, current);
  const before = complete
    ? ordersIn(past, previous).filter(
        (order) =>
          !isToday || order.createdAt <= (today.data?.updatedAt ?? 0) - WEEK_MS,
      )
    : null;

  return (
    <Shell
      section={section.id}
      email={email}
      onSelect={(id) => {
        go(id, period.id);
        window.scrollTo(0, 0);
      }}
      onLogout={() => logout().catch(() => setLogoutFailed(true))}
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">
            {section.label}
          </h1>
          <p className="text-stone-600">{section.question}</p>
        </div>
        {isLive ? (
          today.data && (
            <p className="flex items-center gap-2 text-sm text-stone-700">
              <span
                aria-hidden
                className={`h-2.5 w-2.5 rounded-full ${!storeOpen ? 'bg-stone-400' : today.isError ? 'bg-amber-500' : 'bg-green-600 motion-safe:animate-pulse'}`}
              />
              Atualizado às {formatClock(today.data.updatedAt)}
            </p>
          )
        ) : (
          <div className="w-full sm:w-auto">
            <div
              role="group"
              aria-label="Período"
              className="grid grid-cols-4 rounded-2xl bg-stone-200/80 p-1"
            >
              {PERIODS.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={id === period.id}
                  onClick={() => go(section.id, id)}
                  className={`h-10 rounded-xl px-3 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-dark sm:px-4 ${
                    id === period.id
                      ? 'bg-white text-brand-dark shadow-sm'
                      : 'text-stone-700 hover:text-brand-dark'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            {!isMenu && section.id !== 'equipe' && (
              <p className="mt-1.5 text-sm text-stone-600 sm:text-right">
                Comparado com {period.versus}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="mt-5 space-y-3 empty:hidden">
        {!storeOpen && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-stone-200/80 py-2 pl-4 pr-2">
            <p className="flex items-center gap-2 text-sm">
              <MoonStar aria-hidden className="h-4 w-4 shrink-0" />
              Loja fechada. A atualização automática volta às{' '}
              {OPENING_HOURS.opens}.
            </p>
            <button
              type="button"
              disabled={loading}
              onClick={refresh}
              className="flex h-11 items-center gap-2 rounded-xl bg-white px-4 text-sm font-medium shadow-sm hover:bg-stone-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-dark disabled:opacity-60"
            >
              <RefreshCw
                aria-hidden
                className={`h-4 w-4 ${loading ? 'motion-safe:animate-spin' : ''}`}
              />
              {loading ? 'Atualizando...' : 'Atualizar agora'}
            </button>
          </div>
        )}
        {logoutFailed && (
          <Alert>
            Não foi possível sair. Confira a internet e tente de novo.
          </Alert>
        )}
        {today.isError && (
          <Alert>
            Não consegui atualizar os pedidos.{' '}
            {today.data
              ? `Os números são das ${formatClock(today.data.updatedAt)}.`
              : storeOpen
                ? 'Vou continuar tentando.'
                : 'Toque em Atualizar agora.'}
          </Alert>
        )}
        {usesHistory && history.data && !complete && (
          <Alert>
            Buscando dias antigos pela primeira vez:{' '}
            {plural(history.data.missing, 'dia falta', 'dias faltam')}. Os
            números ainda estão incompletos.
          </Alert>
        )}
        {usesHistory && history.isError && (
          <Alert>
            Não consegui buscar os dias anteriores. Vou tentar de novo em
            instantes.
          </Alert>
        )}
      </div>

      <div className="mt-6">
        {isLive &&
          (today.data ? (
            <LiveTab
              orders={today.data.orders}
              // Com a atualização pausada, o cronômetro para junto
              pausedAt={storeOpen ? null : today.data.updatedAt}
            />
          ) : (
            !today.isError && <Loading />
          ))}
        {usesHistory && !orders && !today.isError && !history.isError && (
          <Loading />
        )}
        {isMenu && (
          <MenuTab
            now={onlineNow.data}
            report={online.data}
            failed={online.isError}
          />
        )}
        {section.id === 'tempos' && orders && (
          <TimesTab orders={orders} previous={before} />
        )}
        {section.id === 'equipe' && orders && <TeamTab orders={orders} />}
        {section.id === 'vendas' && orders && (
          <SalesTab
            orders={orders}
            previous={before}
            report={sales.data}
            failed={sales.isError}
          />
        )}
      </div>
    </Shell>
  );
};

export default Dashboard;
