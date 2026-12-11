import { NextResponse } from 'next/server';
import { findOrderByCode } from '@/lib/repositories';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> },
) {
  const { code } = await context.params;
  const order = await findOrderByCode(decodeURIComponent(code));
  if (!order) {
    return NextResponse.json({ error: 'Pedido não encontrado.' }, { status: 404 });
  }

  return NextResponse.json({
    order: {
      code: order.code,
      status: order.status,
      fulfillment: order.fulfillment,
      neighborhoodName: order.neighborhoodName,
      createdAt: order.createdAt,
      total: order.total,
      itemsCount: order.items.reduce((sum, i) => sum + i.qty, 0),
    },
  });
}
