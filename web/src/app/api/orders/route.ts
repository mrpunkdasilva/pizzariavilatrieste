import { NextResponse } from 'next/server';
import { createOrder, getStoreSettings, isAdminAuthorized, listOrders } from '@/lib/repositories';
import { getStoreStatus } from '@/lib/store-hours';
import type { CartItem, FulfillmentType, OrderStatus } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const pin = request.headers.get('x-admin-pin');
  if (!isAdminAuthorized(pin)) {
    return NextResponse.json({ error: 'PIN administrativo inválido.' }, { status: 401 });
  }

  const url = new URL(request.url);
  const status = url.searchParams.get('status') as OrderStatus | null;
  const result = await listOrders(status || undefined);
  return NextResponse.json({ orders: result.orders });
}

export async function POST(request: Request) {
  const settings = await getStoreSettings();
  const status = getStoreStatus(settings.manualMode);
  if (!status.isOpen) {
    return NextResponse.json(
      { error: settings.closedMessage || 'A pizzaria está fechada no momento.' },
      { status: 409 },
    );
  }

  const body = (await request.json()) as {
    customerName?: string;
    customerPhone?: string;
    fulfillment?: FulfillmentType;
    neighborhoodId?: string;
    address?: string;
    paymentMethod?: string;
    changeFor?: string;
    notes?: string;
    items?: CartItem[];
  };

  const items = Array.isArray(body.items) ? body.items : [];
  if (items.length === 0) {
    return NextResponse.json({ error: 'O pedido precisa ter ao menos 1 item.' }, { status: 400 });
  }

  const fulfillment: FulfillmentType =
    body.fulfillment === 'Retirada no balcão' ? 'Retirada no balcão' : 'Entrega';

  const neighborhood =
    settings.neighborhoods.find((n) => n.id === body.neighborhoodId) ?? settings.neighborhoods[0];

  const deliveryFee = fulfillment === 'Entrega' ? (neighborhood?.fee ?? 0) : 0;
  const subtotal = items.reduce((acc, item) => acc + item.unitPrice * item.qty, 0);
  const total = Math.round((subtotal + deliveryFee) * 100) / 100;

  if (fulfillment === 'Entrega' && !body.address?.trim()) {
    return NextResponse.json(
      { error: 'Informe o endereço de entrega na região de Jarinu.' },
      { status: 400 },
    );
  }

  const result = await createOrder({
    customerName: body.customerName?.trim() || 'Cliente',
    customerPhone: body.customerPhone?.trim() || '',
    fulfillment,
    neighborhoodId: fulfillment === 'Entrega' ? (neighborhood?.id ?? 'outros') : 'balcao',
    neighborhoodName:
      fulfillment === 'Entrega' ? (neighborhood?.name ?? 'Jarinu') : 'Retirada no balcão',
    address: fulfillment === 'Entrega' ? (body.address?.trim() ?? '') : 'Av. Atibaia, 3380',
    paymentMethod: body.paymentMethod?.trim() || 'Pix',
    changeFor: body.paymentMethod === 'Dinheiro' ? body.changeFor?.trim() || '' : undefined,
    notes: body.notes?.trim() || '',
    items,
    subtotal: Math.round(subtotal * 100) / 100,
    deliveryFee,
    total,
  });

  return NextResponse.json({ order: result.order }, { status: 201 });
}
