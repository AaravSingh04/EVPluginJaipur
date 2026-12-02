import { ChargingBay, Vehicle } from '../types';
import { getHeatFactor } from './stationHelpers';

export interface ChargingEstimateInput {
  bay: ChargingBay;
  vehicle: Vehicle | null;
  startSocPct: number;
  targetSocPct: number;
  ambientTempC: number;
  gstRate?: number;
  serviceFeeInr?: number;
}

export interface ChargingEstimate {
  batteryCapacityKwh: number;
  vehicleMaxPowerKw: number;
  chargerMaxPowerKw: number;
  effectivePowerKw: number;
  heatAdjustedPowerKw: number;
  startSocPct: number;
  targetSocPct: number;
  energyKwh: number;
  normalDurationMin: number;
  heatAdjustedDurationMin: number;
  extraHeatMinutes: number;
  tariffPerKwh: number;
  energyCostInr: number;
  serviceFeeInr: number;
  gstRate: number;
  gstInr: number;
  estimatedTotalInr: number;
  throttleRatio: number;
  isHeatThrottled: boolean;
  heatSeverity: 'none' | 'moderate_amber' | 'high_red';
  isDefaultVehicleAssumed: boolean;
}

export const DEFAULT_DEMO_VEHICLE = {
  nameEn: 'Illustrative Default EV (40 kWh, 60 kW max)',
  nameHi: 'अनुमानित डिफ़ॉल्ट EV (40 kWh, 60 kW अधिकतम)',
  batteryCapacityKwh: 40,
  maxDcKw: 60,
};

export function clampSocRange(startSocPct: number, targetSocPct: number): {
  startSocPct: number;
  targetSocPct: number;
} {
  const clampedStart = Math.max(5, Math.min(90, Math.round(startSocPct)));
  const clampedTarget = Math.max(clampedStart + 5, Math.min(100, Math.round(targetSocPct)));
  return { startSocPct: clampedStart, targetSocPct: clampedTarget };
}

/**
 * Shared illustrative charging estimate used across Station Details, Checkout,
 * and Live Charging so energy, cost, and duration remain consistent.
 * Note: Uses illustrative prototype assumptions, not validated battery telemetry.
 */
export function calculateChargingEstimate({
  bay,
  vehicle,
  startSocPct,
  targetSocPct,
  ambientTempC,
  gstRate = 0.05,
  serviceFeeInr = 0,
}: ChargingEstimateInput): ChargingEstimate {
  const isDefaultVehicleAssumed = !vehicle;
  const batteryCapacityKwh = vehicle?.batteryCapacityKwh ?? DEFAULT_DEMO_VEHICLE.batteryCapacityKwh;
  const vehicleMaxPowerKw = vehicle?.maxDcKw ?? DEFAULT_DEMO_VEHICLE.maxDcKw;
  const chargerMaxPowerKw = bay.powerKw;
  const effectivePowerKw = Math.max(1, Math.min(chargerMaxPowerKw, vehicleMaxPowerKw));

  const { startSocPct: cleanStart, targetSocPct: cleanTarget } = clampSocRange(
    startSocPct,
    targetSocPct
  );

  const energyKwh = +(((cleanTarget - cleanStart) / 100) * batteryCapacityKwh).toFixed(2);
  const { throttleRatio, isHeatThrottled, severity } = getHeatFactor(ambientTempC);
  const heatAdjustedPowerKw = +(effectivePowerKw * throttleRatio).toFixed(1);

  const normalDurationMin = Math.max(5, Math.round((energyKwh / effectivePowerKw) * 60));
  const heatAdjustedDurationMin = Math.max(
    normalDurationMin,
    Math.round(normalDurationMin / throttleRatio)
  );
  const extraHeatMinutes = Math.max(0, heatAdjustedDurationMin - normalDurationMin);

  const tariffPerKwh = bay.pricePerKwh;
  const energyCostInr = +(energyKwh * tariffPerKwh).toFixed(2);
  const gstInr = tariffPerKwh === 0 ? 0 : +(energyCostInr * gstRate).toFixed(2);
  const estimatedTotalInr = +(energyCostInr + serviceFeeInr + gstInr).toFixed(2);

  return {
    batteryCapacityKwh,
    vehicleMaxPowerKw,
    chargerMaxPowerKw,
    effectivePowerKw,
    heatAdjustedPowerKw,
    startSocPct: cleanStart,
    targetSocPct: cleanTarget,
    energyKwh,
    normalDurationMin,
    heatAdjustedDurationMin,
    extraHeatMinutes,
    tariffPerKwh,
    energyCostInr,
    serviceFeeInr,
    gstRate,
    gstInr,
    estimatedTotalInr,
    throttleRatio,
    isHeatThrottled,
    heatSeverity: severity,
    isDefaultVehicleAssumed,
  };
}
