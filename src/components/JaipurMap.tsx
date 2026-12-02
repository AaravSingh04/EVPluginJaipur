import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { LocateFixed, MapPin, Minus, Plus, WifiOff } from 'lucide-react';
import { ChargingStation, Language, NetworkMode } from '../types';
import { Translations } from '../i18n/translations';
import { getAvailableBayCount, THEME_COLORS } from '../utils/stationHelpers';

export interface JaipurLocality {
  id: string;
  labelEn: string;
  labelHi: string;
  lat: number;
  lng: number;
}

export const JAIPUR_LOCALITIES: JaipurLocality[] = [
  { id: 'cscheme', labelEn: 'C-Scheme', labelHi: 'सी-स्कीम', lat: 26.911, lng: 75.791 },
  { id: 'vaishali', labelEn: 'Vaishali Nagar', labelHi: 'वैशाली नगर', lat: 26.9116, lng: 75.7445 },
  { id: 'malviya', labelEn: 'Malviya Nagar / WTP', labelHi: 'मालवीय नगर / WTP', lat: 26.8548, lng: 75.806 },
  { id: 'mansarovar', labelEn: 'Mansarovar', labelHi: 'मानसरोवर', lat: 26.8794, lng: 75.7495 },
  { id: 'sitapura', labelEn: 'Sitapura', labelHi: 'सीतापुरा', lat: 26.7834, lng: 75.8292 },
  { id: 'amer', labelEn: 'Amer Road', labelHi: 'आमेर रोड', lat: 26.9535, lng: 75.8467 },
];

interface JaipurMapProps {
  stations: ChargingStation[];
  selectedStationId: string | null;
  onSelectStation: (station: ChargingStation) => void;
  networkMode: NetworkMode;
  selectedLocalityId: string;
  onChangeLocality: (localityId: string) => void;
  onFallbackToList?: () => void;
  lang: Language;
  t: Translations;
}

const JAIPUR_CENTER: [number, number] = [26.895, 75.795];

function getMarkerPalette(station: ChargingStation) {
  switch (station.status) {
    case 'verified_available':
      return {
        bg: THEME_COLORS.forest,
        ring: 'rgba(36, 92, 67, 0.25)',
        text: '#FFFFFF',
        dashed: false,
      };
    case 'limited_predicted':
      return {
        bg: THEME_COLORS.amber,
        ring: 'rgba(229, 161, 59, 0.28)',
        text: THEME_COLORS.charcoal,
        dashed: true,
      };
    case 'occupied':
      return {
        bg: THEME_COLORS.red,
        ring: 'rgba(200, 63, 57, 0.24)',
        text: '#FFFFFF',
        dashed: false,
      };
    case 'offline':
      return {
        bg: THEME_COLORS.disabled,
        ring: 'rgba(162, 168, 162, 0.22)',
        text: '#FFFFFF',
        dashed: false,
      };
  }
}

