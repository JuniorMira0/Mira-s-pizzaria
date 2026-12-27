import { useQuery } from '@tanstack/react-query';
import { COMBOS, PIZZA_SIZES, QUINTA_DOCE } from '@/constants';
import { FLAVORS } from '@/data/flavors';
import type { SiteMenu } from '@/lib/suitable-menu';

/** Cópia do cardápio, usada enquanto o Suitable carrega ou se ele falhar */
const SAVED_MENU: SiteMenu = {
  sizes: PIZZA_SIZES,
  flavors: FLAVORS,
  edgePrice: 14,
  comboPrices: Object.fromEntries(
    [...COMBOS, QUINTA_DOCE].map((combo) => [combo.id, combo.price]),
  ),
};

const fetchMenu = async (): Promise<SiteMenu> => {
  const response = await fetch('/.netlify/functions/cardapio');
  if (!response.ok) throw new Error('Cardápio indisponível');
  return response.json();
};

export const useMenu = () => {
  const { data } = useQuery({
    queryKey: ['menu'],
    queryFn: fetchMenu,
    placeholderData: SAVED_MENU,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
  return data ?? SAVED_MENU;
};
