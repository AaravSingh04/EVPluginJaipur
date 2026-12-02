import { Booking, ChargingBay, ChargingStation, ConnectorType, Language, StationStatus, UserMode } from '../types';

export const THEME_COLORS = {
  bg: '#F5F5EF',
  surface: '#FFFFFF',
  forest: '#245C43',
  forestSecondary: '#3A7959',
  greenLight: '#E8F1EA',
  charcoal: '#252C29',
  textSecondary: '#777F78',
  border: '#E5E8E1',
  amber: '#E5A13B',
  red: '#C83F39',
  redLight: '#FFF0EE',
  disabled: '#A2A8A2',
} as const;

export function getAvailableBayCount(station: ChargingStation): number {
  return station.bays.filter((b) => b.status === 'available').length;
}

export function getMinPricePerKwh(station: ChargingStation): number {
  if (station.bays.length === 0) return 0;
  return Math.min(...station.bays.map((b) => b.pricePerKwh));
}

export function getMaxPowerKw(station: ChargingStation): number {
  if (station.bays.length === 0) return 0;
  return Math.max(...station.bays.map((b) => b.powerKw));
}

export function getStatusColor(status: StationStatus): {
  bg: string;
  text: string;
  dot: string;
  border: string;
} {
  switch (status) {
    case 'verified_available':
      return {
        bg: 'bg-[#E8F1EA]',
        text: 'text-[#245C43]',
        dot: 'bg-[#245C43]',
        border: 'border-[#245C43]/25',
      };
    case 'limited_predicted':
      return {
        bg: 'bg-[#E5A13B]/15',
        text: 'text-[#9B6612]',
        dot: 'bg-[#E5A13B]',
        border: 'border-[#E5A13B]/35',
      };
    case 'occupied':
      return {
        bg: 'bg-[#FFF0EE]',
        text: 'text-[#C83F39]',
        dot: 'bg-[#C83F39]',
        border: 'border-[#C83F39]/30',
      };
    case 'offline':
      return {
        bg: 'bg-[#E5E8E1]',
        text: 'text-[#777F78]',
        dot: 'bg-[#A2A8A2]',
        border: 'border-[#A2A8A2]/30',
      };
  }
}

/**
 * Illustrative demo thermal throttling assumptions for Jaipur ambient temperatures.
 * Note: These are hardcoded prototype heuristics, NOT a validated battery telemetry model.
 */
export function getHeatFactor(ambientTempC: number): {
  throttleRatio: number;
  isHeatThrottled: boolean;
  severity: 'none' | 'moderate_amber' | 'high_red';
} {
  if (ambientTempC >= 41) {
    return {
      throttleRatio: ambientTempC >= 45 ? 0.68 : 0.78,
      isHeatThrottled: true,
      severity: 'high_red',
    };
  }
  if (ambientTempC >= 37) {
    return {
      throttleRatio: 0.9,
      isHeatThrottled: true,
      severity: 'moderate_amber',
    };
  }
  return { throttleRatio: 1.0, isHeatThrottled: false, severity: 'none' };
}

export function formatDuration(seconds: number, lang: Language): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) {
    return lang === 'hi' ? `${secs} सेकंड` : `${secs}s`;
  }
  if (lang === 'hi') {
    return `${mins} मि ${secs.toString().padStart(2, '0')} से`;
  }
  return `${mins}m ${secs.toString().padStart(2, '0')}s`;
}

export function formatInr(amount: number): string {
  return `₹${amount.toFixed(2)}`;
}

export function localizeLabel(text: string, lang: Language): string {
  if (lang !== 'hi') return text;
  return text
    .replace('Just now', 'अभी-अभी')
    .replace('Today', 'आज')
    .replace('Nov', 'नवंबर')
    .replace('Dec', 'दिसंबर')
    .replace('Fleet Bay', 'फ्लीट बे')
    .replace(/\bBay\b/g, 'बे')
    .replace('PM', 'शाम')
    .replace('AM', 'सुबह');
}

export function isFleetMode(mode: UserMode): boolean {
  return mode === 'fleet_driver' || mode === 'fleet_manager';
}

export function isBookingValidAndUnexpired(booking: Booking, now: number = Date.now()): boolean {
  if (booking.status === 'expired' || booking.status === 'cancelled' || booking.status === 'completed') {
    return false;
  }
  if (booking.status === 'active') {
    return booking.expiresAtTimestamp > now;
  }
  return false;
}

export function canStartChargingFromBay(
  station: ChargingStation,
  bay: ChargingBay,
  bookings: Booking[],
  now: number = Date.now()
): {
  allowed: boolean;
  reason: 'ok' | 'reserved_by_user' | 'occupied' | 'offline' | 'reservation_expired';
  activeBooking?: Booking;
} {
  if (station.status === 'offline' || bay.status === 'offline') {
    return { allowed: false, reason: 'offline' };
  }

  const matchingBookings = bookings.filter(
    (b) => b.stationId === station.id && b.bayId === bay.id
  );
  const validBooking = matchingBookings.find((b) => isBookingValidAndUnexpired(b, now));

  if (validBooking) {
    return { allowed: true, reason: 'reserved_by_user', activeBooking: validBooking };
  }

  const hasExpiredBookingForBay = matchingBookings.some(
    (b) => b.status === 'expired' || (b.status === 'active' && b.expiresAtTimestamp <= now)
  );
  if (hasExpiredBookingForBay && bay.status === 'occupied') {
    return { allowed: false, reason: 'reservation_expired' };
  }

  if (bay.status === 'occupied') {
    return { allowed: false, reason: 'occupied' };
  }

  return { allowed: true, reason: 'ok' };
}

export function findAlternativeBayInStation(
  station: ChargingStation,
  excludeBayId: string,
  bookings: Booking[],
  now: number = Date.now()
): ChargingBay | null {
  return (
    station.bays.find(
      (b) => b.id !== excludeBayId && canStartChargingFromBay(station, b, bookings, now).allowed
    ) ?? null
  );
}

export function findNearestAvailableStationAndBay(
  stations: ChargingStation[],
  excludeStationId?: string,
  preferredConnector?: ConnectorType
): { station: ChargingStation; bay: ChargingBay } | null {
  const candidates = stations
    .filter((s) => s.id !== excludeStationId && s.status !== 'offline')
    .sort((a, b) => a.distanceKm - b.distanceKm);

  for (const st of candidates) {
    const freeBays = st.bays.filter((b) => b.status === 'available');
    if (freeBays.length === 0) continue;
    const preferred = preferredConnector
      ? freeBays.find((b) => b.connector === preferredConnector)
      : undefined;
    return { station: st, bay: preferred ?? freeBays[0] };
  }
  return null;
}