export const JaipurMap: React.FC<JaipurMapProps> = ({
  stations,
  selectedStationId,
  onSelectStation,
  networkMode,
  selectedLocalityId,
  onChangeLocality,
  onFallbackToList,
  lang,
  t,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const userLayerRef = useRef<L.LayerGroup | null>(null);
  const onSelectRef = useRef(onSelectStation);
  onSelectRef.current = onSelectStation;

  const [geoStatus, setGeoStatus] = useState<'idle' | 'granted' | 'denied' | 'unavailable'>('idle');
  const [liveCoords, setLiveCoords] = useState<[number, number] | null>(null);
  const [tileError, setTileError] = useState(false);

  const selectedLocality =
    JAIPUR_LOCALITIES.find((l) => l.id === selectedLocalityId) ?? JAIPUR_LOCALITIES[0];

  const isMapOffline = networkMode === 'offline' || tileError;

  // Initialize Leaflet Map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: JAIPUR_CENTER,
      zoom: 12,
      zoomControl: false,
      attributionControl: true,
    });

    const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 18,
      minZoom: 10,
    });

    let errorCount = 0;
    tileLayer.on('tileerror', () => {
      errorCount += 1;
      if (errorCount >= 3) {
        setTileError(true);
      }
    });
    tileLayer.on('tileload', () => {
      errorCount = 0;
      setTileError(false);
    });
    tileLayer.addTo(map);

    const userLayer = L.layerGroup().addTo(map);
    const layer = L.layerGroup().addTo(map);
    mapRef.current = map;
    markersLayerRef.current = layer;
    userLayerRef.current = userLayer;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      userLayerRef.current = null;
    };
  }, []);

  // Only render a GPS marker when browser geolocation permission was actually granted
  useEffect(() => {
    const map = mapRef.current;
    const userLayer = userLayerRef.current;
    if (!map || !userLayer) return;

    userLayer.clearLayers();
    if (geoStatus === 'granted' && liveCoords) {
      const gpsIcon = L.divIcon({
        className: '',
        html: `<div title="Your GPS location" style="width:14px;height:14px;border-radius:9999px;background:#245C43;border:2.5px solid #FFFFFF;box-shadow:0 0 0 6px rgba(36,92,67,0.22);"></div>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      });
      L.marker(liveCoords, { icon: gpsIcon, interactive: false }).addTo(userLayer);
    }
  }, [geoStatus, liveCoords]);

  // Pan map when manual locality changes (if GPS not active)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || geoStatus === 'granted') return;
    map.setView([selectedLocality.lat, selectedLocality.lng], 12, { animate: true });
  }, [selectedLocality, geoStatus]);

  const handleRequestLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoStatus('unavailable');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setLiveCoords(coords);
        setGeoStatus('granted');
        mapRef.current?.setView(coords, 13, { animate: true });
      },
      () => {
        setGeoStatus('denied');
        setLiveCoords(null);
      },
      { enableHighAccuracy: false, timeout: 5000 }
    );
  };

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
      const borderStyle = style.dashed ? '2px dashed #252C29' : '2px solid #FFFFFF';
      const icon = L.divIcon({
        className: '',
        html: `<button type="button" aria-label="${
          lang === 'hi' ? station.nameHi : station.nameEn
        }" style="width:${size}px;height:${size}px;border-radius:9999px;background:${
          style.bg
        };color:${style.text};border:${borderStyle};display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:600;font-family:Inter,sans-serif;cursor:pointer;transition:transform 0.15s ease;box-shadow:${
          isSelected
            ? `0 0 0 5px ${style.ring}, 0 4px 10px rgba(37,44,41,0.18)`
            : '0 2px 6px rgba(37,44,41,0.16)'
        };">${style.dashed ? `~${freeCount}` : freeCount}</button>`,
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
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E8E1] bg-white px-3.5 py-2 text-[11px] font-medium text-[#252C29]">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#245C43]" />
            <span>{t.explore.legendVerified}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full border border-dashed border-[#252C29] bg-[#E5A13B]" />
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
        <span className="text-[10px] text-[#777F78]">
          {lang === 'hi'
            ? `${stations.length} सैंपल डेमो हब · डेमो निर्देशांक`
            : `${stations.length} sample demo hubs · Demo coords`}
        </span>
      </div>

      {/* Locality / Geolocation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E8E1] bg-[#F5F5EF]/70 px-3 py-1.5 text-[11px]">
        <div className="flex items-center gap-1.5 text-[#252C29]">
          <MapPin className="h-3.5 w-3.5 text-[#245C43]" />
          {geoStatus === 'granted' ? (
            <span className="font-medium text-[#245C43]">
              {lang === 'hi' ? 'ब्राउज़र GPS स्थान सक्रिय' : 'Browser GPS location active'}
            </span>
          ) : (
            <label className="flex items-center gap-1.5">
              <span className="text-[#777F78]">
                {lang === 'hi' ? 'डेमो क्षेत्र:' : 'Demo locality:'}
              </span>
              <select
                value={selectedLocalityId}
                onChange={(e) => onChangeLocality(e.target.value)}
                className="rounded-lg border border-[#E5E8E1] bg-white px-2 py-0.5 text-[11px] font-medium text-[#252C29]"
                aria-label={lang === 'hi' ? 'जयपुर क्षेत्र चुनें' : 'Select Jaipur locality'}
              >
                {JAIPUR_LOCALITIES.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {lang === 'hi' ? loc.labelHi : loc.labelEn}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        <button
          type="button"
          onClick={handleRequestLocation}
          className="inline-flex items-center gap-1 rounded-lg border border-[#E5E8E1] bg-white px-2 py-0.5 text-[11px] font-medium text-[#245C43] hover:bg-[#E8F1EA]"
        >
          <LocateFixed className="h-3 w-3" />
          <span>
            {geoStatus === 'granted'
              ? lang === 'hi'
                ? 'GPS रीफ़्रेश'
                : 'Refresh GPS'
              : lang === 'hi'
                ? 'मेरा स्थान उपयोग करें'
                : 'Use my location'}
          </span>
        </button>
      </div>

      {/* Leaflet Map Canvas or Offline Fallback */}
      <div className="relative flex-1">
        <div ref={containerRef} className="h-full w-full" aria-label="Jaipur EV Charging Map" />

        {isMapOffline && (
          <div className="absolute inset-0 z-[410] flex flex-col items-center justify-center bg-[#F5F5EF]/95 p-5 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E5A13B]/15 text-[#9B6612]">
              <WifiOff className="h-5 w-5" />
            </div>
            <h3 className="mt-2.5 text-sm font-semibold text-[#252C29]">
              {lang === 'hi'
                ? 'ऑफलाइन होने के कारण मैप टाइल उपलब्ध नहीं हैं'
                : 'Map tiles unavailable offline'}
            </h3>
            <p className="mt-1 max-w-xs text-xs text-[#777F78]">
              {lang === 'hi'
                ? `आप नीचे दी गई स्टेशन सूची में सभी ${stations.length} डेमो हब और ऑफलाइन चार्जर कोड देख सकते हैं।`
                : `View all ${stations.length} sample hubs, bay details, and cached charger codes in the station list.`}
            </p>
            {onFallbackToList && (
              <button
                type="button"
                onClick={onFallbackToList}
                className="mt-3 h-9 rounded-xl bg-[#245C43] px-4 text-xs font-medium text-white"
              >
                {lang === 'hi' ? 'स्टेशन सूची पर जाएं' : 'Jump to station list'}
              </button>
            )}
          </div>
        )}

        {/* Clean Zoom & Recenter Controls */}
        {!isMapOffline && (
          <div className="absolute top-2.5 right-2.5 z-[400] flex flex-col gap-1">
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
              onClick={() => {
                if (geoStatus === 'granted' && liveCoords) {
                  mapRef.current?.setView(liveCoords, 13, { animate: true });
                } else {
                  mapRef.current?.setView(JAIPUR_CENTER, 12, { animate: true });
                }
              }}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E5E8E1] bg-white/95 text-[#245C43] backdrop-blur-xs active:scale-95"
              aria-label="Center on Jaipur"
            >
              <LocateFixed className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
