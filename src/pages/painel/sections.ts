import {
  Activity,
  Globe,
  type LucideIcon,
  Timer,
  Users,
  Wallet,
} from 'lucide-react';

export type SectionId = 'agora' | 'tempos' | 'equipe' | 'vendas' | 'cardapio';

export const SECTIONS: readonly {
  id: SectionId;
  label: string;
  icon: LucideIcon;
  question: string;
}[] = [
  {
    id: 'agora',
    label: 'Agora',
    icon: Activity,
    question: 'Como está a loja neste momento',
  },
  {
    id: 'tempos',
    label: 'Tempos',
    icon: Timer,
    question: 'Quanto cada etapa do pedido demora',
  },
  {
    id: 'equipe',
    label: 'Equipe',
    icon: Users,
    question: 'O ritmo de cada pessoa',
  },
  {
    id: 'vendas',
    label: 'Vendas',
    icon: Wallet,
    question: 'Quanto vendeu, o quê e por onde',
  },
  {
    id: 'cardapio',
    label: 'Cardápio online',
    icon: Globe,
    question: 'Quem acessa, quem compra e quem desiste',
  },
];
