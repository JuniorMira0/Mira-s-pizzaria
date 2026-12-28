import { useIsFetching, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { businessDay } from '@/lib/business-day';
import type { OrderRecord } from '@/lib/order-times';
import type { OnlineNow, OnlineReport } from '@/lib/online-menu';
import type { SalesReport } from '@/lib/sales-report';
import { useOperating } from './operation-hours';

const REFRESH_MS = 30_000;
const HISTORY_RETRY_MS = 20_000;
const ONLINE_REFRESH_MS = 60_000;
const SALES_REFRESH_MS = 5 * 60_000;
/** O código do Google vale 10 minutos; renova antes */
const LOGIN_REFRESH_MS = 9 * 60_000;

class ApiError extends Error {
  constructor(readonly status: number) {
    super(`Painel respondeu ${status}`);
  }
}

const request = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`/api/painel/${path}`, init);
  if (!response.ok) throw new ApiError(response.status);
  return response.json();
};

const isDenied = (error: unknown) =>
  error instanceof ApiError && error.status === 401;

const retry = (count: number, error: unknown) => !isDenied(error) && count < 2;

const SESSION_KEY = ['painel', 'sessao'];

/** E-mail de quem está logado, ou null */
export const useSession = () =>
  useQuery({
    queryKey: SESSION_KEY,
    queryFn: () =>
      request<{ email: string }>('sessao')
        .then(({ email }) => email)
        .catch((error) => {
          if (isDenied(error)) return null;
          throw error;
        }),
    staleTime: Infinity,
    retry,
  });

/** Sessão vencida em qualquer consulta volta para a tela de login */
export const useDeniedAccess = (errors: readonly unknown[]) => {
  const client = useQueryClient();
  const denied = errors.some(isDenied);
  useEffect(() => {
    if (!denied) return;
    client.removeQueries({ queryKey: ['painel', 'dados'] });
    client.setQueryData(SESSION_KEY, null);
  }, [client, denied]);
};

export const useLogin = () => {
  const client = useQueryClient();
  const start = useQuery({
    queryKey: ['painel', 'login'],
    queryFn: () => request<{ clientId: string; nonce: string }>('login'),
    refetchInterval: LOGIN_REFRESH_MS,
    gcTime: 0,
    retry,
  });
  const finish = async (credential: string) => {
    const { email } = await request<{ email: string }>('login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential }),
    });
    client.setQueryData(SESSION_KEY, email);
  };
  return { start, finish };
};

export const useLogout = () => {
  const client = useQueryClient();
  return async () => {
    await request('logout', { method: 'POST' });
    client.removeQueries({ queryKey: ['painel', 'dados'] });
    client.setQueryData(SESSION_KEY, null);
  };
};

/**
 * Atualiza sozinho só durante a operação e com a aba visível. Fora do horário, busca
 * uma vez ao abrir a tela e depois só pelo botão "Atualizar".
 */
const useRefresh = (interval: number, staleTime = 0) => {
  const open = useOperating();
  return {
    refetchInterval: open ? interval : (false as const),
    staleTime: open ? staleTime : Infinity,
  };
};

const REPORTS = new Set(['operacao', 'vendas', 'online', 'acessos']);

/** Atualiza na hora o que está na tela; dias encerrados não mudam */
export const useManualRefresh = () => {
  const client = useQueryClient();
  const loading = useIsFetching({ queryKey: ['painel', 'dados'] }) > 0;
  const refresh = () =>
    client.refetchQueries({
      queryKey: ['painel', 'dados'],
      type: 'active',
      predicate: ({ queryKey }) => REPORTS.has(String(queryKey[2])),
    });
  return { loading, refresh };
};

export const useToday = () =>
  useQuery({
    // O dia na chave evita mostrar ontem como hoje em aba esquecida aberta
    queryKey: ['painel', 'dados', 'operacao', businessDay(Date.now())],
    queryFn: () =>
      request<{ day: string; updatedAt: number; orders: OrderRecord[] }>(
        'operacao',
      ),
    ...useRefresh(REFRESH_MS),
    retry,
  });

export const useHistory = (from: string, to: string, enabled: boolean) => {
  const open = useOperating();
  return useQuery({
    queryKey: ['painel', 'dados', 'historico', from, to],
    queryFn: () =>
      request<{ orders: OrderRecord[]; missing: number }>(
        `historico?de=${from}&ate=${to}`,
      ),
    enabled,
    staleTime: Infinity,
    refetchInterval: ({ state }) =>
      (open && state.error) || (state.data?.missing ?? 0) > 0
        ? HISTORY_RETRY_MS
        : false,
    retry,
  });
};

export const useSales = (from: string, to: string, enabled: boolean) =>
  useQuery({
    queryKey: ['painel', 'dados', 'vendas', from, to],
    queryFn: () => request<SalesReport>(`vendas?de=${from}&ate=${to}`),
    enabled,
    ...useRefresh(SALES_REFRESH_MS, SALES_REFRESH_MS),
    retry,
  });

export const useOnlineNow = (enabled: boolean) =>
  useQuery({
    queryKey: ['painel', 'dados', 'online'],
    queryFn: () => request<OnlineNow>('online'),
    enabled,
    ...useRefresh(ONLINE_REFRESH_MS),
    retry,
  });

export const useOnlineReport = (from: string, to: string, enabled: boolean) =>
  useQuery({
    queryKey: ['painel', 'dados', 'acessos', from, to],
    queryFn: () => request<OnlineReport>(`acessos?de=${from}&ate=${to}`),
    enabled,
    ...useRefresh(SALES_REFRESH_MS, SALES_REFRESH_MS),
    retry,
  });
