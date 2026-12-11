import { StorefrontClient } from '@/components/StorefrontClient';
import { getMenuItems, getStoreSettings } from '@/lib/repositories';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [{ items }, settings] = await Promise.all([getMenuItems(), getStoreSettings()]);
  return <StorefrontClient initialItems={items} initialSettings={settings} />;
}
