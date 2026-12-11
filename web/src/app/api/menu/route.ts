import { NextResponse } from 'next/server';
import { createMenuItem, getMenuItems, isAdminAuthorized } from '@/lib/repositories';
import type { MenuCategory, MenuImage } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { items } = await getMenuItems();
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const pin = request.headers.get('x-admin-pin');
  if (!isAdminAuthorized(pin)) {
    return NextResponse.json({ error: 'PIN administrativo inválido.' }, { status: 401 });
  }

  const body = (await request.json()) as {
    name?: string;
    description?: string;
    price?: number;
    category?: MenuCategory;
    tag?: string;
    available?: boolean;
    image?: MenuImage;
  };

  if (!body.name?.trim() || typeof body.price !== 'number' || body.price <= 0 || !body.category) {
    return NextResponse.json(
      { error: 'Informe nome, categoria e preço válido para o produto.' },
      { status: 400 },
    );
  }

  const item = await createMenuItem({
    name: body.name,
    description: body.description ?? '',
    price: body.price,
    category: body.category,
    tag: body.tag,
    available: body.available ?? true,
    image: body.image,
  });

  return NextResponse.json({ item }, { status: 201 });
}
