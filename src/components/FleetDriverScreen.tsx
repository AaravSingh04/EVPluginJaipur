import React from 'react';
import {
  Building2,
  Car,
  CheckCircle2,
  Download,
  MapPin,
  QrCode,
  ShieldCheck,
  Snowflake,
  Umbrella,
  Zap,
} from 'lucide-react';
import {
  ChargingStation,
  Language,
  ReceiptRecord,
  UserProfile,
  Vehicle,
} from '../types';
import { Translations } from '../i18n/translations';
import { DEMO_FLEET_COMPANY, DRIVER_SEED_RECEIPTS } from '../data/fleetDemo';
import { getAvailableBayCount, getMaxPowerKw, localizeLabel } from '../utils/stationHelpers';
import { downloadReceiptPdf } from '../utils/pdfReceipt';

interface FleetDriverScreenProps {
  profile: UserProfile;
  stations: ChargingStation[];
  assignedVehicle: Vehicle | null;
  fleetVehicles: Vehicle[];
  receipts: ReceiptRecord[];
  lang: Language;
  t: Translations;
  onSelectVehicle: (vehicleId: string) => void;
  onTriggerQuickScan: () => void;
  onOpenStation: (station: ChargingStation) => void;
  onOpenExplore: () => void;
}

export const FleetDriverScreen: React.FC<FleetDriverScreenProps> = ({
  profile,
  stations,
  assignedVehicle,
  fleetVehicles,
  receipts,
  lang,
  t,
  onSelectVehicle,
  onTriggerQuickScan,
  onOpenStation,
  onOpenExplore,
}) => {
  const activeVehicle = assignedVehicle ?? fleetVehicles[0] ?? null;

  // Prioritize hubs with >= 60 kW fast chargers and fleet amenities
  const fleetHubs = [...stations]
    .filter((s) => s.status !== 'offline' && getMaxPowerKw(s) >= 50)
    .sort((a, b) => getMaxPowerKw(b) - getMaxPowerKw(a) || a.distanceKm - b.distanceKm)
    .slice(0, 4);

  const fleetReceipts = [
    ...receipts.filter((r) => r.mode === 'fleet_driver' || r.mode === 'fleet_manager'),
    ...DRIVER_SEED_RECEIPTS.filter(
      (seed) => !receipts.some((r) => r.transactionId === seed.transactionId)
    ),
  ];

  return (
    <div className="animate-soft-fade mx-auto max-w-4xl space-y-4 pb-6">
      {/* Driver Identity & Company Billing Status */}
      <section className="surface-shadow rounded-2xl border border-[#E5E8E1] bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#245C43] text-white">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base font-semibold text-[#252C29]">
                  {profile.fleetCompanyName}
                </h1>
                <span className="rounded-full bg-[#E8F1EA] px-2.5 py-0.5 text-[11px] font-semibold text-[#245C43]">
                  {lang === 'hi' ? 'फ्लीट ड्राइवर' : 'Fleet Driver'}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#777F78] tabular-nums">
                {profile.name} · {lang === 'hi' ? 'ड्राइवर ID' : 'Driver ID'}:{' '}
                <strong className="text-[#252C29]">{profile.fleetDriverId}</strong>
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#245C43]/25 bg-[#E8F1EA]/70 px-3 py-2 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-[#245C43]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>
                {lang === 'hi' ? 'कंपनी बिलिंग सक्रिय' : 'Company Billing Active'}
              </span>
            </div>
            <div className="mt-0.5 text-[11px] text-[#777F78]">
              {DEMO_FLEET_COMPANY.accountId} ·{' '}
              {lang === 'hi' ? 'कोई व्यक्तिगत वॉलेट आवश्यक नहीं' : 'No personal wallet needed'}
            </div>
          </div>
        </div>

        {/* Prominent Scan & Charge Shortcut + Billing Policy Note */}
        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={onTriggerQuickScan}
            className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#245C43] px-4 text-sm font-semibold text-white transition-colors active:scale-[0.99] hover:bg-[#3A7959]"
          >
            <QrCode className="h-4.5 w-4.5" />
            <span>
              {lang === 'hi'
                ? 'स्कैन करें और कंपनी बिल से चार्ज करें'
                : 'Scan & Charge (Company Billed)'}
            </span>
          </button>
          <button
            type="button"
            onClick={onOpenExplore}
            className="inline-flex h-12 items-center justify-center gap-1.5 rounded-xl border border-[#E5E8E1] bg-[#F5F5EF] px-4 text-xs font-semibold text-[#252C29] hover:bg-[#E8F1EA]"
          >
            <MapPin className="h-4 w-4 text-[#245C43]" />
            <span>{lang === 'hi' ? 'सभी जयपुर हब देखें' : 'All Jaipur Hubs'}</span>
          </button>
        </div>

        <div className="mt-3 flex items-center gap-2 text-[11px] text-[#777F78]">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#245C43]" />
          <span>
            {profile.allowPersonalPaymentFallback
              ? lang === 'hi'
                ? 'कंपनी बिलिंग डिफ़ॉल्ट है; आपात स्थिति में व्यक्तिगत UPI/कार्ड की अनुमति है।'
                : 'Company billing is default; personal UPI/card fallback is permitted by fleet policy.'
              : lang === 'hi'
                ? 'केवल कंपनी बिलिंग सक्रिय है (व्यक्तिगत UPI/कार्ड की आवश्यकता नहीं)।'
                : 'Company-only billing is active (personal wallet or card not required).'}
          </span>
        </div>
      </section>

      {/* Assigned Vehicle Card */}
      <section className="surface-shadow rounded-2xl border border-[#E5E8E1] bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F5F5EF] text-[#245C43]">
              <Car className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="text-[11px] text-[#777F78]">
                {lang === 'hi' ? 'आवंटित कंपनी वाहन' : 'Assigned Fleet Vehicle'}
              </div>
              <div className="text-sm font-semibold text-[#252C29]">
                {activeVehicle ? activeVehicle.name : 'BYD e6 (Cab Fleet)'} · RJ-14-EV-4821
              </div>
            </div>
          </div>

          {activeVehicle && (
            <div className="flex items-center gap-2 text-xs text-[#777F78] tabular-nums">
              <span className="rounded-lg bg-[#E8F1EA] px-2 py-1 font-medium text-[#245C43]">
                {activeVehicle.connector}
              </span>
              <span>{activeVehicle.batteryCapacityKwh} kWh</span>
              <span>·</span>
              <span>{activeVehicle.maxDcKw} kW max</span>
            </div>
          )}
        </div>

        {fleetVehicles.length > 1 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#E5E8E1] pt-3">
            <span className="text-[11px] text-[#777F78]">
              {lang === 'hi' ? 'वाहन बदलें:' : 'Switch shift vehicle:'}
            </span>
            {fleetVehicles.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => onSelectVehicle(v.id)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  activeVehicle?.id === v.id
                    ? 'bg-[#245C43] text-white'
                    : 'bg-[#F5F5EF] text-[#252C29]'
                }`}
              >
                {v.model} ({v.connector})
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Suitable High-Power Fleet Hubs */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-sm font-semibold text-[#252C29]">
            {lang === 'hi'
              ? 'उपयुक्त हाई-पावर फ्लीट हब (डेमो)'
              : 'High-Power Fleet Hubs (Demo)'}
          </h2>
          <span className="text-[11px] text-[#777F78]">
            {lang === 'hi' ? '50–120 kW · छाया व सुविधाएं' : '50–120 kW · Shade & Amenities'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {fleetHubs.map((st) => {
            const free = getAvailableBayCount(st);
            const maxKw = getMaxPowerKw(st);
            return (
              <div
                key={st.id}
                className="surface-shadow flex flex-col justify-between rounded-2xl border border-[#E5E8E1] bg-white p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-[#252C29]">
                        {lang === 'hi' ? st.nameHi : st.nameEn}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#777F78] tabular-nums">
                        {lang === 'hi' ? st.areaHi : st.areaEn} · {st.distanceKm} {t.common.kmAway}
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#E8F1EA] px-2 py-0.5 text-[11px] font-semibold text-[#245C43] tabular-nums">
                      <Zap className="h-3 w-3" />
                      {maxKw} kW
                    </span>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#777F78]">
                    <span className="font-medium text-[#245C43]">
                      {free}/{st.bays.length} {lang === 'hi' ? 'खाली' : 'free'}
                    </span>
                    {st.amenities.includes('shade') && (
                      <span className="inline-flex items-center gap-0.5 rounded-md bg-[#E8F1EA]/70 px-1.5 py-0.5 text-[#245C43]">
                        <Umbrella className="h-2.5 w-2.5" />
                        {t.amenities.shade}
                      </span>
                    )}
                    {st.amenities.includes('ac_lounge') && (
                      <span className="inline-flex items-center gap-0.5 rounded-md bg-[#F5F5EF] px-1.5 py-0.5 text-[#252C29]">
                        <Snowflake className="h-2.5 w-2.5" />
                        {t.amenities.ac_lounge}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenStation(st)}
                  className="mt-3 h-9 w-full rounded-xl bg-[#245C43] text-xs font-medium text-white hover:bg-[#3A7959]"
                >
                  {t.explore.viewStation}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Driver & Vehicle Charging History (Company-Billed Receipts) */}
      <section className="surface-shadow overflow-hidden rounded-2xl border border-[#E5E8E1] bg-white">
        <div className="flex items-center justify-between border-b border-[#E5E8E1] px-4 py-3">
          <div>
            <h2 className="text-sm font-semibold text-[#252C29]">
              {lang === 'hi'
                ? 'ड्राइवर और वाहन चार्जिंग इतिहास'
                : 'Driver & Vehicle Charging History'}
            </h2>
            <p className="text-[11px] text-[#777F78]">
              {lang === 'hi'
                ? `${profile.fleetDriverId} · कंपनी-बिल की गई रसीदें (डेमो)`
                : `${profile.fleetDriverId} · Company-billed receipts (demo)`}
            </p>
          </div>
        </div>

        <div className="divide-y divide-[#E5E8E1]">
          {fleetReceipts.map((rec) => (
            <div key={rec.id} className="flex items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <div className="text-sm font-medium text-[#252C29]">
                  {lang === 'hi' ? rec.stationNameHi : rec.stationNameEn}
                </div>
                <div className="mt-0.5 text-xs text-[#777F78]">
                  {localizeLabel(rec.dateLabel, lang)} · {rec.vehicleName} ·{' '}
                  {rec.energyKwh.toFixed(1)} kWh
                </div>
                <div className="mt-0.5 text-[11px] font-medium text-[#245C43]">
                  {lang === 'hi' ? rec.paymentMethodHi : rec.paymentMethodEn} · {rec.transactionId}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2 tabular-nums">
                <span className="text-sm font-semibold text-[#252C29]">
                  ₹{rec.totalPaidInr.toFixed(2)}
                </span>
                <button
                  type="button"
                  onClick={() => downloadReceiptPdf(rec, profile)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E8F1EA] text-[#245C43]"
                  aria-label={t.charging.downloadReceipt}
                >
                  <Download className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
