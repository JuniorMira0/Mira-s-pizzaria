/** Resposta de /api/painel/vendas; cada quadro é null se a consulta falhar */
export interface SalesReport {
  channels:
    | {
        integration: string | null;
        type: string | null;
        sales: number;
        orders: number;
      }[]
    | null;
  products: { name: string; quantity: number; revenue: number }[] | null;
  cancelled: {
    orders: number;
    reasons: { reason: string; orders: number }[];
  } | null;
  ratings: {
    score: number;
    reviews: number;
    latest: {
      id: number;
      score: number;
      comment: string | null;
      createdAt: string;
    }[];
  } | null;
  stock:
    | {
        id: number;
        name: string;
        unit: string;
        quantity: number;
        minimum: number;
      }[]
    | null;
}
