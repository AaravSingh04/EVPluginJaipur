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
        <div className="surface-shadow rounded-2xl border border-[#E5E8E1] bg-white p-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F1EA] text-[#245C43]">
            <Zap className="h-5 w-5" />
          </div>
          <h1 className="mt-3 text-base font-semibold text-[#252C29]">
            {t.charging.noActiveTitle}
          </h1>
          <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-[#777F78]">
            {t.charging.noActiveBody}
          </p>
          <button
            type="button"
            onClick={onTriggerQuickScan}
            className="mt-5 inline-flex h-11 w-full max-w-xs items-center justify-center gap-2 rounded-xl bg-[#245C43] text-sm font-medium text-white active:scale-[0.99] hover:bg-[#3A7959]"
          >
            <QrCode className="h-4 w-4" />
            <span>{t.charging.scanToCharge}</span>
          </button>
        </div>

        {receipts.length > 0 && (
          <section className="surface-shadow overflow-hidden rounded-2xl border border-[#E5E8E1] bg-white">
            <div className="border-b border-[#E5E8E1] px-4 py-3 text-xs font-semibold text-[#252C29]">
              {t.charging.historyTitle}
            </div>
            <div className="divide-y divide-[#E5E8E1]">
              {receipts.map((rec) => (
                <div key={rec.id} className="flex items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#252C29]">
                      {lang === 'hi' ? rec.stationNameHi : rec.stationNameEn}
                    </div>
                    <div className="mt-0.5 text-xs text-[#777F78]">
                      {localizeLabel(rec.dateLabel, lang)} · {rec.energyKwh.toFixed(1)} kWh ·{' '}
                      {rec.transactionId}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 tabular-nums">
                    <span className="text-sm font-semibold text-[#252C29]">
                      ₹{rec.totalPaidInr.toFixed(2)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDownloadReceipt(rec)}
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
        <div className="surface-shadow rounded-2xl border border-[#E5E8E1] bg-white p-6">
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F1EA] text-[#245C43]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h1 className="mt-3 text-lg font-semibold text-[#252C29]">
              {t.charging.completedStatus}
            </h1>
            <p className="mt-0.5 text-xs text-[#777F78]">
              {lang === 'hi' ? session.stationNameHi : session.stationNameEn} · {session.bayLabel}
            </p>
            <div className="mt-3 text-3xl font-semibold tracking-tight text-[#252C29] tabular-nums">
              ₹{totalPaid.toFixed(2)}
            </div>
          </div>

          <div className="mt-5 divide-y divide-[#E5E8E1] rounded-xl bg-[#F5F5EF] px-4 text-xs tabular-nums">
            <div className="flex justify-between py-3">
              <span className="text-[#777F78]">{t.charging.energyDelivered}</span>
              <span className="font-medium text-[#252C29]">
                {session.energyDeliveredKwh.toFixed(2)} kWh
              </span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-[#777F78]">{t.charging.totalDuration}</span>
              <span className="font-medium text-[#252C29]">
                {formatDuration(session.elapsedSeconds, lang)}
              </span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-[#777F78]">
                {lang === 'hi' ? 'भुगतान तरीका' : 'Payment Method'}
              </span>
              <span className="font-medium text-[#252C29]">
                {lang === 'hi' ? session.paymentMethodLabelHi : session.paymentMethodLabelEn}
              </span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-[#777F78]">{t.charging.transactionId}</span>
              <span className="font-medium text-[#252C29]">{session.transactionId}</span>
            </div>
          </div>

          {showReceiptDetail && (
            <div className="mt-3 rounded-xl border border-[#E5E8E1] p-3.5 text-xs tabular-nums">
              <div className="flex justify-between text-[#777F78]">
                <span>{t.checkout.energySubtotal}</span>
                <span>₹{energyCost.toFixed(2)}</span>
              </div>
              <div className="mt-1.5 flex justify-between text-[#777F78]">
                <span>{t.checkout.taxesGst}</span>
                <span>₹{gstCost.toFixed(2)}</span>
              </div>
            </div>
          )}

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setShowReceiptDetail((v) => !v)}
              className="inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E5E8E1] bg-white px-2.5 text-[11px] font-medium text-[#252C29] sm:text-xs"
            >
              <FileText className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
              <span>{lang === 'hi' ? 'रसीद देखें' : 'View Receipt'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleDownloadReceipt(activeReceiptObj)}
              className="inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E5E8E1] bg-[#F5F5EF] px-2.5 text-[11px] font-medium text-[#252C29] sm:text-xs"
            >
              <Download className="h-3.5 w-3.5 shrink-0 text-[#245C43] sm:h-4 sm:w-4" />
              <span>{t.charging.downloadReceipt}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onClearSession();
              onOpenExplore();
            }}
            className="mt-3 h-11 w-full rounded-xl bg-[#245C43] text-sm font-medium text-white active:scale-[0.99] hover:bg-[#3A7959]"
          >
            {t.charging.findAnother}
          </button>
        </div>
      </div>
    );
  }

  // LIVE CHARGING SCREEN (Primary -> Secondary -> Supporting Hierarchy + RED Heat Warning)
  const socPct = Math.min(100, Math.max(0, session.currentSocPct));
  const radius = 76;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (socPct / 100) * circumference;

  const isPaused = session.status === 'paused';
  const { isHeatThrottled, severity } = getHeatFactor(session.ambientTempC);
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
    <div className="animate-soft-fade mx-auto max-w-xl space-y-4 pb-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h1 className="text-base font-semibold leading-snug text-[#252C29]">
            {lang === 'hi' ? session.stationNameHi : session.stationNameEn}
          </h1>
          <p className="text-xs text-[#777F78]">
            {session.bayLabel} · {session.connector} · {session.vehicleName}
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleSimSpeed}
          className={`h-8 shrink-0 rounded-full border px-3 text-[11px] font-medium ${
            simSpeedFast
              ? 'border-[#245C43] bg-[#E8F1EA] text-[#245C43]'
              : 'border-[#E5E8E1] bg-white text-[#777F78]'
          }`}
        >
          {simSpeedFast ? t.charging.simSpeedFast : t.charging.simSpeedNormal}
        </button>
      </div>

      {/* Main Charging Card (Clear 3-Tier Visual Hierarchy, NOT 4 giant boxes) */}
      <div className="surface-shadow rounded-2xl border border-[#E5E8E1] bg-white p-5">
        <div className="flex items-center justify-between text-[11px] text-[#777F78]">
          <span>{t.common.illustrativeDemo}</span>
          <span className="tabular-nums">
            {t.charging.elapsedTime}: {formatDuration(session.elapsedSeconds, lang)}
          </span>
        </div>

        {/* PRIMARY: Animated Battery Progress & Percentage */}
        <div className="flex flex-col items-center py-5">
          <div className="relative flex h-44 w-44 items-center justify-center">
            <svg className="h-44 w-44 -rotate-90" viewBox="0 0 180 180">
              <circle cx="90" cy="90" r={radius} fill="none" stroke="#E8F1EA" strokeWidth="10" />
              <circle
                cx="90"
                cy="90"
                r={radius}
                fill="none"
                stroke={isPaused ? '#E5A13B' : '#245C43'}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center tabular-nums">
              <span className="text-4xl font-semibold tracking-tight text-[#252C29]">
                {Math.round(socPct)}%
              </span>
              <span
                className={`mt-1 inline-flex items-center gap-1 text-xs font-medium ${
                  isPaused ? 'text-[#9B6612]' : 'text-[#245C43]'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isPaused ? 'bg-[#E5A13B]' : 'animate-pulse bg-[#245C43]'
                  }`}
                />
                {isPaused ? t.charging.pausedStatus : t.charging.activeStatus}
              </span>
            </div>
          </div>
        </div>

        {/* SECONDARY: Time Remaining & Charging Speed */}
        <div className="grid grid-cols-2 divide-x divide-[#E5E8E1] rounded-xl bg-[#F5F5EF] py-3 text-center tabular-nums">
          <div className="px-2">
            <div className="text-[11px] text-[#777F78]">{t.charging.timeRemaining}</div>
            <div className="mt-0.5 text-lg font-semibold text-[#252C29]">
              {isPaused ? '—' : `~${estRemainingMinutes} min`}
            </div>
          </div>
          <div className="px-2">
            <div className="text-[11px] text-[#777F78]">{t.charging.chargingSpeed}</div>
            <div className="mt-0.5 text-lg font-semibold text-[#252C29]">
              {isPaused ? '0.0 kW' : `${session.currentPowerKw.toFixed(1)} kW`}
            </div>
          </div>
        </div>

        {/* SUPPORTING: Energy Delivered & Running Cost */}
        <div className="mt-3 flex items-center justify-between border-t border-[#E5E8E1] pt-3 text-xs tabular-nums">
          <div>
            <span className="text-[#777F78]">{t.charging.energyDelivered}: </span>
            <strong className="font-semibold text-[#252C29]">
              {session.energyDeliveredKwh.toFixed(2)} kWh
            </strong>
          </div>
          <div>
            <span className="text-[#777F78]">{t.charging.runningBill}: </span>
            <strong className="font-semibold text-[#245C43]">₹{runningCostInr.toFixed(2)}</strong>
          </div>
        </div>
      </div>

      {/* HEAT WARNING — RED for high temperature, AMBER for moderate */}
      {isHeatThrottled && (
        <div
          className={`flex items-start gap-3 rounded-2xl border p-4 ${
            severity === 'high_red'
              ? 'border-[#C83F39]/30 bg-[#FFF0EE]'
              : 'border-[#E5A13B]/35 bg-[#E5A13B]/10'
          }`}
        >
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white ${
              severity === 'high_red' ? 'text-[#C83F39]' : 'text-[#9B6612]'
            }`}
          >
            <ThermometerSun className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0 flex-1 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`font-semibold ${
                  severity === 'high_red' ? 'text-[#C83F39]' : 'text-[#9B6612]'
                }`}
              >
                {lang === 'hi'
                  ? 'उच्च परिवेश तापमान सूचना'
                  : 'High ambient temperature'}
              </span>
              <span
                className={`font-semibold tabular-nums ${
                  severity === 'high_red' ? 'text-[#C83F39]' : 'text-[#9B6612]'
                }`}
              >
                {session.ambientTempC}°C {lang === 'hi' ? 'बाहर' : 'outside'}
              </span>
            </div>
            <p className="mt-1 text-[#252C29]">
              {lang === 'hi'
                ? 'उच्च परिवेश तापमान के कारण चार्जिंग में अधिक समय लग सकता है।'
                : 'Charging may take longer due to high ambient temperature.'}
            </p>
            <p className="mt-1 font-medium text-[#252C29] tabular-nums">
              {lang === 'hi' ? 'सामान्य' : 'Normal'}: ~{session.normalEstTotalMin}m →{' '}
              {t.charging.heatAdjustedEstLabel}: ~{session.heatAdjustedEstTotalMin}{' '}
              {lang === 'hi' ? 'मिनट' : 'min'} ({t.common.illustrativeDemo})
            </p>
          </div>
        </div>
      )}

      {/* Controls: Pause/Resume + Stop Charging */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onTogglePauseSession}
          className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#E5E8E1] bg-white text-sm font-medium text-[#252C29] active:scale-[0.99]"
        >
          {isPaused ? <Play className="h-4 w-4 text-[#245C43]" /> : <Pause className="h-4 w-4" />}
          <span>{isPaused ? t.charging.resumeCharging : t.charging.pauseCharging}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowStopConfirm(true)}
          className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#252C29] text-sm font-medium text-white active:scale-[0.99]"
        >
          <Square className="h-3.5 w-3.5 fill-current" />
          <span>{t.charging.stopCharging}</span>
        </button>
      </div>

      <div className="text-center">
        <button
          type="button"
          onClick={() => onTriggerEdgeCase('heat_slowdown')}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#777F78] hover:text-[#252C29]"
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
            className="fixed inset-0 z-[500] flex items-end justify-center bg-[#252C29]/40 p-0 sm:items-center sm:p-4"
          >
            <div className="animate-sheet-up w-full max-w-[440px] rounded-t-[24px] bg-white p-5 pb-safe sm:rounded-3xl">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E5E8E1] sm:hidden" />
              <h3 className="text-base font-semibold text-[#252C29]">
                {t.charging.stopConfirmTitle}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#777F78]">
                {t.charging.stopConfirmBody}
              </p>
              <div className="mt-5 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowStopConfirm(false)}
                  className="h-11 flex-1 rounded-xl border border-[#E5E8E1] text-xs font-medium text-[#252C29]"
                >
                  {t.charging.keepCharging}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowStopConfirm(false);
                    onStopSessionConfirmed();
                  }}
                  className="h-11 flex-1 rounded-xl bg-[#252C29] text-xs font-medium text-white"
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
