import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Car,
  CheckCircle2,
  ChevronDown,
  Clock,
  Coffee,
  Droplets,
  Lock,
  Navigation,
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
import {
  getAvailableBayCount,
  getMaxPowerKw,
  getMinPricePerKwh,
  getStatusColor,
} from '../utils/stationHelpers';
import { Portal } from './Portal';

interface StationDetailScreenProps {
  station: ChargingStation;
  lang: Language;
  t: Translations;
  isSaved: boolean;
  onToggleSave: (stationId: string) => void;
  onBack: () => void;
  onStartCharging: (station: ChargingStation, bay: ChargingBay) => void;
  onReserveBay: (station: ChargingStation, bay: ChargingBay) => void;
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
  const [showBayPicker, setShowBayPicker] = useState(false);
  const [showReserveModal, setShowReserveModal] = useState(false);
  const [showDirections, setShowDirections] = useState(false);

  const selectedBay = station.bays.find((b) => b.id === selectedBayId) ?? station.bays[0];
  const freeCount = getAvailableBayCount(station);
  const statusStyle = getStatusColor(station.status);
  const connectorsSummary = Array.from(new Set(station.bays.map((b) => b.connector))).join(' / ');

  const amenityIcon = (key: AmenityKey) => {
    switch (key) {
      case 'shade':
        return <Umbrella className="h-3.5 w-3.5 text-[#239B68]" />;
      case 'ac_lounge':
        return <Snowflake className="h-3.5 w-3.5 text-[#142C40]" />;
      case 'cafe':
        return <Coffee className="h-3.5 w-3.5 text-[#142C40]" />;
      case 'washroom':
        return <CheckCircle2 className="h-3.5 w-3.5 text-[#142C40]" />;
      case 'parking':
        return <Car className="h-3.5 w-3.5 text-[#142C40]" />;
      case 'security':
        return <Shield className="h-3.5 w-3.5 text-[#239B68]" />;
      case 'water':
        return <Droplets className="h-3.5 w-3.5 text-[#142C40]" />;
    }
  };

  return (
    <div className="animate-soft-fade space-y-3 pb-24">
      {/* Top Back / Save / Directions Row */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E5ECE7] bg-white px-3 text-xs font-medium text-[#142C40] active:scale-95"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.common.back}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowDirections(true)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E5ECE7] bg-white px-3 text-xs font-medium text-[#142C40] active:scale-95"
          >
            <Navigation className="h-3.5 w-3.5" />
            <span>{t.common.navigate}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleSave(station.id)}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors active:scale-95 ${
              isSaved
                ? 'border-[#142C40] bg-[#142C40] text-white'
                : 'border-[#E5ECE7] bg-white text-[#142C40]'
            }`}
            aria-label={lang === 'hi' ? 'स्टेशन सेव करें' : 'Save station'}
          >
            <Bookmark className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main Station Hierarchy Card */}
      <section className="rounded-2xl border border-[#E5ECE7] bg-white p-4">
        {/* TIER 1: Availability + Station Name + Distance */}
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${statusStyle.bg} ${statusStyle.text}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`} />
            {station.status === 'verified_available'
              ? `${freeCount} ${t.common.freeNow}`
              : station.status === 'limited_predicted'
                ? t.common.limitedPredicted
                : station.status === 'occupied'
                  ? t.common.occupied
                  : t.common.offline}
          </span>

          <span className="text-xs font-medium text-[#718078] tabular-nums">
            {station.distanceKm} {t.common.kmAway} · {station.driveMinutes} {t.common.minDrive}
          </span>
        </div>

        <h1 className="mt-2.5 text-lg font-semibold leading-snug text-[#142C40]">
          {lang === 'hi' ? station.nameHi : station.nameEn}
        </h1>
        <p className="mt-0.5 text-xs text-[#718078]">
          {lang === 'hi' ? station.areaHi : station.areaEn}
        </p>

