import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Calendar,
  Car,
  CheckCircle2,
  ChevronDown,
  Clock,
  Coffee,
  Droplets,
  Lock,
  Navigation,
  PlugZap,
  Shield,
  Snowflake,
  Sparkles,
  Umbrella,
  WifiOff,
  X,
  Zap,
} from 'lucide-react';
import {
  AmenityKey,
  Booking,
  ChargingBay,
  ChargingStation,
  EdgeCaseType,
  Language,
  Vehicle,
} from '../types';
import { Translations } from '../i18n/translations';
import {
  canStartChargingFromBay,
  findAlternativeBayInStation,
  getAvailableBayCount,
  getStatusColor,
} from '../utils/stationHelpers';
import { calculateChargingEstimate, DEFAULT_DEMO_VEHICLE } from '../utils/chargingEstimate';
import { Portal } from './Portal';
import { ThermometerSun, ArrowLeftRight } from 'lucide-react';

interface StationDetailScreenProps {
  station: ChargingStation;
  allStations: ChargingStation[];
  bookings: Booking[];
  vehicle: Vehicle | null;
  ambientTempC: number;
  lang: Language;
  t: Translations;
  isSaved: boolean;
  onToggleSave: (stationId: string) => void;
  onBack: () => void;
  onSelectStation: (station: ChargingStation) => void;
  onStartCharging: (station: ChargingStation, bay: ChargingBay) => void;
  onReserveBay: (
    station: ChargingStation,
    bay: ChargingBay,
    slotOption: { mode: 'now' | 'upcoming'; slotLabel?: string }
  ) => void;
  onTriggerEdgeCase: (edgeCase: EdgeCaseType, station?: ChargingStation) => void;
}

