import { createContext, useContext, useEffect, useState } from 'react';
import { OPENING_HOURS } from '@/constants';
import { formatClock } from './format';

const CHECK_MS = 30_000;

export const isStoreOpen = (time: number) => {
  const clock = formatClock(time);
  return clock >= OPENING_HOURS.opens && clock < OPENING_HOURS.closes;
};

/** Confere o relógio do aparelho, sem consultar o servidor */
export const useStoreClock = () => {
  const [open, setOpen] = useState(() => isStoreOpen(Date.now()));
  useEffect(() => {
    const timer = setInterval(() => setOpen(isStoreOpen(Date.now())), CHECK_MS);
    return () => clearInterval(timer);
  }, []);
  return open;
};

export const StoreOpenContext = createContext(true);

/** Fora do horário da loja, o painel só busca dados quando alguém pede */
export const useStoreOpen = () => useContext(StoreOpenContext);
