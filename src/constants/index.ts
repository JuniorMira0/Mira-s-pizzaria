// Constantes da aplicação
export const CONTACT_INFO = {
  whatsappNumber: '554188070249',
  whatsappFormatted: '(41) 8807-0249',
  email: 'contato@miraspizzaria.com.br',
  address: {
    street: 'R. João Alencar Guimarães, 791',
    neighborhood: 'Santa Quitéria',
    city: 'Curitiba',
    state: 'PR',
    zipCode: '80310-420'
  }
} as const;

export const LINKS = {
  orderOnline: 'https://miraspizzaria.mandarpedido.com/siteoficial',
  whatsappOrder: `https://wa.me/${CONTACT_INFO.whatsappNumber}?text=${encodeURIComponent('Olá! Vim do site e gostaria de fazer um pedido.')}`,
  whatsappContact: `https://wa.me/${CONTACT_INFO.whatsappNumber}`,
  instagram: 'https://www.instagram.com/miraspizzaria/'
} as const;

export const OPENING_HOURS = { opens: '18:00', closes: '23:30' } as const;

export const BUSINESS_INFO = {
  name: "Mira's Pizzaria",
  foundedYear: 2022,
  description: "Pizzas artesanais com ingredientes frescos e tradição familiar",
  slogan: "Tradição e Sabor em Curitiba"
} as const;

// Preços conferidos no Suitable em 27/12/2026
export const PIZZA_SIZES = [
  { name: 'Pequena', slices: 4, flavors: 1, priceFrom: 30 },
  { name: 'Grande', slices: 8, flavors: 2, priceFrom: 46 },
  { name: 'Gigante', slices: 12, flavors: 3, priceFrom: 50 }
] as const;

export const COMBOS = [
  {
    id: 7, // id do combo no Suitable
    name: 'Combo Família',
    description: 'Pizza gigante com até 3 sabores, Coca-Cola 2L e uma broto doce para fechar.',
    price: 95,
    image: '/images/combo-familia.webp',
    imageAlt: 'Pizza gigante, broto doce de banana e Coca-Cola 2L sobre mesa de madeira',
    badge: 'O mais completo'
  },
  {
    id: 12,
    name: 'Gigante + Coca-Cola 2L',
    description: 'Pizza de 12 fatias com até 3 sabores e uma Coca-Cola 2L.',
    price: 63,
    image: '/images/combo-gigante-coca-2l.webp',
    imageAlt: 'Pizza gigante de três sabores ao lado de uma Coca-Cola 2L'
  },
  {
    id: 8,
    name: 'Grande + Coca-Cola 1L',
    description: 'Pizza de 8 fatias e uma Coca-Cola 1L.',
    price: 55.9,
    image: '/images/combo-grande-coca-1l.webp',
    imageAlt: 'Pizza grande de milho e bacon em tábua de madeira ao lado de uma Coca-Cola 1L'
  }
] as const;

export const QUINTA_DOCE = { id: 9, price: 40 } as const;

export const formatPrice = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
