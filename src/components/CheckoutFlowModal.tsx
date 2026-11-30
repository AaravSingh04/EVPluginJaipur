import React, { useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CreditCard,
  Flashlight,
  Info,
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
  vehicle: Vehicle | null;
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
    'upi_generic' | 'upi_gpay' | 'upi_phonepe' | 'upi_paytm' | 'saved_card' | 'fleet_billing'
  >(userMode === 'fleet' ? 'fleet_billing' : profile.preferredPayment);

  const capacityKwh = vehicle?.batteryCapacityKwh ?? 40;
  const estimatedSessionKwh = Math.max(12, Math.min(30, +(capacityKwh * 0.45).toFixed(1)));
  const energySubtotal = +(estimatedSessionKwh * activeBay.pricePerKwh).toFixed(2);
  const gstAmount = activeBay.pricePerKwh === 0 ? 0 : +(energySubtotal * 0.05).toFixed(2);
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
    if (activeBay.pricePerKwh === 0) {
      return { en: 'Free Community Access', hi: 'निःशुल्क सामुदायिक चार्ज' };
    }
    switch (paymentMethod) {
      case 'fleet_billing':
        return {
          en: `Fleet • ${profile.fleetCompanyName}`,
          hi: `फ्लीट • ${profile.fleetCompanyName}`,
        };
      case 'upi_generic':
        return { en: 'UPI • Direct App', hi: 'UPI • डायरेक्ट ऐप' };
      case 'upi_phonepe':
        return { en: 'PhonePe (UPI)', hi: 'फोनपे (UPI)' };
      case 'upi_paytm':
        return { en: 'Paytm (UPI)', hi: 'पेटीएम (UPI)' };
      case 'saved_card':
        return { en: 'Card •• 4821', hi: 'कार्ड •• 4821' };
      default:
        return { en: 'Google Pay (UPI)', hi: 'गूगल पे (UPI)' };
    }
  };

  const handleStartSession = () => {
    if (paymentSubmittedLock) return;
    if (networkMode === 'offline' && paymentMethod !== 'fleet_billing' && activeBay.pricePerKwh > 0) {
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
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#142B3D]/55 p-0 sm:items-center sm:p-4"
    >
      {/* QR SCANNER */}
      {step === 'scan' && (
        <div className="animate-sheet-up flex h-full w-full max-w-[460px] flex-col justify-between bg-[#142B3D] p-5 pb-safe text-white sm:h-auto sm:min-h-[540px] sm:rounded-3xl">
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
                flashOn ? 'bg-[#16A36A] text-white' : 'bg-white/10 text-white'
              }`}
              aria-label="Flashlight"
            >
              <Flashlight className="h-5 w-5" />
            </button>
          </div>

          <div className="my-auto flex flex-col items-center py-6 text-center">
            <button
              type="button"
              onClick={handleQrScanned}
              className={`relative flex h-60 w-60 flex-col items-center justify-center rounded-3xl border-2 border-dashed transition-all active:scale-95 ${
                flashOn ? 'border-[#16A36A] bg-white/15' : 'border-[#16A36A]/85 bg-white/[0.06]'
              }`}
              aria-label={t.checkout.scanDemoBtn}
            >
              <span className="absolute -top-1 -left-1 h-7 w-7 rounded-tl-2xl border-t-4 border-l-4 border-[#16A36A]" />
              <span className="absolute -top-1 -right-1 h-7 w-7 rounded-tr-2xl border-t-4 border-r-4 border-[#16A36A]" />
              <span className="absolute -bottom-1 -left-1 h-7 w-7 rounded-bl-2xl border-b-4 border-l-4 border-[#16A36A]" />
              <span className="absolute -bottom-1 -right-1 h-7 w-7 rounded-br-2xl border-b-4 border-r-4 border-[#16A36A]" />

              <QrCode className="h-20 w-20 text-white/90" strokeWidth={1.5} />
              <span className="mt-3 rounded-full bg-[#16A36A] px-3.5 py-1 text-xs font-semibold text-white">
                {t.checkout.scanDemoBtn}
              </span>
            </button>

            <p className="mt-6 text-sm font-medium text-white/90">{t.checkout.scanFramePrompt}</p>

            {scanError && (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#E65353]/25 px-3 py-2 text-xs text-white">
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

          <div className="space-y-3 pb-2">
            {showManualInput && (
              <div className="space-y-2 rounded-2xl bg-white p-3.5 text-[#142B3D]">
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
                            ? 'bg-[#142B3D] text-white'
                            : 'bg-[#F6FAF8] text-[#142B3D]'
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
                    className="h-10 min-w-0 flex-1 rounded-xl border border-[#E4ECE8] px-3 text-xs text-[#142B3D]"
                  />
                  <button
                    type="button"
                    onClick={handleManualVerify}
                    className="h-10 shrink-0 rounded-xl bg-[#16A36A] px-4 text-xs font-semibold text-white"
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

      {/* CLEAN DEMO PAYMENT & CHECKOUT SCREEN */}
      {step === 'confirm' && (
        <div className="animate-sheet-up max-h-[92vh] w-full max-w-[460px] overflow-y-auto rounded-t-[24px] bg-[#F6FAF8] p-5 pb-safe sm:rounded-3xl">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E4ECE8] sm:hidden" />

          <div className="flex items-center justify-between pb-3">
            <button
              type="button"
              onClick={() => setStep('scan')}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#142B3D]"
              aria-label={t.common.back}
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <h2 className="text-base font-semibold text-[#142B3D]">{t.checkout.stepConfirmTitle}</h2>
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#718096]"
              aria-label={t.common.close}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Transparent Demo Payment Notice */}
          <div className="mb-3 flex items-start gap-2 rounded-2xl border border-[#F2A43A]/40 bg-white p-3 text-[11px] text-[#8A5A08]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              {lang === 'hi'
                ? 'डेमो भुगतान प्रवाह — कोई लाइव पेमेंट गेटवे जुड़ा नहीं है और असली पैसे नहीं कटेंगे।'
                : 'Demo payment flow — no live UPI gateway connected; no real funds will be charged.'}
            </span>
          </div>

          {networkMode !== 'online' && (
            <div className="mb-3 rounded-2xl border border-[#F2A43A]/40 bg-white p-3 text-xs text-[#8A5A08]">
              <div className="flex items-center justify-between font-semibold">
                <span className="flex items-center gap-1.5">
                  <WifiOff className="h-4 w-4" />
                  {t.checkout.basementOfflineLock}
                </span>
                <button type="button" onClick={onSwitchNetworkOnline} className="underline">
                  4G
                </button>
              </div>
              <p className="mt-1 text-[11px] text-[#718096]">{t.checkout.basementOfflineGuide}</p>
            </div>
          )}

          {/* Selected Charger & Rate */}
          <div className="rounded-2xl border border-[#E4ECE8] bg-white p-4">
            <div className="text-[11px] text-[#718096]">
              {lang === 'hi' ? station.nameHi : station.nameEn}
            </div>
            <div className="mt-1 flex items-center justify-between gap-2">
              <div className="text-sm font-semibold text-[#142B3D]">
                {activeBay.label} · {activeBay.connector} ({activeBay.powerKw} kW)
              </div>
              <span className="rounded-full bg-[#E7F7EF] px-2.5 py-0.5 text-xs font-semibold text-[#16A36A] tabular-nums">
                {activeBay.pricePerKwh === 0
                  ? lang === 'hi'
                    ? 'मुफ़्त'
                    : 'Free'
                  : `₹${activeBay.pricePerKwh.toFixed(2)}${t.common.perKwh}`}
              </span>
            </div>
          </div>

          {/* Transparent Estimated Cost Breakdown */}
          <div className="mt-3 rounded-2xl border border-[#E4ECE8] bg-white p-4 text-xs tabular-nums">
            <div className="flex justify-between text-[#718096]">
              <span>
                {t.checkout.estEnergy} (~{estimatedSessionKwh} kWh)
              </span>
              <span className="font-medium text-[#142B3D]">₹{energySubtotal.toFixed(2)}</span>
            </div>
            <div className="mt-2 flex justify-between text-[#718096]">
              <span>{t.checkout.taxesGst}</span>
              <span className="font-medium text-[#142B3D]">₹{gstAmount.toFixed(2)}</span>
            </div>
            <div className="mt-3 flex justify-between border-t border-[#E4ECE8] pt-3 text-base font-bold text-[#142B3D]">
              <span>{t.checkout.estTotal}</span>
              <span>₹{estimatedTotal.toFixed(2)}</span>
            </div>
          </div>

          {/* Indian UPI-First Payment Options */}
          {activeBay.pricePerKwh > 0 && (
            <div className="mt-3 divide-y divide-[#E4ECE8] overflow-hidden rounded-2xl border border-[#E4ECE8] bg-white">
              {userMode === 'fleet' && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('fleet_billing')}
                  className={`flex h-12 w-full items-center justify-between px-4 text-left text-xs ${
                    paymentMethod === 'fleet_billing' ? 'bg-[#E7F7EF]/55 font-semibold' : ''
                  }`}
                >
                  <span className="flex items-center gap-2 text-[#142B3D]">
                    <Building2 className="h-4 w-4 text-[#16A36A]" />
                    <span>{t.checkout.fleetCompanyBilling}</span>
                  </span>
                  <span
                    className={`h-4 w-4 rounded-full border ${
                      paymentMethod === 'fleet_billing'
                        ? 'border-[5px] border-[#16A36A]'
                        : 'border-[#CBD8D1]'
                    }`}
                  />
                </button>
              )}

              {[
                { id: 'upi_gpay', label: t.checkout.upiGpay, icon: Smartphone },
                { id: 'upi_phonepe', label: t.checkout.upiPhonepe, icon: Smartphone },
                { id: 'upi_paytm', label: t.checkout.upiPaytm, icon: Smartphone },
                { id: 'upi_generic', label: t.checkout.upiGeneric, icon: Smartphone },
                { id: 'saved_card', label: t.checkout.savedCard, icon: CreditCard },
              ].map((pm) => {
                const Icon = pm.icon;
                const active = paymentMethod === pm.id;
                return (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id as typeof paymentMethod)}
                    className={`flex h-11 w-full items-center justify-between px-4 text-left text-xs ${
                      active ? 'bg-[#E7F7EF]/55 font-semibold' : ''
                    }`}
                  >
                    <span className="flex items-center gap-2 text-[#142B3D]">
                      <Icon className="h-4 w-4 text-[#16A36A]" />
                      <span>{pm.label}</span>
                    </span>
                    <span
                      className={`h-4 w-4 rounded-full border ${
                        active ? 'border-[5px] border-[#16A36A]' : 'border-[#CBD8D1]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          )}

          {/* Primary CTA */}
          <button
            type="button"
            disabled={paymentSubmittedLock}
            onClick={handleStartSession}
            className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#16A36A] text-sm font-semibold text-white transition-colors active:scale-[0.99] hover:bg-[#128757] disabled:opacity-60"
          >
            <Zap className="h-4 w-4" />
            <span>{t.checkout.payAndStart}</span>
          </button>

          {/* Subtle Recovery Test Links */}
          <div className="mt-3 flex justify-center gap-4 text-[11px] text-[#718096]">
            <button
              type="button"
              onClick={() => onTriggerEdgeCase('upi_failed', station)}
              className="hover:text-[#142B3D] hover:underline"
            >
              {t.checkout.simUpiFail}
            </button>
            <button
              type="button"
              onClick={() => onTriggerEdgeCase('handshake_failed', station)}
              className="hover:text-[#142B3D] hover:underline"
            >
              {t.checkout.simHandshakeFail}
            </button>
          </div>
        </div>
      )}

      {/* CONNECTING STATE */}
      {step === 'connecting' && (
        <div className="animate-sheet-up flex w-full max-w-[440px] flex-col items-center justify-center rounded-t-[24px] bg-white px-6 py-14 text-center sm:rounded-3xl">
          <div className="flex h-14 w-14 animate-pulse items-center justify-center rounded-full bg-[#E7F7EF] text-[#16A36A]">
            <Zap className="h-7 w-7" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-[#142B3D]">{t.checkout.connectingTitle}</h3>
          <p className="mt-1 text-xs text-[#718096]">{t.checkout.connectingSub}</p>
        </div>
      )}
    </div>
  );
};
