export type MenuCategory = 'tradicionais' | 'especiais' | 'doces' | 'bebidas';

export type PizzaSizeId = 'broto' | 'media' | 'grande';

export type OrderStatus = 'novo' | 'em_preparo' | 'saiu_entrega' | 'concluido' | 'cancelado';

export type FulfillmentType = 'Entrega' | 'Retirada no balcão';

export type StoreManualMode = 'auto' | 'open' | 'closed';

export interface MenuImage {
  webp: string;
  jpg: string;
  alt: string;
  width: number;
  height: number;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: MenuCategory;
  tag?: string;
  available: boolean;
  image?: MenuImage;
}

export interface PizzaSizeOption {
  id: PizzaSizeId;
  label: string;
  slices: number;
  multiplier: number;
}

export interface CrustOption {
  id: string;
  label: string;
  price: number;
}

export interface ExtraOption {
  id: string;
  label: string;
  price: number;
}

export interface NeighborhoodFee {
  id: string;
  name: string;
  fee: number;
  estimate: string;
}

export interface StoreSettings {
  id: 'default';
  brandName: string;
  shortCode: string;
  city: string;
  neighborhood: string;
  address: string;
  hoursSummary: string;
  manualMode: StoreManualMode;
  closedMessage: string;
  deliveryEstimate: string;
  phoneDisplay: string;
  whatsappDigits: string;
  pixKey: string;
  pixMerchantName: string;
  neighborhoods: NeighborhoodFee[];
}

export interface CartItem {
  cartKey: string;
  itemId: string;
  name: string;
  category: MenuCategory;
  sizeId?: PizzaSizeId;
  sizeLabel?: string;
  secondFlavorId?: string;
  secondFlavorName?: string;
  crustId?: string;
  crustLabel?: string;
  extras: ExtraOption[];
  notes?: string;
  unitPrice: number;
  qty: number;
}

export interface OrderRecord {
  id: string;
  code: string;
  createdAt: string;
  status: OrderStatus;
  customerName: string;
  customerPhone: string;
  fulfillment: FulfillmentType;
  neighborhoodId: string;
  neighborhoodName: string;
  address: string;
  paymentMethod: string;
  changeFor?: string;
  notes: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
}
