import { ChargingStation, Language, StationStatus } from '../types';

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
        bg: 'bg-[#239B68]/10',
        text: 'text-[#239B68]',
        dot: 'bg-[#239B68]',
        border: 'border-[#239B68]/30',
      };
    case 'limited_predicted':
      return {
        bg: 'bg-[#E5A23B]/12',
        text: 'text-[#A66E12]',
        dot: 'bg-[#E5A23B]',
        border: 'border-[#E5A23B]/35',
      };
    case 'occupied':
      return {
        bg: 'bg-[#D9534F]/10',
        text: 'text-[#B83B37]',
        dot: 'bg-[#D9534F]',
        border: 'border-[#D9534F]/30',
      };
    case 'offline':
      return {
        bg: 'bg-[#E9EEEB]',
        text: 'text-[#738079]',
        dot: 'bg-[#738079]',
        border: 'border-[#738079]/25',
      };
  }
}

export function getHeatFactor(ambientTempC: number): {
  throttleRatio: number;
  isHeatThrottled: boolean;
} {
  if (ambientTempC >= 45) {
    return { throttleRatio: 0.68, isHeatThrottled: true };
  }
  if (ambientTempC >= 41) {
    return { throttleRatio: 0.78, isHeatThrottled: true };
  }
  if (ambientTempC >= 37) {
    return { throttleRatio: 0.9, isHeatThrottled: true };
  }
  return { throttleRatio: 1.0, isHeatThrottled: false };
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
    .replace('Fleet Bay', 'फ्लीट बे')
    .replace(/\bBay\b/g, 'बे')
    .replace('PM', 'शाम')
    .replace('AM', 'सुबह');
}

