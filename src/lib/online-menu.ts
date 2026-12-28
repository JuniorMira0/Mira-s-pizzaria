/** Etapas da compra, com o nome do evento no Google Analytics */
export const FUNNEL = [
  { event: 'page_view', label: 'Abriram o cardápio' },
  { event: 'view_item', label: 'Escolheram um produto' },
  { event: 'add_to_cart', label: 'Colocaram no carrinho' },
  { event: 'begin_checkout', label: 'Foram finalizar' },
  { event: 'purchase', label: 'Fecharam o pedido' },
] as const;

/** Pessoas em cada etapa, a partir de pares [evento, pessoas] */
export const toFunnel = (pairs: readonly [string, number][]) => {
  const people = new Map(pairs);
  return FUNNEL.map(({ event }) => people.get(event) ?? 0);
};

/** Clique em "Pedir" no site principal */
export const ORDER_CLICK = 'clique_pedir';

/** Resposta de /api/painel/online: pessoas ativas agora */
export interface OnlineNow {
  configured: boolean;
  menu: { last5: number; last30: number } | null;
  site: { last5: number; last30: number } | null;
  /** Pessoas em cada etapa nos últimos 30 minutos, na ordem de FUNNEL */
  funnel: number[] | null;
}

/** Resposta de /api/painel/acessos; cada quadro é null se a consulta falhar */
export interface OnlineReport {
  configured: boolean;
  /** Pessoas em cada etapa, na ordem de FUNNEL */
  funnel: number[] | null;
  hours: { hour: number; people: number }[] | null;
  sources: { name: string; people: number }[] | null;
  site: { people: number; orderClicks: number } | null;
}
