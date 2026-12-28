import { Helmet } from 'react-helmet-async';
import { Button } from '@/components/ui/button';
import { useSession } from './api';
import Dashboard from './Dashboard';
import Login from './Login';
import { Note } from './parts';
import { OperatingContext, useOperationClock } from './operation-hours';

const Content = () => {
  const { data: email, isPending, isError, refetch } = useSession();
  const operating = useOperationClock();
  if (email) {
    return (
      <OperatingContext.Provider value={operating}>
        <Dashboard email={email} />
      </OperatingContext.Provider>
    );
  }
  if (isPending || isError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4">
        <Note>
          {isError ? 'O painel está indisponível agora.' : 'Carregando...'}
        </Note>
        {isError && (
          <Button variant="outline" onClick={() => refetch()}>
            Tentar de novo
          </Button>
        )}
      </div>
    );
  }
  return <Login />;
};

const Painel = () => (
  <main className="min-h-screen bg-[#faf7f2] text-brand-dark">
    <Helmet>
      <title>Área restrita</title>
      <meta name="robots" content="noindex, nofollow" />
    </Helmet>
    <Content />
  </main>
);

export default Painel;
