import type {
  CrustOption,
  ExtraOption,
  MenuCategory,
  MenuItem,
  NeighborhoodFee,
  OrderStatus,
  PizzaSizeOption,
} from './types';

const address =
  process.env.NEXT_PUBLIC_STORE_ADDRESS || 'Av. Atibaia, 3380 - Vila Nova Trieste, Jarinu - SP';

export const SITE_CONFIG = {
  brandName: process.env.NEXT_PUBLIC_STORE_NAME || 'Pizzaria Vila Trieste',
  shortCode: process.env.NEXT_PUBLIC_STORE_SHORT_CODE || 'VT',
  subtitle: process.env.NEXT_PUBLIC_STORE_SUBTITLE || 'Forno artesanal · Vila Nova Trieste',
  city: process.env.NEXT_PUBLIC_STORE_CITY || 'Jarinu',
  state: process.env.NEXT_PUBLIC_STORE_STATE || 'SP',
  neighborhood: process.env.NEXT_PUBLIC_STORE_NEIGHBORHOOD || 'Vila Nova Trieste',
  address,
  zipCode: process.env.NEXT_PUBLIC_STORE_ZIPCODE || '13242-164',
  phoneDisplay: process.env.NEXT_PUBLIC_STORE_PHONE || '(11) 90000-0000',
  whatsappDigits: process.env.NEXT_PUBLIC_STORE_WHATSAPP || '5511900000000',
  hoursSummary: process.env.NEXT_PUBLIC_STORE_HOURS || 'Terça a Domingo, 18h30 às 23h30',
  deliveryEstimate: process.env.NEXT_PUBLIC_DELIVERY_ESTIMATE || '30 a 50 min na região',
  mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`,
};

export const CATEGORY_LABELS: Record<MenuCategory, string> = {
  tradicionais: 'Tradicionais',
  especiais: 'Especiais',
  doces: 'Doces',
  bebidas: 'Bebidas',
};

export const PIZZA_SIZES: PizzaSizeOption[] = [
  { id: 'broto', label: 'Broto', slices: 4, multiplier: 0.7 },
  { id: 'media', label: 'Média', slices: 6, multiplier: 0.85 },
  { id: 'grande', label: 'Grande', slices: 8, multiplier: 1.0 },
];

export const CRUST_OPTIONS: CrustOption[] = [
  { id: 'tradicional', label: 'Borda tradicional (sem recheio)', price: 0 },
  { id: 'catupiry', label: 'Borda recheada de Catupiry', price: 10 },
  { id: 'cheddar', label: 'Borda recheada de Cheddar', price: 10 },
  { id: 'chocolate', label: 'Borda doce de Chocolate', price: 12 },
];

export const EXTRA_OPTIONS: ExtraOption[] = [
  { id: 'bacon', label: 'Bacon crocante', price: 7 },
  { id: 'catupiry-extra', label: 'Catupiry extra', price: 8 },
  { id: 'cebola-roxa', label: 'Cebola roxa', price: 3 },
  { id: 'azeitonas', label: 'Azeitonas pretas', price: 4 },
  { id: 'parmesao', label: 'Parmesão ralado', price: 6 },
];

export const JARINU_NEIGHBORHOODS: NeighborhoodFee[] = [
  { id: 'vila-nova-trieste', name: 'Vila Nova Trieste', fee: 5, estimate: '30 a 40 min' },
  { id: 'centro-jarinu', name: 'Centro de Jarinu', fee: 8, estimate: '35 a 50 min' },
  { id: 'maracana-campo-largo', name: 'Maracanã / Campo Largo', fee: 10, estimate: '40 a 55 min' },
  { id: 'roseiral-primavera', name: 'Roseiral / Jd. Primavera', fee: 12, estimate: '45 a 60 min' },
  { id: 'outros-jarinu', name: 'Outro bairro em Jarinu', fee: 12, estimate: '45 a 60 min' },
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  novo: 'Novo',
  em_preparo: 'Em preparo',
  saiu_entrega: 'Saiu p/ entrega',
  concluido: 'Concluído',
  cancelado: 'Cancelado',
};

export const INITIAL_MENU_ITEMS: MenuItem[] = [
  {
    id: 'pizza-calabresa',
    name: 'Calabresa Artesanal',
    description: 'Molho de tomate italiano, muçarela, calabresa fatiada, cebola roxa e orégano.',
    price: 49.9,
    category: 'tradicionais',
    tag: 'Mais pedida',
    available: true,
    image: {
      webp: '/images/pizza-calabresa.webp',
      jpg: '/images/pizza-calabresa.jpg',
      alt: 'Pizza Calabresa Artesanal com rodelas de calabresa, cebola roxa e orégano',
      width: 768,
      height: 576,
    },
  },
  {
    id: 'pizza-mussarela',
    name: 'Muçarela Clássica',
    description: 'Molho da casa, muçarela especial gratinada, tomate em rodelas e azeitonas pretas.',
    price: 46.9,
    category: 'tradicionais',
    available: true,
    image: {
      webp: '/images/pizza-mussarela.webp',
      jpg: '/images/pizza-mussarela.jpg',
      alt: 'Pizza Muçarela Clássica com queijo gratinado, tomate em rodelas e azeitonas pretas',
      width: 768,
      height: 576,
    },
  },
  {
    id: 'pizza-marguerita',
    name: 'Marguerita Napoletana',
    description: 'Molho de tomate pelado, muçarela, manjericão fresco, parmesão e azeite extravirgem.',
    price: 51.9,
    category: 'tradicionais',
    available: true,
    image: {
      webp: '/images/pizza-marguerita.webp',
      jpg: '/images/pizza-marguerita.jpg',
      alt: 'Pizza Marguerita Napoletana com molho de tomate, muçarela e folhas de manjericão fresco',
      width: 768,
      height: 576,
    },
  },
  {
    id: 'pizza-portuguesa',
    name: 'Portuguesa da Vila',
    description: 'Presunto, muçarela, ovos, cebola, ervilha fresca, pimentão e azeitonas.',
    price: 54.9,
    category: 'tradicionais',
    available: true,
    image: {
      webp: '/images/pizza-portuguesa.webp',
      jpg: '/images/pizza-portuguesa.jpg',
      alt: 'Pizza Portuguesa da Vila com presunto, ovos, cebola, ervilha, pimentão e azeitonas',
      width: 768,
      height: 576,
    },
  },
  {
    id: 'pizza-frango-catupiry',
    name: 'Frango com Catupiry',
    description: 'Peito de frango desfiado e temperado na hora com cobertura generosa de Catupiry.',
    price: 56.9,
    category: 'especiais',
    tag: 'Favorita',
    available: true,
    image: {
      webp: '/images/pizza-frango-catupiry.webp',
      jpg: '/images/pizza-frango-catupiry.jpg',
      alt: 'Pizza Frango com Catupiry com peito de frango desfiado e cobertura cremosa',
      width: 768,
      height: 576,
    },
  },
  {
    id: 'pizza-quatro-queijos',
    name: 'Quatro Queijos',
    description: 'Muçarela, provolone, parmesão maturado e gorgonzola cremoso.',
    price: 58.9,
    category: 'especiais',
    available: true,
    image: {
      webp: '/images/pizza-quatro-queijos.webp',
      jpg: '/images/pizza-quatro-queijos.jpg',
      alt: 'Pizza Quatro Queijos com muçarela, provolone, parmesão e gorgonzola derretidos',
      width: 768,
      height: 576,
    },
  },
  {
    id: 'pizza-trieste',
    name: 'Especial Vila Trieste',
    description: 'Lombo canadense, champignon, Catupiry, bacon crocante e toque de ervas finas.',
    price: 62.9,
    category: 'especiais',
    tag: 'Da casa',
    available: true,
    image: {
      webp: '/images/pizza-especial-trieste.webp',
      jpg: '/images/pizza-especial-trieste.jpg',
      alt: 'Pizza Especial Vila Trieste com lombo canadense, champignon, Catupiry e bacon crocante',
      width: 768,
      height: 576,
    },
  },
  {
    id: 'pizza-pepperoni',
    name: 'Pepperoni Crocante',
    description: 'Molho rústico, muçarela e fatias de pepperoni levemente apimentado.',
    price: 59.9,
    category: 'especiais',
    available: true,
    image: {
      webp: '/images/pizza-pepperoni.webp',
      jpg: '/images/pizza-pepperoni.jpg',
      alt: 'Pizza Pepperoni Crocante com fatias de pepperoni douradas e muçarela derretida',
      width: 768,
      height: 576,
    },
  },
  {
    id: 'pizza-chocolate-morango',
    name: 'Chocolate com Morango',
    description: 'Chocolate meio amargo cremoso com morangos frescos selecionados.',
    price: 52.9,
    category: 'doces',
    available: true,
    image: {
      webp: '/images/pizza-chocolate-morango.webp',
      jpg: '/images/pizza-chocolate-morango.jpg',
      alt: 'Pizza doce de Chocolate com Morango com cobertura cremosa e morangos frescos',
      width: 768,
      height: 576,
    },
  },
  {
    id: 'pizza-romeu-julieta',
    name: 'Romeu e Julieta',
    description: 'Muçarela derretida combinada com goiabada cremosa artesanal.',
    price: 48.9,
    category: 'doces',
    available: true,
    image: {
      webp: '/images/pizza-romeu-julieta.webp',
      jpg: '/images/pizza-romeu-julieta.jpg',
      alt: 'Pizza doce Romeu e Julieta com muçarela derretida e goiabada cremosa',
      width: 768,
      height: 576,
    },
  },
  {
    id: 'bebida-coca-2l',
    name: 'Coca-Cola 2L',
    description: 'Garrafa 2 litros bem gelada.',
    price: 14.0,
    category: 'bebidas',
    available: true,
    image: {
      webp: '/images/bebida-coca-2l.webp',
      jpg: '/images/bebida-coca-2l.jpg',
      alt: 'Refrigerante de cola 2 litros bem gelado com copo com gelo',
      width: 768,
      height: 576,
    },
  },
  {
    id: 'bebida-guarana-2l',
    name: 'Guaraná Antarctica 2L',
    description: 'Garrafa 2 litros bem gelada.',
    price: 12.0,
    category: 'bebidas',
    available: true,
    image: {
      webp: '/images/bebida-guarana-2l.webp',
      jpg: '/images/bebida-guarana-2l.jpg',
      alt: 'Refrigerante guaraná 2 litros bem gelado com copo com gelo',
      width: 768,
      height: 576,
    },
  },
];

export function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}
