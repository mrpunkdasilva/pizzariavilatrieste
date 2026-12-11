import { NextResponse } from 'next/server';
import { getStoreSettings, isAdminAuthorized, updateStoreSettings } from '@/lib/repositories';
import type { NeighborhoodFee, StoreManualMode } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  const settings = await getStoreSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(request: Request) {
  const pin = request.headers.get('x-admin-pin');
  if (!isAdminAuthorized(pin)) {
    return NextResponse.json({ error: 'PIN administrativo inválido.' }, { status: 401 });
  }

  const body = (await request.json()) as {
    brandName?: string;
    shortCode?: string;
    city?: string;
    neighborhood?: string;
    address?: string;
    hoursSummary?: string;
    manualMode?: StoreManualMode;
    closedMessage?: string;
    deliveryEstimate?: string;
    phoneDisplay?: string;
    whatsappDigits?: string;
    pixKey?: string;
    pixMerchantName?: string;
    neighborhoods?: NeighborhoodFee[];
  };

  const settings = await updateStoreSettings(body);
  return NextResponse.json({ settings });
}
