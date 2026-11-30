import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  HelpCircle,
  PauseCircle,
  QrCode,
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
      <div className="animate-soft-fade space-y-4 pb-6">
        <div className="rounded-2xl border border-[#E5ECE7] bg-white p-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E0F3E9] text-[#239B68]">
            <Zap className="h-6 w-6" />
          </div>
          <h1 className="mt-3 text-base font-semibold text-[#142C40]">
            {t.charging.noActiveTitle}
          </h1>
          <p className="mx-auto mt-1 max-w-xs text-xs text-[#718078]">{t.charging.noActiveBody}</p>
          <button
            type="button"
            onClick={onTriggerQuickScan}
            className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-[14px] bg-[#239B68] text-sm font-medium text-white active:scale-[0.99] hover:bg-[#1E875A]"
          >
            <QrCode className="h-4 w-4" />
            <span>{t.charging.scanToCharge}</span>
          </button>
        </div>

        {/* Compact Recent Receipts */}
        {receipts.length > 0 && (
          <section className="overflow-hidden rounded-2xl border border-[#E5ECE7] bg-white">
            <div className="border-b border-[#E5ECE7] px-4 py-3 text-xs font-semibold text-[#142C40]">
              {t.charging.historyTitle}
            </div>
            <div className="divide-y divide-[#E5ECE7]">
              {receipts.map((rec) => (
                <div key={rec.id} className="flex items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-[#142C40]">
                      {lang === 'hi' ? rec.stationNameHi : rec.stationNameEn}
                    </div>
                    <div className="mt-0.5 text-xs text-[#718078]">
                      {localizeLabel(rec.dateLabel, lang)} · {rec.energyKwh.toFixed(1)} kWh
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 tabular-nums">
                    <span className="text-sm font-semibold text-[#142C40]">
                      ₹{rec.totalPaidInr.toFixed(2)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDownloadReceipt(rec)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5F8F6] text-[#142C40]"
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
    const gstCost = +(energyCost * session.gstRate).toFixed(2);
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
      energyCostInr: energyCost,
      serviceFeeInr: session.serviceFeeInr,
      gstInr: gstCost,
      totalPaidInr: totalPaid,
      paymentMethodEn: session.paymentMethodLabelEn,
      paymentMethodHi: session.paymentMethodLabelHi,
      mode: 'personal',
      status: 'completed',
    };

    return (
      <div className="animate-sheet-up space-y-4 pb-6">
        <div className="rounded-2xl border border-[#E5ECE7] bg-white p-5">
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E0F3E9] text-[#239B68]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h1 className="mt-3 text-lg font-semibold text-[#142C40]">
              {t.charging.completedStatus}
            </h1>
            <p className="mt-0.5 text-xs text-[#718078]">
              {lang === 'hi' ? session.stationNameHi : session.stationNameEn}
            </p>
            <div className="mt-3 text-2xl font-bold text-[#142C40] tabular-nums">
              ₹{totalPaid.toFixed(2)}
            </div>
          </div>

          <div className="mt-4 divide-y divide-[#E5ECE7] rounded-[14px] bg-[#F5F8F6] px-4 text-xs tabular-nums">
            <div className="flex justify-between py-3">
              <span className="text-[#718078]">{t.charging.energyDelivered}</span>
              <span className="font-semibold text-[#182630]">
                {session.energyDeliveredKwh.toFixed(2)} kWh
              </span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-[#718078]">{t.charging.totalDuration}</span>
              <span className="font-semibold text-[#182630]">
                {formatDuration(session.elapsedSeconds, lang)}
              </span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-[#718078]">{lang === 'hi' ? 'भुगतान तरीका' : 'Payment Method'}</span>
              <span className="font-semibold text-[#182630]">
                {lang === 'hi' ? session.paymentMethodLabelHi : session.paymentMethodLabelEn}
              </span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-[#718078]">{t.charging.transactionId}</span>
              <span className="font-medium text-[#182630]">{session.transactionId}</span>
            </div>
          </div>

          {showReceiptDetail && (
            <div className="mt-3 rounded-[14px] border border-[#E5ECE7] p-3.5 text-xs tabular-nums">
              <div className="flex justify-between text-[#718078]">
                <span>{t.checkout.energySubtotal}</span>
                <span>₹{energyCost.toFixed(2)}</span>
              </div>
              <div className="mt-1.5 flex justify-between text-[#718078]">
                <span>{t.checkout.taxesGst}</span>
                <span>₹{gstCost.toFixed(2)}</span>
              </div>
            </div>
          )}

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setShowReceiptDetail((v) => !v)}
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-[14px] border border-[#E5ECE7] bg-white text-xs font-medium text-[#142C40]"
            >
              <FileText className="h-4 w-4" />
              <span>{lang === 'hi' ? 'रसीद देखें' : 'View Receipt'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleDownloadReceipt(activeReceiptObj)}
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-[14px] border border-[#E5ECE7] bg-white text-xs font-medium text-[#142C40]"
            >
              <Download className="h-4 w-4" />
              <span>{t.charging.downloadReceipt}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onClearSession();
              onOpenExplore();
            }}
            className="mt-3 h-12 w-full rounded-[14px] bg-[#239B68] text-sm font-medium text-white active:scale-[0.99] hover:bg-[#1E875A]"
          >
            {t.charging.findAnother}
          </button>
        </div>
      </div>
    );
  }

  // LIVE CHARGING SCREEN (Visual-first)
  const socPct = Math.min(100, Math.max(0, session.currentSocPct));
  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (socPct / 100) * circumference;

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
  const runningCostInr = +(
    session.energyDeliveredKwh * session.tariffPerKwh * (1 + session.gstRate) +
    session.serviceFeeInr
  ).toFixed(2);

  return (
    <div className="animate-soft-fade space-y-4 pb-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold text-[#142C40]">
            {lang === 'hi' ? session.stationNameHi : session.stationNameEn}
          </h1>
          <p className="text-xs text-[#718078]">
            {session.bayLabel} · {session.vehicleName}
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleSimSpeed}
          className={`h-8 shrink-0 rounded-full border px-3 text-[11px] font-medium ${
            simSpeedFast
              ? 'border-[#239B68] bg-[#E0F3E9] text-[#239B68]'
              : 'border-[#E5ECE7] bg-white text-[#718078]'
          }`}
        >
          {simSpeedFast ? t.charging.simSpeedFast : t.charging.simSpeedNormal}
        </button>
      </div>

      {/* Large Battery Visualization Card */}
      <div className="rounded-2xl border border-[#E5ECE7] bg-white p-5">
        <div className="flex flex-col items-center py-2">
          <div className="relative flex h-44 w-44 items-center justify-center rounded-full bg-[#E0F3E9]/35">
            <svg className="h-44 w-44 -rotate-90" viewBox="0 0 176 176">
              <circle cx="88" cy="88" r={radius} fill="none" stroke="#E5ECE7" strokeWidth="10" />
              <circle
                cx="88"
                cy="88"
                r={radius}
                fill="none"
                stroke="#239B68"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center tabular-nums">
              <span className="text-4xl font-semibold tracking-tight text-[#142C40]">
                {Math.round(socPct)}%
              </span>
              <span className="mt-1 text-xs font-medium text-[#239B68]">
                {t.charging.activeStatus}
              </span>
            </div>
          </div>
        </div>

        {/* Clean 4-Metric Grid */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 tabular-nums">
          <div className="rounded-[14px] bg-[#F5F8F6] p-3">
            <div className="text-[11px] text-[#718078]">{t.charging.energyDelivered}</div>
            <div className="mt-0.5 text-base font-semibold text-[#142C40]">
              {session.energyDeliveredKwh.toFixed(2)} kWh
            </div>
          </div>

          <div className="rounded-[14px] bg-[#F5F8F6] p-3">
            <div className="text-[11px] text-[#718078]">{t.charging.chargingSpeed}</div>
            <div className="mt-0.5 text-base font-semibold text-[#142C40]">
              {session.currentPowerKw.toFixed(1)} kW
            </div>
          </div>

          <div className="rounded-[14px] bg-[#F5F8F6] p-3">
            <div className="text-[11px] text-[#718078]">{t.charging.timeRemaining}</div>
            <div className="mt-0.5 text-base font-semibold text-[#142C40]">
              ~{estRemainingMinutes} min
            </div>
          </div>

          <div className="rounded-[14px] bg-[#F5F8F6] p-3">
            <div className="text-[11px] text-[#718078]">{t.charging.runningBill}</div>
            <div className="mt-0.5 text-base font-semibold text-[#239B68]">
              ₹{runningCostInr.toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {/* Contextual Jaipur Heat Intelligence Card (Shown ONLY when temperature is high) */}
      {isHeatThrottled && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#E5A23B]/35 bg-white p-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E5A23B]/15 text-[#A66E12]">
            <ThermometerSun className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1 text-xs">
            <div className="flex items-center justify-between gap-2 font-semibold text-[#142C40]">
              <span>{t.charging.heatDetectedTitle}</span>
              <span className="text-[#A66E12] tabular-nums">{session.ambientTempC}°C</span>
            </div>
            <p className="mt-0.5 text-[#718078]">{t.charging.heatWarning}</p>
            <p className="mt-1 font-medium text-[#182630] tabular-nums">
              {t.charging.heatAdjustedEstLabel}: ~{session.heatAdjustedEstTotalMin} min
            </p>
          </div>
        </div>
      )}

      {/* Primary Stop Action */}
      <button
        type="button"
        onClick={() => setShowStopConfirm(true)}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-[14px] bg-[#142C40] text-sm font-medium text-white transition-colors active:scale-[0.99]"
      >
        <PauseCircle className="h-4 w-4" />
        <span>{t.charging.stopCharging}</span>
      </button>

      <div className="text-center">
        <button
          type="button"
          onClick={() => onTriggerEdgeCase('heat_slowdown')}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#718078] hover:text-[#142C40]"
        >
          <HelpCircle className="h-3.5 w-3.5" />
          <span>{t.charging.chargingHelp}</span>
        </button>
      </div>

      {/* Stop Charging Bottom Sheet */}
      {showStopConfirm && (
        <Portal>
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t.charging.stopConfirmTitle}
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#142C40]/45 p-0 sm:items-center sm:p-4"
          >
            <div className="animate-sheet-up w-full max-w-[440px] rounded-t-[20px] bg-white p-5 pb-safe sm:rounded-2xl">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E5ECE7] sm:hidden" />
              <h3 className="text-base font-semibold text-[#142C40]">{t.charging.stopConfirmTitle}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#718078]">
                {t.charging.stopConfirmBody}
              </p>
              <div className="mt-5 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowStopConfirm(false)}
                  className="h-11 flex-1 rounded-[14px] border border-[#E5ECE7] text-xs font-medium text-[#182630]"
                >
                  {t.charging.keepCharging}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowStopConfirm(false);
                    onStopSessionConfirmed();
                  }}
                  className="h-11 flex-1 rounded-[14px] bg-[#142C40] text-xs font-medium text-white"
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
