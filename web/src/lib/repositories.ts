import { getMongoDb } from './db';
import { INITIAL_MENU_ITEMS, JARINU_NEIGHBORHOODS, SITE_CONFIG } from './seed-data';
import type {
  MenuCategory,
  MenuImage,
  MenuItem,
  NeighborhoodFee,
  OrderRecord,
  OrderStatus,
  StoreManualMode,
  StoreSettings,
} from './types';

let memoryMenu: MenuItem[] = INITIAL_MENU_ITEMS.map((item) => ({ ...item }));
let memoryOrders: OrderRecord[] = [];
let memoryOrderCounter = 1000;
let memorySettings: StoreSettings = {
  id: 'default',
  brandName: SITE_CONFIG.brandName,
  shortCode: SITE_CONFIG.shortCode,
  city: SITE_CONFIG.city,
  neighborhood: SITE_CONFIG.neighborhood,
  address: SITE_CONFIG.address,
  hoursSummary: SITE_CONFIG.hoursSummary,
  manualMode: 'auto',
  closedMessage: 'Estamos fechados no momento. Nosso forno funciona de terça a domingo, das 18h30 às 23h30.',
  deliveryEstimate: SITE_CONFIG.deliveryEstimate,
  phoneDisplay: SITE_CONFIG.phoneDisplay,
  whatsappDigits: SITE_CONFIG.whatsappDigits,
  pixKey: SITE_CONFIG.pixKey,
  pixMerchantName: SITE_CONFIG.pixMerchantName,
  neighborhoods: JARINU_NEIGHBORHOODS.map((n) => ({ ...n })),
};

export function isAdminAuthorized(pin: string | null): boolean {
  const expected = process.env.ADMIN_PIN || 'vilatrieste2026';
  return Boolean(pin && pin === expected);
}

export async function getStoreSettings(): Promise<StoreSettings> {
  const db = await getMongoDb();
  if (!db) {
    return memorySettings;
  }

  const col = db.collection<StoreSettings>('store_settings');
  const existing = await col.findOne({ id: 'default' }, { projection: { _id: 0 } });
  if (existing) {
    return {
      ...memorySettings,
      ...existing,
      brandName: existing.brandName ?? memorySettings.brandName,
      shortCode: existing.shortCode ?? memorySettings.shortCode,
      city: existing.city ?? memorySettings.city,
      neighborhood: existing.neighborhood ?? memorySettings.neighborhood,
      address: existing.address ?? memorySettings.address,
      hoursSummary: existing.hoursSummary ?? memorySettings.hoursSummary,
      pixKey: existing.pixKey ?? memorySettings.pixKey,
      pixMerchantName: existing.pixMerchantName ?? memorySettings.pixMerchantName,
    };
  }

  await col.insertOne({ ...memorySettings });
  return memorySettings;
}

