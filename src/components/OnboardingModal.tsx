import React, { useState } from 'react';
import {
  Building2,
  Car,
  Check,
  Mail,
  ShieldCheck,
  Smartphone,
  User,
  Zap,
} from 'lucide-react';
import { Language, UserMode, Vehicle } from '../types';
import { Translations } from '../i18n/translations';

interface OnboardingModalProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  vehicles: Vehicle[];
  initialMode: UserMode;
  initialVehicleId: string;
  onlyAuthStep?: boolean;
  t: Translations;
  onCompleteGuest: (mode: UserMode, vehicleId: string) => void;
  onCompleteAuth: (params: {
    name: string;
    email: string;
    phone: string;
    authProvider: 'gmail' | 'phone';
    mode: UserMode;
    vehicleId: string;
  }) => void;
  onClose?: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  lang,
  onChangeLang,
  vehicles,
  initialMode,
  initialVehicleId,
  onlyAuthStep = false,
  t,
  onCompleteGuest,
  onCompleteAuth,
  onClose,
}) => {
  const [step, setStep] = useState<'setup' | 'auth'>(onlyAuthStep ? 'auth' : 'setup');
  const [authTab, setAuthTab] = useState<'gmail' | 'phone'>('gmail');
  const [mode, setMode] = useState<UserMode>(initialMode);
  const [vehicleId, setVehicleId] = useState<string>(initialVehicleId);
  const [email, setEmail] = useState(
    mode === 'fleet' ? 'rajesh.fleet@gmail.com' : 'aarav.mathur@gmail.com'
  );
  const [phone, setPhone] = useState('98290 11402');
  const [name, setName] = useState(mode === 'fleet' ? 'Rajesh Sharma' : 'Aarav Mathur');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [authErrorKey, setAuthErrorKey] = useState<'' | 'gmail_invalid' | 'otp_invalid'>('');

  const authErrorMessage =
    authErrorKey === 'gmail_invalid'
      ? t.onboarding.gmailInvalid
      : authErrorKey === 'otp_invalid'
        ? lang === 'hi'
          ? 'कृपया डेमो OTP 1234 दर्ज करें।'
          : 'Please enter demo OTP 1234.'
        : '';

  const handleGmailLogin = () => {
    const cleaned = email.trim().toLowerCase();
    if (!cleaned || !/^[^\s@]+@gmail\.com$/i.test(cleaned)) {
      setAuthErrorKey('gmail_invalid');
      return;
    }
    setAuthErrorKey('');
    onCompleteAuth({
      name: name.trim() || 'Jaipur EV Driver',
      email: cleaned,
      phone,
      authProvider: 'gmail',
      mode,
      vehicleId,
    });
  };

  const handleVerifyOtp = () => {
    if (otp.trim() !== '1234') {
      setAuthErrorKey('otp_invalid');
      return;
    }
    setAuthErrorKey('');
    onCompleteAuth({
      name: name.trim() || 'Jaipur EV Driver',
      email: email.trim(),
      phone,
      authProvider: 'phone',
      mode,
      vehicleId,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.onboarding.welcomeTitle}
      className="fixed inset-0 z-[70] flex items-end justify-center bg-[#142C40]/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div className="animate-sheet-up max-h-[92vh] w-full max-w-[440px] overflow-y-auto rounded-t-[20px] bg-white p-5 pb-safe sm:rounded-2xl">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E5ECE7] sm:hidden" />

        {/* Header + Language Toggle */}
        <div className="flex items-center justify-between gap-2 border-b border-[#E5ECE7] pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#142C40]">
              <Zap className="h-4 w-4 text-[#239B68]" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#142C40]">{t.appName}</div>
              <div className="text-[10px] text-[#718078]">{t.tagline}</div>
            </div>
          </div>

          <div
            className="inline-flex rounded-xl border border-[#E5ECE7] bg-[#F5F8F6] p-0.5"
            role="group"
            aria-label={t.onboarding.chooseLanguage}
          >
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                lang === 'en' ? 'bg-[#142C40] text-white' : 'text-[#718078]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('hi')}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                lang === 'hi' ? 'bg-[#142C40] text-white' : 'text-[#718078]'
              }`}
            >
              हिंदी
            </button>
          </div>
        </div>

        {step === 'setup' && (
          <div className="mt-4 space-y-4">
            <div>
              <h1 className="text-lg font-semibold leading-snug text-[#142C40]">
                {t.onboarding.welcomeTitle}
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-[#718078]">
                {t.onboarding.welcomeSub}
              </p>
            </div>

            <div>
              <label className="text-[11px] font-semibold tracking-wide text-[#718078] uppercase">
                {t.onboarding.whoAreYou}
              </label>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    setMode('personal');
                    setVehicleId('veh-nexon');
                    setName('Aarav Mathur');
                    setEmail('aarav.mathur@gmail.com');
                  }}
                  className={`flex items-start gap-2.5 rounded-2xl border p-3 text-left transition-colors ${
                    mode === 'personal'
                      ? 'border-[#142C40] bg-[#F5F8F6]'
                      : 'border-[#E5ECE7] bg-white'
                  }`}
                >
                  <User className="mt-0.5 h-4 w-4 shrink-0 text-[#142C40]" />
                  <div>
                    <div className="text-xs font-semibold text-[#142C40]">
                      {t.onboarding.personalOption}
                    </div>
                    <div className="mt-0.5 text-[11px] leading-snug text-[#718078]">
                      {t.onboarding.personalOptionSub}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMode('fleet');
                    setVehicleId('veh-byd-fleet');
                    setName('Rajesh Sharma');
                    setEmail('rajesh.fleet@gmail.com');
                    onChangeLang('hi');
                  }}
                  className={`flex items-start gap-2.5 rounded-2xl border p-3 text-left transition-colors ${
                    mode === 'fleet'
                      ? 'border-[#142C40] bg-[#F5F8F6]'
                      : 'border-[#E5ECE7] bg-white'
                  }`}
                >
                  <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#239B68]" />
                  <div>
                    <div className="text-xs font-semibold text-[#142C40]">
                      {t.onboarding.fleetOption}
                    </div>
                    <div className="mt-0.5 text-[11px] leading-snug text-[#718078]">
                      {t.onboarding.fleetOptionSub}
                    </div>
                  </div>
                </button>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold tracking-wide text-[#718078] uppercase">
                {t.onboarding.selectVehicle}
              </label>
              <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {vehicles.map((veh) => {
                  const active = veh.id === vehicleId;
                  return (
                    <button
                      key={veh.id}
                      type="button"
                      onClick={() => setVehicleId(veh.id)}
                      className={`flex h-10 items-center justify-between rounded-xl border px-3 text-left text-xs transition-colors ${
                        active
                          ? 'border-[#239B68] bg-[#E0F3E9]/50 font-semibold text-[#142C40]'
                          : 'border-[#E5ECE7] bg-white text-[#182630]'
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <Car className="h-3.5 w-3.5 shrink-0 text-[#718078]" />
                        <span className="truncate">{veh.name}</span>
                      </span>
                      <span className="ml-2 shrink-0 text-[10px] font-medium text-[#718078]">
                        {veh.connector}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Guest OR Gmail Login Choices */}
            <div className="space-y-2 border-t border-[#E5ECE7] pt-3">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('gmail');
                  setStep('auth');
                }}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-[14px] bg-[#142C40] text-sm font-medium text-white active:scale-[0.99]"
              >
                <Mail className="h-4 w-4 text-[#239B68]" />
                <span>{t.onboarding.continueWithGmail}</span>
              </button>
              <button
                type="button"
                onClick={() => onCompleteGuest(mode, vehicleId)}
                className="h-11 w-full rounded-[14px] border border-[#E5ECE7] bg-[#F5F8F6] text-xs font-medium text-[#142C40] active:scale-[0.99]"
              >
                {t.onboarding.exploreAsGuest}
              </button>
            </div>
          </div>
        )}

        {step === 'auth' && (
          <div className="mt-4 space-y-3.5">
            {/* Gmail | Phone OTP Switcher */}
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-[#E5ECE7] bg-[#F5F8F6] p-1">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('gmail');
                  setAuthErrorKey('');
                }}
                className={`flex h-9 items-center justify-center gap-1.5 rounded-lg text-xs font-medium transition-colors ${
                  authTab === 'gmail' ? 'bg-[#142C40] text-white' : 'text-[#718078]'
                }`}
              >
                <Mail className="h-3.5 w-3.5" />
                <span>{t.onboarding.gmailTab}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('phone');
                  setAuthErrorKey('');
                }}
                className={`flex h-9 items-center justify-center gap-1.5 rounded-lg text-xs font-medium transition-colors ${
                  authTab === 'phone' ? 'bg-[#142C40] text-white' : 'text-[#718078]'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                <span>{t.onboarding.phoneTab}</span>
              </button>
            </div>

            <div className="rounded-xl border border-[#E5A23B]/35 bg-[#E5A23B]/10 p-3 text-xs text-[#8A5A08]">
              <div className="flex items-center gap-1.5 font-semibold">
                <ShieldCheck className="h-4 w-4" />
                <span>{t.onboarding.demoLoginTitle}</span>
              </div>
              <p className="mt-0.5">
                {authTab === 'gmail' ? t.onboarding.gmailDemoNote : t.onboarding.demoLoginSub}
              </p>
            </div>

            <div>
              <label className="text-xs font-medium text-[#142C40]">
                {lang === 'hi' ? 'आपका नाम' : 'Your Name'}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-[#E5ECE7] px-3.5 text-sm text-[#182630]"
              />
            </div>

            {authTab === 'gmail' ? (
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-[#142C40]">
                    {t.onboarding.gmailLabel}
                  </label>
                  <div className="relative mt-1">
                    <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#718078]" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setAuthErrorKey('');
                      }}
                      placeholder={t.onboarding.gmailPlaceholder}
                      className="h-11 w-full rounded-xl border border-[#E5ECE7] pr-3 pl-9 text-sm text-[#182630]"
                    />
                  </div>
                </div>

                {authErrorMessage && <p className="text-xs text-[#D9534F]">{authErrorMessage}</p>}

                <button
                  type="button"
                  onClick={handleGmailLogin}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-[14px] bg-[#239B68] text-sm font-medium text-white active:scale-[0.99]"
                >
                  <Check className="h-4 w-4" />
                  <span>{t.onboarding.continueWithGmail}</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-[#142C40]">
                    {t.onboarding.phoneLabel}
                  </label>
                  <div className="mt-1 flex gap-2">
                    <div className="relative min-w-0 flex-1">
                      <Smartphone className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#718078]" />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="h-11 w-full rounded-xl border border-[#E5ECE7] pr-3 pl-9 text-sm text-[#182630] tabular-nums"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setOtpSent(true);
                        setOtp('1234');
                        setAuthErrorKey('');
                      }}
                      className="h-11 shrink-0 rounded-xl bg-[#142C40] px-4 text-xs font-medium text-white"
                    >
                      {t.onboarding.sendOtp}
                    </button>
                  </div>
                </div>

                {otpSent && (
                  <div className="space-y-2 rounded-2xl border border-[#E5ECE7] bg-[#F5F8F6] p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-medium text-[#142C40]">
                        {t.onboarding.otpLabel}
                      </label>
                      <span className="rounded-full bg-[#E0F3E9] px-2 py-0.5 text-[11px] font-medium text-[#239B68]">
                        {t.onboarding.demoOtpHint}
                      </span>
                    </div>
                    <input
                      type="text"
                      maxLength={4}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      className="h-11 w-full rounded-xl border border-[#E5ECE7] bg-white px-3.5 text-center text-base font-bold tracking-[0.4em] text-[#142C40] tabular-nums"
                    />
                    {authErrorMessage && <p className="text-xs text-[#D9534F]">{authErrorMessage}</p>}

                    <button
                      type="button"
                      onClick={handleVerifyOtp}
                      className="mt-1 flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[#239B68] text-xs font-medium text-white"
                    >
                      <Check className="h-4 w-4" />
                      <span>{t.onboarding.verifyOtp}</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-between pt-1 text-xs">
              {!onlyAuthStep ? (
                <button
                  type="button"
                  onClick={() => setStep('setup')}
                  className="font-medium text-[#718078] hover:text-[#142C40]"
                >
                  ← {t.common.back}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="font-medium text-[#718078] hover:text-[#142C40]"
                >
                  {t.common.cancel}
                </button>
              )}
              <button
                type="button"
                onClick={() => onCompleteGuest(mode, vehicleId)}
                className="font-medium text-[#142C40] underline"
              >
                {t.onboarding.exploreAsGuest}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
