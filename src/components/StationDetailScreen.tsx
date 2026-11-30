import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Calendar,
  Car,
  CheckCircle2,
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
  ChargingBay,
  ChargingStation,
  EdgeCaseType,
  Language,
} from '../types';
import { Translations } from '../i18n/translations';
import { getAvailableBayCount, getStatusColor } from '../utils/stationHelpers';
import { Portal } from './Portal';

interface StationDetailScreenProps {
  station: ChargingStation;
  lang: Language;
  t: Translations;
  isSaved: boolean;
  onToggleSave: (stationId: string) => void;
  onBack: () => void;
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
  lang,
  t,
  isSaved,
  onToggleSave,
  onBack,
  onStartCharging,
  onReserveBay,
  onTriggerEdgeCase,
}) => {
  const firstAvailable = station.bays.find((b) => b.status === 'available') ?? station.bays[0];
  const [selectedBayId, setSelectedBayId] = useState<string>(firstAvailable?.id ?? '');
  const [showReserveModal, setShowReserveModal] = useState(false);
  const [reserveSlotMode, setReserveSlotMode] = useState<'now' | 'upcoming'>('now');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('Today, 06:00 PM');
  const [showDirections, setShowDirections] = useState(false);

  const selectedBay = station.bays.find((b) => b.id === selectedBayId) ?? station.bays[0];
  const freeCount = getAvailableBayCount(station);
  const statusStyle = getStatusColor(station.status);

  const timeSlots =
    lang === 'hi'
      ? ['आज, 06:00 शाम', 'आज, 08:30 रात', 'कल, 09:00 सुबह', 'कल, 11:30 सुबह']
      : ['Today, 06:00 PM', 'Today, 08:30 PM', 'Tomorrow, 09:00 AM', 'Tomorrow, 11:30 AM'];

  const est20KwhCost = selectedBay ? +(selectedBay.pricePerKwh * 20).toFixed(2) : 0;

  const amenityIcon = (key: AmenityKey) => {
    switch (key) {
      case 'shade':
        return <Umbrella className="h-3.5 w-3.5 text-[#16A36A]" />;
      case 'ac_lounge':
        return <Snowflake className="h-3.5 w-3.5 text-[#142B3D]" />;
      case 'cafe':
        return <Coffee className="h-3.5 w-3.5 text-[#142B3D]" />;
      case 'washroom':
        return <CheckCircle2 className="h-3.5 w-3.5 text-[#142B3D]" />;
      case 'parking':
        return <Car className="h-3.5 w-3.5 text-[#142B3D]" />;
      case 'security':
        return <Shield className="h-3.5 w-3.5 text-[#16A36A]" />;
      case 'water':
        return <Droplets className="h-3.5 w-3.5 text-[#142B3D]" />;
    }
  };

  return (
    <div className="animate-soft-fade mx-auto max-w-3xl space-y-4 pb-24 md:pb-8">
      {/* Top Action Row */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E4ECE8] bg-white px-3 text-xs font-semibold text-[#142B3D] active:scale-95"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.common.back}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowDirections(true)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E4ECE8] bg-white px-3 text-xs font-semibold text-[#142B3D] active:scale-95"
          >
            <Navigation className="h-3.5 w-3.5" />
            <span>{t.explore.directions}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleSave(station.id)}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors active:scale-95 ${
              isSaved
                ? 'border-[#142B3D] bg-[#142B3D] text-white'
                : 'border-[#E4ECE8] bg-white text-[#142B3D]'
            }`}
            aria-label={lang === 'hi' ? 'स्टेशन सेव करें' : 'Save station'}
          >
            <Bookmark className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main Station Hero Card */}
      <section className="card-shadow rounded-2xl border border-[#E4ECE8] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${statusStyle.bg} ${statusStyle.text}`}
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

          <span className="inline-flex items-center gap-1 text-xs text-[#718096] tabular-nums">
            <Clock className="h-3.5 w-3.5" />
            {lang === 'hi' ? station.hoursLabelHi : station.hoursLabelEn}
          </span>
        </div>

        <h1 className="mt-3 text-xl font-bold tracking-tight text-[#142B3D]">
          {lang === 'hi' ? station.nameHi : station.nameEn}
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-[#718096]">
          {lang === 'hi' ? station.addressHi : station.addressEn}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#718096] tabular-nums">
          <span>
            <strong className="font-semibold text-[#142B3D]">
              {station.distanceKm} {t.common.kmAway}
            </strong>{' '}
            ({station.driveMinutes} {t.common.minDrive})
          </span>
          <span>•</span>
          <span>
            {station.reliabilityScore}% {t.explore.reliability} •{' '}
            {t.station.lastUpdated(station.lastVerifiedMinutesAgo)}
          </span>
          {station.prediction && (
            <>
              <span>•</span>
              <span className="inline-flex items-center gap-1 font-medium text-[#A66E12]">
                <Sparkles className="h-3.5 w-3.5" />
                {station.prediction.availableIn15MinPct}% AI est.
              </span>
            </>
          )}
        </div>

        {/* Amenities Strip */}
        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#E4ECE8] pt-3.5">
          {station.amenities.map((am) => (
            <span
              key={am}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F6FAF8] px-3 py-1.5 text-[11px] font-medium text-[#142B3D]"
            >
              {amenityIcon(am)}
              <span>{t.amenities[am]}</span>
            </span>
          ))}
        </div>

        {station.isBasement && (
          <div className="mt-3.5 flex items-center gap-2 rounded-xl bg-[#F2A43A]/12 px-3 py-2 text-xs text-[#8A5A08]">
            <WifiOff className="h-4 w-4 shrink-0" />
            <span>{lang === 'hi' ? station.basementNoteHi : station.basementNoteEn}</span>
          </div>
        )}
      </section>

      {/* Individual Connector Comparison Cards */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-sm font-semibold text-[#142B3D]">{t.station.selectBay}</h2>
          <span className="text-[11px] text-[#718096]">{t.common.illustrativePricing}</span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {station.bays.map((bay) => {
            const isSelected = bay.id === selectedBay?.id;
            const isFree = bay.status === 'available';
            return (
              <button
                key={bay.id}
                type="button"
                onClick={() => setSelectedBayId(bay.id)}
                className={`card-shadow flex items-center justify-between rounded-2xl border p-4 text-left transition-all ${
                  isSelected
                    ? 'border-[#16A36A] bg-[#E7F7EF]/45 ring-1 ring-[#16A36A]/25'
                    : 'border-[#E4ECE8] bg-white hover:border-[#BFD5C9]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      isFree ? 'bg-[#E7F7EF] text-[#16A36A]' : 'bg-[#F6FAF8] text-[#718096]'
                    }`}
                  >
                    <PlugZap className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-semibold text-[#142B3D]">{bay.connector}</span>
                      <span className="text-xs text-[#718096]">• {bay.label}</span>
                      {bay.hasSmartLock && <Lock className="h-3 w-3 text-[#16A36A]" />}
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-xs text-[#718096] tabular-nums">
                      <span className="font-medium text-[#142B3D]">{bay.powerKw} kW</span>
                      <span>•</span>
                      <span
                        className={`font-semibold ${
                          isFree
                            ? 'text-[#16A36A]'
                            : bay.status === 'occupied'
                              ? 'text-[#E65353]'
                              : 'text-[#718096]'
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
                  <div className="text-sm font-bold text-[#142B3D]">
                    {bay.pricePerKwh === 0
                      ? lang === 'hi'
                        ? 'मुफ़्त'
                        : 'Free'
                      : `₹${bay.pricePerKwh.toFixed(2)}`}
                  </div>
                  {bay.pricePerKwh > 0 && (
                    <div className="text-[10px] text-[#718096]">{t.common.perKwh}</div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between px-1 text-[11px]">
          <button
            type="button"
            onClick={() => onTriggerEdgeCase('incorrect_availability', station)}
            className="text-[#718096] underline"
          >
            {t.station.reportMismatch}
          </button>
          <button
            type="button"
            onClick={() => onTriggerEdgeCase('petrol_blocking', station)}
            className="inline-flex items-center gap-1 font-medium text-[#A66E12]"
          >
            <AlertTriangle className="h-3 w-3" />
            <span>{t.station.reportIssue}</span>
          </button>
        </div>
      </section>

      {/* Primary Action Bar (Book Now + Start Charging) */}
      <div className="fixed right-0 bottom-[64px] left-0 z-20 border-t border-[#E4ECE8] bg-white/95 px-4 py-3 backdrop-blur-sm md:static md:rounded-2xl md:border md:p-4">
        <div className="mx-auto flex max-w-3xl items-center gap-2.5">
          <button
            type="button"
            disabled={!selectedBay || selectedBay.status === 'offline'}
            onClick={() => {
              setReserveSlotMode(selectedBay?.status === 'available' ? 'now' : 'upcoming');
              setShowReserveModal(true);
            }}
            className="inline-flex h-12 flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#142B3D] bg-white px-3 text-xs font-semibold text-[#142B3D] active:scale-[0.99] disabled:opacity-40"
          >
            <Calendar className="h-4 w-4" />
            <span>{lang === 'hi' ? 'बुक करें' : 'Book Now'}</span>
          </button>

          <button
            type="button"
            disabled={!selectedBay || selectedBay.status === 'offline'}
            onClick={() => selectedBay && onStartCharging(station, selectedBay)}
            className="inline-flex h-12 flex-[1.5] items-center justify-center gap-2 rounded-xl bg-[#16A36A] px-4 text-sm font-semibold text-white transition-colors active:scale-[0.99] hover:bg-[#128757] disabled:bg-[#718096]"
          >
            <Zap className="h-4 w-4" />
            <span>{t.common.startCharging}</span>
          </button>
        </div>
      </div>

      {/* Booking Confirmation Sheet (Instant Hold OR Scheduled Date & Time) */}
      {showReserveModal && selectedBay && (
        <Portal>
          <div
            role="dialog"
            aria-modal="true"
            aria-label={lang === 'hi' ? 'बुकिंग पक्का करें' : 'Book Charger'}
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#142B3D]/45 p-0 sm:items-center sm:p-4"
          >
            <div className="animate-sheet-up max-h-[90vh] w-full max-w-[460px] overflow-y-auto rounded-t-[24px] bg-white p-5 pb-safe sm:rounded-3xl">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E4ECE8] sm:hidden" />
              <div className="flex items-center justify-between border-b border-[#E4ECE8] pb-3">
                <h3 className="text-base font-semibold text-[#142B3D]">
                  {lang === 'hi' ? 'चार्जर बुकिंग' : 'Book Charger'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowReserveModal(false)}
                  className="rounded-full p-1 text-[#718096]"
                  aria-label={t.common.close}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-4 text-xs">
                <div className="rounded-2xl bg-[#F6FAF8] p-3.5">
                  <div className="font-semibold text-[#142B3D]">
                    {lang === 'hi' ? station.nameHi : station.nameEn}
                  </div>
                  <div className="mt-0.5 text-[#718096]">
                    {selectedBay.label} · {selectedBay.connector} ({selectedBay.powerKw} kW)
                  </div>
                </div>

                {/* Slot Mode: Charge Now (15-min hold) vs Schedule Upcoming */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={selectedBay.status !== 'available'}
                    onClick={() => setReserveSlotMode('now')}
                    className={`h-10 rounded-xl border text-xs font-semibold ${
                      reserveSlotMode === 'now'
                        ? 'border-[#16A36A] bg-[#E7F7EF] text-[#16A36A]'
                        : 'border-[#E4ECE8] bg-white text-[#718096]'
                    } disabled:opacity-40`}
                  >
                    {lang === 'hi' ? 'अभी 15-मिनट होल्ड' : 'Now (15-Min Hold)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setReserveSlotMode('upcoming')}
                    className={`h-10 rounded-xl border text-xs font-semibold ${
                      reserveSlotMode === 'upcoming'
                        ? 'border-[#142B3D] bg-[#142B3D] text-white'
                        : 'border-[#E4ECE8] bg-white text-[#142B3D]'
                    }`}
                  >
                    {lang === 'hi' ? 'समय चुनें (आगामी)' : 'Schedule Slot'}
                  </button>
                </div>

                {reserveSlotMode === 'upcoming' && (
                  <div>
                    <label className="text-[11px] font-medium text-[#718096]">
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
                              ? 'border-[#16A36A] bg-[#E7F7EF] text-[#16A36A]'
                              : 'border-[#E4ECE8] bg-[#F6FAF8] text-[#142B3D]'
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Estimated Cost Review */}
                <div className="rounded-2xl border border-[#E4ECE8] p-3.5 tabular-nums">
                  <div className="flex justify-between text-[#718096]">
                    <span>{lang === 'hi' ? 'अनुमानित चार्ज (20 kWh)' : 'Est. Energy (20 kWh)'}</span>
                    <span className="font-semibold text-[#142B3D]">₹{est20KwhCost.toFixed(2)}</span>
                  </div>
                  <div className="mt-1.5 flex justify-between text-[#718096]">
                    <span>{lang === 'hi' ? 'बुकिंग होल्ड शुल्क' : 'Reservation Fee'}</span>
                    <span className="font-semibold text-[#16A36A]">₹0.00</span>
                  </div>
                </div>

                <p className="leading-relaxed text-[#718096]">{t.station.reserveTermsBody}</p>
              </div>

              <div className="mt-5 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowReserveModal(false)}
                  className="h-11 flex-1 rounded-xl border border-[#E4ECE8] text-xs font-semibold text-[#142B3D]"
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
                  className="h-11 flex-[1.5] rounded-xl bg-[#16A36A] text-xs font-semibold text-white"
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
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#142B3D]/45 p-0 sm:items-center sm:p-4"
          >
            <div className="animate-sheet-up w-full max-w-[440px] rounded-t-[24px] bg-white p-5 pb-safe sm:rounded-3xl">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E4ECE8] sm:hidden" />
              <div className="flex items-center justify-between border-b border-[#E4ECE8] pb-3">
                <h3 className="text-base font-semibold text-[#142B3D]">{t.station.directionsTitle}</h3>
                <button
                  type="button"
                  onClick={() => setShowDirections(false)}
                  className="rounded-full p-1 text-[#718096]"
                  aria-label={t.common.close}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3">
                <div className="rounded-xl bg-[#E7F7EF]/60 p-3.5">
                  <div className="text-[11px] font-medium text-[#718096]">
                    {t.station.landmarkLabel}
                  </div>
                  <div className="mt-1 text-sm font-medium text-[#142B3D]">
                    {lang === 'hi' ? station.landmarkHi : station.landmarkEn}
                  </div>
                </div>
                <p className="text-xs text-[#718096]">
                  {lang === 'hi' ? station.addressHi : station.addressEn}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowDirections(false)}
                className="mt-5 h-11 w-full rounded-xl bg-[#142B3D] text-xs font-semibold text-white"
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
