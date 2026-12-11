import { NextResponse } from 'next/server';
import { deleteMenuItem, isAdminAuthorized, updateMenuItem } from '@/lib/repositories';
import type { MenuCategory, MenuImage } from '@/lib/types';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const pin = request.headers.get('x-admin-pin');
  if (!isAdminAuthorized(pin)) {
    return NextResponse.json({ error: 'PIN administrativo inválido.' }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await request.json()) as {
    name?: string;
    description?: string;
    price?: number;
    category?: MenuCategory;
    tag?: string;
    available?: boolean;
    image?: MenuImage;
  };

  const updated = await updateMenuItem(id, body);
  if (!updated) {
    return NextResponse.json({ error: 'Item não encontrado.' }, { status: 404 });
  }

  return NextResponse.json({ item: updated });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const pin = request.headers.get('x-admin-pin');
  if (!isAdminAuthorized(pin)) {
    return NextResponse.json({ error: 'PIN administrativo inválido.' }, { status: 401 });
  }

  const { id } = await context.params;
  const deleted = await deleteMenuItem(id);
  if (!deleted) {
    return NextResponse.json({ error: 'Item não encontrado.' }, { status: 404 });
  }

  return NextResponse.json({ deleted: true });
}
