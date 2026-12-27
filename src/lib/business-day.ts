// Dia de trabalho da loja: das 5h às 5h do dia seguinte, no horário de Curitiba.
// Assim o pedido feito depois da meia-noite conta na noite em que foi feito.
const OFFSET = '-03:00';
const START_HOUR = 5;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Os horários do Suitable vêm sem fuso, no horário da loja */
export const parseStoreTime = (value: string) =>
  Date.parse(`${value}${OFFSET}`);

/** Dia de trabalho de um instante, como AAAA-MM-DD */
export const businessDay = (time: number) =>
  new Date(time - (3 + START_HOUR) * 60 * 60 * 1000).toISOString().slice(0, 10);

export const addDays = (day: string, amount: number) =>
  new Date(Date.parse(`${day}T00:00:00Z`) + amount * DAY_MS)
    .toISOString()
    .slice(0, 10);

export const dayStart = (day: string) =>
  Date.parse(`${day}T0${START_HOUR}:00:00${OFFSET}`);

export const daysBetween = (from: string, to: string) => {
  const days: string[] = [];
  for (let day = from; day <= to; day = addDays(day, 1)) days.push(day);
  return days;
};

export const isDay = (value: string | null): value is string =>
  value !== null &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
