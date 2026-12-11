'use client';

import { useEffect, useState } from 'react';
import { getStoreStatus, type StoreStatus } from '@/lib/store-hours';
import { SITE_CONFIG } from '@/lib/seed-data';
import type { StoreManualMode } from '@/lib/types';

interface Props {
  mode: 'short' | 'full';
  manualMode?: StoreManualMode;
  className?: string;
}

export function StoreStatusBadge({ mode, manualMode = 'auto', className = '' }: Props) {
  const [status, setStatus] = useState<StoreStatus | null>(null);

  useEffect(() => {
    const update = () => setStatus(getStoreStatus(manualMode));
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, [manualMode]);

  const isOpen = status ? status.isOpen : manualMode !== 'closed';
  const text = status
    ? mode === 'short'
      ? status.shortLabel
      : status.fullLabel
    : mode === 'short'
      ? '18h30 às 23h30'
      : SITE_CONFIG.hoursSummary;

  return (
    <span className={className} data-open={isOpen ? 'true' : 'false'} role="status">
      <span className="store-dot" aria-hidden="true" />
      <span>{text}</span>
    </span>
  );
}
