import { createContext, useContext, useEffect, useState } from 'react';
import { LIVE_HOURS } from '@/constants/painel';
import { formatClock } from './format';

const CHECK_MS = 30_000;

export const isOperating = (time: number) => {
  const clock = formatClock(time);
  // O período passa da meia-noite
  return clock >= LIVE_HOURS.from || clock < LIVE_HOURS.to;
};

/** Confere o relógio do aparelho, sem consultar o servidor */
export const useOperationClock = () => {
  const [open, setOpen] = useState(() => isOperating(Date.now()));
  useEffect(() => {
    const timer = setInterval(() => setOpen(isOperating(Date.now())), CHECK_MS);
    return () => clearInterval(timer);
  }, []);
  return open;
};

export const OperatingContext = createContext(true);

/** Fora do horário da operação, o painel só busca dados quando alguém pede */
export const useOperating = () => useContext(OperatingContext);
