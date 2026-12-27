import { LogOut } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { businessDay } from '@/lib/business-day';
import {
  useDeniedAccess,
  useHistory,
  useLogout,
  useSales,
  useToday,
} from './api';
import { formatClock, plural } from './format';
import LiveTab from './LiveTab';
import { Alert, Note } from './parts';
import { ordersIn, PERIODS, type PeriodId, periodRanges } from './period';
import SalesTab from './SalesTab';
import TeamTab from './TeamTab';
import TimesTab from './TimesTab';

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const TABS = [
  { id: 'agora', label: 'Agora' },
  { id: 'tempos', label: 'Tempos' },
  { id: 'equipe', label: 'Equipe' },
  { id: 'vendas', label: 'Vendas' },
];

const Dashboard = ({ email }: { email: string }) => {
  const [tab, setTab] = useState('agora');
  const [periodId, setPeriodId] = useState<PeriodId>('hoje');
  const [logoutFailed, setLogoutFailed] = useState(false);
  const logout = useLogout();

  const today = useToday();
  const day = today.data?.day ?? businessDay(Date.now());
  const isLive = tab === 'agora';
  const isToday = periodId === 'hoje';
  const { current, previous } = periodRanges(periodId, day);
  const history = useHistory(
    previous.from,
    isToday ? previous.to : current.to,
    !isLive,
  );
  const sales = useSales(current.from, current.to, tab === 'vendas');
  useDeniedAccess([today.error, history.error, sales.error]);

  // Enquanto faltam dias, a comparação daria um resultado errado
  const complete = history.data?.missing === 0;
  const past = history.data?.orders ?? [];
  const orders = isToday ? today.data?.orders : ordersIn(past, current);
  const before = complete
    ? ordersIn(past, previous).filter(
        (order) =>
          !isToday || order.createdAt <= (today.data?.updatedAt ?? 0) - WEEK_MS,
      )
    : null;
  const ready = isToday ? today.data !== undefined : history.data !== undefined;
  const period = PERIODS.find(({ id }) => id === periodId);

  return (
    <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Painel da Mira's</h1>
          <p className="text-sm text-stone-600">
            {today.data
              ? `Atualizado às ${formatClock(today.data.updatedAt)}`
              : 'Buscando os pedidos...'}
          </p>
        </div>
        <Button
          variant="outline"
          title={email}
          onClick={() => logout().catch(() => setLogoutFailed(true))}
        >
          <LogOut aria-hidden className="mr-2 h-4 w-4" />
          Sair
        </Button>
      </header>

      <div className="mt-4 space-y-3">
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
              : 'Vou continuar tentando.'}
          </Alert>
        )}
      </div>

      <Tabs value={tab} onValueChange={setTab} className="mt-4">
        <TabsList className="grid h-12 w-full grid-cols-4 bg-stone-200 text-stone-700 sm:w-96">
          {TABS.map(({ id, label }) => (
            <TabsTrigger key={id} value={id} className="h-10 px-1">
              {label}
            </TabsTrigger>
          ))}
        </TabsList>

        {!isLive && (
          <div className="mt-4 space-y-3">
            <div
              role="group"
              aria-label="Período"
              className="flex flex-wrap gap-2"
            >
              {PERIODS.map(({ id, label }) => (
                <Button
                  key={id}
                  variant="outline"
                  aria-pressed={id === periodId}
                  className={
                    id === periodId
                      ? 'border-brand-dark bg-brand-dark text-white hover:bg-brand-dark hover:text-white'
                      : 'bg-white'
                  }
                  onClick={() => setPeriodId(id)}
                >
                  {label}
                </Button>
              ))}
            </div>
            <Note>Comparado com: {period?.versus}.</Note>
            {history.data && !complete && (
              <Alert>
                Buscando dias antigos pela primeira vez:{' '}
                {plural(history.data.missing, 'dia falta', 'dias faltam')}. Os
                números ainda estão incompletos.
              </Alert>
            )}
            {history.isError && (
              <Alert>
                Não consegui buscar os dias anteriores. Vou tentar de novo em
                instantes.
              </Alert>
            )}
          </div>
        )}

        <TabsContent value="agora" className="mt-5">
          {today.data ? (
            <LiveTab orders={today.data.orders} />
          ) : (
            !today.isError && <Note>Carregando...</Note>
          )}
        </TabsContent>
        {!isLive && !ready && <p className="mt-5">Carregando...</p>}
        {ready && orders && (
          <>
            <TabsContent value="tempos" className="mt-5">
              <TimesTab orders={orders} previous={before} />
            </TabsContent>
            <TabsContent value="equipe" className="mt-5">
              <TeamTab orders={orders} />
            </TabsContent>
            <TabsContent value="vendas" className="mt-5">
              <SalesTab
                orders={orders}
                previous={before}
                report={sales.data}
                failed={sales.isError}
              />
            </TabsContent>
          </>
        )}
      </Tabs>
    </div>
  );
};

export default Dashboard;
