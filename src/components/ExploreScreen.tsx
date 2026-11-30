import React, { useMemo, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Filter,
  List,
  Map as MapIcon,
  MapPin,
  Navigation,
  Search,
  X,
} from 'lucide-react';
import {
  AmenityKey,
  AppNotification,
  ChargingStation,
  Language,
  StationFilters,
  UserMode,
} from '../types';
import { Translations } from '../i18n/translations';
import {
  getAvailableBayCount,
  getMaxPowerKw,
  getMinPricePerKwh,
  getStatusColor,
} from '../utils/stationHelpers';
import { JaipurMap } from './JaipurMap';
import { Portal } from './Portal';

interface ExploreScreenProps {
  stations: ChargingStation[];
  notifications: AppNotification[];
  lang: Language;
  t: Translations;
  userMode: UserMode;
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
  onOpenStation,
  onMarkNotificationsRead,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [filters, setFilters] = useState<StationFilters>(DEFAULT_FILTERS);
  const [showFiltersSheet, setShowFiltersSheet] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [directionsStation, setDirectionsStation] = useState<ChargingStation | null>(null);
  const [selectedStationId, setSelectedStationId] = useState<string | null>(stations[0]?.id ?? null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filteredStations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stations.filter((st) => {
      if (q) {
        const hay = `${st.nameEn} ${st.nameHi} ${st.areaEn} ${st.areaHi} ${st.addressEn}`.toLowerCase();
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

  const activePreview =
    (selectedStationId ? filteredStations.find((s) => s.id === selectedStationId) : null) ??
    filteredStations[0] ??
    null;

  const formatStationPrice = (station: ChargingStation) => {
    const minP = getMinPricePerKwh(station);
    if (minP === 0) return lang === 'hi' ? 'मुफ़्त / ₹17.50+' : 'Free / ₹17.50+';
    return `₹${minP.toFixed(2)}${t.common.perKwh}`;
  };

  return (
    <div className="animate-soft-fade flex flex-col gap-3.5">
      {/* Greeting, Location & Notification Header */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-[#142B3D]">
            {userMode === 'fleet' ? t.explore.greetingFleet : t.explore.greetingPersonal}
          </h1>
          <div className="mt-0.5 flex items-center gap-1 text-xs text-[#718096]">
            <MapPin className="h-3.5 w-3.5 text-[#16A36A]" />
            <span>{t.explore.currentLocation}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onMarkNotificationsRead();
            setShowNotifications(true);
          }}
          className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4ECE8] bg-white text-[#142B3D] transition-colors active:scale-95"
          aria-label={t.profile.notifications}
        >
          <Bell className="h-4.5 w-4.5" />
          {unreadCount > 0 && (
            <span className="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-[#16A36A]" />
          )}
        </button>
      </div>

      {/* Search + Filter + Mobile Map/List Controls */}
      <div className="flex items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#718096]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.explore.searchPlaceholder}
            className="h-11 w-full rounded-2xl border border-[#E4ECE8] bg-white pr-8 pl-10 text-sm text-[#142B3D] placeholder:text-[#718096] focus:border-[#16A36A] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-[#718096]"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowFiltersSheet(true)}
          className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border transition-colors active:scale-95 ${
            activeFilterCount > 0
              ? 'border-[#142B3D] bg-[#142B3D] text-white'
              : 'border-[#E4ECE8] bg-white text-[#142B3D]'
          }`}
          aria-label={t.explore.filters}
        >
          <Filter className="h-4 w-4" />
          {activeFilterCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#16A36A] text-[10px] font-semibold text-white">
              {activeFilterCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setViewMode((m) => (m === 'map' ? 'list' : 'map'))}
          className="flex h-11 shrink-0 items-center gap-1.5 rounded-2xl border border-[#E4ECE8] bg-white px-3 text-xs font-semibold text-[#142B3D] active:scale-95 lg:hidden"
          aria-label={viewMode === 'map' ? t.explore.listView : t.explore.mapView}
        >
          {viewMode === 'map' ? (
            <>
              <List className="h-4 w-4" />
              <span>{t.explore.listView}</span>
            </>
          ) : (
            <>
              <MapIcon className="h-4 w-4" />
              <span>{t.explore.mapView}</span>
            </>
          )}
        </button>
      </div>

      {/* Main Responsive Workspace: Mobile Map/List Toggle, Desktop Split Map + Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Map Column */}
        <div
          className={`flex-col gap-3 lg:col-span-7 lg:flex ${
            viewMode === 'map' ? 'flex' : 'hidden'
          }`}
        >
          <div className="h-[52vh] min-h-[300px] max-h-[430px] w-full lg:h-[470px] lg:max-h-none">
            <JaipurMap
              stations={filteredStations}
              selectedStationId={activePreview?.id ?? null}
              onSelectStation={(st) => setSelectedStationId(st.id)}
              lang={lang}
              t={t}
            />
          </div>

          {/* Selected Station Preview Card */}
          {activePreview ? (
            <div
              key={activePreview.id}
              className="animate-sheet-up card-shadow rounded-2xl border border-[#E4ECE8] bg-white p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-base font-semibold text-[#142B3D]">
                    {lang === 'hi' ? activePreview.nameHi : activePreview.nameEn}
                  </h2>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#718096] tabular-nums">
                    <span>
                      {activePreview.distanceKm} {t.common.kmAway}
                    </span>
                    <span>•</span>
                    <span>
                      {getAvailableBayCount(activePreview)}/{activePreview.bays.length}{' '}
                      {lang === 'hi' ? 'उपलब्ध' : 'free'}
                    </span>
                    <span>•</span>
                    <span>
                      {Array.from(new Set(activePreview.bays.map((b) => b.connector))).join('/')} ·{' '}
                      {getMaxPowerKw(activePreview)} kW
                    </span>
                    <span>•</span>
                    <span className="font-semibold text-[#142B3D]">
                      {formatStationPrice(activePreview)}
                    </span>
                  </div>
                </div>

                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                    getStatusColor(activePreview.status).bg
                  } ${getStatusColor(activePreview.status).text}`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      getStatusColor(activePreview.status).dot
                    }`}
                  />
                  {renderStatusLabel(activePreview)}
                </span>
              </div>

              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDirectionsStation(activePreview)}
                  className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#E4ECE8] bg-[#F6FAF8] text-xs font-semibold text-[#142B3D] active:scale-[0.99]"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  <span>{t.explore.directions}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenStation(activePreview)}
                  className="h-11 flex-[1.5] rounded-xl bg-[#16A36A] text-sm font-semibold text-white transition-colors active:scale-[0.99] hover:bg-[#128757]"
                >
                  {t.explore.viewStation}
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#E4ECE8] bg-white p-5 text-center">
              <p className="text-sm text-[#718096]">{t.explore.noStationsMatch}</p>
              <button
                type="button"
                onClick={() => {
                  setFilters(DEFAULT_FILTERS);
                  setSearchQuery('');
                }}
                className="mt-3 h-10 rounded-xl bg-[#142B3D] px-4 text-xs font-semibold text-white"
              >
                {t.explore.resetAndShowAll}
              </button>
            </div>
          )}
        </div>

        {/* Station List Column (Always visible on lg+ desktop, toggled on mobile) */}
        <div
          className={`flex-col gap-2.5 lg:col-span-5 lg:flex lg:max-h-[630px] lg:overflow-y-auto lg:pr-1 ${
            viewMode === 'list' ? 'flex' : 'hidden'
          }`}
        >
          <div className="flex items-center justify-between px-0.5">
            <h2 className="text-xs font-semibold tracking-wider text-[#718096] uppercase">
              {t.explore.nearbyHubs} ({filteredStations.length})
            </h2>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={() => setFilters(DEFAULT_FILTERS)}
                className="text-xs font-semibold text-[#16A36A] hover:underline"
              >
                {t.explore.clearFilters}
              </button>
            )}
          </div>

          {filteredStations.length === 0 ? (
            <div className="rounded-2xl border border-[#E4ECE8] bg-white p-8 text-center">
              <p className="text-sm text-[#718096]">{t.explore.noStationsMatch}</p>
              <button
                type="button"
                onClick={() => {
                  setFilters(DEFAULT_FILTERS);
                  setSearchQuery('');
                }}
                className="mt-3 h-10 rounded-xl bg-[#142B3D] px-4 text-xs font-semibold text-white"
              >
                {t.explore.resetAndShowAll}
              </button>
            </div>
          ) : (
            filteredStations.map((station) => {
              const badge = getStatusColor(station.status);
              const freeBays = getAvailableBayCount(station);
              const isSelected = activePreview?.id === station.id;
              const connectors = Array.from(new Set(station.bays.map((b) => b.connector))).join(', ');

              return (
                <div
                  key={station.id}
                  onClick={() => setSelectedStationId(station.id)}
                  className={`card-shadow cursor-pointer rounded-2xl border bg-white p-4 transition-all ${
                    isSelected
                      ? 'border-[#16A36A] ring-1 ring-[#16A36A]/20'
                      : 'border-[#E4ECE8] hover:border-[#BFD5C9]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${badge.bg} ${badge.text}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
                        {renderStatusLabel(station)}
                      </span>
                      <h3 className="mt-1.5 truncate text-sm font-semibold text-[#142B3D]">
                        {lang === 'hi' ? station.nameHi : station.nameEn}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#718096] tabular-nums">
                        {lang === 'hi' ? station.areaHi : station.areaEn} · {station.distanceKm}{' '}
                        {t.common.kmAway}
                      </p>
                    </div>

                    <div className="shrink-0 text-right tabular-nums">
                      <div className="text-sm font-bold text-[#142B3D]">
                        {formatStationPrice(station)}
                      </div>
                      <div className="text-[11px] font-medium text-[#16A36A]">
                        {freeBays}/{station.bays.length} {lang === 'hi' ? 'खाली' : 'free'}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#E4ECE8] pt-2.5 text-xs text-[#718096] tabular-nums">
                    <span>
                      {connectors} · {getMaxPowerKw(station)} kW
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDirectionsStation(station);
                        }}
                        className="h-8 rounded-lg border border-[#E4ECE8] bg-[#F6FAF8] px-2.5 text-xs font-semibold text-[#142B3D]"
                      >
                        {t.explore.directions}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenStation(station);
                        }}
                        className="h-8 rounded-lg bg-[#16A36A] px-3 text-xs font-semibold text-white hover:bg-[#128757]"
                      >
                        {t.explore.viewStation}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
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
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#142B3D]/45 p-0 sm:items-center sm:p-4"
          >
            <div className="animate-sheet-up max-h-[85vh] w-full max-w-[460px] overflow-y-auto rounded-t-[24px] bg-white p-5 pb-safe sm:rounded-3xl">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E4ECE8] sm:hidden" />
              <div className="flex items-center justify-between border-b border-[#E4ECE8] pb-3">
                <h2 className="text-base font-semibold text-[#142B3D]">{t.explore.filters}</h2>
                <button
                  type="button"
                  onClick={() => setShowFiltersSheet(false)}
                  className="rounded-full p-1.5 text-[#718096] hover:bg-[#F6FAF8]"
                  aria-label={t.common.close}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-4">
                {/* Availability & Speed */}
                <div>
                  <label className="text-xs font-medium text-[#718096]">
                    {lang === 'hi' ? 'उपलब्धता और गति' : 'Availability & Speed'}
                  </label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setFilters((f) => ({ ...f, availableOnly: !f.availableOnly }))}
                      className={`h-9 rounded-xl border px-3 text-xs font-medium ${
                        filters.availableOnly
                          ? 'border-[#16A36A] bg-[#E7F7EF] text-[#16A36A]'
                          : 'border-[#E4ECE8] bg-white text-[#142B3D]'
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
                          ? 'border-[#142B3D] bg-[#142B3D] text-white'
                          : 'border-[#E4ECE8] bg-white text-[#142B3D]'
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
                          ? 'border-[#142B3D] bg-[#142B3D] text-white'
                          : 'border-[#E4ECE8] bg-white text-[#142B3D]'
                      }`}
                    >
                      {lang === 'hi' ? 'स्टैंडर्ड (<50kW)' : 'Standard (<50kW)'}
                    </button>
                  </div>
                </div>

                {/* Free vs Paid */}
                <div>
                  <label className="text-xs font-medium text-[#718096]">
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
                            ? 'border-[#16A36A] bg-[#E7F7EF] text-[#16A36A]'
                            : 'border-[#E4ECE8] bg-[#F6FAF8] text-[#142B3D]'
                        }`}
                      >
                        {pf.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Connector */}
                <div>
                  <label className="text-xs font-medium text-[#718096]">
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
                            ? 'border-[#142B3D] bg-[#142B3D] text-white'
                            : 'border-[#E4ECE8] bg-[#F6FAF8] text-[#142B3D]'
                        }`}
                      >
                        {conn === 'all' ? t.explore.allConnectors : conn}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Progressive More Filters */}
                <button
                  type="button"
                  onClick={() => setShowAdvancedFilters((v) => !v)}
                  className="flex w-full items-center justify-between border-t border-[#E4ECE8] pt-3 text-xs font-semibold text-[#142B3D]"
                >
                  <span>{t.explore.moreFilters}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#718096] transition-transform ${
                      showAdvancedFilters ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {showAdvancedFilters && (
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-medium text-[#718096]">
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
                                ? 'border-[#142B3D] bg-[#142B3D] text-white'
                                : 'border-[#E4ECE8] bg-[#F6FAF8] text-[#142B3D]'
                            }`}
                          >
                            {dist === null ? t.explore.anyDistance : `≤ ${dist} km`}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-[#718096]">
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
                                ? 'border-[#142B3D] bg-[#142B3D] text-white'
                                : 'border-[#E4ECE8] bg-[#F6FAF8] text-[#142B3D]'
                            }`}
                          >
                            {price === null ? t.explore.anyPrice : `≤ ₹${price}`}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-[#718096]">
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
                                  ? 'border-[#16A36A] bg-[#E7F7EF] text-[#16A36A]'
                                  : 'border-[#E4ECE8] bg-[#F6FAF8] text-[#142B3D]'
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

              <div className="mt-6 flex items-center gap-3 border-t border-[#E4ECE8] pt-4">
                <button
                  type="button"
                  onClick={() => setFilters(DEFAULT_FILTERS)}
                  className="h-11 flex-1 rounded-xl border border-[#E4ECE8] text-xs font-semibold text-[#142B3D]"
                >
                  {t.explore.clearFilters}
                </button>
                <button
                  type="button"
                  onClick={() => setShowFiltersSheet(false)}
                  className="h-11 flex-[1.5] rounded-xl bg-[#16A36A] text-xs font-semibold text-white"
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

      {/* Directions Sheet */}
      {directionsStation && (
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
                <h3 className="text-base font-semibold text-[#142B3D]">
                  {t.station.directionsTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setDirectionsStation(null)}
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
                    {lang === 'hi' ? directionsStation.landmarkHi : directionsStation.landmarkEn}
                  </div>
                </div>
                <p className="text-xs text-[#718096]">
                  {lang === 'hi' ? directionsStation.addressHi : directionsStation.addressEn}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDirectionsStation(null)}
                className="mt-5 h-11 w-full rounded-xl bg-[#142B3D] text-xs font-semibold text-white"
              >
                {t.common.close}
              </button>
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
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#142B3D]/45 p-0 sm:items-center sm:p-4"
          >
            <div className="animate-sheet-up max-h-[80vh] w-full max-w-[440px] overflow-y-auto rounded-t-[24px] bg-white p-5 pb-safe sm:rounded-3xl">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E4ECE8] sm:hidden" />
              <div className="flex items-center justify-between border-b border-[#E4ECE8] pb-3">
                <h3 className="text-base font-semibold text-[#142B3D]">
                  {t.profile.notifications}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowNotifications(false)}
                  className="rounded-full p-1 text-[#718096]"
                  aria-label={t.common.close}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-3 space-y-2.5">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-xl border border-[#E4ECE8] bg-[#F6FAF8] p-3 text-xs"
                  >
                    <div className="flex justify-between gap-2 font-semibold text-[#142B3D]">
                      <span>{lang === 'hi' ? n.titleHi : n.titleEn}</span>
                      <span className="shrink-0 text-[10px] font-normal text-[#718096]">
                        {n.timeLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-[#718096]">{lang === 'hi' ? n.bodyHi : n.bodyEn}</p>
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
