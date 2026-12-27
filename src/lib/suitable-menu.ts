// Converte o cardápio do Suitable (GET /api/menu/) no formato usado pelo site.
// Roda na função da Netlify; o navegador só recebe o resultado.
import type { Flavor, FlavorCategory } from '../data/flavors';

export interface PizzaSize {
  name: string;
  slices: number;
  flavors: number;
  priceFrom: number;
}

export interface SiteMenu {
  sizes: readonly PizzaSize[];
  flavors: readonly Flavor[];
  /** Menor preço de borda recheada; null quando não há borda à venda */
  edgePrice: number | null;
  /** Preço dos combos à venda, pelo id no Suitable */
  comboPrices: Readonly<Record<string, number>>;
}

interface SuitableItem {
  name: string;
  details: string | null;
  price: string;
}

interface SuitableProduct {
  id: number;
  type: string;
  name: string;
  price: string;
  promotional_price: string | null;
  slices: number | null;
  flavors: number | null;
  channels: { online: boolean };
  option_groups: { pizza_group_type?: string | null; items: SuitableItem[] }[];
}

export interface SuitableCategory {
  id: number;
  model: string;
  channels: { online: boolean };
  products: SuitableProduct[];
}

/** Categoria "Pizzas" no Suitable */
const PIZZA_CATEGORY_ID = 1;

const LOWERCASE_WORDS = new Set(['com', 'e', 'de', 'da', 'do', 'em']);

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

const formatName = (name: string) =>
  name
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((word, index) =>
      word === 'bbq'
        ? 'BBQ'
        : index > 0 && LOWERCASE_WORDS.has(word)
          ? word
          : capitalize(word),
    )
    .join(' ')
    .replace('Hamburguer', 'Hambúrguer');

const formatDescription = (details: string | null) =>
  capitalize((details ?? '').trim().toLowerCase())
    .replace(/bbq/g, 'BBQ')
    .replace(/frimesa/g, 'Frimesa');

const categorize = (text: string): FlavorCategory => {
  if (/chocolate|banana|leite condensado/.test(text)) return 'doces';
  if (text.includes('frango')) return 'frango';
  if (
    /calabresa|bacon|pepperoni|lomb|presunto|costela|hamb|atum/.test(text)
  ) {
    return 'carnes';
  }
  return 'queijos';
};

const toPrice = (value: string) => {
  const price = Number(value);
  if (!Number.isFinite(price)) throw new Error(`Preço inválido: ${value}`);
  return price;
};

export const toSiteMenu = (
  categories: readonly SuitableCategory[],
): SiteMenu => {
  const onSale = categories.filter((category) => category.channels.online);
  const products =
    onSale
      .find((category) => category.id === PIZZA_CATEGORY_ID)
      ?.products.filter((p) => p.type === 'pizza' && p.channels.online) ?? [];

  const flavors = new Map<
    string,
    Omit<Flavor, 'prices'> & { prices: (number | null)[] }
  >();
  const edgePrices: number[] = [];

  products.forEach((product, sizeIndex) => {
    for (const group of product.option_groups) {
      if (group.pizza_group_type === 'edge') {
        edgePrices.push(...group.items.map((item) => toPrice(item.price)));
      }
      if (group.pizza_group_type !== 'flavor') continue;
      for (const item of group.items) {
        const name = formatName(item.name);
        const flavor = flavors.get(name) ?? {
          name,
          description: formatDescription(item.details),
          category: categorize(`${item.name} ${item.details ?? ''}`.toLowerCase()),
          prices: products.map(() => null),
        };
        flavor.prices[sizeIndex] = toPrice(item.price);
        flavors.set(name, flavor);
      }
    }
  });

  if (flavors.size === 0) throw new Error('Cardápio do Suitable sem sabores');

  const comboPrices: Record<string, number> = {};
  for (const product of onSale.flatMap((category) => category.products)) {
    if (product.type === 'combo' && product.channels.online) {
      comboPrices[product.id] = toPrice(
        product.promotional_price ?? product.price,
      );
    }
  }

  return {
    sizes: products.map((product, index) => ({
      name: product.name,
      slices: product.slices ?? 0,
      flavors: product.flavors ?? 1,
      priceFrom: Math.min(
        ...[...flavors.values()].flatMap((f) => f.prices[index] ?? []),
      ),
    })),
    flavors: [...flavors.values()].sort((a, b) =>
      a.name.localeCompare(b.name, 'pt-BR'),
    ),
    edgePrice: edgePrices.length ? Math.min(...edgePrices) : null,
    comboPrices,
  };
};