export async function updateStoreSettings(patch: {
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
}): Promise<StoreSettings> {
  const updateFields: Partial<StoreSettings> = {};
  if (typeof patch.brandName === 'string' && patch.brandName.trim()) {
    updateFields.brandName = patch.brandName.trim();
  }
  if (typeof patch.shortCode === 'string' && patch.shortCode.trim()) {
    updateFields.shortCode = patch.shortCode.trim().toUpperCase().slice(0, 3);
  }
  if (typeof patch.city === 'string' && patch.city.trim()) {
    updateFields.city = patch.city.trim();
  }
  if (typeof patch.neighborhood === 'string' && patch.neighborhood.trim()) {
    updateFields.neighborhood = patch.neighborhood.trim();
  }
  if (typeof patch.address === 'string' && patch.address.trim()) {
    updateFields.address = patch.address.trim();
  }
  if (typeof patch.hoursSummary === 'string' && patch.hoursSummary.trim()) {
    updateFields.hoursSummary = patch.hoursSummary.trim();
  }
  if (patch.manualMode === 'auto' || patch.manualMode === 'open' || patch.manualMode === 'closed') {
    updateFields.manualMode = patch.manualMode;
  }
  if (typeof patch.closedMessage === 'string') {
    updateFields.closedMessage = patch.closedMessage.trim();
  }
  if (typeof patch.deliveryEstimate === 'string' && patch.deliveryEstimate.trim()) {
    updateFields.deliveryEstimate = patch.deliveryEstimate.trim();
  }
  if (typeof patch.phoneDisplay === 'string' && patch.phoneDisplay.trim()) {
    updateFields.phoneDisplay = patch.phoneDisplay.trim();
  }
  if (typeof patch.whatsappDigits === 'string' && patch.whatsappDigits.trim()) {
    updateFields.whatsappDigits = patch.whatsappDigits.replace(/\D/g, '');
  }
  if (typeof patch.pixKey === 'string') {
    updateFields.pixKey = patch.pixKey.trim();
  }
  if (typeof patch.pixMerchantName === 'string' && patch.pixMerchantName.trim()) {
    updateFields.pixMerchantName = patch.pixMerchantName.trim();
  }
  if (Array.isArray(patch.neighborhoods)) {
    updateFields.neighborhoods = patch.neighborhoods;
  }

  const db = await getMongoDb();
  if (!db) {
    memorySettings = { ...memorySettings, ...updateFields };
    return memorySettings;
  }

  await getStoreSettings();
  const col = db.collection<StoreSettings>('store_settings');
  const updated = await col.findOneAndUpdate(
    { id: 'default' },
    { $set: updateFields },
    { returnDocument: 'after', projection: { _id: 0 } },
  );
  return updated ?? memorySettings;
}

export async function getMenuItems(): Promise<{ items: MenuItem[]; source: 'mongodb' | 'memory' }> {
  const db = await getMongoDb();
  if (!db) {
    return { items: memoryMenu, source: 'memory' };
  }

  const col = db.collection<MenuItem>('menu_items');
  const count = await col.countDocuments();
  if (count === 0) {
    await col.insertMany(INITIAL_MENU_ITEMS.map((item) => ({ ...item })));
  }

  const docs = await col.find({}, { projection: { _id: 0 } }).toArray();
  return { items: docs, source: 'mongodb' };
}

export async function createMenuItem(input: {
  name: string;
  description: string;
  price: number;
  category: MenuCategory;
  tag?: string;
  available?: boolean;
  image?: MenuImage;
}): Promise<MenuItem> {
  const slug = input.name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  const newItem: MenuItem = {
    id: `${slug || 'item'}-${Date.now().toString(36)}`,
    name: input.name.trim(),
    description: input.description.trim(),
    price: Math.round(input.price * 100) / 100,
    category: input.category,
    tag: input.tag?.trim() || undefined,
    available: input.available ?? true,
    image: input.image,
  };

  const db = await getMongoDb();
  if (!db) {
    memoryMenu = [newItem, ...memoryMenu];
    return newItem;
  }

  await db.collection<MenuItem>('menu_items').insertOne({ ...newItem });
  return newItem;
}

export async function updateMenuItem(
  id: string,
  patch: {
    name?: string;
    description?: string;
    price?: number;
    category?: MenuCategory;
    tag?: string;
    available?: boolean;
    image?: MenuImage;
  },
): Promise<MenuItem | null> {
  const updateFields: Partial<MenuItem> = {};
  if (typeof patch.name === 'string' && patch.name.trim()) {
    updateFields.name = patch.name.trim();
  }
  if (typeof patch.description === 'string') {
    updateFields.description = patch.description.trim();
  }
  if (typeof patch.price === 'number' && Number.isFinite(patch.price) && patch.price > 0) {
    updateFields.price = Math.round(patch.price * 100) / 100;
  }
  if (patch.category) {
    updateFields.category = patch.category;
  }
  if (typeof patch.tag === 'string') {
    updateFields.tag = patch.tag.trim() || undefined;
  }
  if (typeof patch.available === 'boolean') {
    updateFields.available = patch.available;
  }
  if (patch.image) {
    updateFields.image = patch.image;
  }

  const db = await getMongoDb();
  if (!db) {
    const idx = memoryMenu.findIndex((item) => item.id === id);
    if (idx === -1) return null;
    memoryMenu[idx] = { ...memoryMenu[idx], ...updateFields };
    return memoryMenu[idx];
  }

  const col = db.collection<MenuItem>('menu_items');
  const result = await col.findOneAndUpdate(
    { id },
    { $set: updateFields },
    { returnDocument: 'after', projection: { _id: 0 } },
  );
  return result ?? null;
}