        {/* TIER 2: Charger Types, Speed, Price, Operating Hours */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-[14px] bg-[#F5F8F6] p-3 text-xs tabular-nums">
          <div>
            <div className="text-[11px] text-[#718078]">
              {lang === 'hi' ? 'चार्जर प्रकार' : 'Charger'}
            </div>
            <div className="mt-0.5 font-semibold text-[#182630]">{connectorsSummary}</div>
          </div>
          <div>
            <div className="text-[11px] text-[#718078]">
              {lang === 'hi' ? 'गति' : 'Speed'}
            </div>
            <div className="mt-0.5 font-semibold text-[#182630]">
              {lang === 'hi' ? `${getMaxPowerKw(station)} kW तक` : `Up to ${getMaxPowerKw(station)} kW`}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#718078]">
              {lang === 'hi' ? 'कीमत' : 'Price'}
            </div>
            <div className="mt-0.5 font-semibold text-[#142C40]">
              ₹{(selectedBay?.pricePerKwh ?? getMinPricePerKwh(station)).toFixed(2)}
              {t.common.perKwh}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#718078]">
              {lang === 'hi' ? 'समय' : 'Hours'}
            </div>
            <div className="mt-0.5 truncate font-semibold text-[#182630]">
              {lang === 'hi' ? station.hoursLabelHi : station.hoursLabelEn}
            </div>
          </div>
        </div>

        {/* TIER 3: Compact Amenities Icons */}
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {station.amenities.slice(0, 5).map((am) => (
            <span
              key={am}
              className="inline-flex items-center gap-1 rounded-lg bg-[#F5F8F6] px-2.5 py-1.5 text-[11px] font-medium text-[#182630]"
            >
              {amenityIcon(am)}
              <span>{t.amenities[am]}</span>
            </span>
          ))}
        </div>

        {/* Unobtrusive Reliability & Last Updated Strip */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5ECE7] pt-3 text-[11px] text-[#718078]">
          <span>
            {station.reliabilityScore}% {t.explore.reliability} •{' '}
            {t.station.lastUpdated(station.lastVerifiedMinutesAgo)}
          </span>
          {station.prediction && (
            <span className="inline-flex items-center gap-1 text-[#A66E12]">
              <Sparkles className="h-3 w-3" />
              {station.prediction.availableIn15MinPct}% AI est.
            </span>
          )}
        </div>

        {station.isBasement && (
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#E5A23B]/10 px-3 py-2 text-[11px] text-[#8A5A08]">
            <WifiOff className="h-3.5 w-3.5 shrink-0" />
            <span>{lang === 'hi' ? station.basementNoteHi : station.basementNoteEn}</span>
          </div>
        )}
      </section>

      {/* Progressive Selected Bay Selector */}
      <section className="overflow-hidden rounded-2xl border border-[#E5ECE7] bg-white">
        <button
          type="button"
          onClick={() => setShowBayPicker((v) => !v)}
          className="flex w-full items-center justify-between px-4 py-3.5 text-left"
          aria-expanded={showBayPicker}
        >
          <div>
            <div className="text-[11px] text-[#718078]">{t.station.selectBay}</div>
            <div className="mt-0.5 flex items-center gap-2 text-sm font-semibold text-[#142C40]">
              <span>
                {selectedBay?.label} · {selectedBay?.connector} ({selectedBay?.powerKw} kW)
              </span>
              {selectedBay?.hasSmartLock && <Lock className="h-3.5 w-3.5 text-[#239B68]" />}
            </div>
          </div>
          <ChevronDown
            className={`h-4 w-4 text-[#718078] transition-transform ${
              showBayPicker ? 'rotate-180' : ''
            }`}
          />
        </button>

        {showBayPicker && (
          <div className="space-y-2 border-t border-[#E5ECE7] p-3">
            {station.bays.map((bay) => {
              const isSelected = bay.id === selectedBay?.id;
              const isFree = bay.status === 'available';
              return (
                <button
                  key={bay.id}
                  type="button"
                  onClick={() => {
                    setSelectedBayId(bay.id);
                    setShowBayPicker(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl border p-3 text-left text-xs ${
                    isSelected
                      ? 'border-[#239B68] bg-[#E0F3E9]/45'
                      : 'border-[#E5ECE7] bg-[#F5F8F6]'
                  }`}
                >
                  <div>
                    <span className="font-semibold text-[#142C40]">{bay.label}</span>
                    <span className="ml-2 text-[#718078]">
                      {bay.connector} · {bay.powerKw} kW · ₹{bay.pricePerKwh.toFixed(2)}
                    </span>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                      isFree
                        ? 'bg-[#E0F3E9] text-[#239B68]'
                        : bay.status === 'occupied'
                          ? 'bg-[#D9534F]/12 text-[#B83B37]'
                          : 'bg-[#E5ECE7] text-[#718078]'
                    }`}
                  >
                    {isFree
                      ? t.common.freeNow
                      : bay.status === 'occupied'
                        ? t.common.occupied
                        : t.common.offline}
                  </span>
                </button>
              );
            })}

            <div className="flex items-center justify-between pt-1 text-[11px]">
              <button
                type="button"
                onClick={() => onTriggerEdgeCase('incorrect_availability', station)}
                className="text-[#718078] underline"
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
          </div>
        )}
      </section>

      {/* Secondary Action: Book Charger */}
      {selectedBay?.status === 'available' && (
        <button
          type="button"
          onClick={() => setShowReserveModal(true)}
          className="flex h-11 w-full items-center justify-center gap-1.5 rounded-[14px] border border-[#E5ECE7] bg-white text-xs font-medium text-[#142C40] active:scale-[0.99]"
        >
          <Clock className="h-3.5 w-3.5" />
          <span>{t.common.reserveBay} (15 min • ₹0)</span>
        </button>
      )}

      {/* Prominent Single Primary CTA */}
      <div className="fixed right-0 bottom-[62px] left-0 z-20 mx-auto max-w-[440px] border-t border-[#E5ECE7] bg-white/95 px-4 py-3 backdrop-blur-sm">
        <button
          type="button"
          disabled={!selectedBay || selectedBay.status === 'offline'}
          onClick={() => selectedBay && onStartCharging(station, selectedBay)}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-[14px] bg-[#239B68] text-sm font-semibold text-white transition-colors active:scale-[0.99] hover:bg-[#1E875A] disabled:cursor-not-allowed disabled:bg-[#718078]"
        >
          <Zap className="h-4 w-4" />
          <span>{t.common.startCharging}</span>
        </button>
      </div>

      {/* Reserve Bay Bottom Sheet */}
      {showReserveModal && selectedBay && (
        <Portal>
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t.station.reserveTermsTitle}
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#142C40]/45 p-0 sm:items-center sm:p-4"
          >
            <div className="animate-sheet-up w-full max-w-[440px] rounded-t-[20px] bg-white p-5 pb-safe sm:rounded-2xl">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E5ECE7] sm:hidden" />
              <div className="flex items-center justify-between border-b border-[#E5ECE7] pb-3">
                <h3 className="text-base font-semibold text-[#142C40]">{t.station.reserveTermsTitle}</h3>
                <button
                  type="button"
                  onClick={() => setShowReserveModal(false)}
                  className="rounded-full p-1 text-[#718078]"
                  aria-label={t.common.close}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3 text-xs">
                <div className="rounded-xl bg-[#F5F8F6] p-3">
                  <div className="font-semibold text-[#142C40]">
                    {lang === 'hi' ? station.nameHi : station.nameEn}
                  </div>
                  <div className="mt-0.5 text-[#718078]">
                    {selectedBay.label} · {selectedBay.connector} ({selectedBay.powerKw} kW)
                  </div>
                </div>
                <p className="leading-relaxed text-[#718078]">{t.station.reserveTermsBody}</p>
              </div>

              <div className="mt-5 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowReserveModal(false)}
                  className="h-11 flex-1 rounded-[14px] border border-[#E5ECE7] text-xs font-medium text-[#182630]"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowReserveModal(false);
                    onReserveBay(station, selectedBay);
                  }}
                  className="h-11 flex-[1.5] rounded-[14px] bg-[#142C40] text-xs font-medium text-white"
                >
                  {t.station.confirmReserve}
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
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#142C40]/45 p-0 sm:items-center sm:p-4"
          >
            <div className="animate-sheet-up w-full max-w-[440px] rounded-t-[20px] bg-white p-5 pb-safe sm:rounded-2xl">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E5ECE7] sm:hidden" />
              <div className="flex items-center justify-between border-b border-[#E5ECE7] pb-3">
                <h3 className="text-base font-semibold text-[#142C40]">{t.station.directionsTitle}</h3>
                <button
                  type="button"
                  onClick={() => setShowDirections(false)}
                  className="rounded-full p-1 text-[#718078]"
                  aria-label={t.common.close}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3">
                <div className="rounded-xl bg-[#E0F3E9]/60 p-3.5">
                  <div className="text-[11px] font-medium text-[#718078]">
                    {t.station.landmarkLabel}
                  </div>
                  <div className="mt-1 text-sm font-medium text-[#142C40]">
                    {lang === 'hi' ? station.landmarkHi : station.landmarkEn}
                  </div>
                </div>
                <p className="text-xs text-[#718078]">
                  {lang === 'hi' ? station.addressHi : station.addressEn}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowDirections(false)}
                className="mt-5 h-11 w-full rounded-[14px] bg-[#142C40] text-xs font-medium text-white"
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
