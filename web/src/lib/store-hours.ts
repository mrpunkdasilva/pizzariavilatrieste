import type { StoreManualMode } from './types';

export interface StoreStatus {
  isOpen: boolean;
  shortLabel: string;
  fullLabel: string;
}

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

const OPEN_MINUTES = 18 * 60 + 30;
const CLOSE_MINUTES = 23 * 60 + 30;

/**
 * Computes live open/closed status for Jarinu - SP (America/Sao_Paulo),
 * respecting manual store override ('open' | 'closed') when configured in the admin panel.
 */
export function getStoreStatus(
  manualMode: StoreManualMode = 'auto',
  now: Date = new Date(),
): StoreStatus {
  if (manualMode === 'open') {
    return {
      isOpen: true,
      shortLabel: 'Aberto agora',
      fullLabel: 'Aberto agora · Recebendo pedidos para entrega e balcão',
    };
  }

  if (manualMode === 'closed') {
    return {
      isOpen: false,
      shortLabel: 'Fechado agora',
      fullLabel: 'Fechado temporariamente · Consulte o horário de atendimento',
    };
  }

  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Sao_Paulo',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(now);
  const weekdayStr = parts.find((p) => p.type === 'weekday')?.value ?? 'Tue';
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '19');
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');

  const day = WEEKDAY_MAP[weekdayStr] ?? 2;
  const currentMinutes = (hour === 24 ? 0 : hour) * 60 + minute;

  const isOperatingDay = day !== 1;
  const isOpen = isOperatingDay && currentMinutes >= OPEN_MINUTES && currentMinutes < CLOSE_MINUTES;

  if (isOpen) {
    return {
      isOpen: true,
      shortLabel: 'Aberto agora',
      fullLabel: 'Aberto agora · Entrega e balcão até 23h30',
    };
  }

  if (day === 1) {
    return {
      isOpen: false,
      shortLabel: 'Fechado hoje',
      fullLabel: 'Fechado hoje · Abre terça às 18h30',
    };
  }

  if (currentMinutes < OPEN_MINUTES) {
    return {
      isOpen: false,
      shortLabel: 'Fechado agora',
      fullLabel: 'Fechado agora · Abre hoje às 18h30',
    };
  }

  const nextDayText = day === 0 ? 'Abre terça às 18h30' : 'Abre amanhã às 18h30';
  return {
    isOpen: false,
    shortLabel: 'Fechado agora',
    fullLabel: `Fechado agora · ${nextDayText}`,
  };
}
