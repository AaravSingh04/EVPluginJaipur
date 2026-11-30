import React, { useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CreditCard,
  Flashlight,
  QrCode,
  Smartphone,
  WifiOff,
  X,
  Zap,
} from 'lucide-react';
import {
  ChargingBay,
  ChargingStation,
  EdgeCaseType,
  Language,
  NetworkMode,
  UserMode,
  UserProfile,
  Vehicle,
} from '../types';
import { Translations } from '../i18n/translations';

interface CheckoutFlowModalProps {
  station: ChargingStation;
  initialBay: ChargingBay;
  vehicle: Vehicle;
  profile: UserProfile;
  userMode: UserMode;
  networkMode: NetworkMode;
  lang: Language;
  t: Translations;
  onClose: () => void;
  onConfirmStart: (params: {
    bay: ChargingBay;
    paymentMethodEn: string;
    paymentMethodHi: string;
    includePass: boolean;
  }) => void;
  onTriggerEdgeCase: (edgeCase: EdgeCaseType, station?: ChargingStation) => void;
  onSwitchNetworkOnline: () => void;
}

export const CheckoutFlowModal: React.FC<CheckoutFlowModalProps> = ({
  station,
  initialBay,
  vehicle,
  profile,
  userMode,
  networkMode,
  lang,
  t,
  onClose,
  onConfirmStart,
  onTriggerEdgeCase,
  onSwitchNetworkOnline,
}) => {
  const [step, setStep] = useState<'scan' | 'confirm' | 'connecting'>('scan');
  const [activeBay, setActiveBay] = useState<ChargingBay>(initialBay);
  const [flashOn, setFlashOn] = useState(false);
  const [showManualInput, setShowManualInput] = useState(false);
  const [manualCode, setManualCode] = useState(initialBay.chargerCode);
  const [scanError, setScanError] = useState('');
  const [paymentSubmittedLock, setPaymentSubmittedLock] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<
    'upi_gpay' | 'upi_phonepe' | 'saved_card' | 'fleet_billing'
  >(userMode === 'fleet' ? 'fleet_billing' : profile.preferredPayment);

  const estimatedSessionKwh = Math.max(
    12,
    Math.min(30, +(vehicle.batteryCapacityKwh * 0.45).toFixed(1))
  );
  const energySubtotal = +(estimatedSessionKwh * activeBay.pricePerKwh).toFixed(2);
  const gstAmount = +(energySubtotal * 0.05).toFixed(2);
  const estimatedTotal = +(energySubtotal + gstAmount).toFixed(2);

  const handleQrScanned = () => {
    setScanError('');
    setStep('confirm');
  };

  const handleManualVerify = () => {
    const found = station.bays.find(
      (b) => b.chargerCode.toLowerCase() === manualCode.trim().toLowerCase()
    );
    if (!found) {
      setScanError(t.checkout.scanFailedRetry);
      return;
    }
    setActiveBay(found);
    setScanError('');
    setStep('confirm');
  };

  const getPaymentLabels = (): { en: string; hi: string } => {
    switch (paymentMethod) {
      case 'fleet_billing':
        return {
          en: `Fleet • ${profile.fleetCompanyName}`,
          hi: `फ्लीट • ${profile.fleetCompanyName}`,
        };
      case 'upi_phonepe':
        return { en: 'UPI • PhonePe', hi: 'UPI • फोनपे' };
      case 'saved_card':
        return { en: 'Card •• 4821', hi: 'कार्ड •• 4821' };
      default:
        return { en: 'UPI • Google Pay', hi: 'UPI • गूगल पे' };
    }
  };

  const handleStartSession = () => {
    if (paymentSubmittedLock) return;
    if (networkMode === 'offline' && paymentMethod !== 'fleet_billing') {
      onTriggerEdgeCase('internet_unavailable', station);
      return;
    }
    setPaymentSubmittedLock(true);
    setStep('connecting');
    const labels = getPaymentLabels();
    setTimeout(() => {
      onConfirmStart({
        bay: activeBay,
        paymentMethodEn: labels.en,
        paymentMethodHi: labels.hi,
        includePass: false,
      });
    }, 850);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={step === 'scan' ? t.checkout.stepScanTitle : t.checkout.stepConfirmTitle}
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#142C40]/55 p-0 sm:items-center sm:p-4"
    >
      {/* SCREEN 6: MINIMAL QR SCANNING EXPERIENCE */}
      {step === 'scan' && (
        <div className="animate-sheet-up flex h-full w-full max-w-[440px] flex-col justify-between bg-[#142C40] p-5 pb-safe text-white sm:h-auto sm:min-h-[540px] sm:rounded-3xl">
          {/* Top Bar */}
          <div className="flex items-center justify-between pt-safe">
            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white"
              aria-label={t.common.close}
            >
              <X className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setFlashOn((f) => !f)}
              className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                flashOn ? 'bg-[#239B68] text-white' : 'bg-white/10 text-white'
              }`}
              aria-label="Flashlight"
            >
              <Flashlight className="h-5 w-5" />
            </button>
          </div>

          {/* Center Camera Preview & Single QR Frame */}
          <div className="my-auto flex flex-col items-center py-6 text-center">
            <button
              type="button"
              onClick={handleQrScanned}
              className={`relative flex h-60 w-60 flex-col items-center justify-center rounded-3xl border-2 border-dashed transition-all active:scale-95 ${
                flashOn
                  ? 'border-[#239B68] bg-white/15'
                  : 'border-[#239B68]/80 bg-white/[0.06]'
              }`}
              aria-label={t.checkout.scanDemoBtn}
            >
              {/* Corner Markers */}
              <span className="absolute -top-1 -left-1 h-7 w-7 rounded-tl-2xl border-t-4 border-l-4 border-[#239B68]" />
              <span className="absolute -top-1 -right-1 h-7 w-7 rounded-tr-2xl border-t-4 border-r-4 border-[#239B68]" />
              <span className="absolute -bottom-1 -left-1 h-7 w-7 rounded-bl-2xl border-b-4 border-l-4 border-[#239B68]" />
              <span className="absolute -bottom-1 -right-1 h-7 w-7 rounded-br-2xl border-b-4 border-r-4 border-[#239B68]" />

              <QrCode className="h-20 w-20 text-white/90" strokeWidth={1.5} />
              <span className="mt-3 rounded-full bg-[#239B68] px-3.5 py-1 text-xs font-medium text-white">
                {t.checkout.scanDemoBtn}
              </span>
            </button>

            <p className="mt-6 text-sm font-medium text-white/90">{t.checkout.scanFramePrompt}</p>

            {scanError && (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#D9534F]/20 px-3 py-2 text-xs text-white">
                <span>{scanError}</span>
                <button
                  type="button"
                  onClick={() => setScanError('')}
                  className="font-semibold underline"
                >
                  {t.common.retry}
                </button>
              </div>
            )}
          </div>

          {/* Bottom Manual ID Fallback */}
          <div className="space-y-3 pb-2">
            {showManualInput && (
              <div className="space-y-2 rounded-2xl bg-white p-3.5 text-[#182630]">
                <div className="flex flex-wrap gap-1.5">
                  {station.bays
                    .filter((b) => b.status !== 'offline')
                    .map((bay) => (
                      <button
                        key={bay.id}
                        type="button"
                        onClick={() => {
                          setActiveBay(bay);
                          setManualCode(bay.chargerCode);
                        }}
                        className={`h-8 rounded-lg px-2.5 text-xs font-medium ${
                          activeBay.id === bay.id
                            ? 'bg-[#142C40] text-white'
                            : 'bg-[#F5F8F6] text-[#182630]'
                        }`}
                      >
                        {bay.label}
                      </button>
                    ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={manualCode}
                    onChange={(e) => setManualCode(e.target.value)}
                    placeholder={t.checkout.manualCodePlaceholder}
                    className="h-10 min-w-0 flex-1 rounded-xl border border-[#E5ECE7] px-3 text-xs text-[#182630]"
                  />
                  <button
                    type="button"
                    onClick={handleManualVerify}
                    className="h-10 shrink-0 rounded-xl bg-[#239B68] px-4 text-xs font-medium text-white"
                  >
                    {t.common.confirm}
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowManualInput((v) => !v)}
              className="w-full py-2 text-center text-xs font-medium text-white/80 underline"
            >
              {t.checkout.enterIdManually}
            </button>
          </div>
        </div>
      )}

      {/* SCREEN 7: CLEAN CHECKOUT SCREEN */}
      {step === 'confirm' && (
        <div className="animate-sheet-up max-h-[92vh] w-full max-w-[440px] overflow-y-auto rounded-t-[20px] bg-[#F5F8F6] p-5 pb-safe sm:rounded-2xl">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E5ECE7] sm:hidden" />

          {/* Header */}
          <div className="flex items-center justify-between pb-3">
            <button
              type="button"
              onClick={() => setStep('scan')}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#142C40]"
              aria-label={t.common.back}
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <h2 className="text-base font-semibold text-[#142C40]">{t.checkout.stepConfirmTitle}</h2>
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#718078]"
              aria-label={t.common.close}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {networkMode !== 'online' && (
            <div className="mb-3 rounded-2xl border border-[#E5A23B]/40 bg-white p-3 text-xs text-[#8A5A08]">
              <div className="flex items-center justify-between font-medium">
                <span className="flex items-center gap-1.5">
                  <WifiOff className="h-4 w-4" />
                  {t.checkout.basementOfflineLock}
                </span>
                <button type="button" onClick={onSwitchNetworkOnline} className="underline">
                  4G
                </button>
              </div>
              <p className="mt-1 text-[11px] text-[#718078]">{t.checkout.basementOfflineGuide}</p>
            </div>
          )}

          {/* 1. Selected Charger & Rate */}
          <div className="rounded-2xl border border-[#E5ECE7] bg-white p-4">
            <div className="text-[11px] text-[#718078]">
              {lang === 'hi' ? station.nameHi : station.nameEn}
            </div>
            <div className="mt-1 flex items-center justify-between">
              <div className="text-sm font-semibold text-[#142C40]">
                {activeBay.label} · {activeBay.connector} ({activeBay.powerKw} kW)
              </div>
              <span className="rounded-full bg-[#E0F3E9] px-2.5 py-0.5 text-xs font-medium text-[#239B68] tabular-nums">
                ₹{activeBay.pricePerKwh.toFixed(2)}
                {t.common.perKwh}
              </span>
            </div>
          </div>

          {/* 2. Transparent Estimated Cost */}
          <div className="mt-3 rounded-2xl border border-[#E5ECE7] bg-white p-4 text-xs tabular-nums">
            <div className="flex justify-between text-[#718078]">
              <span>
                {t.checkout.estEnergy} (~{estimatedSessionKwh} kWh)
              </span>
              <span className="font-medium text-[#182630]">₹{energySubtotal.toFixed(2)}</span>
            </div>
            <div className="mt-2 flex justify-between text-[#718078]">
              <span>{t.checkout.taxesGst}</span>
              <span className="font-medium text-[#182630]">₹{gstAmount.toFixed(2)}</span>
            </div>
            <div className="mt-3 flex justify-between border-t border-[#E5ECE7] pt-3 text-base font-semibold text-[#142C40]">
              <span>{t.checkout.estTotal}</span>
              <span>₹{estimatedTotal.toFixed(2)}</span>
            </div>
          </div>

          {/* 3. Payment Method */}
          <div className="mt-3 overflow-hidden rounded-2xl border border-[#E5ECE7] bg-white divide-y divide-[#E5ECE7]">
            {userMode === 'fleet' && (
              <button
                type="button"
                onClick={() => setPaymentMethod('fleet_billing')}
                className={`flex h-12 w-full items-center justify-between px-4 text-left text-xs ${
                  paymentMethod === 'fleet_billing' ? 'bg-[#E0F3E9]/45 font-semibold' : ''
                }`}
              >
                <span className="flex items-center gap-2 text-[#142C40]">
                  <Building2 className="h-4 w-4 text-[#239B68]" />
                  <span>{t.checkout.fleetCompanyBilling}</span>
                </span>
                <span
                  className={`h-4 w-4 rounded-full border ${
                    paymentMethod === 'fleet_billing'
                      ? 'border-[5px] border-[#239B68]'
                      : 'border-[#CBD5D0]'
                  }`}
                />
              </button>
            )}

            {[
              { id: 'upi_gpay', label: t.checkout.upiGpay, icon: Smartphone },
              { id: 'upi_phonepe', label: t.checkout.upiPhonepe, icon: Smartphone },
              { id: 'saved_card', label: t.checkout.savedCard, icon: CreditCard },
            ].map((pm) => {
              const Icon = pm.icon;
              const active = paymentMethod === pm.id;
              return (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setPaymentMethod(pm.id as typeof paymentMethod)}
                  className={`flex h-12 w-full items-center justify-between px-4 text-left text-xs ${
                    active ? 'bg-[#E0F3E9]/45 font-semibold' : ''
                  }`}
                >
                  <span className="flex items-center gap-2 text-[#182630]">
                    <Icon className="h-4 w-4 text-[#142C40]" />
                    <span>{pm.label}</span>
                  </span>
                  <span
                    className={`h-4 w-4 rounded-full border ${
                      active ? 'border-[5px] border-[#239B68]' : 'border-[#CBD5D0]'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Primary CTA */}
          <button
            type="button"
            disabled={paymentSubmittedLock}
            onClick={handleStartSession}
            className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-[14px] bg-[#239B68] text-sm font-semibold text-white transition-colors active:scale-[0.99] hover:bg-[#1E875A] disabled:opacity-60"
          >
            <Zap className="h-4 w-4" />
            <span>{t.checkout.payAndStart}</span>
          </button>

          {/* Subtle Recovery Test Link */}
          <div className="mt-3 flex justify-center gap-4 text-[11px] text-[#718078]">
            <button
              type="button"
              onClick={() => onTriggerEdgeCase('upi_failed', station)}
              className="hover:text-[#142C40] hover:underline"
            >
              {t.checkout.simUpiFail}
            </button>
            <button
              type="button"
              onClick={() => onTriggerEdgeCase('handshake_failed', station)}
              className="hover:text-[#142C40] hover:underline"
            >
              {t.checkout.simHandshakeFail}
            </button>
          </div>
        </div>
      )}

      {/* CONNECTING STATE */}
      {step === 'connecting' && (
        <div className="animate-sheet-up flex w-full max-w-[440px] flex-col items-center justify-center rounded-t-[20px] bg-white px-6 py-14 text-center sm:rounded-2xl">
          <div className="flex h-14 w-14 animate-pulse items-center justify-center rounded-full bg-[#E0F3E9] text-[#239B68]">
            <Zap className="h-7 w-7" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-[#142C40]">{t.checkout.connectingTitle}</h3>
          <p className="mt-1 text-xs text-[#718078]">{t.checkout.connectingSub}</p>
        </div>
      )}
    </div>
  );
};
