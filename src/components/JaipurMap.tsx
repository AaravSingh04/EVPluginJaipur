import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { LocateFixed, Minus, Plus } from 'lucide-react';
import { ChargingStation, Language } from '../types';
import { Translations } from '../i18n/translations';
import { getAvailableBayCount, THEME_COLORS } from '../utils/stationHelpers';

interface JaipurMapProps {
  stations: ChargingStation[];
  selectedStationId: string | null;
  onSelectStation: (station: ChargingStation) => void;
  lang: Language;
  t: Translations;
}

const JAIPUR_CENTER: [number, number] = [26.895, 75.795];
const DEMO_USER_LOCATION: [number, number] = [26.911, 75.791];

function getMarkerPalette(station: ChargingStation) {
  switch (station.status) {
    case 'verified_available':
      return {
        bg: THEME_COLORS.forest,
        ring: 'rgba(36, 92, 67, 0.25)',
        text: '#FFFFFF',
      };
    case 'limited_predicted':
      return {
        bg: THEME_COLORS.amber,
        ring: 'rgba(229, 161, 59, 0.28)',
        text: THEME_COLORS.charcoal,
      };
    case 'occupied':
      return {
        bg: THEME_COLORS.red,
        ring: 'rgba(200, 63, 57, 0.24)',
        text: '#FFFFFF',
      };
    case 'offline':
      return {
        bg: THEME_COLORS.disabled,
        ring: 'rgba(162, 168, 162, 0.22)',
        text: '#FFFFFF',
      };
  }
}

export const JaipurMap: React.FC<JaipurMapProps> = ({
  stations,
  selectedStationId,
  onSelectStation,
  lang,
  t,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const onSelectRef = useRef(onSelectStation);
  onSelectRef.current = onSelectStation;

  // Initialize Leaflet Map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: JAIPUR_CENTER,
      zoom: 12,
      zoomControl: false,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 18,
      minZoom: 10,
    }).addTo(map);

    // Demo user location dot (C-Scheme)
    const userIcon = L.divIcon({
      className: '',
      html: `<div style="width:14px;height:14px;border-radius:9999px;background:${THEME_COLORS.charcoal};border:2.5px solid #FFFFFF;box-shadow:0 0 0 5px rgba(37,44,41,0.16);"></div>`,
      iconSize: [14, 14],
      iconAnchor: [7, 7],
    });
    L.marker(DEMO_USER_LOCATION, { icon: userIcon, interactive: false }).addTo(map);

    const layer = L.layerGroup().addTo(map);
    mapRef.current = map;
    markersLayerRef.current = layer;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Sync station markers & selected state
  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    stations.forEach((station) => {
      if (typeof station.lat !== 'number' || typeof station.lng !== 'number') return;

      const isSelected = station.id === selectedStationId;
      const style = getMarkerPalette(station);
      const freeCount =
        station.status === 'offline' || station.status === 'occupied'
          ? 0
          : getAvailableBayCount(station);

      const size = isSelected ? 32 : 26;
      const icon = L.divIcon({
        className: '',
        html: `<button type="button" aria-label="${
          lang === 'hi' ? station.nameHi : station.nameEn
        }" style="width:${size}px;height:${size}px;border-radius:9999px;background:${
          style.bg
        };color:${style.text};border:2px solid #FFFFFF;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:600;font-family:Inter,sans-serif;cursor:pointer;transition:transform 0.15s ease;box-shadow:${
          isSelected
            ? `0 0 0 5px ${style.ring}, 0 4px 10px rgba(37,44,41,0.18)`
            : '0 2px 6px rgba(37,44,41,0.16)'
        };">${freeCount}</button>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });

      const marker = L.marker([station.lat, station.lng], {
        icon,
        zIndexOffset: isSelected ? 500 : 0,
      });

      marker.on('click', () => {
        onSelectRef.current(station);
        map.panTo([station.lat!, station.lng!], { animate: true });
      });

      marker.addTo(layer);
    });
  }, [stations, selectedStationId, lang]);

  return (
    <div className="surface-shadow flex h-full w-full flex-col overflow-hidden rounded-2xl border border-[#E5E8E1] bg-white select-none">
      {/* Compact Semantic Legend Strip */}
      <div className="flex items-center justify-between gap-2 border-b border-[#E5E8E1] bg-white px-3.5 py-2 text-[11px] font-medium text-[#252C29]">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#245C43]" />
            <span>{t.explore.legendVerified}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#E5A13B]" />
            <span>{t.explore.legendPredicted}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#C83F39]" />
            <span>{t.explore.legendOccupied}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#A2A8A2]" />
            <span>{t.explore.legendOffline}</span>
          </span>
        </div>
        <span className="hidden text-[10px] text-[#777F78] sm:inline">
          {lang === 'hi' ? 'अनुमानित डेमो निर्देशांक' : 'Demo locality coords'}
        </span>
      </div>

      {/* Leaflet Map Canvas */}
      <div className="relative flex-1">
        <div ref={containerRef} className="h-full w-full" aria-label="Jaipur EV Charging Map" />

        {/* Clean Zoom & Recenter Controls */}
        <div className="absolute right-2.5 top-2.5 z-[400] flex flex-col gap-1">
          <button
            type="button"
            onClick={() => mapRef.current?.zoomIn()}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E5E8E1] bg-white/95 text-[#252C29] backdrop-blur-xs active:scale-95"
            aria-label="Zoom in"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => mapRef.current?.zoomOut()}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E5E8E1] bg-white/95 text-[#252C29] backdrop-blur-xs active:scale-95"
            aria-label="Zoom out"
          >
            <Minus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => mapRef.current?.setView(JAIPUR_CENTER, 12, { animate: true })}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E5E8E1] bg-white/95 text-[#245C43] backdrop-blur-xs active:scale-95"
            aria-label="Center on Jaipur"
          >
            <LocateFixed className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
