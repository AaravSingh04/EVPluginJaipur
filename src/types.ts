export type Language = 'en' | 'hi';
export type UserMode = 'personal' | 'fleet_driver' | 'fleet_manager';
export type NavTab = 'explore' | 'bookings' | 'charging' | 'fleet' | 'profile';
export type NetworkMode = 'online' | 'basement_weak' | 'offline';

export type StationStatus = 'verified_available' | 'limited_predicted' | 'occupied' | 'offline';
export type BayStatus = 'available' | 'occupied' | 'offline';
export type ConnectorType = 'CCS2' | 'Type 2' | 'GB/T';

export type AmenityKey =
  | 'shade'
  | 'ac_lounge'
  | 'cafe'
  | 'washroom'
  | 'parking'
  | 'security'
  | 'water';

export interface ChargingBay {
  id: string;
  label: string;
  chargerCode: string; // 10-digit ID fallback
  connector: ConnectorType;
  powerKw: number;
  status: BayStatus;
  pricePerKwh: number; // Illustrative tariff
  hasSmartLock?: boolean;
}

export interface StationPrediction {
  availableIn15MinPct: number;
  confidence: 'high' | 'moderate' | 'low';
  basisEn: string;
  basisHi: string;
  predictedAt: string;
}

export interface ChargingStation {
  id: string;
  nameEn: string;
  nameHi: string;
  areaEn: string;
  areaHi: string;
  addressEn: string;
  addressHi: string;
  distanceKm: number;
  driveMinutes: number;
  mapX: number; // Legacy schematic percentage coordinate
  mapY: number; // Legacy schematic percentage coordinate
  lat?: number; // Illustrative approximate Jaipur locality latitude (demo)
  lng?: number; // Illustrative approximate Jaipur locality longitude (demo)
  coordSource?: 'illustrative_locality_demo';
  status: StationStatus;
  open24Hours: boolean;
  hoursLabelEn: string;
  hoursLabelHi: string;
  isBasement: boolean;
  basementNoteEn?: string;
  basementNoteHi?: string;
  lastVerifiedMinutesAgo: number;
  reliabilityScore: number; // 0-100 historical uptime %
  estimatedWaitMin: number;
  amenities: AmenityKey[];
  bays: ChargingBay[];
  prediction?: StationPrediction;
  landmarkEn: string;
  landmarkHi: string;
}

export interface Vehicle {
  id: string;
  name: string;
  brand: string;
  model: string;
  connector: ConnectorType;
  batteryCapacityKwh: number;
  maxDcKw: number;
  isFleetModel?: boolean;
  isCustom?: boolean;
}

export interface Booking {
  id: string;
  stationId: string;
  stationNameEn: string;
  stationNameHi: string;
  bayId: string;
  bayLabel: string;
  connector: ConnectorType;
  powerKw: number;
  pricePerKwh: number;
  estimatedCostInr: number;
  status: 'active' | 'upcoming' | 'completed' | 'cancelled' | 'expired';
  createdAt: string;
  scheduledSlotLabel?: string;
  expiresAtTimestamp: number;
  holdMinutes: number;
  holdFeeInr: number;
}

export interface ActiveSession {
  id: string;
  stationId: string;
  stationNameEn: string;
  stationNameHi: string;
  bayId: string;
  bayLabel: string;
  vehicleName: string;
  connector: ConnectorType;
  paymentMethodLabelEn: string;
  paymentMethodLabelHi: string;
  tariffPerKwh: number;
  serviceFeeInr: number;
  gstRate: number;
  startSocPct: number;
  currentSocPct: number;
  targetSocPct: number;
  batteryCapacityKwh: number;
  energyDeliveredKwh: number;
  ratedPowerKw: number;
  currentPowerKw: number;
  ambientTempC: number;
  elapsedSeconds: number;
  normalEstTotalMin: number;
  heatAdjustedEstTotalMin: number;
  status: 'charging' | 'paused' | 'interrupted' | 'completed';
  startedAt: string;
  lastUpdatedAt: string;
  transactionId: string;
  heatConfidence: 'moderate' | 'high';
}

export interface ReceiptRecord {
  id: string;
  transactionId: string;
  stationNameEn: string;
  stationNameHi: string;
  stationAddressEn?: string;
  bayLabel: string;
  vehicleName: string;
  dateLabel: string;
  energyKwh: number;
  durationMinutes: number;
  tariffPerKwh?: number;
  energyCostInr: number;
  serviceFeeInr: number;
  gstInr: number;
  totalPaidInr: number;
  paymentMethodEn: string;
  paymentMethodHi: string;
  customerName?: string;
  customerEmail?: string;
  fleetCompanyName?: string;
  mode: UserMode;
  status: 'completed' | 'partial_interrupted';
}

export interface AppNotification {
  id: string;
  titleEn: string;
  titleHi: string;
  bodyEn: string;
  bodyHi: string;
  timeLabel: string;
  type: 'info' | 'warning' | 'success';
  read: boolean;
}

export interface UserProfile {
  isAuthenticated: boolean;
  authProvider: 'google_demo' | 'phone' | 'guest';
  name: string;
  email: string;
  phone: string;
  mode: UserMode;
  fleetCompanyName: string;
  fleetDriverId: string;
  allowPersonalPaymentFallback: boolean;
  selectedVehicleId: string | null;
  preferredPayment: 'upi_generic' | 'upi_gpay' | 'upi_phonepe' | 'upi_paytm' | 'saved_card' | 'fleet_billing';
  savedStationIds: string[];
}

export interface StationFilters {
  maxDistanceKm: number | null;
  fastOnly: boolean;
  speedFilter: 'all' | 'fast' | 'standard';
  priceFilter: 'all' | 'free' | 'paid';
  connector: ConnectorType | 'all';
  maxPricePerKwh: number | null;
  availableOnly: boolean;
  open24h: boolean;
  amenities: AmenityKey[];
}

export type EdgeCaseType =
  | 'occupied_on_arrival'
  | 'charger_broken'
  | 'petrol_blocking'
  | 'qr_damaged'
  | 'internet_unavailable'
  | 'upi_failed'
  | 'payment_pending'
  | 'handshake_failed'
  | 'charging_interrupted'
  | 'heat_slowdown'
  | 'reservation_expired'
  | 'incorrect_availability';
