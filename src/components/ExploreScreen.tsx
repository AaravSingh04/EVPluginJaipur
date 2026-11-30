import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  Filter,
  List,
  Map as MapIcon,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import {
  AmenityKey,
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
  lang: Language;
  t: Translations;
  userMode: UserMode;
  onOpenStation: (station: ChargingStation) => void;
}

const DEFAULT_FILTERS: StationFilters = {
  maxDistanceKm: null,
  fastOnly: false,
  connector: 'all',
  maxPricePerKwh: null,
  availableOnly: false,
  open24h: false,
  amenities: [],
};

export const ExploreScreen: React.FC<ExploreScreenProps> = ({
  stations,
  lang,
  t,
  userMode,
  onOpenStation,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [filters, setFilters] = useState<StationFilters>(DEFAULT_FILTERS);
  const [showFiltersSheet, setShowFiltersSheet] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [selectedStationId, setSelectedStationId] = useState<string | null>(stations[0]?.id ?? null);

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
      if (filters.fastOnly && getMaxPowerKw(st) < 50) return false;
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
    if (filters.fastOnly) count++;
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

  return (
    <div className="animate-soft-fade flex flex-col gap-3">
      {/* Compact Greeting + Location Row */}
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium text-[#182630]">
          {userMode === 'fleet' ? t.explore.greetingFleet : t.explore.greetingPersonal}
        </p>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#E0F3E9] px-2.5 py-1 text-[11px] font-medium text-[#142C40]">
          <MapPin className="h-3 w-3 text-[#239B68]" />
          <span>{t.explore.currentLocation}</span>
        </span>
      </div>

      {/* Simple Search Bar + Compact Filter & Map/List Controls */}
      <div className="flex items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#718078]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.explore.searchPlaceholder}
            className="h-11 w-full rounded-[14px] border border-[#E5ECE7] bg-white pr-8 pl-9 text-sm text-[#182630] placeholder:text-[#718078] focus:border-[#142C40] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-1 text-[#718078]"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowFiltersSheet(true)}
          className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border transition-colors active:scale-95 ${
            activeFilterCount > 0
              ? 'border-[#142C40] bg-[#142C40] text-white'
              : 'border-[#E5ECE7] bg-white text-[#142C40]'
          }`}
          aria-label={t.explore.filters}
        >
          <Filter className="h-4 w-4" />
          {activeFilterCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#239B68] text-[10px] font-semibold text-white">
              {activeFilterCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setViewMode((m) => (m === 'map' ? 'list' : 'map'))}
          className="flex h-11 shrink-0 items-center gap-1.5 rounded-[14px] border border-[#E5ECE7] bg-white px-3 text-xs font-medium text-[#142C40] active:scale-95"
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

      {/* MAP VIEW (55-65% viewport focus + Compact Preview Sheet) */}
      {viewMode === 'map' ? (
        <div className="flex flex-col gap-3">
          <div className="h-[52vh] min-h-[300px] max-h-[430px] w-full">
            <JaipurMap
              stations={filteredStations}
              selectedStationId={activePreview?.id ?? null}
              onSelectStation={(st) => setSelectedStationId(st.id)}
              lang={lang}
              t={t}
            />
          </div>

          {/* Compact Selected Station Sheet Card */}
          {activePreview ? (
            <div
              key={activePreview.id}
              className="animate-sheet-up rounded-2xl border border-[#E5ECE7] bg-white p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-base font-semibold text-[#142C40]">
                    {lang === 'hi' ? activePreview.nameHi : activePreview.nameEn}
                  </h2>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#718078] tabular-nums">
                    <span>
                      {activePreview.distanceKm} {t.common.kmAway}
                    </span>
                    <span>•</span>
                    <span>
                      {getAvailableBayCount(activePreview)}/{activePreview.bays.length}{' '}
                      {lang === 'hi' ? 'चार्जर उपलब्ध' : 'chargers free'}
                    </span>
                    <span>•</span>
                    <span className="font-medium text-[#182630]">
                      ₹{getMinPricePerKwh(activePreview).toFixed(2)}
                      {t.common.perKwh}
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

              <button
                type="button"
                onClick={() => onOpenStation(activePreview)}
                className="mt-3 h-11 w-full rounded-[14px] bg-[#239B68] text-sm font-medium text-white transition-colors active:scale-[0.99] hover:bg-[#1E875A]"
              >
                {t.explore.viewStation}
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#E5ECE7] bg-white p-5 text-center">
              <p className="text-sm text-[#718078]">{t.explore.noStationsMatch}</p>
              <button
                type="button"
                onClick={() => {
                  setFilters(DEFAULT_FILTERS);
                  setSearchQuery('');
                }}
                className="mt-3 h-10 rounded-xl bg-[#142C40] px-4 text-xs font-medium text-white"
              >
                {t.explore.resetAndShowAll}
              </button>
            </div>
          )}
        </div>
      ) : (
        /* LIST VIEW */
        <div className="space-y-2.5 pb-4">
          {filteredStations.length === 0 ? (
            <div className="rounded-2xl border border-[#E5ECE7] bg-white p-8 text-center">
              <p className="text-sm text-[#718078]">{t.explore.noStationsMatch}</p>
              <button
                type="button"
                onClick={() => {
                  setFilters(DEFAULT_FILTERS);
                  setSearchQuery('');
                }}
                className="mt-3 h-10 rounded-xl bg-[#142C40] px-4 text-xs font-medium text-white"
              >
                {t.explore.resetAndShowAll}
              </button>
            </div>
          ) : (
            filteredStations.map((station) => {
              const badge = getStatusColor(station.status);
              const freeBays = getAvailableBayCount(station);
              return (
                <button
                  key={station.id}
                  type="button"
                  onClick={() => onOpenStation(station)}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#E5ECE7] bg-white p-4 text-left transition-colors active:scale-[0.99]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${badge.bg} ${badge.text}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
                        {renderStatusLabel(station)}
                      </span>
                      <span className="text-[11px] text-[#718078] tabular-nums">
                        {station.distanceKm} {t.common.kmAway}
                      </span>
                    </div>

                    <h3 className="mt-1.5 truncate text-sm font-semibold text-[#142C40]">
                      {lang === 'hi' ? station.nameHi : station.nameEn}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#718078] tabular-nums">
                      {freeBays}/{station.bays.length} {lang === 'hi' ? 'खाली' : 'free'} •{' '}
                      {getMaxPowerKw(station)} kW
                    </p>
                  </div>

                  <div className="shrink-0 text-right tabular-nums">
                    <div className="text-sm font-semibold text-[#142C40]">
                      ₹{getMinPricePerKwh(station).toFixed(2)}
                    </div>
                    <div className="text-[10px] text-[#718078]">{t.common.perKwh}</div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      )}

      {/* Bottom Sheet Filters (Essential first, More Filters progressive) */}
      {showFiltersSheet && (
        <Portal>
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t.explore.filters}
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#142C40]/45 p-0 sm:items-center sm:p-4"
          >
            <div className="animate-sheet-up max-h-[85vh] w-full max-w-[440px] overflow-y-auto rounded-t-[20px] bg-white p-5 pb-safe sm:rounded-2xl">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E5ECE7] sm:hidden" />
              <div className="flex items-center justify-between border-b border-[#E5ECE7] pb-3">
                <h2 className="text-base font-semibold text-[#142C40]">{t.explore.filters}</h2>
                <button
                  type="button"
                  onClick={() => setShowFiltersSheet(false)}
                  className="rounded-full p-1.5 text-[#718078] hover:bg-[#F5F8F6]"
                  aria-label={t.common.close}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Essential Filters */}
              <div className="mt-4 space-y-4">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setFilters((f) => ({ ...f, availableOnly: !f.availableOnly }))}
                    className={`h-9 rounded-xl border px-3 text-xs font-medium ${
                      filters.availableOnly
                        ? 'border-[#239B68] bg-[#E0F3E9] text-[#239B68]'
                        : 'border-[#E5ECE7] bg-white text-[#182630]'
                    }`}
                  >
                    {t.explore.filterAvailable}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilters((f) => ({ ...f, fastOnly: !f.fastOnly }))}
                    className={`h-9 rounded-xl border px-3 text-xs font-medium ${
                      filters.fastOnly
                        ? 'border-[#142C40] bg-[#142C40] text-white'
                        : 'border-[#E5ECE7] bg-white text-[#182630]'
                    }`}
                  >
                    {t.explore.filterFast}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilters((f) => ({ ...f, open24h: !f.open24h }))}
                    className={`h-9 rounded-xl border px-3 text-xs font-medium ${
                      filters.open24h
                        ? 'border-[#142C40] bg-[#142C40] text-white'
                        : 'border-[#E5ECE7] bg-white text-[#182630]'
                    }`}
                  >
                    {t.explore.filter24h}
                  </button>
                </div>

                {/* Optional Progressive "More Filters" */}
                <button
                  type="button"
                  onClick={() => setShowAdvancedFilters((v) => !v)}
                  className="flex w-full items-center justify-between border-t border-[#E5ECE7] pt-3 text-xs font-medium text-[#142C40]"
                >
                  <span>{t.explore.moreFilters}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#718078] transition-transform ${
                      showAdvancedFilters ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {showAdvancedFilters && (
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-medium text-[#718078]">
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
                                ? 'border-[#142C40] bg-[#142C40] text-white'
                                : 'border-[#E5ECE7] bg-[#F5F8F6] text-[#182630]'
                            }`}
                          >
                            {conn === 'all' ? t.explore.allConnectors : conn}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-[#718078]">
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
                                ? 'border-[#142C40] bg-[#142C40] text-white'
                                : 'border-[#E5ECE7] bg-[#F5F8F6] text-[#182630]'
                            }`}
                          >
                            {dist === null ? t.explore.anyDistance : `≤ ${dist} km`}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-[#718078]">
                        {t.explore.filterPrice}
                      </label>
                      <div className="mt-2 grid grid-cols-3 gap-2">
                        {[null, 17, 18.5].map((price) => (
                          <button
                            key={String(price)}
                            type="button"
                            onClick={() => setFilters((f) => ({ ...f, maxPricePerKwh: price }))}
                            className={`h-9 rounded-xl border text-xs font-medium tabular-nums ${
                              filters.maxPricePerKwh === price
                                ? 'border-[#142C40] bg-[#142C40] text-white'
                                : 'border-[#E5ECE7] bg-[#F5F8F6] text-[#182630]'
                            }`}
                          >
                            {price === null ? t.explore.anyPrice : `≤ ₹${price}`}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-[#718078]">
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
                                  ? 'border-[#239B68] bg-[#E0F3E9] text-[#239B68]'
                                  : 'border-[#E5ECE7] bg-[#F5F8F6] text-[#182630]'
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

              <div className="mt-6 flex items-center gap-3 border-t border-[#E5ECE7] pt-4">
                <button
                  type="button"
                  onClick={() => setFilters(DEFAULT_FILTERS)}
                  className="h-11 flex-1 rounded-[14px] border border-[#E5ECE7] text-xs font-medium text-[#182630]"
                >
                  {t.explore.clearFilters}
                </button>
                <button
                  type="button"
                  onClick={() => setShowFiltersSheet(false)}
                  className="h-11 flex-[1.5] rounded-[14px] bg-[#142C40] text-xs font-medium text-white"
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
    </div>
  );
};
