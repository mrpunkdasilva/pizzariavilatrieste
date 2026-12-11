import { NextResponse } from 'next/server';
import { findOrderById, isAdminAuthorized, updateOrderStatus } from '@/lib/repositories';
import type { OrderStatus } from '@/lib/types';

const VALID_STATUSES: OrderStatus[] = [
  'novo',
  'em_preparo',
  'saiu_entrega',
  'concluido',
  'cancelado',
];

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const pin = request.headers.get('x-admin-pin');
  if (!isAdminAuthorized(pin)) {
    return NextResponse.json({ error: 'PIN administrativo inválido.' }, { status: 401 });
  }

  const { id } = await context.params;
  const order = await findOrderById(id);
  if (!order) {
    return NextResponse.json({ error: 'Pedido não encontrado.' }, { status: 404 });
  }

  return NextResponse.json({ order });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const pin = request.headers.get('x-admin-pin');
  if (!isAdminAuthorized(pin)) {
    return NextResponse.json({ error: 'PIN administrativo inválido.' }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await request.json()) as { status?: OrderStatus };

  if (!body.status || !VALID_STATUSES.includes(body.status)) {
    return NextResponse.json({ error: 'Status de pedido inválido.' }, { status: 400 });
  }

  const updated = await updateOrderStatus(id, body.status);
  if (!updated) {
    return NextResponse.json({ error: 'Pedido não encontrado.' }, { status: 404 });
  }

  return NextResponse.json({ order: updated });
}
