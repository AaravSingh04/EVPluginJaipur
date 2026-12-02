import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Filter,
  MapPin,
  Search,
  Snowflake,
  ThermometerSun,
  Umbrella,
  X,
} from 'lucide-react';
import {
  AmenityKey,
  AppNotification,
  ChargingStation,
  Language,
  NetworkMode,
  StationFilters,
  UserMode,
} from '../types';
import { Translations } from '../i18n/translations';
import {
  getAvailableBayCount,
  getHeatFactor,
  getMaxPowerKw,
  getMinPricePerKwh,
  getStatusColor,
  isFleetMode,
} from '../utils/stationHelpers';
import { JAIPUR_LOCALITIES, JaipurMap } from './JaipurMap';
import { Portal } from './Portal';

interface ExploreScreenProps {
  stations: ChargingStation[];
  notifications: AppNotification[];
  lang: Language;
  t: Translations;
  userMode: UserMode;
  ambientTempC: number;
  networkMode: NetworkMode;
  presetAmenities?: AmenityKey[] | null;
  onClearPresetAmenities?: () => void;
  onOpenStation: (station: ChargingStation) => void;
  onMarkNotificationsRead: () => void;
}

const DEFAULT_FILTERS: StationFilters = {
  maxDistanceKm: null,
  fastOnly: false,
  speedFilter: 'all',
  priceFilter: 'all',
  connector: 'all',
  maxPricePerKwh: null,
  availableOnly: false,
  open24h: false,
  amenities: [],
};