export async function deleteMenuItem(id: string): Promise<boolean> {
  const db = await getMongoDb();
  if (!db) {
    const before = memoryMenu.length;
    memoryMenu = memoryMenu.filter((item) => item.id !== id);
    return memoryMenu.length < before;
  }

  const res = await db.collection<MenuItem>('menu_items').deleteOne({ id });
  return res.deletedCount > 0;
}

export async function listOrders(statusFilter?: OrderStatus): Promise<{
  orders: OrderRecord[];
  source: 'mongodb' | 'memory';
}> {
  const db = await getMongoDb();
  if (!db) {
    const filtered = statusFilter
      ? memoryOrders.filter((o) => o.status === statusFilter)
      : memoryOrders;
    return { orders: filtered, source: 'memory' };
  }

  const col = db.collection<OrderRecord>('orders');
  const query = statusFilter ? { status: statusFilter } : {};
  const docs = await col
    .find(query, { projection: { _id: 0 } })
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray();
  return { orders: docs, source: 'mongodb' };
}

export async function findOrderByCode(code: string): Promise<OrderRecord | null> {
  const normalized = code.trim().toUpperCase();
  const formatted = normalized.startsWith('#') ? normalized : `#${normalized}`;

  const db = await getMongoDb();
  if (!db) {
    return memoryOrders.find((o) => o.code.toUpperCase() === formatted) ?? null;
  }

  const doc = await db
    .collection<OrderRecord>('orders')
    .findOne({ code: formatted }, { projection: { _id: 0 } });
  return doc ?? null;
}

export async function findOrderById(id: string): Promise<OrderRecord | null> {
  const db = await getMongoDb();
  if (!db) {
    return memoryOrders.find((o) => o.id === id) ?? null;
  }

  const doc = await db
    .collection<OrderRecord>('orders')
    .findOne({ id }, { projection: { _id: 0 } });
  return doc ?? null;
}

export async function createOrder(
  input: Omit<OrderRecord, 'id' | 'code' | 'createdAt' | 'status'>,
): Promise<{ order: OrderRecord; source: 'mongodb' | 'memory' }> {
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  const db = await getMongoDb();
  if (!db) {
    memoryOrderCounter += 1;
    const order: OrderRecord = {
      ...input,
      id,
      code: `#VT-${memoryOrderCounter}`,
      createdAt,
      status: 'novo',
    };
    memoryOrders = [order, ...memoryOrders];
    return { order, source: 'memory' };
  }

  const counters = db.collection<{ _id: string; seq: number }>('counters');
  const counterRes = await counters.findOneAndUpdate(
    { _id: 'orders' },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: 'after' },
  );
  const seq = 1000 + (counterRes?.seq ?? 1);

  const order: OrderRecord = {
    ...input,
    id,
    code: `#VT-${seq}`,
    createdAt,
    status: 'novo',
  };

  await db.collection<OrderRecord>('orders').insertOne({ ...order });
  return { order, source: 'mongodb' };
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
): Promise<OrderRecord | null> {
  const db = await getMongoDb();
  if (!db) {
    const idx = memoryOrders.findIndex((o) => o.id === id);
    if (idx === -1) return null;
    memoryOrders[idx] = { ...memoryOrders[idx], status };
    return memoryOrders[idx];
  }

  const col = db.collection<OrderRecord>('orders');
  const result = await col.findOneAndUpdate(
    { id },
    { $set: { status } },
    { returnDocument: 'after', projection: { _id: 0 } },
  );
  return result ?? null;
}
