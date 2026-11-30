import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  HelpCircle,
  Pause,
  Play,
  QrCode,
  Square,
  ThermometerSun,
  Zap,
} from 'lucide-react';
import {
  ActiveSession,
  EdgeCaseType,
  Language,
  ReceiptRecord,
  UserProfile,
} from '../types';
import { Translations } from '../i18n/translations';
import { formatDuration, getHeatFactor, localizeLabel } from '../utils/stationHelpers';
import { downloadReceiptPdf } from '../utils/pdfReceipt';
import { Portal } from './Portal';

interface ChargingDashboardProps {
  session: ActiveSession | null;
  receipts: ReceiptRecord[];
  profile: UserProfile;
  lang: Language;
  t: Translations;
  simSpeedFast: boolean;
  onToggleSimSpeed: () => void;
  onTogglePauseSession: () => void;
  onStopSessionConfirmed: () => void;
  onClearSession: () => void;
  onOpenExplore: () => void;
  onTriggerQuickScan: () => void;
  onTriggerEdgeCase: (edgeCase: EdgeCaseType) => void;
}

export const ChargingDashboard: React.FC<ChargingDashboardProps> = ({
  session,
  receipts,
  profile,
  lang,
  t,
  simSpeedFast,
  onToggleSimSpeed,
  onTogglePauseSession,
  onStopSessionConfirmed,
  onClearSession,
  onOpenExplore,
  onTriggerQuickScan,
  onTriggerEdgeCase,
}) => {
  const [showStopConfirm, setShowStopConfirm] = useState(false);
  const [showReceiptDetail, setShowReceiptDetail] = useState(false);

  const handleDownloadReceipt = (rec: ReceiptRecord) => {
    downloadReceiptPdf(rec, profile);
  };

  // IDLE / EMPTY STATE
  if (!session) {
    return (
      <div className="animate-soft-fade mx-auto max-w-2xl space-y-4 pb-6">
        <div className="card-shadow mint-gradient rounded-3xl border border-[#E4ECE8] p-6 text-center">
          <div className="mx-auto flex h-13 w-13 items-center justify-center rounded-2xl bg-white text-[#16A36A] shadow-xs">
            <Zap className="h-6 w-6" />
          </div>
          <h1 className="mt-3 text-lg font-bold text-[#142B3D]">
            {t.charging.noActiveTitle}
          </h1>
          <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-[#718096]">
            {t.charging.noActiveBody}
          </p>
          <button
            type="button"
            onClick={onTriggerQuickScan}
            className="mt-5 inline-flex h-12 w-full max-w-xs items-center justify-center gap-2 rounded-2xl bg-[#16A36A] text-sm font-semibold text-white active:scale-[0.99] hover:bg-[#128757]"
          >
            <QrCode className="h-4 w-4" />
            <span>{t.charging.scanToCharge}</span>
          </button>
        </div>

        {/* Past Receipts (Real completed sessions only) */}
        {receipts.length > 0 && (
          <section className="card-shadow overflow-hidden rounded-2xl border border-[#E4ECE8] bg-white">
            <div className="border-b border-[#E4ECE8] px-4 py-3 text-xs font-semibold text-[#142B3D]">
              {t.charging.historyTitle}
            </div>
            <div className="divide-y divide-[#E4ECE8]">
              {receipts.map((rec) => (
                <div key={rec.id} className="flex items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-[#142B3D]">
                      {lang === 'hi' ? rec.stationNameHi : rec.stationNameEn}
                    </div>
                    <div className="mt-0.5 text-xs text-[#718096]">
                      {localizeLabel(rec.dateLabel, lang)} · {rec.energyKwh.toFixed(1)} kWh
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 tabular-nums">
                    <span className="text-sm font-bold text-[#142B3D]">
                      ₹{rec.totalPaidInr.toFixed(2)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDownloadReceipt(rec)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E7F7EF] text-[#16A36A]"
                      aria-label={t.charging.downloadReceipt}
                    >
                      <Download className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  // COMPLETION & RECEIPT SCREEN
  if (session.status === 'completed') {
    const energyCost = +(session.energyDeliveredKwh * session.tariffPerKwh).toFixed(2);
    const gstCost = session.tariffPerKwh === 0 ? 0 : +(energyCost * session.gstRate).toFixed(2);
    const totalPaid = +(energyCost + session.serviceFeeInr + gstCost).toFixed(2);

    const activeReceiptObj: ReceiptRecord = receipts[0] ?? {
      id: session.id,
      transactionId: session.transactionId,
      stationNameEn: session.stationNameEn,
      stationNameHi: session.stationNameHi,
      bayLabel: `${session.bayLabel} (${session.connector})`,
      vehicleName: session.vehicleName,
      dateLabel: session.lastUpdatedAt,
      energyKwh: session.energyDeliveredKwh,
      durationMinutes: Math.max(1, Math.round(session.elapsedSeconds / 60)),
      tariffPerKwh: session.tariffPerKwh,
      energyCostInr: energyCost,
      serviceFeeInr: session.serviceFeeInr,
      gstInr: gstCost,
      totalPaidInr: totalPaid,
      paymentMethodEn: session.paymentMethodLabelEn,
      paymentMethodHi: session.paymentMethodLabelHi,
      mode: profile.mode,
      status: 'completed',
    };

    return (
      <div className="animate-sheet-up mx-auto max-w-lg space-y-4 pb-6">
        <div className="card-shadow rounded-3xl border border-[#E4ECE8] bg-white p-6">
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E7F7EF] text-[#16A36A]">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h1 className="mt-3 text-xl font-bold text-[#142B3D]">
              {t.charging.completedStatus}
            </h1>
            <p className="mt-0.5 text-xs text-[#718096]">
              {lang === 'hi' ? session.stationNameHi : session.stationNameEn} · {session.bayLabel}
            </p>
            <div className="mt-3 text-3xl font-bold tracking-tight text-[#142B3D] tabular-nums">
              ₹{totalPaid.toFixed(2)}
            </div>
          </div>

          <div className="mt-5 divide-y divide-[#E4ECE8] rounded-2xl bg-[#F6FAF8] px-4 text-xs tabular-nums">
            <div className="flex justify-between py-3">
              <span className="text-[#718096]">{t.charging.energyDelivered}</span>
              <span className="font-semibold text-[#142B3D]">
                {session.energyDeliveredKwh.toFixed(2)} kWh
              </span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-[#718096]">{t.charging.totalDuration}</span>
              <span className="font-semibold text-[#142B3D]">
                {formatDuration(session.elapsedSeconds, lang)}
              </span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-[#718096]">{lang === 'hi' ? 'भुगतान तरीका' : 'Payment Method'}</span>
              <span className="font-semibold text-[#142B3D]">
                {lang === 'hi' ? session.paymentMethodLabelHi : session.paymentMethodLabelEn}
              </span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-[#718096]">{t.charging.transactionId}</span>
              <span className="font-semibold text-[#142B3D]">{session.transactionId}</span>
            </div>
          </div>

          {showReceiptDetail && (
            <div className="mt-3 rounded-2xl border border-[#E4ECE8] p-3.5 text-xs tabular-nums">
              <div className="flex justify-between text-[#718096]">
                <span>{t.checkout.energySubtotal}</span>
                <span>₹{energyCost.toFixed(2)}</span>
              </div>
              <div className="mt-1.5 flex justify-between text-[#718096]">
                <span>{t.checkout.taxesGst}</span>
                <span>₹{gstCost.toFixed(2)}</span>
              </div>
            </div>
          )}

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setShowReceiptDetail((v) => !v)}
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-[#E4ECE8] bg-white text-xs font-semibold text-[#142B3D]"
            >
              <FileText className="h-4 w-4" />
              <span>{lang === 'hi' ? 'रसीद देखें' : 'View Receipt'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleDownloadReceipt(activeReceiptObj)}
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-[#E4ECE8] bg-[#F6FAF8] text-xs font-semibold text-[#142B3D]"
            >
              <Download className="h-4 w-4 text-[#16A36A]" />
              <span>{t.charging.downloadReceipt}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onClearSession();
              onOpenExplore();
            }}
            className="mt-3 h-12 w-full rounded-2xl bg-[#16A36A] text-sm font-semibold text-white active:scale-[0.99] hover:bg-[#128757]"
          >
            {t.charging.findAnother}
          </button>
        </div>
      </div>
    );
  }

  // LIVE CHARGING SCREEN (Dribbble-inspired circular indicator + Pause/Stop)
  const socPct = Math.min(100, Math.max(0, session.currentSocPct));
  const radius = 76;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (socPct / 100) * circumference;

  const isPaused = session.status === 'paused';
  const { isHeatThrottled } = getHeatFactor(session.ambientTempC);
  const remainingFraction = Math.max(
    0,
    (session.targetSocPct - session.currentSocPct) /
      Math.max(1, session.targetSocPct - session.startSocPct)
  );
  const estRemainingMinutes = Math.max(
    1,
    Math.round(session.heatAdjustedEstTotalMin * remainingFraction)
  );
  const energyCostSoFar = +(session.energyDeliveredKwh * session.tariffPerKwh).toFixed(2);
  const gstSoFar = session.tariffPerKwh === 0 ? 0 : +(energyCostSoFar * session.gstRate).toFixed(2);
  const runningCostInr = +(energyCostSoFar + session.serviceFeeInr + gstSoFar).toFixed(2);

  return (
    <div className="animate-soft-fade mx-auto max-w-2xl space-y-4 pb-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h1 className="truncate text-base font-bold text-[#142B3D]">
            {lang === 'hi' ? session.stationNameHi : session.stationNameEn}
          </h1>
          <p className="text-xs text-[#718096]">
            {session.bayLabel} · {session.connector} · {session.vehicleName}
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleSimSpeed}
          className={`h-8 shrink-0 rounded-full border px-3 text-[11px] font-semibold ${
            simSpeedFast
              ? 'border-[#16A36A] bg-[#E7F7EF] text-[#16A36A]'
              : 'border-[#E4ECE8] bg-white text-[#718096]'
          }`}
        >
          {simSpeedFast ? t.charging.simSpeedFast : t.charging.simSpeedNormal}
        </button>
      </div>

      {/* Large Circular Battery Visualization Card */}
      <div className="card-shadow mint-gradient rounded-3xl border border-[#E4ECE8] p-5 sm:p-6">
        <div className="flex items-center justify-between text-[11px] font-medium text-[#718096]">
          <span>{t.common.illustrativeDemo}</span>
          <span className="tabular-nums">
            {t.charging.elapsedTime}: {formatDuration(session.elapsedSeconds, lang)}
          </span>
        </div>

        <div className="flex flex-col items-center py-4">
          <div className="relative flex h-48 w-48 items-center justify-center rounded-full bg-white shadow-xs">
            <svg className="h-48 w-48 -rotate-90" viewBox="0 0 184 184">
              <circle cx="92" cy="92" r={radius} fill="none" stroke="#E7F7EF" strokeWidth="11" />
              <circle
                cx="92"
                cy="92"
                r={radius}
                fill="none"
                stroke={isPaused ? '#F2A43A' : '#16A36A'}
                strokeWidth="11"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center tabular-nums">
              <span className="text-4xl font-bold tracking-tight text-[#142B3D]">
                {Math.round(socPct)}%
              </span>
              <span
                className={`mt-1 text-xs font-semibold ${
                  isPaused ? 'text-[#A66E12]' : 'text-[#16A36A]'
                }`}
              >
                {isPaused ? t.charging.pausedStatus : t.charging.activeStatus}
              </span>
            </div>
          </div>
        </div>

        {/* 4 Essential Metrics */}
        <div className="mt-2 grid grid-cols-2 gap-2.5 tabular-nums sm:grid-cols-4">
          <div className="rounded-2xl bg-white p-3.5">
            <div className="text-[11px] text-[#718096]">{t.charging.energyDelivered}</div>
            <div className="mt-0.5 text-base font-bold text-[#142B3D]">
              {session.energyDeliveredKwh.toFixed(2)} kWh
            </div>
          </div>

          <div className="rounded-2xl bg-white p-3.5">
            <div className="text-[11px] text-[#718096]">{t.charging.chargingSpeed}</div>
            <div className="mt-0.5 text-base font-bold text-[#142B3D]">
              {isPaused ? '0.0 kW' : `${session.currentPowerKw.toFixed(1)} kW`}
            </div>
          </div>

          <div className="rounded-2xl bg-white p-3.5">
            <div className="text-[11px] text-[#718096]">{t.charging.timeRemaining}</div>
            <div className="mt-0.5 text-base font-bold text-[#142B3D]">
              {isPaused ? '—' : `~${estRemainingMinutes} min`}
            </div>
          </div>

          <div className="rounded-2xl bg-white p-3.5">
            <div className="text-[11px] text-[#718096]">{t.charging.runningBill}</div>
            <div className="mt-0.5 text-base font-bold text-[#16A36A]">
              ₹{runningCostInr.toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {/* Temperature-Aware Charging Warning Card */}
      {isHeatThrottled && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#F2A43A]/40 bg-white p-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F2A43A]/15 text-[#A66E12]">
            <ThermometerSun className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0 flex-1 text-xs">
            <div className="flex items-center justify-between gap-2 font-semibold text-[#142B3D]">
              <span>{t.charging.heatDetectedTitle}</span>
              <span className="text-[#A66E12] tabular-nums">{session.ambientTempC}°C (Demo)</span>
            </div>
            <p className="mt-0.5 text-[#718096]">{t.charging.heatWarning}</p>
            <p className="mt-1 font-medium text-[#142B3D] tabular-nums">
              {t.charging.heatAdjustedEstLabel}: ~{session.heatAdjustedEstTotalMin} min
            </p>
          </div>
        </div>
      )}

      {/* Controls: Pause/Resume + Stop Charging */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onTogglePauseSession}
          className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-[#142B3D] bg-white text-sm font-semibold text-[#142B3D] active:scale-[0.99]"
        >
          {isPaused ? <Play className="h-4 w-4 text-[#16A36A]" /> : <Pause className="h-4 w-4" />}
          <span>{isPaused ? t.charging.resumeCharging : t.charging.pauseCharging}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowStopConfirm(true)}
          className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#142B3D] text-sm font-semibold text-white active:scale-[0.99]"
        >
          <Square className="h-3.5 w-3.5 fill-current" />
          <span>{t.charging.stopCharging}</span>
        </button>
      </div>

      <div className="text-center">
        <button
          type="button"
          onClick={() => onTriggerEdgeCase('heat_slowdown')}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#718096] hover:text-[#142B3D]"
        >
          <HelpCircle className="h-3.5 w-3.5" />
          <span>{t.charging.chargingHelp}</span>
        </button>
      </div>

      {/* Stop Charging Confirmation Sheet */}
      {showStopConfirm && (
        <Portal>
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t.charging.stopConfirmTitle}
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#142B3D]/45 p-0 sm:items-center sm:p-4"
          >
            <div className="animate-sheet-up w-full max-w-[440px] rounded-t-[24px] bg-white p-5 pb-safe sm:rounded-3xl">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E4ECE8] sm:hidden" />
              <h3 className="text-base font-semibold text-[#142B3D]">{t.charging.stopConfirmTitle}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#718096]">
                {t.charging.stopConfirmBody}
              </p>
              <div className="mt-5 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowStopConfirm(false)}
                  className="h-11 flex-1 rounded-xl border border-[#E4ECE8] text-xs font-semibold text-[#142B3D]"
                >
                  {t.charging.keepCharging}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowStopConfirm(false);
                    onStopSessionConfirmed();
                  }}
                  className="h-11 flex-1 rounded-xl bg-[#142B3D] text-xs font-semibold text-white"
                >
                  {t.charging.yesStopNow}
                </button>
              </div>
            </div>
          </div>
        </Portal>
      )}
    </div>
  );
};