export const ExploreScreen: React.FC<ExploreScreenProps> = ({
  stations,
  notifications,
  lang,
  t,
  userMode,
  ambientTempC,
  networkMode,
  presetAmenities,
  onClearPresetAmenities,
  onOpenStation,
  onMarkNotificationsRead,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<StationFilters>(DEFAULT_FILTERS);
  const [showFiltersSheet, setShowFiltersSheet] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [selectedStationId, setSelectedStationId] = useState<string | null>(stations[0]?.id ?? null);
  const [selectedLocalityId, setSelectedLocalityId] = useState<string>('cscheme');
  const listSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (presetAmenities && presetAmenities.length > 0) {
      setFilters((f) => ({ ...f, amenities: presetAmenities }));
      onClearPresetAmenities?.();
    }
  }, [presetAmenities, onClearPresetAmenities]);

  const { isHeatThrottled, severity } = getHeatFactor(ambientTempC);
  const currentLocality =
    JAIPUR_LOCALITIES.find((l) => l.id === selectedLocalityId) ?? JAIPUR_LOCALITIES[0];

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filteredStations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stations.filter((st) => {
      if (q) {
        const hay =
          `${st.nameEn} ${st.nameHi} ${st.areaEn} ${st.areaHi} ${st.addressEn} ${st.landmarkEn} ${st.landmarkHi}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filters.availableOnly && st.status !== 'verified_available') return false;
      if (filters.open24h && !st.open24Hours) return false;
      if (filters.maxDistanceKm !== null && st.distanceKm > filters.maxDistanceKm) return false;
      const maxKw = getMaxPowerKw(st);
      if (filters.speedFilter === 'fast' && maxKw < 50) return false;
      if (filters.speedFilter === 'standard' && maxKw >= 50) return false;
      const hasFreeBay = st.bays.some((b) => b.pricePerKwh === 0);
      if (filters.priceFilter === 'free' && !hasFreeBay) return false;
      if (filters.priceFilter === 'paid' && !st.bays.some((b) => b.pricePerKwh > 0)) return false;
      if (filters.maxPricePerKwh !== null && getMinPricePerKwh(st) > filters.maxPricePerKwh) {
        return false;
      }
      if (
        filters.connector !== 'all' &&
        !st.bays.some((b) => b.connector === filters.connector)
      ) {
        return false;
      }
      if (
        filters.amenities.length > 0 &&
        !filters.amenities.every((a) => st.amenities.includes(a))
      ) {
        return false;
      }
      return true;
    });
  }, [stations, searchQuery, filters]);

  // Bring selected map station cleanly to the top of the card list below the map
  const orderedStations = useMemo(() => {
    if (!selectedStationId) return filteredStations;
    const selected = filteredStations.find((s) => s.id === selectedStationId);
    if (!selected) return filteredStations;
    return [selected, ...filteredStations.filter((s) => s.id !== selectedStationId)];
  }, [filteredStations, selectedStationId]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.availableOnly) count++;
    if (filters.speedFilter !== 'all') count++;
    if (filters.priceFilter !== 'all') count++;
    if (filters.open24h) count++;
    if (filters.connector !== 'all') count++;
    if (filters.maxDistanceKm !== null) count++;
    if (filters.maxPricePerKwh !== null) count++;
    count += filters.amenities.length;
    return count;
  }, [filters]);

  const toggleAmenity = (key: AmenityKey) => {
    setFilters((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(key)
        ? prev.amenities.filter((a) => a !== key)
        : [...prev.amenities, key],
    }));
  };

  const renderStatusLabel = (station: ChargingStation) => {
    if (station.status === 'verified_available') return t.common.freeNow;
    if (station.status === 'limited_predicted') return t.common.limitedPredicted;
    if (station.status === 'occupied') return t.common.occupied;
    return t.common.offline;
  };

  const formatFromPrice = (station: ChargingStation) => {
    const minP = getMinPricePerKwh(station);
    if (minP === 0) return lang === 'hi' ? 'मुफ़्त / ₹17.50 से' : 'From Free / ₹17.50';
    return lang === 'hi' ? `₹${minP.toFixed(2)}/यूनिट से` : `From ₹${minP.toFixed(2)}/kWh`;
  };

  return (
    <div className="animate-soft-fade flex flex-col gap-3">
      {/* 1 & 2. Minimal Greeting, Location & Compact Notification Bell */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-[#252C29]">
            {isFleetMode(userMode) ? t.explore.greetingFleet : t.explore.greetingPersonal}
          </h1>
          <div className="mt-0.5 flex items-center gap-1 text-xs text-[#777F78]">
            <MapPin className="h-3.5 w-3.5 text-[#245C43]" />
            <span>
              {lang === 'hi'
                ? `${currentLocality.labelHi}, जयपुर (डेमो क्षेत्र)`
                : `${currentLocality.labelEn}, Jaipur (demo locality)`}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onMarkNotificationsRead();
            setShowNotifications(true);
          }}
          className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5E8E1] bg-white text-[#252C29] transition-colors active:scale-95"
          aria-label={t.profile.notifications}
        >
          <Bell className="h-4.5 w-4.5" strokeWidth={1.8} />
          {unreadCount > 0 && (
            <span className="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-[#245C43]" />
          )}
        </button>
      </div>

      {/* Compact Jaipur Heat Advisory (Pre-payment awareness without crowding) */}
      {isHeatThrottled && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${
            severity === 'high_red'
              ? 'border-[#C83F39]/30 bg-[#FFF0EE] text-[#252C29]'
              : 'border-[#E5A13B]/35 bg-[#E5A13B]/12 text-[#252C29]'
          }`}
        >
          <div className="flex items-center gap-2">
            <ThermometerSun
              className={`h-4 w-4 shrink-0 ${
                severity === 'high_red' ? 'text-[#C83F39]' : 'text-[#9B6612]'
              }`}
            />
            <span>
              <strong className={severity === 'high_red' ? 'text-[#C83F39]' : 'text-[#9B6612]'}>
                {ambientTempC}°C
              </strong>{' '}
              ·{' '}
              {lang === 'hi'
                ? 'उच्च तापमान: चार्जिंग में अधिक समय लग सकता है (डेमो अनुमान)'
                : 'High ambient temp: charging may take longer (demo assumption)'}
            </span>
          </div>
          <button
            type="button"
            onClick={() =>
              setFilters((f) => ({
                ...f,
                amenities:
                  f.amenities.includes('shade') && f.amenities.includes('ac_lounge')
                    ? []
                    : ['shade', 'ac_lounge'],
              }))
            }
            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
              filters.amenities.includes('shade') && filters.amenities.includes('ac_lounge')
                ? 'bg-[#245C43] text-white'
                : 'border border-[#E5E8E1] bg-white text-[#245C43]'
            }`}
          >
            {lang === 'hi' ? 'छाया + AC हब' : 'Shade + AC hubs'}
          </button>
        </div>
      )}

      {/* 3. Station Search Bar + More Filters Trigger */}
      <div className="flex items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#777F78]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.explore.searchPlaceholder}
            className="h-11 w-full rounded-xl border border-[#E5E8E1] bg-white pr-8 pl-10 text-sm text-[#252C29] placeholder:text-[#777F78] focus:border-[#245C43] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-[#777F78]"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowFiltersSheet(true)}
          className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors active:scale-95 ${
            activeFilterCount > 0
              ? 'border-[#245C43] bg-[#245C43] text-white'
              : 'border-[#E5E8E1] bg-white text-[#252C29]'
          }`}
          aria-label={t.explore.filters}
        >
          <Filter className="h-4 w-4" strokeWidth={1.8} />
          {activeFilterCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#3A7959] text-[10px] font-semibold text-white">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* 4. Horizontal Quick Filters */}
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5">
        <button
          type="button"
          onClick={() => setFilters(DEFAULT_FILTERS)}
          className={`h-8 shrink-0 rounded-full px-3 text-xs font-medium transition-colors ${
            activeFilterCount === 0
              ? 'bg-[#252C29] text-white'
              : 'border border-[#E5E8E1] bg-white text-[#777F78]'
          }`}
        >
          {t.explore.filterAllPrices}
        </button>

        <button
          type="button"
          onClick={() => setFilters((f) => ({ ...f, availableOnly: !f.availableOnly }))}
          className={`h-8 shrink-0 rounded-full px-3 text-xs font-medium transition-colors ${
            filters.availableOnly
              ? 'bg-[#245C43] text-white'
              : 'border border-[#E5E8E1] bg-white text-[#252C29]'
          }`}
        >
          {t.explore.filterAvailable}
        </button>

        <button
          type="button"
          onClick={() =>
            setFilters((f) => ({
              ...f,
              speedFilter: f.speedFilter === 'fast' ? 'all' : 'fast',
            }))
          }
          className={`h-8 shrink-0 rounded-full px-3 text-xs font-medium transition-colors ${
            filters.speedFilter === 'fast'
              ? 'bg-[#245C43] text-white'
              : 'border border-[#E5E8E1] bg-white text-[#252C29]'
          }`}
        >
          {t.explore.filterFast}
        </button>

        <button
          type="button"
          onClick={() =>
            setFilters((f) => ({
              ...f,
              priceFilter: f.priceFilter === 'free' ? 'all' : 'free',
            }))
          }
          className={`h-8 shrink-0 rounded-full px-3 text-xs font-medium transition-colors ${
            filters.priceFilter === 'free'
              ? 'bg-[#245C43] text-white'
              : 'border border-[#E5E8E1] bg-white text-[#252C29]'
          }`}
        >
          {t.explore.filterFreeOnly}
        </button>

        <button
          type="button"
          onClick={() => setFilters((f) => ({ ...f, open24h: !f.open24h }))}
          className={`h-8 shrink-0 rounded-full px-3 text-xs font-medium transition-colors ${
            filters.open24h
              ? 'bg-[#245C43] text-white'
              : 'border border-[#E5E8E1] bg-white text-[#252C29]'
          }`}
        >
          {t.explore.filter24h}
        </button>

        <button
          type="button"
          onClick={() => toggleAmenity('shade')}
          className={`h-8 shrink-0 rounded-full px-3 text-xs font-medium transition-colors ${
            filters.amenities.includes('shade')
              ? 'bg-[#245C43] text-white'
              : 'border border-[#E5E8E1] bg-white text-[#252C29]'
          }`}
        >
          {t.explore.filterShade}
        </button>

        <button
          type="button"
          onClick={() => toggleAmenity('ac_lounge')}
          className={`h-8 shrink-0 rounded-full px-3 text-xs font-medium transition-colors ${
            filters.amenities.includes('ac_lounge')
              ? 'bg-[#245C43] text-white'
              : 'border border-[#E5E8E1] bg-white text-[#252C29]'
          }`}
        >
          {t.explore.filterAc}
        </button>
      </div>

      {/* 5 & 6 & 7. Compact Map (34-42% mobile viewport height) followed directly by Station Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
        {/* Map Column */}
        <div className="lg:sticky lg:top-20 lg:col-span-6">
          <div className="h-[36vh] min-h-[245px] max-h-[330px] w-full lg:h-[540px] lg:max-h-none">
            <JaipurMap
              stations={filteredStations}
              selectedStationId={selectedStationId}
              onSelectStation={(st) => setSelectedStationId(st.id)}
              networkMode={networkMode}
              selectedLocalityId={selectedLocalityId}
              onChangeLocality={setSelectedLocalityId}
              onFallbackToList={() =>
                listSectionRef.current?.scrollIntoView({ behavior: 'smooth' })
              }
              lang={lang}
              t={t}
            />
          </div>
        </div>

        {/* Station Cards Column (Always visible directly below map on mobile, alongside on desktop) */}
        <div ref={listSectionRef} className="space-y-2.5 lg:col-span-6">
          <div className="flex items-center justify-between px-0.5 pt-1 lg:pt-0">
            <div>
              <h2 className="text-sm font-semibold text-[#252C29]">
                {t.explore.nearbyHubs} ({orderedStations.length})
              </h2>
              <p className="text-[10px] text-[#777F78]">
                {lang === 'hi'
                  ? 'उपलब्धता के आँकड़े डेमो प्रोटोटाइप डेटा हैं (वास्तविक टेलीमेट्री नहीं)'
                  : 'Availability figures are illustrative demo data, not live charger telemetry'}
              </p>
            </div>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={() => setFilters(DEFAULT_FILTERS)}
                className="text-xs font-medium text-[#245C43] hover:underline"
              >
                {t.explore.clearFilters}
              </button>
            )}
          </div>

          {orderedStations.length === 0 ? (
            <div className="rounded-2xl border border-[#E5E8E1] bg-white p-7 text-center">
              <p className="text-sm text-[#777F78]">{t.explore.noStationsMatch}</p>
              <button
                type="button"
                onClick={() => {
                  setFilters(DEFAULT_FILTERS);
                  setSearchQuery('');
                }}
                className="mt-3 h-10 rounded-xl bg-[#245C43] px-4 text-xs font-medium text-white"
              >
                {t.explore.resetAndShowAll}
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {orderedStations.map((station) => {
                const badge = getStatusColor(station.status);
                const freeBays = getAvailableBayCount(station);
                const isSelected = selectedStationId === station.id;

                return (
                  <div
                    key={station.id}
                    onClick={() => setSelectedStationId(station.id)}
                    className={`surface-shadow cursor-pointer rounded-2xl border bg-white p-4 transition-colors ${
                      isSelected
                        ? 'border-[#245C43] ring-1 ring-[#245C43]/15'
                        : 'border-[#E5E8E1] hover:border-[#C6CDC5]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <h3 className="text-[15px] font-semibold leading-snug text-[#252C29]">
                          {lang === 'hi' ? station.nameHi : station.nameEn}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#777F78] tabular-nums">
                          {lang === 'hi' ? station.areaHi : station.areaEn} · {station.distanceKm}{' '}
                          {t.common.kmAway}
                        </p>
                      </div>

                      <span
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                          station.status === 'limited_predicted' ? 'border border-dashed ' : ''
                        }${badge.bg} ${badge.text} ${badge.border}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
                        <span>{renderStatusLabel(station)}</span>
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] text-[#777F78]">
                      <span>{t.station.lastUpdated(station.lastVerifiedMinutesAgo)}</span>
                      {station.status === 'limited_predicted' && station.prediction && (
                        <span className="rounded-md bg-[#E5A13B]/15 px-1.5 py-0.5 font-medium text-[#9B6612]">
                          {station.prediction.availableIn15MinPct}% (
                          {lang === 'hi'
                            ? station.prediction.confidence === 'high'
                              ? 'उच्च'
                              : station.prediction.confidence === 'moderate'
                                ? 'मध्यम'
                                : 'कम'
                            : station.prediction.confidence}
                          )
                        </span>
                      )}
                      {station.amenities.includes('shade') && (
                        <span className="inline-flex items-center gap-0.5 rounded-md bg-[#E8F1EA] px-1.5 py-0.5 font-medium text-[#245C43]">
                          <Umbrella className="h-2.5 w-2.5" />
                          {t.amenities.shade}
                        </span>
                      )}
                      {station.amenities.includes('ac_lounge') && (
                        <span className="inline-flex items-center gap-0.5 rounded-md bg-[#F5F5EF] px-1.5 py-0.5 font-medium text-[#252C29]">
                          <Snowflake className="h-2.5 w-2.5" />
                          {t.amenities.ac_lounge}
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E8E1] pt-3">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#777F78] tabular-nums">
                        <span className="font-medium text-[#252C29]">
                          {freeBays}/{station.bays.length} {lang === 'hi' ? 'उपलब्ध' : 'free'}
                        </span>
                        <span>·</span>
                        <span>{getMaxPowerKw(station)} kW</span>
                        <span>·</span>
                        <span className="font-medium text-[#245C43]">
                          {formatFromPrice(station)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenStation(station);
                        }}
                        className="h-9 rounded-xl bg-[#245C43] px-3.5 text-xs font-medium text-white transition-colors active:scale-[0.98] hover:bg-[#3A7959]"
                      >
                        {t.explore.viewStation}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Filters Bottom Sheet */}
      {showFiltersSheet && (
        <Portal>
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t.explore.filters}
            className="fixed inset-0 z-[500] flex items-end justify-center bg-[#252C29]/40 p-0 sm:items-center sm:p-4"
          >
            <div className="animate-sheet-up max-h-[85vh] w-full max-w-[460px] overflow-y-auto rounded-t-[24px] bg-white p-5 pb-safe sm:rounded-3xl">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E5E8E1] sm:hidden" />
              <div className="flex items-center justify-between border-b border-[#E5E8E1] pb-3">
                <h2 className="text-base font-semibold text-[#252C29]">{t.explore.filters}</h2>
                <button
                  type="button"
                  onClick={() => setShowFiltersSheet(false)}
                  className="rounded-full p-1.5 text-[#777F78] hover:bg-[#F5F5EF]"
                  aria-label={t.common.close}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-4">
                <div>
                  <label className="text-xs font-medium text-[#777F78]">
                    {lang === 'hi' ? 'उपलब्धता और गति' : 'Availability & Speed'}
                  </label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setFilters((f) => ({ ...f, availableOnly: !f.availableOnly }))}
                      className={`h-9 rounded-xl border px-3 text-xs font-medium ${
                        filters.availableOnly
                          ? 'border-[#245C43] bg-[#E8F1EA] text-[#245C43]'
                          : 'border-[#E5E8E1] bg-white text-[#252C29]'
                      }`}
                    >
                      {t.explore.filterAvailable}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFilters((f) => ({
                          ...f,
                          speedFilter: f.speedFilter === 'fast' ? 'all' : 'fast',
                        }))
                      }
                      className={`h-9 rounded-xl border px-3 text-xs font-medium ${
                        filters.speedFilter === 'fast'
                          ? 'border-[#245C43] bg-[#245C43] text-white'
                          : 'border-[#E5E8E1] bg-white text-[#252C29]'
                      }`}
                    >
                      {t.explore.filterFast}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFilters((f) => ({
                          ...f,
                          speedFilter: f.speedFilter === 'standard' ? 'all' : 'standard',
                        }))
                      }
                      className={`h-9 rounded-xl border px-3 text-xs font-medium ${
                        filters.speedFilter === 'standard'
                          ? 'border-[#245C43] bg-[#245C43] text-white'
                          : 'border-[#E5E8E1] bg-white text-[#252C29]'
                      }`}
                    >
                      {lang === 'hi' ? 'स्टैंडर्ड (<50kW)' : 'Standard (<50kW)'}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-[#777F78]">
                    {lang === 'hi' ? 'शुल्क प्रकार' : 'Pricing'}
                  </label>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'all', label: t.explore.filterAllPrices },
                        { id: 'free', label: t.explore.filterFreeOnly },
                        { id: 'paid', label: t.explore.filterPaidOnly },
                      ] as const
                    ).map((pf) => (
                      <button
                        key={pf.id}
                        type="button"
                        onClick={() => setFilters((f) => ({ ...f, priceFilter: pf.id }))}
                        className={`h-9 rounded-xl border text-xs font-medium ${
                          filters.priceFilter === pf.id
                            ? 'border-[#245C43] bg-[#E8F1EA] text-[#245C43]'
                            : 'border-[#E5E8E1] bg-[#F5F5EF] text-[#252C29]'
                        }`}
                      >
                        {pf.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-[#777F78]">
                    {t.explore.filterConnector}
                  </label>
                  <div className="mt-2 grid grid-cols-4 gap-2">
                    {(['all', 'CCS2', 'Type 2', 'GB/T'] as const).map((conn) => (
                      <button
                        key={conn}
                        type="button"
                        onClick={() => setFilters((f) => ({ ...f, connector: conn }))}
                        className={`h-9 rounded-xl border text-xs font-medium ${
                          filters.connector === conn
                            ? 'border-[#245C43] bg-[#245C43] text-white'
                            : 'border-[#E5E8E1] bg-[#F5F5EF] text-[#252C29]'
                        }`}
                      >
                        {conn === 'all' ? t.explore.allConnectors : conn}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAdvancedFilters((v) => !v)}
                  className="flex w-full items-center justify-between border-t border-[#E5E8E1] pt-3 text-xs font-medium text-[#252C29]"
                >
                  <span>{t.explore.moreFilters}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#777F78] transition-transform ${
                      showAdvancedFilters ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {showAdvancedFilters && (
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-medium text-[#777F78]">
                        {t.explore.filterDistance}
                      </label>
                      <div className="mt-2 grid grid-cols-4 gap-2">
                        {[null, 3, 6, 12].map((dist) => (
                          <button
                            key={String(dist)}
                            type="button"
                            onClick={() => setFilters((f) => ({ ...f, maxDistanceKm: dist }))}
                            className={`h-9 rounded-xl border text-xs font-medium tabular-nums ${
                              filters.maxDistanceKm === dist
                                ? 'border-[#245C43] bg-[#245C43] text-white'
                                : 'border-[#E5E8E1] bg-[#F5F5EF] text-[#252C29]'
                            }`}
                          >
                            {dist === null ? t.explore.anyDistance : `≤ ${dist} km`}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-[#777F78]">
                        {t.explore.filterPrice}
                      </label>
                      <div className="mt-2 grid grid-cols-3 gap-2">
                        {[null, 17.5, 18.5].map((price) => (
                          <button
                            key={String(price)}
                            type="button"
                            onClick={() => setFilters((f) => ({ ...f, maxPricePerKwh: price }))}
                            className={`h-9 rounded-xl border text-xs font-medium tabular-nums ${
                              filters.maxPricePerKwh === price
                                ? 'border-[#245C43] bg-[#245C43] text-white'
                                : 'border-[#E5E8E1] bg-[#F5F5EF] text-[#252C29]'
                            }`}
                          >
                            {price === null ? t.explore.anyPrice : `≤ ₹${price}`}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-[#777F78]">
                        {t.station.amenitiesTitle}
                      </label>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {(['shade', 'ac_lounge', 'cafe', 'washroom'] as AmenityKey[]).map((am) => {
                          const active = filters.amenities.includes(am);
                          return (
                            <button
                              key={am}
                              type="button"
                              onClick={() => toggleAmenity(am)}
                              className={`h-9 rounded-xl border px-3 text-xs font-medium ${
                                active
                                  ? 'border-[#245C43] bg-[#E8F1EA] text-[#245C43]'
                                  : 'border-[#E5E8E1] bg-[#F5F5EF] text-[#252C29]'
                              }`}
                            >
                              {t.amenities[am]}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 flex items-center gap-3 border-t border-[#E5E8E1] pt-4">
                <button
                  type="button"
                  onClick={() => setFilters(DEFAULT_FILTERS)}
                  className="h-11 flex-1 rounded-xl border border-[#E5E8E1] text-xs font-medium text-[#252C29]"
                >
                  {t.explore.clearFilters}
                </button>
                <button
                  type="button"
                  onClick={() => setShowFiltersSheet(false)}
                  className="h-11 flex-[1.5] rounded-xl bg-[#245C43] text-xs font-medium text-white"
                >
                  {lang === 'hi'
                    ? `${filteredStations.length} स्टेशन दिखाएं`
                    : `Show ${filteredStations.length} Stations`}
                </button>
              </div>
            </div>
          </div>
        </Portal>
      )}

      {/* Notifications Sheet */}
      {showNotifications && (
        <Portal>
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t.profile.notifications}
            className="fixed inset-0 z-[500] flex items-end justify-center bg-[#252C29]/40 p-0 sm:items-center sm:p-4"
          >
            <div className="animate-sheet-up max-h-[80vh] w-full max-w-[440px] overflow-y-auto rounded-t-[24px] bg-white p-5 pb-safe sm:rounded-3xl">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E5E8E1] sm:hidden" />
              <div className="flex items-center justify-between border-b border-[#E5E8E1] pb-3">
                <h3 className="text-base font-semibold text-[#252C29]">
                  {t.profile.notifications}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowNotifications(false)}
                  className="rounded-full p-1 text-[#777F78]"
                  aria-label={t.common.close}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-3 space-y-2.5">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-xl border border-[#E5E8E1] bg-[#F5F5EF] p-3 text-xs"
                  >
                    <div className="flex justify-between gap-2 font-semibold text-[#252C29]">
                      <span>{lang === 'hi' ? n.titleHi : n.titleEn}</span>
                      <span className="shrink-0 text-[10px] font-normal text-[#777F78]">
                        {n.timeLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-[#777F78]">{lang === 'hi' ? n.bodyHi : n.bodyEn}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Portal>
      )}
    </div>
  );
};
