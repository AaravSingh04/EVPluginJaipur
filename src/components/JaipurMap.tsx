import React, { useState } from 'react';
import { LocateFixed, Minus, Plus, Zap } from 'lucide-react';
import { ChargingStation, Language } from '../types';
import { Translations } from '../i18n/translations';
import { getAvailableBayCount } from '../utils/stationHelpers';

interface JaipurMapProps {
  stations: ChargingStation[];
  selectedStationId: string | null;
  onSelectStation: (station: ChargingStation) => void;
  lang: Language;
  t: Translations;
}

export const JaipurMap: React.FC<JaipurMapProps> = ({
  stations,
  selectedStationId,
  onSelectStation,
  lang,
  t,
}) => {
  const [zoom, setZoom] = useState<number>(1);

  const getPinStyle = (station: ChargingStation) => {
    switch (station.status) {
      case 'verified_available':
        return {
          bg: '#16A36A',
          ring: 'rgba(22, 163, 106, 0.24)',
          text: '#FFFFFF',
        };
      case 'limited_predicted':
        return {
          bg: '#F2A43A',
          ring: 'rgba(242, 164, 58, 0.28)',
          text: '#142B3D',
        };
      case 'occupied':
        return {
          bg: '#E65353',
          ring: 'rgba(230, 83, 83, 0.22)',
          text: '#FFFFFF',
        };
      case 'offline':
        return {
          bg: '#718096',
          ring: 'rgba(113, 128, 150, 0.20)',
          text: '#FFFFFF',
        };
    }
  };

  return (
    <div className="card-shadow flex h-full w-full flex-col overflow-hidden rounded-2xl border border-[#E4ECE8] bg-white select-none">
      {/* Minimal Status Legend Strip */}
      <div className="flex items-center justify-between border-b border-[#E4ECE8] bg-white px-3.5 py-2.5 text-[11px] font-medium text-[#142B3D]">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#16A36A]" />
            <span>{t.explore.legendVerified}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F2A43A]" />
            <span>{t.explore.legendPredicted}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#E65353]" />
            <span>{t.explore.legendOccupied}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#718096]" />
            <span>{t.explore.legendOffline}</span>
          </span>
        </div>
        <span className="hidden text-[10px] text-[#718096] sm:inline">
          {t.common.illustrativeDemo}
        </span>
      </div>

      {/* Interactive Jaipur Vector Map */}
      <div className="relative flex-1 overflow-hidden bg-[#EDF2EE]">
        <div
          className="relative h-full w-full transition-transform duration-300 ease-out"
          style={{ transform: `scale(${zoom})`, transformOrigin: '50% 50%' }}
        >
          <svg
            viewBox="0 0 1000 800"
            preserveAspectRatio="xMidYMid slice"
            className="h-full w-full"
            aria-label="Jaipur EV Charging Map"
          >
            <rect width="1000" height="800" fill="#EDF2EE" />

            <g fill="#E3EAE5" opacity="0.72">
              <rect x="415" y="305" width="90" height="75" rx="8" />
              <rect x="545" y="185" width="110" height="80" rx="8" />
              <rect x="190" y="290" width="100" height="80" rx="8" />
              <rect x="530" y="485" width="135" height="95" rx="8" />
              <rect x="395" y="545" width="85" height="90" rx="8" />
            </g>

            {/* Central Park */}
            <rect x="465" y="370" width="70" height="58" rx="14" fill="#D5EBE0" />

            {/* Man Sagar Lake / Jal Mahal */}
            <path
              d="M685,100 Q750,85 770,128 Q755,165 695,155 Q668,135 685,100 Z"
              fill="#D4E4EA"
            />

            {/* Dravyavati River */}
            <path
              d="M 290,100 Q 335,340 315,520 T 415,785"
              fill="none"
              stroke="#D6E4E8"
              strokeWidth="10"
              strokeLinecap="round"
            />

            {/* Pink City Perimeter */}
            <rect
              x="548"
              y="182"
              width="105"
              height="78"
              rx="6"
              fill="none"
              stroke="#D9CFCB"
              strokeWidth="2.5"
              strokeDasharray="6 5"
            />

            {/* Major Arterials */}
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M 50,515 L 390,380 L 580,275 L 755,105" stroke="#FFFFFF" strokeWidth="14" />
              <path d="M 50,515 L 390,380 L 580,275 L 755,105" stroke="#D8DFDB" strokeWidth="2" />
              <path d="M 555,275 L 470,540 L 625,775" stroke="#FFFFFF" strokeWidth="13" />
              <path d="M 605,290 L 595,540 L 675,740" stroke="#FFFFFF" strokeWidth="11" />
              <path d="M 110,320 L 425,355" stroke="#FFFFFF" strokeWidth="9" />
              <path d="M 160,180 L 155,595 L 530,665 L 840,545" stroke="#FFFFFF" strokeWidth="10" />
            </g>

            {/* Minimal Subtle Watermark Labels */}
            <g
              fill="#718078"
              fontSize="12"
              fontWeight="500"
              fontFamily="Inter, Noto Sans Devanagari, sans-serif"
              opacity="0.65"
              letterSpacing="0.04em"
            >
              <text x="640" y="92" textAnchor="middle">
                {lang === 'hi' ? 'आमेर रोड' : 'AMER RD'}
              </text>
              <text x="562" y="226" textAnchor="middle">
                {lang === 'hi' ? 'परकोटा' : 'WALLED CITY'}
              </text>
              <text x="240" y="255" textAnchor="middle">
                {lang === 'hi' ? 'वैशाली नगर' : 'VAISHALI NAGAR'}
              </text>
              <text x="450" y="290" textAnchor="middle">
                {lang === 'hi' ? 'सी-स्कीम' : 'C-SCHEME'}
              </text>
              <text x="735" y="405" textAnchor="middle">
                {lang === 'hi' ? 'मालवीय नगर' : 'MALVIYA NAGAR'}
              </text>
              <text x="155" y="405" textAnchor="middle">
                {lang === 'hi' ? 'अजमेर रोड' : 'AJMER RD'}
              </text>
              <text x="385" y="655" textAnchor="middle">
                {lang === 'hi' ? 'टोंक रोड' : 'TONK RD'}
              </text>
              <text x="745" y="715" textAnchor="middle">
                {lang === 'hi' ? 'सीतापुरा' : 'SITAPURA'}
              </text>
            </g>
          </svg>

          {/* Current Location Dot */}
          <div
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: '34%', top: '53%' }}
          >
            <span className="absolute -inset-2.5 animate-ping rounded-full bg-[#142C40]/20" />
            <span className="relative flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-white bg-[#142C40]" />
          </div>

          {/* Station Pins */}
          {stations.map((station) => {
            const isSelected = station.id === selectedStationId;
            const style = getPinStyle(station);
            const freeCount = getAvailableBayCount(station);

            return (
              <button
                key={station.id}
                type="button"
                onClick={() => onSelectStation(station)}
                style={{ left: `${station.mapX}%`, top: `${station.mapY}%` }}
                className={`group absolute -translate-x-1/2 -translate-y-1/2 p-1.5 transition-transform duration-150 active:scale-95 focus:outline-none ${
                  isSelected ? 'z-20 scale-115' : 'z-10 hover:z-20 hover:scale-105'
                }`}
                aria-label={lang === 'hi' ? station.nameHi : station.nameEn}
              >
                <span
                  className="flex items-center gap-1 rounded-full border-2 border-white px-2.5 py-1 text-xs font-semibold tabular-nums shadow-xs transition-shadow"
                  style={{
                    backgroundColor: style.bg,
                    color: style.text,
                    boxShadow: isSelected
                      ? `0 0 0 5px ${style.ring}, 0 4px 10px rgba(20,44,64,0.16)`
                      : '0 2px 5px rgba(20,44,64,0.12)',
                  }}
                >
                  <Zap className="h-3 w-3 shrink-0" strokeWidth={2.2} />
                  <span>
                    {station.status === 'offline' || station.status === 'occupied' ? '0' : freeCount}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Location & Zoom Controls */}
        <div className="absolute right-2.5 bottom-2.5 z-20 flex flex-col gap-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.35, +(z + 0.15).toFixed(2)))}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5ECE7] bg-white/95 text-[#142C40] backdrop-blur-xs active:scale-95"
            aria-label="Zoom in"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.9, +(z - 0.15).toFixed(2)))}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5ECE7] bg-white/95 text-[#142C40] backdrop-blur-xs active:scale-95"
            aria-label="Zoom out"
          >
            <Minus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5ECE7] bg-white/95 text-[#142C40] backdrop-blur-xs active:scale-95"
            aria-label="Current location"
          >
            <LocateFixed className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
