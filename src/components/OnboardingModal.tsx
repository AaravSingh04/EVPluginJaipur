import React, { useState } from 'react';
import { Building2, Check, Info, Mail, ShieldCheck, Smartphone, User, Users, Zap } from 'lucide-react';
import { Language, UserMode } from '../types';
import { Translations } from '../i18n/translations';
import { WelcomeEvHeroIllustration } from './EvIllustrations';

interface OnboardingModalProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  initialMode: UserMode;
  onlyAuthStep?: boolean;
  t: Translations;
  onCompleteGuest: (mode: UserMode) => void;
  onCompleteAuth: (params: {
    name: string;
    email: string;
    phone: string;
    authProvider: 'google_demo' | 'phone';
    mode: UserMode;
  }) => void;
  onClose?: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  lang,
  onChangeLang,
  initialMode,
  onlyAuthStep = false,
  t,
  onCompleteGuest,
  onCompleteAuth,
  onClose,
}) => {
  const [selectedMode, setSelectedMode] = useState<UserMode>(initialMode);
  const [step, setStep] = useState<'welcome' | 'auth'>(onlyAuthStep ? 'auth' : 'welcome');
  const [authTab, setAuthTab] = useState<'google' | 'phone'>('google');
  const [email, setEmail] = useState('aarav.mathur@gmail.com');
  const [phone, setPhone] = useState('98290 11402');
  const [name, setName] = useState('Aarav Mathur');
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

  const handleDemoGoogleLogin = () => {
    const cleaned = email.trim().toLowerCase();
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setAuthErrorKey('gmail_invalid');
      return;
    }
    setAuthErrorKey('');
    onCompleteAuth({
      name: name.trim() || 'Jaipur EV Driver',
      email: cleaned,
      phone,
      authProvider: 'google_demo',
      mode: selectedMode,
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
      mode: selectedMode,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.onboarding.welcomeTitle}
      className="fixed inset-0 z-[600] flex items-end justify-center bg-[#252C29]/45 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div className="animate-sheet-up max-h-[94vh] w-full max-w-[460px] overflow-y-auto rounded-t-[24px] bg-white p-6 pb-safe shadow-2xl sm:rounded-3xl">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E5E8E1] sm:hidden" />

        {/* Brand Logo + Language Switcher */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#245C43]">
              <Zap className="h-4.5 w-4.5 text-white" />
            </div>
            <span className="text-base font-semibold tracking-tight text-[#252C29]">
              {t.appName}
            </span>
          </div>

          <div
            className="inline-flex rounded-xl border border-[#E5E8E1] bg-[#F5F5EF] p-0.5"
            role="group"
            aria-label={t.onboarding.chooseLanguage}
          >
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                lang === 'en' ? 'bg-[#252C29] text-white' : 'text-[#777F78]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('hi')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                lang === 'hi' ? 'bg-[#252C29] text-white' : 'text-[#777F78]'
              }`}
            >
              हिंदी
            </button>
          </div>
        </div>

        {/* WELCOME SCREEN (Zero Mandatory Vehicle Gate) */}
        {step === 'welcome' && (
          <div className="mt-5 text-center">
            <div className="mx-auto flex justify-center">
              <WelcomeEvHeroIllustration className="w-full max-w-[300px]" />
            </div>

            <h1 className="mt-4 text-2xl font-semibold tracking-tight text-[#252C29]">
              {t.onboarding.welcomeTitle}
            </h1>
            <p className="mx-auto mt-1.5 max-w-xs text-sm leading-relaxed text-[#777F78]">
              {t.onboarding.welcomeSub}
            </p>

            {/* User Role / Mode Selector */}
            <div className="mt-4 text-left">
              <div className="mb-1.5 text-[11px] font-semibold tracking-wide text-[#777F78] uppercase">
                {lang === 'hi' ? 'अपना अनुभव चुनें' : 'Select your experience'}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    {
                      id: 'personal',
                      labelEn: 'Personal EV',
                      labelHi: 'निजी EV',
                      subEn: 'Owner',
                      subHi: 'मालिक',
                      icon: User,
                    },
                    {
                      id: 'fleet_driver',
                      labelEn: 'Fleet Driver',
                      labelHi: 'फ्लीट ड्राइवर',
                      subEn: 'Cab / Fleet',
                      subHi: 'कैब / फ्लीट',
                      icon: Building2,
                    },
                    {
                      id: 'fleet_manager',
                      labelEn: 'Fleet Manager',
                      labelHi: 'फ्लीट मैनेजर',
                      subEn: 'Ops & Billing',
                      subHi: 'प्रबंधन',
                      icon: Users,
                    },
                  ] as const
                ).map((role) => {
                  const Icon = role.icon;
                  const active = selectedMode === role.id;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => setSelectedMode(role.id)}
                      className={`flex flex-col items-center rounded-2xl border p-2.5 text-center transition-all ${
                        active
                          ? 'border-[#245C43] bg-[#E8F1EA] text-[#245C43] ring-1 ring-[#245C43]/20'
                          : 'border-[#E5E8E1] bg-[#F5F5EF]/60 text-[#252C29] hover:bg-[#F5F5EF]'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="mt-1 text-[11px] font-semibold leading-tight">
                        {lang === 'hi' ? role.labelHi : role.labelEn}
                      </span>
                      <span className="mt-0.5 text-[10px] text-[#777F78]">
                        {lang === 'hi' ? role.subHi : role.subEn}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('google');
                  setStep('auth');
                }}
                className="flex h-12 w-full items-center justify-center gap-2.5 rounded-2xl bg-[#245C43] text-sm font-semibold text-white shadow-xs transition-all active:scale-[0.99] hover:bg-[#3A7959]"
              >
                <Mail className="h-4 w-4" />
                <span>{t.onboarding.continueWithGoogle}</span>
              </button>

              <button
                type="button"
                onClick={() => onCompleteGuest(selectedMode)}
                className="flex h-12 w-full items-center justify-center rounded-2xl border border-[#E5E8E1] bg-[#F5F5EF] text-sm font-semibold text-[#252C29] transition-all active:scale-[0.99] hover:bg-[#E8F1EA]"
              >
                {t.onboarding.exploreAsGuest}
              </button>
            </div>

            <p className="mt-5 text-xs font-medium tracking-wide text-[#777F78]">
              {t.onboarding.welcomeFooter}
            </p>
          </div>
        )}

        {/* HONEST AUTHENTICATION STEP (Google OAuth config disclosure + Demo Option / Phone OTP) */}
        {step === 'auth' && (
          <div className="mt-5 space-y-4">
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-[#E5E8E1] bg-[#F5F5EF] p-1">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('google');
                  setAuthErrorKey('');
                }}
                className={`flex h-9 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  authTab === 'google' ? 'bg-[#252C29] text-white' : 'text-[#777F78]'
                }`}
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Google</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('phone');
                  setAuthErrorKey('');
                }}
                className={`flex h-9 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  authTab === 'phone' ? 'bg-[#252C29] text-white' : 'text-[#777F78]'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                <span>{t.onboarding.phoneTab}</span>
              </button>
            </div>

            {authTab === 'google' ? (
              <>
                <div className="rounded-2xl border border-[#E5A13B]/40 bg-[#E5A13B]/10 p-3.5 text-xs text-[#8A5A08]">
                  <div className="flex items-center gap-1.5 font-semibold">
                    <Info className="h-4 w-4 shrink-0" />
                    <span>{t.onboarding.googleConfigMissingTitle}</span>
                  </div>
                  <p className="mt-1 leading-relaxed">{t.onboarding.googleConfigMissingBody}</p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-medium text-[#252C29]">
                      {lang === 'hi' ? 'आपका नाम' : 'Your Name'}
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="mt-1 h-11 w-full rounded-xl border border-[#E5E8E1] px-3.5 text-sm text-[#252C29]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-medium text-[#252C29]">
                      {t.onboarding.gmailLabel}
                    </label>
                    <div className="relative mt-1">
                      <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#777F78]" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setAuthErrorKey('');
                        }}
                        placeholder={t.onboarding.gmailPlaceholder}
                        className="h-11 w-full rounded-xl border border-[#E5E8E1] pr-3 pl-9 text-sm text-[#252C29]"
                      />
                    </div>
                  </div>

                  {authErrorMessage && <p className="text-xs text-[#C83F39]">{authErrorMessage}</p>}

                  <button
                    type="button"
                    onClick={handleDemoGoogleLogin}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#245C43] text-sm font-semibold text-white active:scale-[0.99] hover:bg-[#3A7959]"
                  >
                    <Check className="h-4 w-4" />
                    <span>{t.onboarding.useDemoGoogleBtn}</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="rounded-2xl border border-[#E5A13B]/40 bg-[#E5A13B]/10 p-3 text-xs text-[#8A5A08]">
                  <div className="flex items-center gap-1.5 font-semibold">
                    <ShieldCheck className="h-4 w-4 shrink-0" />
                    <span>{t.onboarding.demoLoginTitle}</span>
                  </div>
                  <p className="mt-0.5">{t.onboarding.demoLoginSub}</p>
                </div>

                <div>
                  <label className="text-xs font-medium text-[#252C29]">
                    {lang === 'hi' ? 'आपका नाम' : 'Your Name'}
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 h-11 w-full rounded-xl border border-[#E5E8E1] px-3.5 text-sm text-[#252C29]"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-[#252C29]">
                    {t.onboarding.phoneLabel}
                  </label>
                  <div className="mt-1 flex gap-2">
                    <div className="relative min-w-0 flex-1">
                      <Smartphone className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#777F78]" />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="h-11 w-full rounded-xl border border-[#E5E8E1] pr-3 pl-9 text-sm text-[#252C29] tabular-nums"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setOtpSent(true);
                        setOtp('1234');
                        setAuthErrorKey('');
                      }}
                      className="h-11 shrink-0 rounded-xl bg-[#252C29] px-4 text-xs font-semibold text-white"
                    >
                      {t.onboarding.sendOtp}
                    </button>
                  </div>
                </div>

                {otpSent && (
                  <div className="space-y-2 rounded-2xl border border-[#E5E8E1] bg-[#F5F5EF] p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-medium text-[#252C29]">
                        {t.onboarding.otpLabel}
                      </label>
                      <span className="rounded-full bg-[#E8F1EA] px-2.5 py-0.5 text-[11px] font-semibold text-[#245C43]">
                        {t.onboarding.demoOtpHint}
                      </span>
                    </div>
                    <input
                      type="text"
                      maxLength={4}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      className="h-11 w-full rounded-xl border border-[#E5E8E1] bg-white px-3.5 text-center text-base font-bold tracking-[0.4em] text-[#252C29] tabular-nums"
                    />
                    {authErrorMessage && (
                      <p className="text-xs text-[#C83F39]">{authErrorMessage}</p>
                    )}

                    <button
                      type="button"
                      onClick={handleVerifyOtp}
                      className="mt-1 flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[#245C43] text-xs font-semibold text-white"
                    >
                      <Check className="h-4 w-4" />
                      <span>{t.onboarding.verifyOtp}</span>
                    </button>
                  </div>
                )}
              </>
            )}

            <div className="flex justify-between pt-1 text-xs">
              {!onlyAuthStep ? (
                <button
                  type="button"
                  onClick={() => setStep('welcome')}
                  className="font-medium text-[#777F78] hover:text-[#252C29]"
                >
                  ← {t.common.back}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="font-medium text-[#777F78] hover:text-[#252C29]"
                >
                  {t.common.cancel}
                </button>
              )}
              <button
                type="button"
                onClick={() => onCompleteGuest(selectedMode)}
                className="font-medium text-[#252C29] underline"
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
