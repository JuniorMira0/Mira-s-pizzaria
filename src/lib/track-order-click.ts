import type { MouseEvent } from 'react';
import { LINKS } from '@/constants';
import { ORDER_CLICK } from '@/lib/online-menu';

declare global {
  interface Window {
    /** Google Analytics, instalado pela configuração da Netlify */
    gtag?: (command: 'event', name: string) => void;
  }
}

/** Conta os cliques em qualquer link para o site de pedidos */
export const trackOrderClick = (event: MouseEvent) => {
  const link = (event.target as Element).closest('a');
  if (link?.href === LINKS.orderOnline) window.gtag?.('event', ORDER_CLICK);
};
