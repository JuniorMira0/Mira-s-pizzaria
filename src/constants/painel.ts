import type { StageId } from '@/lib/order-times';

/** Atualização automática: da abertura até as últimas entregas, depois de fechar */
export const LIVE_HOURS = { from: '18:00', to: '01:00' } as const;

interface Stage {
  id: StageId;
  label: string;
  /** Como a etapa é medida */
  detail: string;
  /** Meta em minutos */
  target: number;
}

export const STAGES: readonly Stage[] = [
  {
    id: 'queue',
    label: 'Fila',
    detail: 'Do aceite até começar a montar',
    target: 10,
  },
  {
    id: 'prep',
    label: 'Montagem',
    detail: 'Pizzaiolo montando a pizza',
    target: 8,
  },
  {
    id: 'oven',
    label: 'Forno e embalagem',
    detail: 'Do forno até marcar pronto',
    target: 12,
  },
  {
    id: 'dispatch',
    label: 'Despacho',
    detail: 'De pronto até ser despachado',
    target: 5,
  },
  {
    id: 'delivery',
    label: 'Entrega',
    detail: 'Do despacho até o motoboy entregar',
    target: 30,
  },
  {
    id: 'total',
    label: 'Tempo total',
    detail: 'Do pedido até a entrega (ou pronto, na retirada)',
    target: 60,
  },
];

export const TARGETS = Object.fromEntries(
  STAGES.map(({ id, target }) => [id, target]),
) as Record<StageId, number>;

/** Situação dos pedidos em aberto; `target` é a meta da etapa em andamento */
export const OPEN_STEPS: readonly {
  label: string;
  statuses: readonly string[];
  target: StageId;
}[] = [
  { label: 'Aguardando', statuses: ['pending', 'accepted'], target: 'queue' },
  { label: 'Montagem', statuses: ['preparing'], target: 'prep' },
  { label: 'Forno e embalagem', statuses: ['finishing'], target: 'oven' },
  { label: 'Prontos', statuses: ['ready'], target: 'dispatch' },
  { label: 'Na rua', statuses: ['dispatched'], target: 'delivery' },
];

const CHANNELS: Record<string, string> = {
  ifood: 'iFood',
  '99food': '99Food',
  terminal: 'Balcão',
  app: 'Aplicativo',
  siteoficial: 'Site oficial',
  whatsapp: 'WhatsApp',
  google: 'Google',
  delivery: 'Entrega',
  takeout: 'Retirada',
  salon: 'Salão',
  dine_in: 'Consumo no local',
};

export const channelLabel = (channel: string | null) =>
  channel ? (CHANNELS[channel.toLowerCase()] ?? channel) : 'Sem origem';
