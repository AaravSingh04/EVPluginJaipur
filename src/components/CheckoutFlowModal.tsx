import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CreditCard,
  Flashlight,
  Info,
  QrCode,
  ShieldCheck,
  Smartphone,
  ThermometerSun,
  WifiOff,
  X,
  Zap,
} from 'lucide-react';
import {
  Booking,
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
import {
  canStartChargingFromBay,
  findAlternativeBayInStation,
  isFleetMode,
} from '../utils/stationHelpers';
import {
  calculateChargingEstimate,
  ChargingEstimate,
  DEFAULT_DEMO_VEHICLE,
} from '../utils/chargingEstimate';

interface CheckoutFlowModalProps {
  station: ChargingStation;
  initialBay: ChargingBay;
  bookings: Booking[];
  vehicle: Vehicle | null;
  profile: UserProfile;
  userMode: UserMode;
  networkMode: NetworkMode;
  ambientTempC: number;
  lang: Language;
  t: Translations;
  onClose: () => void;
  onBrowseAlternatives: () => void;
  onConfirmStart: (params: {
    bay: ChargingBay;
    paymentMethodEn: string;
    paymentMethodHi: string;
    includePass: boolean;
    startSocPct: number;
    targetSocPct: number;
    estimate: ChargingEstimate;
  }) => void;
  onTriggerEdgeCase: (edgeCase: EdgeCaseType, station?: ChargingStation) => void;
  onSwitchNetworkOnline: () => void;
}

export const CheckoutFlowModal: React.FC<CheckoutFlowModalProps> = ({
  station,
  initialBay,
  bookings,
  vehicle,
  profile,
  userMode,
  networkMode,
  ambientTempC,
  lang,
  t,
  onClose,
  onBrowseAlternatives,
  onConfirmStart,
  onTriggerEdgeCase,
  onSwitchNetworkOnline,
}) => {
  const isFleet = isFleetMode(userMode);
  const [step, setStep] = useState<'scan' | 'confirm' | 'connecting'>('scan');
  const [activeBayId, setActiveBayId] = useState<string>(initialBay.id);
  const [flashOn, setFlashOn] = useState(false);
  const [showManualInput, setShowManualInput] = useState(false);
  const [manualCode, setManualCode] = useState(initialBay.chargerCode);
  const [scanError, setScanError] = useState('');
  const [confirmError, setConfirmError] = useState('');
  const [paymentSubmittedLock, setPaymentSubmittedLock] = useState(false);

  const [startSocPct, setStartSocPct] = useState<number>(32);
  const [targetSocPct, setTargetSocPct] = useState<number>(80);

  const [paymentMethod, setPaymentMethod] = useState<
    'upi_generic' | 'upi_gpay' | 'upi_phonepe' | 'upi_paytm' | 'saved_card' | 'fleet_billing'
  >(isFleet ? 'fleet_billing' : profile.preferredPayment === 'fleet_billing' ? 'upi_gpay' : profile.preferredPayment);

  // Always resolve against the latest live station bays
  const activeBay = useMemo(
    () => station.bays.find((b) => b.id === activeBayId) ?? initialBay,
    [station.bays, activeBayId, initialBay]
  );

  const bayValidation = useMemo(
    () => canStartChargingFromBay(station, activeBay, bookings),
    [station, activeBay, bookings]
  );

  const alternativeBay = useMemo(
    () => findAlternativeBayInStation(station, activeBay.id, bookings),
    [station, activeBay.id, bookings]
  );

  const estimate = useMemo(
    () =>
      calculateChargingEstimate({
        bay: activeBay,
        vehicle,
        startSocPct,
        targetSocPct,
        ambientTempC,
      }),
    [activeBay, vehicle, startSocPct, targetSocPct, ambientTempC]
  );

  const getValidationErrorText = (
    reason: 'ok' | 'reserved_by_user' | 'occupied' | 'offline' | 'reservation_expired',
    bayLabel: string
  ) => {
    if (reason === 'offline') {
      return lang === 'hi'
        ? `${bayLabel} अभी ऑफलाइन है। कृपया कोई अन्य उपलब्ध बे चुनें।`
        : `${bayLabel} is currently offline. Please select another available bay.`;
    }
    if (reason === 'reservation_expired') {
      return lang === 'hi'
        ? `${bayLabel} की बुकिंग की समय-सीमा समाप्त हो गई है। कृपया नया खाली बे चुनें।`
        : `Your reservation for ${bayLabel} has expired. Please select an available bay.`;
    }
    return lang === 'hi'
      ? `${bayLabel} अभी व्यस्त (Occupied) है। सीधे चार्जिंग केवल खाली बे या सक्रिय बुकिंग पर उपलब्ध है।`
      : `${bayLabel} is currently occupied. Direct charging is only allowed on an available bay or active reservation.`;
  };

  const handleQrScanned = () => {
    const check = canStartChargingFromBay(station, activeBay, bookings);
    if (!check.allowed) {
      setScanError(getValidationErrorText(check.reason, activeBay.label));
      return;
    }
    setScanError('');
    setConfirmError('');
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
    const check = canStartChargingFromBay(station, found, bookings);
    if (!check.allowed) {
      setActiveBayId(found.id);
      setScanError(getValidationErrorText(check.reason, found.label));
      return;
    }
    setActiveBayId(found.id);
    setScanError('');
    setConfirmError('');
    setStep('confirm');
  };

  const getPaymentLabels = (): { en: string; hi: string } => {
    if (activeBay.pricePerKwh === 0) {
      return { en: 'Free Community Access', hi: 'निःशुल्क सामुदायिक चार्ज' };
    }
    switch (paymentMethod) {
      case 'fleet_billing':
        return {
          en: `Company Billing • ${profile.fleetCompanyName}`,
          hi: `कंपनी बिलिंग • ${profile.fleetCompanyName}`,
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

    // Revalidate bay availability immediately before confirming payment
    const latestCheck = canStartChargingFromBay(station, activeBay, bookings);
    if (!latestCheck.allowed) {
      setConfirmError(getValidationErrorText(latestCheck.reason, activeBay.label));
      return;
    }

    if (networkMode === 'offline' && paymentMethod !== 'fleet_billing' && activeBay.pricePerKwh > 0) {
      onTriggerEdgeCase('internet_unavailable', station);
      return;
    }

    setConfirmError('');
    setPaymentSubmittedLock(true);
    setStep('connecting');
    const labels = getPaymentLabels();
    setTimeout(() => {
      onConfirmStart({
        bay: activeBay,
        paymentMethodEn: labels.en,
        paymentMethodHi: labels.hi,
        includePass: false,
        startSocPct: estimate.startSocPct,
        targetSocPct: estimate.targetSocPct,
        estimate,
      });
    }, 850);
  };

  const handleSwitchToAlternativeBay = () => {
    if (!alternativeBay) return;
    setActiveBayId(alternativeBay.id);
    setManualCode(alternativeBay.chargerCode);
    setScanError('');
    setConfirmError('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={step === 'scan' ? t.checkout.stepScanTitle : t.checkout.stepConfirmTitle}
      className="fixed inset-0 z-[500] flex items-end justify-center bg-[#252C29]/50 p-0 sm:items-center sm:p-4"
    >
      {/* DEMO QR SCANNER */}
      {step === 'scan' && (
        <div className="animate-sheet-up flex h-full w-full max-w-[460px] flex-col justify-between bg-[#252C29] p-5 pb-safe text-white sm:h-auto sm:min-h-[540px] sm:rounded-3xl">
          <div className="flex items-center justify-between pt-safe">
            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white"
              aria-label={t.common.close}
            >
              <X className="h-5 w-5" />
            </button>
            <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium text-white/85">
              {lang === 'hi' ? 'डेमो QR स्कैनर' : 'Demo QR Scanner'}
            </span>
            <button
              type="button"
              onClick={() => setFlashOn((f) => !f)}
              className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                flashOn ? 'bg-[#245C43] text-white' : 'bg-white/10 text-white'
              }`}
              aria-label="Flashlight"
            >
              <Flashlight className="h-5 w-5" />
            </button>
          </div>

          <div className="my-auto flex flex-col items-center py-6 text-center">
            <div className="mb-3 rounded-full bg-white/10 px-3 py-1 text-[11px] text-white/85">
              {lang === 'hi' ? station.nameHi : station.nameEn} · {activeBay.label}
            </div>

            <button
              type="button"
              onClick={handleQrScanned}
              className={`relative flex h-56 w-56 flex-col items-center justify-center rounded-3xl border border-dashed transition-all active:scale-95 ${
                flashOn ? 'border-[#E8F1EA] bg-white/12' : 'border-[#E8F1EA]/55 bg-white/[0.05]'
              }`}
              aria-label={t.checkout.scanDemoBtn}
            >
              <span className="absolute -top-1 -left-1 h-7 w-7 rounded-tl-2xl border-t-4 border-l-4 border-[#3A7959]" />
              <span className="absolute -top-1 -right-1 h-7 w-7 rounded-tr-2xl border-t-4 border-r-4 border-[#3A7959]" />
              <span className="absolute -bottom-1 -left-1 h-7 w-7 rounded-bl-2xl border-b-4 border-l-4 border-[#3A7959]" />
              <span className="absolute -bottom-1 -right-1 h-7 w-7 rounded-br-2xl border-b-4 border-r-4 border-[#3A7959]" />

              <QrCode className="h-20 w-20 text-white/90" strokeWidth={1.5} />
              <span className="mt-3 rounded-full bg-[#245C43] px-3.5 py-1.5 text-xs font-medium text-white">
                {t.checkout.scanDemoBtn}
              </span>
            </button>

            <p className="mt-4 text-sm font-medium text-white/90">{t.checkout.scanFramePrompt}</p>

            {scanError && (
              <div className="mt-3 w-full rounded-xl bg-[#C83F39]/25 p-3 text-left text-xs text-white">
                <p>{scanError}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {alternativeBay && (
                    <button
                      type="button"
                      onClick={handleSwitchToAlternativeBay}
                      className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-[#245C43]"
                    >
                      {lang === 'hi'
                        ? `${alternativeBay.label} चुनें`
                        : `Switch to ${alternativeBay.label}`}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onBrowseAlternatives}
                    className="rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white"
                  >
                    {lang === 'hi' ? 'अन्य हब देखें' : 'Explore nearby hubs'}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3 pb-2">
            {showManualInput && (
              <div className="space-y-2 rounded-2xl bg-white p-3.5 text-[#252C29]">
                <div className="flex flex-wrap gap-1.5">
                  {station.bays.map((bay) => {
                    const check = canStartChargingFromBay(station, bay, bookings);
                    return (
                      <button
                        key={bay.id}
                        type="button"
                        onClick={() => {
                          setActiveBayId(bay.id);
                          setManualCode(bay.chargerCode);
                          setScanError('');
                        }}
                        className={`h-8 rounded-lg px-2.5 text-xs font-medium ${
                          activeBay.id === bay.id
                            ? 'bg-[#245C43] text-white'
                            : check.allowed
                              ? 'bg-[#F5F5EF] text-[#252C29]'
                              : 'bg-[#FFF0EE] text-[#C83F39]'
                        }`}
                      >
                        {bay.label}{' '}
                        {!check.allowed
                          ? bay.status === 'offline'
                            ? `(${t.common.offline})`
                            : `(${t.common.occupied})`
                          : ''}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={manualCode}
                    onChange={(e) => setManualCode(e.target.value)}
                    placeholder={t.checkout.manualCodePlaceholder}
                    className="h-10 min-w-0 flex-1 rounded-xl border border-[#E5E8E1] px-3 text-xs text-[#252C29]"
                  />
                  <button
                    type="button"
                    onClick={handleManualVerify}
                    className="h-10 shrink-0 rounded-xl bg-[#245C43] px-4 text-xs font-medium text-white"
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

      {/* CLEAN COMPACT PAYMENT & CHECKOUT */}
      {step === 'confirm' && (
        <div className="animate-sheet-up max-h-[92vh] w-full max-w-[460px] overflow-y-auto rounded-t-[24px] bg-[#F5F5EF] p-5 pb-safe sm:rounded-3xl">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E5E8E1] sm:hidden" />

          <div className="flex items-center justify-between pb-3">
            <button
              type="button"
              onClick={() => setStep('scan')}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#252C29]"
              aria-label={t.common.back}
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <h2 className="text-base font-semibold text-[#252C29]">{t.checkout.stepConfirmTitle}</h2>
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#777F78]"
              aria-label={t.common.close}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Honest Simulated Payment Disclosure */}
          <div className="mb-3 flex items-start gap-2 rounded-xl bg-[#E8F1EA] p-3 text-[11px] text-[#245C43]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              {lang === 'hi'
                ? 'सिम्युलेटेड डेमो भुगतान प्रवाह — कोई लाइव पेमेंट गेटवे जुड़ा नहीं है और कोई वास्तविक धनराशि नहीं काटी जाती। नीचे दिखाया गया कुल एक अनुमान है।'
                : 'Simulated payment flow — no live payment gateway connected and no real money is collected. Totals below are estimates.'}
            </span>
          </div>

          {/* Revalidation Error if bay became occupied / offline */}
          {(confirmError || !bayValidation.allowed) && (
            <div className="mb-3 rounded-xl border border-[#C83F39]/30 bg-[#FFF0EE] p-3 text-xs text-[#252C29]">
              <div className="flex items-center gap-1.5 font-semibold text-[#C83F39]">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  {confirmError || getValidationErrorText(bayValidation.reason, activeBay.label)}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {alternativeBay && (
                  <button
                    type="button"
                    onClick={handleSwitchToAlternativeBay}
                    className="rounded-lg bg-[#245C43] px-3 py-1.5 text-[11px] font-semibold text-white"
                  >
                    {lang === 'hi'
                      ? `${alternativeBay.label} पर स्विच करें`
                      : `Switch to ${alternativeBay.label}`}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onBrowseAlternatives}
                  className="rounded-lg border border-[#E5E8E1] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#252C29]"
                >
                  {lang === 'hi' ? 'अन्य हब देखें' : 'Find nearby hubs'}
                </button>
              </div>
            </div>
          )}

          {networkMode !== 'online' && (
            <div className="mb-3 rounded-xl border border-[#C83F39]/30 bg-[#FFF0EE] p-3 text-xs text-[#C83F39]">
              <div className="flex items-center justify-between font-semibold">
                <span className="flex items-center gap-1.5">
                  <WifiOff className="h-4 w-4" />
                  {t.checkout.basementOfflineLock}
                </span>
                <button type="button" onClick={onSwitchNetworkOnline} className="underline">
                  {lang === 'hi' ? '4G सिम्युलेट करें' : 'Simulate 4G'}
                </button>
              </div>
              <p className="mt-1 text-[11px] text-[#252C29]">{t.checkout.basementOfflineGuide}</p>
            </div>
          )}

          {/* Adjustable Battery Target SoC% */}
          <div className="mb-3 rounded-2xl border border-[#E5E8E1] bg-white p-3.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#252C29]">
                {lang === 'hi' ? 'बैटरी चार्ज लक्ष्य समायोजित करें' : 'Adjust Charging Target'}
              </span>
              <span className="font-semibold text-[#245C43] tabular-nums">
                {estimate.startSocPct}% → {estimate.targetSocPct}%
              </span>
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-3 tabular-nums">
              <div>
                <div className="flex justify-between text-[11px] text-[#777F78]">
                  <span>{lang === 'hi' ? 'शुरुआती %' : 'Start SoC'}</span>
                  <span>{estimate.startSocPct}%</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={85}
                  step={1}
                  value={startSocPct}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setStartSocPct(val);
                    if (targetSocPct < val + 5) setTargetSocPct(Math.min(100, val + 5));
                  }}
                  className="mt-1 w-full accent-[#245C43]"
                  aria-label={lang === 'hi' ? 'शुरुआती बैटरी %' : 'Starting battery percentage'}
                />
              </div>
              <div>
                <div className="flex justify-between text-[11px] text-[#777F78]">
                  <span>{lang === 'hi' ? 'लक्ष्य %' : 'Target SoC'}</span>
                  <span>{estimate.targetSocPct}%</span>
                </div>
                <input
                  type="range"
                  min={Math.min(100, estimate.startSocPct + 5)}
                  max={100}
                  step={1}
                  value={targetSocPct}
                  onChange={(e) => setTargetSocPct(Number(e.target.value))}
                  className="mt-1 w-full accent-[#245C43]"
                  aria-label={lang === 'hi' ? 'लक्ष्य बैटरी %' : 'Target battery percentage'}
                />
              </div>
            </div>

            <div className="mt-2 text-[11px] text-[#777F78]">
              {estimate.isDefaultVehicleAssumed
                ? lang === 'hi'
                  ? `कोई वाहन चयनित नहीं — ${DEFAULT_DEMO_VEHICLE.nameHi} के आधार पर अनुमान`
                  : `No vehicle configured — using ${DEFAULT_DEMO_VEHICLE.nameEn}`
                : lang === 'hi'
                  ? `चयनित वाहन: ${vehicle?.name} (${estimate.batteryCapacityKwh} kWh · अधिकतम ${estimate.vehicleMaxPowerKw} kW)`
                  : `Vehicle: ${vehicle?.name} (${estimate.batteryCapacityKwh} kWh · max ${estimate.vehicleMaxPowerKw} kW)`}
            </div>
          </div>

          {/* Unified Summary Card (Charger + Rate + Estimate Breakdown) */}
          <div className="rounded-2xl border border-[#E5E8E1] bg-white p-4 text-xs tabular-nums">
            <div className="text-[11px] text-[#777F78]">
              {lang === 'hi' ? station.nameHi : station.nameEn}
            </div>
            <div className="mt-1 flex items-center justify-between gap-2 border-b border-[#E5E8E1] pb-3">
              <div>
                <span className="text-sm font-semibold text-[#252C29]">
                  {activeBay.label} · {activeBay.connector} ({activeBay.powerKw} kW)
                </span>
                {estimate.effectivePowerKw < activeBay.powerKw && (
                  <div className="text-[11px] text-[#777F78]">
                    {lang === 'hi'
                      ? `वाहन सीमा: अधिकतम ${estimate.effectivePowerKw} kW`
                      : `Vehicle intake limit: ${estimate.effectivePowerKw} kW max`}
                  </div>
                )}
              </div>
              <span className="font-medium text-[#245C43]">
                {activeBay.pricePerKwh === 0
                  ? lang === 'hi'
                    ? 'मुफ़्त'
                    : 'Free'
                  : `₹${activeBay.pricePerKwh.toFixed(2)}${t.common.perKwh}`}
              </span>
            </div>

            <div className="mt-3 space-y-1.5">
              <div className="flex justify-between text-[#777F78]">
                <span>
                  {t.checkout.estEnergy} (~{estimate.energyKwh.toFixed(2)} kWh)
                </span>
                <span className="text-[#252C29]">₹{estimate.energyCostInr.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#777F78]">
                <span>{lang === 'hi' ? 'सामान्य अनुमानित समय' : 'Normal est. duration'}</span>
                <span className="text-[#252C29]">
                  ~{estimate.normalDurationMin} {lang === 'hi' ? 'मिनट' : 'min'}
                </span>
              </div>
              {estimate.isHeatThrottled && (
                <div className="flex justify-between text-[#C83F39]">
                  <span>
                    {lang === 'hi'
                      ? `गर्मी-समायोजित समय (${ambientTempC}°C)`
                      : `Heat-adjusted duration (${ambientTempC}°C)`}
                  </span>
                  <span className="font-semibold">
                    ~{estimate.heatAdjustedDurationMin} {lang === 'hi' ? 'मिनट' : 'min'} (+
                    {estimate.extraHeatMinutes}m)
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#777F78]">
                <span>{lang === 'hi' ? 'प्लेटफ़ॉर्म / सेवा शुल्क' : 'Platform / Service fee'}</span>
                <span className="text-[#245C43]">₹{estimate.serviceFeeInr.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#777F78]">
                <span>{t.checkout.taxesGst}</span>
                <span className="text-[#252C29]">₹{estimate.gstInr.toFixed(2)}</span>
              </div>
            </div>

            <div className="mt-3 flex items-baseline justify-between border-t border-[#E5E8E1] pt-3">
              <div>
                <span className="text-sm font-medium text-[#252C29]">{t.checkout.estTotal}</span>
                <div className="text-[10px] text-[#777F78]">
                  {lang === 'hi' ? 'अनुमानित राशि (अंतिम बिल kWh अनुसार)' : 'Estimated amount (billed by kWh)'}
                </div>
              </div>
              <span className="text-xl font-semibold text-[#245C43]">
                ₹{estimate.estimatedTotalInr.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Payment Options */}
          {activeBay.pricePerKwh > 0 && (
            <div className="mt-3 divide-y divide-[#E5E8E1] overflow-hidden rounded-2xl border border-[#E5E8E1] bg-white">
              {isFleet && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('fleet_billing')}
                  className={`flex w-full items-center justify-between px-4 py-3 text-left text-xs ${
                    paymentMethod === 'fleet_billing' ? 'bg-[#E8F1EA]/65 font-semibold' : ''
                  }`}
                >
                  <span className="flex items-center gap-2.5 text-[#252C29]">
                    <Building2 className="h-4 w-4 text-[#245C43]" />
                    <span>
                      <span className="block">
                        {lang === 'hi'
                          ? `कंपनी बिलिंग • ${profile.fleetCompanyName}`
                          : `Company Billing • ${profile.fleetCompanyName}`}
                      </span>
                      <span className="text-[10px] font-normal text-[#777F78]">
                        {lang === 'hi'
                          ? `ड्राइवर ID: ${profile.fleetDriverId} • कोई व्यक्तिगत वॉलेट आवश्यक नहीं`
                          : `Driver ID: ${profile.fleetDriverId} • No personal wallet reload needed`}
                      </span>
                    </span>
                  </span>
                  <span
                    className={`h-4 w-4 shrink-0 rounded-full border ${
                      paymentMethod === 'fleet_billing'
                        ? 'border-[5px] border-[#245C43]'
                        : 'border-[#A2A8A2]'
                    }`}
                  />
                </button>
              )}

              {(!isFleet || profile.allowPersonalPaymentFallback) &&
                [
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
                        active ? 'bg-[#E8F1EA]/55 font-semibold' : ''
                      }`}
                    >
                      <span className="flex items-center gap-2 text-[#252C29]">
                        <Icon className="h-4 w-4 text-[#245C43]" />
                        <span>{pm.label}</span>
                      </span>
                      <span
                        className={`h-4 w-4 rounded-full border ${
                          active ? 'border-[5px] border-[#245C43]' : 'border-[#A2A8A2]'
                        }`}
                      />
                    </button>
                  );
                })}

              {isFleet && !profile.allowPersonalPaymentFallback && (
                <div className="flex items-center gap-2 bg-[#F5F5EF]/70 px-4 py-2.5 text-[11px] text-[#777F78]">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#245C43]" />
                  <span>
                    {lang === 'hi'
                      ? 'फ्लीट नीति के अनुसार कंपनी बिलिंग डिफ़ॉल्ट है। व्यक्तिगत UPI/कार्ड विकल्प प्रबंधन द्वारा बंद है।'
                      : 'Company billing is active by fleet policy. Personal UPI/card fallback is disabled by manager.'}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Pre-payment Heat Advisory right above Confirmation Button */}
          {estimate.isHeatThrottled && (
            <div
              className={`mt-3 rounded-2xl border p-3.5 text-xs ${
                estimate.heatSeverity === 'high_red'
                  ? 'border-[#C83F39]/35 bg-[#FFF0EE]'
                  : 'border-[#E5A13B]/40 bg-[#E5A13B]/12'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <ThermometerSun
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    estimate.heatSeverity === 'high_red' ? 'text-[#C83F39]' : 'text-[#9B6612]'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div
                    className={`font-semibold ${
                      estimate.heatSeverity === 'high_red' ? 'text-[#C83F39]' : 'text-[#9B6612]'
                    }`}
                  >
                    {lang === 'hi'
                      ? `उच्च परिवेश तापमान (${ambientTempC}°C) — चार्जिंग में अधिक समय लग सकता है`
                      : `High ambient temperature (${ambientTempC}°C) — Charging may take longer`}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#252C29]">
                    {lang === 'hi'
                      ? `सामान्य समय: ~${estimate.normalDurationMin} मिनट → गर्मी-समायोजित अनुमान: ~${estimate.heatAdjustedDurationMin} मिनट। उच्च परिवेश तापमान चार्जिंग गति को कम कर सकता है (उदाहरणात्मक डेमो अनुमान)।`
                      : `Normal: ~${estimate.normalDurationMin} min → Heat-adjusted: ~${estimate.heatAdjustedDurationMin} min. High ambient temperatures may reduce charging speed (illustrative prototype assumption).`}
                  </p>
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={paymentSubmittedLock || !bayValidation.allowed}
            onClick={handleStartSession}
            className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#245C43] text-sm font-medium text-white transition-colors active:scale-[0.99] hover:bg-[#3A7959] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Zap className="h-4 w-4" />
            <span>
              {isFleet && paymentMethod === 'fleet_billing' && activeBay.pricePerKwh > 0
                ? lang === 'hi'
                  ? 'कंपनी बिलिंग से चार्ज शुरू करें (डेमो)'
                  : 'Confirm Company Billing & Start (Demo)'
                : t.checkout.payAndStart}
            </span>
          </button>

          <div className="mt-3 flex justify-center gap-4 text-[11px] text-[#777F78]">
            <button
              type="button"
              onClick={() => onTriggerEdgeCase('upi_failed', station)}
              className="hover:text-[#252C29] hover:underline"
            >
              {t.checkout.simUpiFail}
            </button>
            <button
              type="button"
              onClick={() => onTriggerEdgeCase('handshake_failed', station)}
              className="hover:text-[#252C29] hover:underline"
            >
              {t.checkout.simHandshakeFail}
            </button>
          </div>
        </div>
      )}

      {step === 'connecting' && (
        <div className="animate-sheet-up flex w-full max-w-[440px] flex-col items-center justify-center rounded-t-[24px] bg-white px-6 py-14 text-center sm:rounded-3xl">
          <div className="flex h-14 w-14 animate-pulse items-center justify-center rounded-full bg-[#E8F1EA] text-[#245C43]">
            <Zap className="h-7 w-7" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-[#252C29]">{t.checkout.connectingTitle}</h3>
          <p className="mt-1 text-xs text-[#777F78]">{t.checkout.connectingSub}</p>
        </div>
      )}
    </div>
  );
};