export const StationDetailScreen: React.FC<StationDetailScreenProps> = ({
  station,
  allStations,
  bookings,
  vehicle,
  ambientTempC,
  lang,
  t,
  isSaved,
  onToggleSave,
  onBack,
  onSelectStation,
  onStartCharging,
  onReserveBay,
  onTriggerEdgeCase,
}) => {
  const firstAvailable = station.bays.find((b) => b.status === 'available') ?? station.bays[0];
  const [selectedBayId, setSelectedBayId] = useState<string>(firstAvailable?.id ?? '');
  const [showReliabilityInfo, setShowReliabilityInfo] = useState(false);
  const [showReserveModal, setShowReserveModal] = useState(false);
  const [reserveSlotMode, setReserveSlotMode] = useState<'now' | 'upcoming'>('now');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('Today, 06:00 PM');
  const [showDirections, setShowDirections] = useState(false);
  const [showCompareHubs, setShowCompareHubs] = useState(false);

  const selectedBay = station.bays.find((b) => b.id === selectedBayId) ?? station.bays[0];
  const freeCount = getAvailableBayCount(station);
  const statusStyle = getStatusColor(station.status);

  const bayValidation = selectedBay
    ? canStartChargingFromBay(station, selectedBay, bookings)
    : { allowed: false, reason: 'offline' as const };
  const alternativeBay = selectedBay
    ? findAlternativeBayInStation(station, selectedBay.id, bookings)
    : null;

  const estimate = selectedBay
    ? calculateChargingEstimate({
        bay: selectedBay,
        vehicle,
        startSocPct: 32,
        targetSocPct: 80,
        ambientTempC,
      })
    : null;

  const comparisonHubs = allStations
    .filter(
      (s) =>
        s.id !== station.id &&
        s.status !== 'offline' &&
        getAvailableBayCount(s) > 0 &&
        (s.amenities.includes('shade') || s.amenities.includes('ac_lounge'))
    )
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, 2);

  const timeSlots =
    lang === 'hi'
      ? ['आज, 06:00 शाम', 'आज, 08:30 रात', 'कल, 09:00 सुबह', 'कल, 11:30 सुबह']
      : ['Today, 06:00 PM', 'Today, 08:30 PM', 'Tomorrow, 09:00 AM', 'Tomorrow, 11:30 AM'];

  const est20KwhCost = selectedBay ? +(selectedBay.pricePerKwh * 20).toFixed(2) : 0;

  const amenityIcon = (key: AmenityKey) => {
    switch (key) {
      case 'shade':
        return <Umbrella className="h-3.5 w-3.5 text-[#245C43]" />;
      case 'ac_lounge':
        return <Snowflake className="h-3.5 w-3.5 text-[#252C29]" />;
      case 'cafe':
        return <Coffee className="h-3.5 w-3.5 text-[#252C29]" />;
      case 'washroom':
        return <CheckCircle2 className="h-3.5 w-3.5 text-[#252C29]" />;
      case 'parking':
        return <Car className="h-3.5 w-3.5 text-[#252C29]" />;
      case 'security':
        return <Shield className="h-3.5 w-3.5 text-[#245C43]" />;
      case 'water':
        return <Droplets className="h-3.5 w-3.5 text-[#252C29]" />;
    }
  };

  return (
    <div className="animate-soft-fade mx-auto max-w-3xl space-y-4 pb-28 md:pb-8">
      {/* Top Action Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E5E8E1] bg-white px-3 text-xs font-medium text-[#252C29] active:scale-95"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.common.back}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowDirections(true)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E5E8E1] bg-white px-3 text-xs font-medium text-[#252C29] active:scale-95"
          >
            <Navigation className="h-3.5 w-3.5" />
            <span>{t.explore.directions}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleSave(station.id)}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors active:scale-95 ${
              isSaved
                ? 'border-[#245C43] bg-[#245C43] text-white'
                : 'border-[#E5E8E1] bg-white text-[#252C29]'
            }`}
            aria-label={lang === 'hi' ? 'स्टेशन सेव करें' : 'Save station'}
          >
            <Bookmark className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 1 & 2. Station Name, Availability, Distance & Amenities */}
      <section className="surface-shadow rounded-2xl border border-[#E5E8E1] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${statusStyle.bg} ${statusStyle.text}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`} />
            {station.status === 'verified_available'
              ? `${freeCount}/${station.bays.length} ${t.common.freeNow}`
              : station.status === 'limited_predicted'
                ? t.common.limitedPredicted
                : station.status === 'occupied'
                  ? t.common.occupied
                  : t.common.offline}
          </span>

          <span className="inline-flex items-center gap-1 text-xs text-[#777F78] tabular-nums">
            <Clock className="h-3.5 w-3.5" />
            {lang === 'hi' ? station.hoursLabelHi : station.hoursLabelEn}
          </span>
        </div>

        <h1 className="mt-3 text-lg font-semibold leading-snug text-[#252C29]">
          {lang === 'hi' ? station.nameHi : station.nameEn}
        </h1>
        <p className="mt-1 text-xs text-[#777F78]">
          {lang === 'hi' ? station.addressHi : station.addressEn}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#777F78] tabular-nums">
          <span className="font-medium text-[#252C29]">
            {station.distanceKm} {t.common.kmAway} ({station.driveMinutes} {t.common.minDrive})
          </span>
          {selectedBay && (
            <>
              <span>·</span>
              <span className="font-semibold text-[#245C43]">
                {selectedBay.label}:{' '}
                {selectedBay.pricePerKwh === 0
                  ? lang === 'hi'
                    ? 'मुफ़्त'
                    : 'Free'
                  : `₹${selectedBay.pricePerKwh.toFixed(2)}${t.common.perKwh}`}
              </span>
            </>
          )}
        </div>

        {/* Minimal Consistent Amenities Icons */}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#E5E8E1] pt-3.5 text-xs text-[#252C29]">
          {station.amenities.map((am) => (
            <span key={am} className="inline-flex items-center gap-1.5">
              {amenityIcon(am)}
              <span>{t.amenities[am]}</span>
            </span>
          ))}
        </div>

        {station.isBasement && (
          <div className="mt-3.5 flex items-center gap-2 rounded-xl bg-[#E5A13B]/12 px-3 py-2 text-xs text-[#9B6612]">
            <WifiOff className="h-4 w-4 shrink-0" />
            <span>{lang === 'hi' ? station.basementNoteHi : station.basementNoteEn}</span>
          </div>
        )}
      </section>

      {/* Pre-Payment Heat Intelligence & Comfort Comparison */}
      {estimate && (
        <section
          className={`surface-shadow rounded-2xl border p-4 ${
            estimate.heatSeverity === 'high_red'
              ? 'border-[#C83F39]/30 bg-[#FFF0EE]/60'
              : estimate.heatSeverity === 'moderate_amber'
                ? 'border-[#E5A13B]/40 bg-[#E5A13B]/10'
                : 'border-[#E5E8E1] bg-white'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                  estimate.heatSeverity === 'high_red'
                    ? 'bg-[#FFF0EE] text-[#C83F39]'
                    : estimate.heatSeverity === 'moderate_amber'
                      ? 'bg-[#E5A13B]/20 text-[#9B6612]'
                      : 'bg-[#E8F1EA] text-[#245C43]'
                }`}
              >
                <ThermometerSun className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-[#252C29]">
                  {estimate.isHeatThrottled
                    ? lang === 'hi'
                      ? `उच्च परिवेश तापमान (${ambientTempC}°C) · चार्जिंग में अधिक समय लग सकता है`
                      : `High ambient temperature (${ambientTempC}°C) · Charging may take longer`
                    : lang === 'hi'
                      ? `परिवेश तापमान: ${ambientTempC}°C (सामान्य चार्जिंग गति)`
                      : `Ambient temperature: ${ambientTempC}°C (Normal charging speed)`}
                </div>
                <div className="text-[11px] text-[#777F78]">
                  {lang === 'hi'
                    ? 'उदाहरणात्मक डेमो अनुमान — वास्तविक बैटरी टेलीमेट्री नहीं'
                    : 'Illustrative prototype assumption — not validated battery telemetry'}
                </div>
              </div>
            </div>

            {comparisonHubs.length > 0 && (
              <button
                type="button"
                onClick={() => setShowCompareHubs((v) => !v)}
                className="inline-flex h-8 items-center gap-1 rounded-xl border border-[#E5E8E1] bg-white px-2.5 text-[11px] font-medium text-[#245C43] hover:bg-[#E8F1EA]"
              >
                <ArrowLeftRight className="h-3 w-3" />
                <span>{lang === 'hi' ? 'अन्य हब से तुलना करें' : 'Compare hubs'}</span>
              </button>
            )}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-white/85 p-3 text-xs tabular-nums">
            <div>
              <div className="text-[11px] text-[#777F78]">
                {lang === 'hi' ? 'सामान्य अनुमानित समय' : 'Normal est. duration'}
              </div>
              <div className="mt-0.5 font-semibold text-[#252C29]">
                ~{estimate.normalDurationMin} {lang === 'hi' ? 'मिनट' : 'min'}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#777F78]">
                {lang === 'hi' ? 'गर्मी-समायोजित समय' : 'Heat-adjusted duration'}
              </div>
              <div
                className={`mt-0.5 font-semibold ${
                  estimate.isHeatThrottled ? 'text-[#C83F39]' : 'text-[#245C43]'
                }`}
              >
                ~{estimate.heatAdjustedDurationMin} {lang === 'hi' ? 'मिनट' : 'min'}
                {estimate.extraHeatMinutes > 0 && (
                  <span className="ml-1 text-[11px] font-medium">
                    (+{estimate.extraHeatMinutes}m)
                  </span>
                )}
              </div>
            </div>
            <div className="col-span-2 border-t border-[#E5E8E1] pt-2 text-[11px] text-[#777F78]">
              {estimate.isDefaultVehicleAssumed
                ? lang === 'hi'
                  ? `डिफ़ॉल्ट डेमो वाहन (${DEFAULT_DEMO_VEHICLE.batteryCapacityKwh} kWh) के आधार पर 32% → 80% अनुमान`
                  : `Estimate for 32% → 80% using illustrative default EV (${DEFAULT_DEMO_VEHICLE.batteryCapacityKwh} kWh)`
                : lang === 'hi'
                  ? `${vehicle?.name} (${estimate.batteryCapacityKwh} kWh) के लिए 32% → 80% अनुमान`
                  : `Estimate for ${vehicle?.name} (${estimate.batteryCapacityKwh} kWh), 32% → 80%`}
            </div>
          </div>

          {/* Comfort & Waiting Amenities Highlight */}
          <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px]">
            {(['shade', 'ac_lounge', 'cafe', 'washroom'] as AmenityKey[]).map((key) => {
              const has = station.amenities.includes(key);
              return (
                <span
                  key={key}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-medium ${
                    has
                      ? 'bg-[#E8F1EA] text-[#245C43]'
                      : 'bg-[#F5F5EF] text-[#A2A8A2] line-through'
                  }`}
                >
                  {t.amenities[key]}
                </span>
              );
            })}
          </div>

          {showCompareHubs && comparisonHubs.length > 0 && (
            <div className="mt-3 space-y-2 border-t border-[#E5E8E1] pt-3">
              <div className="text-[11px] font-semibold text-[#252C29]">
                {lang === 'hi'
                  ? 'छाया और AC लाउंज वाले नजदीकी उपलब्ध हब:'
                  : 'Nearby available hubs with shade / AC lounge:'}
              </div>
              {comparisonHubs.map((alt) => (
                <div
                  key={alt.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#E5E8E1] bg-white p-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-[#252C29]">
                      {lang === 'hi' ? alt.nameHi : alt.nameEn}
                    </div>
                    <div className="text-[11px] text-[#777F78] tabular-nums">
                      {alt.distanceKm} km · {getAvailableBayCount(alt)}/{alt.bays.length}{' '}
                      {lang === 'hi' ? 'खाली' : 'free'} ·{' '}
                      {alt.amenities
                        .filter((a) => a === 'shade' || a === 'ac_lounge' || a === 'cafe')
                        .map((a) => t.amenities[a])
                        .join(', ')}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectStation(alt)}
                    className="h-8 shrink-0 rounded-lg bg-[#245C43] px-3 text-[11px] font-medium text-white"
                  >
                    {lang === 'hi' ? 'चुनें' : 'Switch'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 3 & 4. Charger Bays & Connectors */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-sm font-semibold text-[#252C29]">{t.station.selectBay}</h2>
          <span className="text-[11px] text-[#777F78]">{t.common.illustrativePricing}</span>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {station.bays.map((bay) => {
            const isSelected = bay.id === selectedBay?.id;
            const isFree = bay.status === 'available';
            return (
              <button
                key={bay.id}
                type="button"
                onClick={() => setSelectedBayId(bay.id)}
                className={`surface-shadow flex items-center justify-between rounded-2xl border p-3.5 text-left transition-all ${
                  isSelected
                    ? 'border-[#245C43] bg-[#E8F1EA]/55 ring-1 ring-[#245C43]/20'
                    : 'border-[#E5E8E1] bg-white hover:border-[#C6CDC5]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      isFree ? 'bg-[#E8F1EA] text-[#245C43]' : 'bg-[#F5F5EF] text-[#777F78]'
                    }`}
                  >
                    <PlugZap className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 text-sm font-medium text-[#252C29]">
                      <span>{bay.connector}</span>
                      <span className="text-xs text-[#777F78]">· {bay.label}</span>
                      {bay.hasSmartLock && <Lock className="h-3 w-3 text-[#245C43]" />}
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-[#777F78] tabular-nums">
                      <span>{bay.powerKw} kW</span>
                      <span>·</span>
                      <span
                        className={`font-medium ${
                          isFree
                            ? 'text-[#245C43]'
                            : bay.status === 'occupied'
                              ? 'text-[#C83F39]'
                              : 'text-[#777F78]'
                        }`}
                      >
                        {isFree
                          ? t.common.freeNow
                          : bay.status === 'occupied'
                            ? t.common.occupied
                            : t.common.offline}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0 text-right tabular-nums">
                  <div className="text-sm font-semibold text-[#252C29]">
                    {bay.pricePerKwh === 0
                      ? lang === 'hi'
                        ? 'मुफ़्त'
                        : 'Free'
                      : `₹${bay.pricePerKwh.toFixed(2)}`}
                  </div>
                  {bay.pricePerKwh > 0 && (
                    <div className="text-[10px] text-[#777F78]">{t.common.perKwh}</div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 5. Progressive Disclosure: Reliability & Issue Reporting */}
      <section className="overflow-hidden rounded-2xl border border-[#E5E8E1] bg-white">
        <button
          type="button"
          onClick={() => setShowReliabilityInfo((v) => !v)}
          className="flex w-full items-center justify-between px-4 py-3 text-left"
          aria-expanded={showReliabilityInfo}
        >
          <div className="text-xs text-[#777F78] tabular-nums">
            <strong className="font-medium text-[#252C29]">
              {station.reliabilityScore}% {t.explore.reliability}
            </strong>{' '}
            · {t.station.lastUpdated(station.lastVerifiedMinutesAgo)}
          </div>
          <ChevronDown
            className={`h-4 w-4 text-[#777F78] transition-transform ${
              showReliabilityInfo ? 'rotate-180' : ''
            }`}
          />
        </button>

        {showReliabilityInfo && (
          <div className="space-y-2.5 border-t border-[#E5E8E1] bg-[#F5F5EF]/60 px-4 py-3 text-xs">
            {station.prediction && (
              <div className="flex items-start gap-2 text-[#9B6612]">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  {station.prediction.availableIn15MinPct}% —{' '}
                  {lang === 'hi' ? station.prediction.basisHi : station.prediction.basisEn}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => onTriggerEdgeCase('incorrect_availability', station)}
                className="text-[#777F78] underline"
              >
                {t.station.reportMismatch}
              </button>
              <button
                type="button"
                onClick={() => onTriggerEdgeCase('petrol_blocking', station)}
                className="inline-flex items-center gap-1 font-medium text-[#9B6612]"
              >
                <AlertTriangle className="h-3 w-3" />
                <span>{t.station.reportIssue}</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Bay Availability Guard Banner */}
      {selectedBay && !bayValidation.allowed && (
        <div className="rounded-2xl border border-[#C83F39]/30 bg-[#FFF0EE] p-3.5 text-xs text-[#252C29]">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="font-semibold text-[#C83F39]">
                {bayValidation.reason === 'offline'
                  ? lang === 'hi'
                    ? `${selectedBay.label} ऑफलाइन है`
                    : `${selectedBay.label} is currently offline`
                  : bayValidation.reason === 'reservation_expired'
                    ? lang === 'hi'
                      ? 'आपकी बुकिंग की समय-सीमा समाप्त हो गई है'
                      : 'Your reservation for this bay has expired'
                    : lang === 'hi'
                      ? `${selectedBay.label} अभी व्यस्त (Occupied) है`
                      : `${selectedBay.label} is currently occupied`}
              </div>
              <p className="mt-0.5 text-[11px] text-[#777F78]">
                {bayValidation.reason === 'offline'
                  ? lang === 'hi'
                    ? 'ऑफलाइन बे पर बुकिंग या चार्जिंग शुरू नहीं की जा सकती।'
                    : 'Offline bays cannot be booked or used for charging.'
                  : lang === 'hi'
                    ? 'सीधे चार्जिंग केवल खाली बे या सक्रिय बुकिंग पर ही संभव है।'
                    : 'Direct charging is only available on a genuinely free bay or your active reservation.'}
              </p>
            </div>
            {alternativeBay && (
              <button
                type="button"
                onClick={() => setSelectedBayId(alternativeBay.id)}
                className="h-8 shrink-0 rounded-lg bg-[#245C43] px-2.5 text-[11px] font-medium text-white"
              >
                {lang === 'hi' ? `${alternativeBay.label} चुनें` : `Use ${alternativeBay.label}`}
              </button>
            )}
          </div>
        </div>
      )}

      {selectedBay && bayValidation.reason === 'reserved_by_user' && (
        <div className="rounded-2xl border border-[#245C43]/30 bg-[#E8F1EA] p-3 text-xs text-[#245C43]">
          <strong>
            {lang === 'hi' ? 'आपकी सक्रिय बुकिंग मान्य है:' : 'Active reservation verified:'}
          </strong>{' '}
          {selectedBay.label} —{' '}
          {lang === 'hi'
            ? 'आप सीधे चार्जिंग शुरू कर सकते हैं।'
            : 'You can proceed to start charging.'}
        </div>
      )}

      {/* Sticky Bottom Action Area (Clear of bottom nav) */}
      <div className="fixed right-0 bottom-[62px] left-0 z-20 border-t border-[#E5E8E1] bg-white/95 px-4 py-3 backdrop-blur-sm md:static md:rounded-2xl md:border md:p-4">
        <div className="mx-auto flex max-w-3xl items-center gap-2.5">
          <button
            type="button"
            disabled={!selectedBay || selectedBay.status === 'offline'}
            onClick={() => {
              setReserveSlotMode(selectedBay?.status === 'available' ? 'now' : 'upcoming');
              setShowReserveModal(true);
            }}
            className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#252C29] bg-white px-3 text-xs font-medium text-[#252C29] active:scale-[0.99] disabled:opacity-40"
          >
            <Calendar className="h-4 w-4" />
            <span>{lang === 'hi' ? 'बुक करें' : 'Book Now'}</span>
          </button>

          <button
            type="button"
            disabled={!selectedBay || !bayValidation.allowed}
            onClick={() => selectedBay && bayValidation.allowed && onStartCharging(station, selectedBay)}
            className="inline-flex h-11 flex-[1.5] items-center justify-center gap-2 rounded-xl bg-[#245C43] px-4 text-sm font-medium text-white transition-colors active:scale-[0.99] hover:bg-[#3A7959] disabled:cursor-not-allowed disabled:bg-[#A2A8A2]"
          >
            <Zap className="h-4 w-4" />
            <span>{t.common.startCharging}</span>
          </button>
        </div>
      </div>

      {/* Book Now Sheet */}
      {showReserveModal && selectedBay && (
        <Portal>
          <div
            role="dialog"
            aria-modal="true"
            aria-label={lang === 'hi' ? 'चार्जर बुकिंग' : 'Book Charger'}
            className="fixed inset-0 z-[500] flex items-end justify-center bg-[#252C29]/40 p-0 sm:items-center sm:p-4"
          >
            <div className="animate-sheet-up max-h-[90vh] w-full max-w-[460px] overflow-y-auto rounded-t-[24px] bg-white p-5 pb-safe sm:rounded-3xl">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E5E8E1] sm:hidden" />
              <div className="flex items-center justify-between border-b border-[#E5E8E1] pb-3">
                <h3 className="text-base font-semibold text-[#252C29]">
                  {lang === 'hi' ? 'चार्जर बुकिंग' : 'Book Charger'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowReserveModal(false)}
                  className="rounded-full p-1 text-[#777F78]"
                  aria-label={t.common.close}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-4 text-xs">
                <div className="rounded-xl bg-[#F5F5EF] p-3.5">
                  <div className="font-semibold text-[#252C29]">
                    {lang === 'hi' ? station.nameHi : station.nameEn}
                  </div>
                  <div className="mt-0.5 text-[#777F78]">
                    {selectedBay.label} · {selectedBay.connector} ({selectedBay.powerKw} kW)
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={selectedBay.status !== 'available'}
                    onClick={() => setReserveSlotMode('now')}
                    className={`h-10 rounded-xl border text-xs font-medium ${
                      reserveSlotMode === 'now'
                        ? 'border-[#245C43] bg-[#E8F1EA] text-[#245C43]'
                        : 'border-[#E5E8E1] bg-white text-[#777F78]'
                    } disabled:opacity-40`}
                  >
                    {lang === 'hi' ? 'अभी 15-मिनट होल्ड' : 'Now (15-Min Hold)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setReserveSlotMode('upcoming')}
                    className={`h-10 rounded-xl border text-xs font-medium ${
                      reserveSlotMode === 'upcoming'
                        ? 'border-[#252C29] bg-[#252C29] text-white'
                        : 'border-[#E5E8E1] bg-white text-[#252C29]'
                    }`}
                  >
                    {lang === 'hi' ? 'समय चुनें (आगामी)' : 'Schedule Slot'}
                  </button>
                </div>

                {reserveSlotMode === 'upcoming' && (
                  <div>
                    <label className="text-[11px] font-medium text-[#777F78]">
                      {lang === 'hi' ? 'तारीख और समय चुनें' : 'Select Date & Time (12h)'}
                    </label>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {timeSlots.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setSelectedTimeSlot(slot)}
                          className={`h-9 rounded-xl border px-2 text-xs font-medium ${
                            selectedTimeSlot === slot
                              ? 'border-[#245C43] bg-[#E8F1EA] text-[#245C43]'
                              : 'border-[#E5E8E1] bg-[#F5F5EF] text-[#252C29]'
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="rounded-xl border border-[#E5E8E1] p-3.5 tabular-nums">
                  <div className="flex justify-between text-[#777F78]">
                    <span>{lang === 'hi' ? 'अनुमानित चार्ज (20 kWh)' : 'Est. Energy (20 kWh)'}</span>
                    <span className="font-semibold text-[#252C29]">₹{est20KwhCost.toFixed(2)}</span>
                  </div>
                  <div className="mt-1.5 flex justify-between text-[#777F78]">
                    <span>{lang === 'hi' ? 'बुकिंग होल्ड शुल्क' : 'Reservation Fee'}</span>
                    <span className="font-semibold text-[#245C43]">₹0.00</span>
                  </div>
                </div>

                <p className="leading-relaxed text-[#777F78]">{t.station.reserveTermsBody}</p>
              </div>

              <div className="mt-5 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowReserveModal(false)}
                  className="h-11 flex-1 rounded-xl border border-[#E5E8E1] text-xs font-medium text-[#252C29]"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowReserveModal(false);
                    onReserveBay(station, selectedBay, {
                      mode: reserveSlotMode,
                      slotLabel: reserveSlotMode === 'upcoming' ? selectedTimeSlot : undefined,
                    });
                  }}
                  className="h-11 flex-[1.5] rounded-xl bg-[#245C43] text-xs font-medium text-white"
                >
                  {lang === 'hi' ? 'बुकिंग पक्का करें (₹0)' : 'Confirm Booking (₹0)'}
                </button>
              </div>
            </div>
          </div>
        </Portal>
      )}

      {/* Directions Bottom Sheet */}
      {showDirections && (
        <Portal>
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t.station.directionsTitle}
            className="fixed inset-0 z-[500] flex items-end justify-center bg-[#252C29]/40 p-0 sm:items-center sm:p-4"
          >
            <div className="animate-sheet-up w-full max-w-[440px] rounded-t-[24px] bg-white p-5 pb-safe sm:rounded-3xl">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E5E8E1] sm:hidden" />
              <div className="flex items-center justify-between border-b border-[#E5E8E1] pb-3">
                <h3 className="text-base font-semibold text-[#252C29]">
                  {t.station.directionsTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowDirections(false)}
                  className="rounded-full p-1 text-[#777F78]"
                  aria-label={t.common.close}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3">
                <div className="rounded-xl bg-[#E8F1EA]/70 p-3.5">
                  <div className="text-[11px] font-medium text-[#777F78]">
                    {t.station.landmarkLabel}
                  </div>
                  <div className="mt-1 text-sm font-medium text-[#252C29]">
                    {lang === 'hi' ? station.landmarkHi : station.landmarkEn}
                  </div>
                </div>
                <p className="text-xs text-[#777F78]">
                  {lang === 'hi' ? station.addressHi : station.addressEn}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowDirections(false)}
                className="mt-5 h-11 w-full rounded-xl bg-[#252C29] text-xs font-medium text-white"
              >
                {t.common.close}
              </button>
            </div>
          </div>
        </Portal>
      )}
    </div>
  );
};
