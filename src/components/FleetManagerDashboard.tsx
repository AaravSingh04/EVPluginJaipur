import React, { useState } from 'react';
import {
  Activity,
  Building2,
  Car,
  ChevronRight,
  Download,
  FileText,
  Info,
  MapPin,
  Receipt,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { ActiveSession, Language, ReceiptRecord, UserProfile } from '../types';
import {
  DEMO_FLEET_COMPANY,
  DEMO_FLEET_DRIVERS,
  DEMO_FLEET_INVOICES,
  DEMO_FLEET_STATION_USAGE,
  DEMO_FLEET_TRANSACTIONS,
  DEMO_FLEET_VEHICLES,
  FleetDriverSummary,
} from '../data/fleetDemo';
import { downloadFleetInvoicePdf } from '../utils/pdfReceipt';
import { Portal } from './Portal';

interface FleetManagerDashboardProps {
  profile: UserProfile;
  liveSession: ActiveSession | null;
  sessionReceipts: ReceiptRecord[];
  lang: Language;
  onTogglePersonalFallback: (allowed: boolean) => void;
  onOpenExplore: () => void;
}

export const FleetManagerDashboard: React.FC<FleetManagerDashboardProps> = ({
  profile,
  liveSession,
  sessionReceipts,
  lang,
  onTogglePersonalFallback,
  onOpenExplore,
}) => {
  const [selectedDriver, setSelectedDriver] = useState<FleetDriverSummary | null>(null);
  const [activeSection, setActiveSection] = useState<
    'overview' | 'drivers' | 'vehicles' | 'invoices'
  >('overview');

  const fleetSessionReceipts = sessionReceipts.filter(
    (r) => r.mode === 'fleet_driver' || r.mode === 'fleet_manager'
  );

  const extraEnergy = fleetSessionReceipts.reduce((sum, r) => sum + r.energyKwh, 0);
  const extraSpend = fleetSessionReceipts.reduce((sum, r) => sum + r.totalPaidInr, 0);

  const totalEnergyKwh = +(
    DEMO_FLEET_DRIVERS.reduce((sum, d) => sum + d.energyKwhThisMonth, 0) + extraEnergy
  ).toFixed(1);
  const totalSpendInr = +(
    DEMO_FLEET_DRIVERS.reduce((sum, d) => sum + d.spendInrThisMonth, 0) + extraSpend
  ).toFixed(2);
  const activeSessionsCount =
    DEMO_FLEET_DRIVERS.filter((d) => d.status === 'charging_now').length +
    (liveSession && liveSession.status === 'charging' ? 1 : 0);

  const driverTransactions = (driverId: string) =>
    DEMO_FLEET_TRANSACTIONS.filter((tx) => tx.driverId === driverId);

  return (
    <div className="animate-soft-fade mx-auto max-w-6xl space-y-5 pb-6">
      {/* Demo Fleet Data Disclosure Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#245C43]/25 bg-[#E8F1EA]/70 px-4 py-3 text-xs text-[#245C43]">
        <div className="flex items-center gap-2">
          <Info className="h-4 w-4 shrink-0" />
          <span>
            <strong>
              {lang === 'hi' ? 'डेमो फ्लीट डेटा:' : 'Demo Fleet Data:'}
            </strong>{' '}
            {lang === 'hi'
              ? `${DEMO_FLEET_COMPANY.name} के लिए उदाहरणात्मक प्रदर्शन डेटा — यह वास्तविक कंपनी वित्तीय रिकॉर्ड नहीं है।`
              : `Illustrative sample data for ${DEMO_FLEET_COMPANY.name} — not actual company financial records.`}
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenExplore}
          className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#245C43] px-3 text-[11px] font-medium text-white"
        >
          <MapPin className="h-3 w-3" />
          <span>{lang === 'hi' ? 'जयपुर नेटवर्क मैप' : 'Jaipur Hub Map'}</span>
        </button>
      </div>

      {/* Header & Corporate Policy Control */}
      <div className="surface-shadow flex flex-col justify-between gap-4 rounded-2xl border border-[#E5E8E1] bg-white p-5 md:flex-row md:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#245C43] text-white">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-[#252C29]">
              {profile.fleetCompanyName} —{' '}
              {lang === 'hi' ? 'फ्लीट मैनेजर डैशबोर्ड' : 'Fleet Manager Dashboard'}
            </h1>
            <p className="text-xs text-[#777F78]">
              {DEMO_FLEET_COMPANY.accountId} ·{' '}
              {lang === 'hi' ? DEMO_FLEET_COMPANY.billingCycleHi : DEMO_FLEET_COMPANY.billingCycleEn}
            </p>
          </div>
        </div>

        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#E5E8E1] bg-[#F5F5EF] px-3.5 py-2.5 text-xs md:justify-start">
          <div>
            <div className="font-semibold text-[#252C29]">
              {lang === 'hi'
                ? 'ड्राइवर व्यक्तिगत UPI/कार्ड फ़ॉलबैक'
                : 'Driver Personal UPI/Card Fallback'}
            </div>
            <div className="text-[10px] text-[#777F78]">
              {lang === 'hi'
                ? 'बंद होने पर केवल कंपनी बिलिंग उपलब्ध'
                : 'When off, drivers use company billing only'}
            </div>
          </div>
          <input
            type="checkbox"
            checked={profile.allowPersonalPaymentFallback}
            onChange={(e) => onTogglePersonalFallback(e.target.checked)}
            className="h-4 w-4 accent-[#245C43]"
          />
        </label>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="surface-shadow rounded-2xl border border-[#E5E8E1] bg-white p-4">
          <div className="flex items-center justify-between text-xs text-[#777F78]">
            <span>{lang === 'hi' ? 'पंजीकृत ड्राइवर व वाहन' : 'Drivers & Vehicles'}</span>
            <Users className="h-4 w-4 text-[#245C43]" />
          </div>
          <div className="mt-2 text-2xl font-semibold text-[#252C29] tabular-nums">
            {DEMO_FLEET_DRIVERS.length} / {DEMO_FLEET_VEHICLES.length}
          </div>
          <div className="mt-0.5 text-[11px] text-[#777F78]">
            {lang === 'hi' ? '4 ड्राइवर · 4 सक्रिय EV' : '4 drivers · 4 active EVs'}
          </div>
        </div>

        <div className="surface-shadow rounded-2xl border border-[#E5E8E1] bg-white p-4">
          <div className="flex items-center justify-between text-xs text-[#777F78]">
            <span>{lang === 'hi' ? 'सक्रिय चार्जिंग सत्र' : 'Active Sessions'}</span>
            <Activity className="h-4 w-4 text-[#245C43]" />
          </div>
          <div className="mt-2 text-2xl font-semibold text-[#245C43] tabular-nums">
            {activeSessionsCount}
          </div>
          <div className="mt-0.5 text-[11px] text-[#777F78]">
            {lang === 'hi' ? 'जयपुर हब पर लाइव (डेमो)' : 'Live at Jaipur hubs (demo)'}
          </div>
        </div>

        <div className="surface-shadow rounded-2xl border border-[#E5E8E1] bg-white p-4">
          <div className="flex items-center justify-between text-xs text-[#777F78]">
            <span>{lang === 'hi' ? 'कुल ऊर्जा खपत' : 'Total Energy Consumed'}</span>
            <Zap className="h-4 w-4 text-[#245C43]" />
          </div>
          <div className="mt-2 text-2xl font-semibold text-[#252C29] tabular-nums">
            {totalEnergyKwh.toLocaleString()} kWh
          </div>
          <div className="mt-0.5 text-[11px] text-[#777F78]">
            {lang === 'hi' ? 'माह-दर-माह डेमो योग' : 'Month-to-date demo total'}
          </div>
        </div>

        <div className="surface-shadow rounded-2xl border border-[#E5E8E1] bg-white p-4">
          <div className="flex items-center justify-between text-xs text-[#777F78]">
            <span>{lang === 'hi' ? 'कुल चार्जिंग व्यय' : 'Overall Expenditure'}</span>
            <Receipt className="h-4 w-4 text-[#245C43]" />
          </div>
          <div className="mt-2 text-2xl font-semibold text-[#252C29] tabular-nums">
            ₹{totalSpendInr.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="mt-0.5 text-[11px] text-[#777F78]">
            {lang === 'hi' ? '5% GST सहित (डेमो)' : 'Incl. 5% demo GST'}
          </div>
        </div>
      </div>

      {/* Section Switcher */}
      <div className="flex flex-wrap gap-1.5 rounded-xl bg-[#E5E8E1]/65 p-1">
        {(
          [
            { id: 'overview', labelEn: 'Overview & Hubs', labelHi: 'सारांश व हब' },
            { id: 'drivers', labelEn: 'Driver Activity', labelHi: 'ड्राइवर गतिविधि' },
            { id: 'vehicles', labelEn: 'Vehicle Usage', labelHi: 'वाहन उपयोग' },
            { id: 'invoices', labelEn: 'Billing & Invoices', labelHi: 'बिलिंग व चालान' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveSection(tab.id)}
            className={`h-9 flex-1 rounded-lg px-3 text-xs font-medium transition-colors ${
              activeSection === tab.id
                ? 'bg-white text-[#252C29] shadow-2xs'
                : 'text-[#777F78] hover:text-[#252C29]'
            }`}
          >
            {lang === 'hi' ? tab.labelHi : tab.labelEn}
          </button>
        ))}
      </div>

      {/* OVERVIEW: Station Usage + Recent Transactions */}
      {activeSection === 'overview' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Charging Station Usage */}
          <section className="surface-shadow overflow-hidden rounded-2xl border border-[#E5E8E1] bg-white lg:col-span-5">
            <div className="border-b border-[#E5E8E1] px-4 py-3">
              <h2 className="text-sm font-semibold text-[#252C29]">
                {lang === 'hi' ? 'चार्जिंग स्टेशन उपयोग' : 'Charging Station Usage'}
              </h2>
            </div>
            <div className="divide-y divide-[#E5E8E1]">
              {DEMO_FLEET_STATION_USAGE.map((st) => (
                <div key={st.stationId} className="flex items-center justify-between gap-2 p-4 text-xs">
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-[#252C29]">
                      {lang === 'hi' ? st.stationNameHi : st.stationNameEn}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#777F78] tabular-nums">
                      {st.sessionsCount} {lang === 'hi' ? 'सत्र' : 'sessions'} ·{' '}
                      {st.energyKwh.toFixed(1)} kWh
                    </div>
                  </div>
                  <div className="shrink-0 font-semibold text-[#245C43] tabular-nums">
                    ₹{st.spendInr.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Recent Fleet Transactions */}
          <section className="surface-shadow overflow-hidden rounded-2xl border border-[#E5E8E1] bg-white lg:col-span-7">
            <div className="border-b border-[#E5E8E1] px-4 py-3">
              <h2 className="text-sm font-semibold text-[#252C29]">
                {lang === 'hi' ? 'हालिया फ्लीट लेनदेन (डेमो)' : 'Recent Fleet Transactions (Demo)'}
              </h2>
            </div>
            <div className="divide-y divide-[#E5E8E1]">
              {DEMO_FLEET_TRANSACTIONS.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between gap-3 p-4 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#252C29]">
                      {tx.driverName} ({tx.driverId}) · {tx.vehicleRegNo}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#777F78]">
                      {lang === 'hi' ? tx.stationNameHi : tx.stationNameEn} · {tx.bayLabel}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#777F78] tabular-nums">
                      {tx.dateLabel} · {tx.energyKwh} kWh · {tx.durationMinutes}m ·{' '}
                      {tx.transactionId}
                    </div>
                  </div>
                  <div className="shrink-0 text-right tabular-nums">
                    <div className="text-sm font-semibold text-[#252C29]">
                      ₹{tx.totalInr.toFixed(2)}
                    </div>
                    <div className="text-[10px] text-[#245C43]">
                      {lang === 'hi' ? 'कंपनी बिल' : 'Company Billed'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* DRIVER-WISE CHARGING ACTIVITY */}
      {activeSection === 'drivers' && (
        <section className="surface-shadow overflow-hidden rounded-2xl border border-[#E5E8E1] bg-white">
          <div className="border-b border-[#E5E8E1] px-4 py-3">
            <h2 className="text-sm font-semibold text-[#252C29]">
              {lang === 'hi'
                ? 'ड्राइवर-वार चार्जिंग गतिविधि (विवरण के लिए क्लिक करें)'
                : 'Driver-Wise Charging Activity (Select a driver for sessions)'}
            </h2>
          </div>
          <div className="divide-y divide-[#E5E8E1]">
            {DEMO_FLEET_DRIVERS.map((drv) => (
              <button
                key={drv.driverId}
                type="button"
                onClick={() => setSelectedDriver(drv)}
                className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-[#F5F5EF]/60"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-[#252C29]">{drv.name}</span>
                    <span className="rounded-md bg-[#F5F5EF] px-2 py-0.5 text-[11px] font-medium text-[#777F78] tabular-nums">
                      {drv.driverId}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        drv.status === 'charging_now'
                          ? 'bg-[#E8F1EA] text-[#245C43]'
                          : drv.status === 'on_duty'
                            ? 'bg-[#252C29]/8 text-[#252C29]'
                            : 'bg-[#F5F5EF] text-[#777F78]'
                      }`}
                    >
                      {drv.status === 'charging_now'
                        ? lang === 'hi'
                          ? `चार्जिंग (${drv.activeSocPct}%)`
                          : `Charging (${drv.activeSocPct}%)`
                        : drv.status === 'on_duty'
                          ? lang === 'hi'
                            ? 'ड्यूटी पर'
                            : 'On Duty'
                          : lang === 'hi'
                            ? 'ऑफ शिफ्ट'
                            : 'Off Shift'}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-[#777F78]">
                    {drv.assignedVehicleName} ({drv.vehicleRegNo})
                    {drv.status === 'charging_now' && drv.activeStationEn
                      ? ` · ${lang === 'hi' ? drv.activeStationHi : drv.activeStationEn}`
                      : ''}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3 text-right tabular-nums">
                  <div>
                    <div className="text-sm font-semibold text-[#252C29]">
                      ₹{drv.spendInrThisMonth.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </div>
                    <div className="text-[11px] text-[#777F78]">
                      {drv.sessionsThisMonth} {lang === 'hi' ? 'सत्र' : 'sessions'} ·{' '}
                      {drv.energyKwhThisMonth} kWh
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#A2A8A2]" />
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* VEHICLE-WISE USAGE */}
      {activeSection === 'vehicles' && (
        <section className="surface-shadow overflow-hidden rounded-2xl border border-[#E5E8E1] bg-white">
          <div className="border-b border-[#E5E8E1] px-4 py-3">
            <h2 className="text-sm font-semibold text-[#252C29]">
              {lang === 'hi' ? 'वाहन-वार उपयोग (डेमो)' : 'Vehicle-Wise Usage (Demo)'}
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2">
            {DEMO_FLEET_VEHICLES.map((veh) => (
              <div
                key={veh.regNo}
                className="rounded-xl border border-[#E5E8E1] bg-[#F5F5EF]/50 p-3.5 text-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Car className="h-4 w-4 text-[#245C43]" />
                    <span className="font-semibold text-[#252C29]">{veh.regNo}</span>
                  </div>
                  <span className="rounded-md bg-[#E8F1EA] px-2 py-0.5 text-[11px] font-medium text-[#245C43]">
                    {veh.connector}
                  </span>
                </div>
                <div className="mt-1 font-medium text-[#252C29]">{veh.modelName}</div>
                <div className="mt-0.5 text-[11px] text-[#777F78]">
                  {lang === 'hi' ? 'ड्राइवर:' : 'Driver:'} {veh.assignedDriverName} (
                  {veh.assignedDriverId})
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#E5E8E1] pt-2.5 tabular-nums">
                  <div>
                    <div className="text-[10px] text-[#777F78]">
                      {lang === 'hi' ? 'सत्र' : 'Sessions'}
                    </div>
                    <div className="font-semibold text-[#252C29]">{veh.sessionsCount}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#777F78]">
                      {lang === 'hi' ? 'ऊर्जा' : 'Energy'}
                    </div>
                    <div className="font-semibold text-[#252C29]">{veh.energyKwh} kWh</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#777F78]">
                      {lang === 'hi' ? 'खर्च' : 'Spend'}
                    </div>
                    <div className="font-semibold text-[#245C43]">
                      ₹{veh.spendInr.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* COMPANY BILLING HISTORY & INVOICES */}
      {activeSection === 'invoices' && (
        <section className="surface-shadow overflow-hidden rounded-2xl border border-[#E5E8E1] bg-white">
          <div className="border-b border-[#E5E8E1] px-4 py-3">
            <h2 className="text-sm font-semibold text-[#252C29]">
              {lang === 'hi'
                ? 'कंपनी बिलिंग इतिहास और डेमो चालान'
                : 'Company Billing History & Demo Invoices'}
            </h2>
          </div>
          <div className="divide-y divide-[#E5E8E1]">
            {DEMO_FLEET_INVOICES.map((inv) => (
              <div
                key={inv.id}
                className="flex flex-wrap items-center justify-between gap-3 p-4 text-xs"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-[#245C43]" />
                    <span className="text-sm font-semibold text-[#252C29]">{inv.invoiceNo}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        inv.status === 'paid'
                          ? 'bg-[#E8F1EA] text-[#245C43]'
                          : 'bg-[#E5A13B]/15 text-[#9B6612]'
                      }`}
                    >
                      {inv.status === 'paid'
                        ? lang === 'hi'
                          ? 'भुगतान पूर्ण (डेमो)'
                          : 'Paid (Demo)'
                        : lang === 'hi'
                          ? 'वर्तमान चक्र'
                          : 'Current Cycle'}
                    </span>
                  </div>
                  <div className="mt-1 text-[#777F78] tabular-nums">
                    {lang === 'hi' ? inv.periodHi : inv.periodEn} · {inv.totalSessions}{' '}
                    {lang === 'hi' ? 'सत्र' : 'sessions'} · {inv.totalEnergyKwh.toFixed(1)} kWh
                  </div>
                </div>

                <div className="flex items-center gap-3 tabular-nums">
                  <div className="text-right">
                    <div className="text-sm font-semibold text-[#252C29]">
                      ₹{inv.totalInr.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </div>
                    <div className="text-[10px] text-[#777F78]">{inv.issuedDate}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      downloadFleetInvoicePdf(
                        inv,
                        profile.fleetCompanyName,
                        DEMO_FLEET_COMPANY.accountId,
                        DEMO_FLEET_COMPANY.gstin
                      )
                    }
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#245C43] px-3 text-xs font-medium text-white hover:bg-[#3A7959]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>{lang === 'hi' ? 'PDF डाउनलोड' : 'Download PDF'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Individual Driver Sessions & Vehicle Modal */}
      {selectedDriver && (
        <Portal>
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selectedDriver.name}
            className="fixed inset-0 z-[500] flex items-end justify-center bg-[#252C29]/45 p-0 sm:items-center sm:p-4"
          >
            <div className="animate-sheet-up max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-[24px] bg-white p-5 pb-safe sm:rounded-3xl">
              <div className="flex items-center justify-between border-b border-[#E5E8E1] pb-3">
                <div>
                  <h3 className="text-base font-semibold text-[#252C29]">
                    {selectedDriver.name} ({selectedDriver.driverId})
                  </h3>
                  <p className="text-xs text-[#777F78]">
                    {selectedDriver.assignedVehicleName} · {selectedDriver.vehicleRegNo}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDriver(null)}
                  className="rounded-full p-1.5 text-[#777F78] hover:bg-[#F5F5EF]"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-[#F5F5EF] p-3 text-center text-xs tabular-nums">
                <div>
                  <div className="text-[10px] text-[#777F78]">
                    {lang === 'hi' ? 'सत्र' : 'Sessions'}
                  </div>
                  <div className="font-semibold text-[#252C29]">
                    {selectedDriver.sessionsThisMonth}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[#777F78]">
                    {lang === 'hi' ? 'ऊर्जा' : 'Energy'}
                  </div>
                  <div className="font-semibold text-[#252C29]">
                    {selectedDriver.energyKwhThisMonth} kWh
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[#777F78]">
                    {lang === 'hi' ? 'मासिक खर्च' : 'MTD Spend'}
                  </div>
                  <div className="font-semibold text-[#245C43]">
                    ₹{selectedDriver.spendInrThisMonth.toFixed(2)}
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                <div className="text-xs font-semibold text-[#252C29]">
                  {lang === 'hi' ? 'हालिया सत्र (डेमो)' : 'Recent Driver Sessions (Demo)'}
                </div>
                {driverTransactions(selectedDriver.driverId).length === 0 ? (
                  <p className="rounded-xl border border-[#E5E8E1] p-3 text-xs text-[#777F78]">
                    {selectedDriver.status === 'charging_now'
                      ? lang === 'hi'
                        ? `वर्तमान में ${selectedDriver.activeStationHi} (${selectedDriver.activeBayLabel}) पर चार्ज हो रहा है — ${selectedDriver.activeSocPct}%`
                        : `Currently charging at ${selectedDriver.activeStationEn} (${selectedDriver.activeBayLabel}) — ${selectedDriver.activeSocPct}%`
                      : lang === 'hi'
                        ? 'इस अवधि में कोई हालिया पूर्ण सत्र नहीं।'
                        : 'No recent completed sessions in this demo slice.'}
                  </p>
                ) : (
                  driverTransactions(selectedDriver.driverId).map((tx) => (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between rounded-xl border border-[#E5E8E1] p-3 text-xs tabular-nums"
                    >
                      <div>
                        <div className="font-semibold text-[#252C29]">
                          {lang === 'hi' ? tx.stationNameHi : tx.stationNameEn}
                        </div>
                        <div className="text-[11px] text-[#777F78]">
                          {tx.dateLabel} · {tx.bayLabel} · {tx.energyKwh} kWh
                        </div>
                      </div>
                      <div className="font-semibold text-[#245C43]">₹{tx.totalInr.toFixed(2)}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </Portal>
      )}
    </div>
  );
};
