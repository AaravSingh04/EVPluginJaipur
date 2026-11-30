import React, { useState } from 'react';
import {
  Bell,
  Building2,
  Car,
  Check,
  ChevronRight,
  Download,
  Globe,
  HelpCircle,
  History,
  LogIn,
  LogOut,
  ShieldCheck,
  ThermometerSun,
  User,
  Wifi,
  X,
} from 'lucide-react';
import {
  AppNotification,
  EdgeCaseType,
  Language,
  NetworkMode,
  ReceiptRecord,
  UserMode,
  UserProfile,
  Vehicle,
} from '../types';
import { Translations } from '../i18n/translations';
import { localizeLabel } from '../utils/stationHelpers';
import { downloadReceiptPdf } from '../utils/pdfReceipt';
import { Portal } from './Portal';

interface ProfileScreenProps {
  profile: UserProfile;
  vehicles: Vehicle[];
  notifications: AppNotification[];
  receipts: ReceiptRecord[];
  lang: Language;
  networkMode: NetworkMode;
  ambientTempC: number;
  t: Translations;
  onChangeLang: (lang: Language) => void;
  onChangeMode: (mode: UserMode) => void;
  onUpdateProfile: (partial: Partial<UserProfile>) => void;
  onChangeNetworkMode: (mode: NetworkMode) => void;
  onChangeAmbientTemp: (temp: number) => void;
  onMarkNotificationsRead: () => void;
  onOpenAuthModal: () => void;
  onSignOutToGuest: () => void;
  onTriggerEdgeCase: (edgeCase: EdgeCaseType) => void;
  onOpenUxCaseStudy: () => void;
}

const ALL_EDGE_CASES: EdgeCaseType[] = [
  'occupied_on_arrival',
  'charger_broken',
  'petrol_blocking',
  'qr_damaged',
  'internet_unavailable',
  'upi_failed',
  'payment_pending',
  'handshake_failed',
  'charging_interrupted',
  'heat_slowdown',
  'reservation_expired',
  'incorrect_availability',
];

type ActiveSheet = 'personal' | 'vehicle' | 'notifications' | 'help' | 'history' | 'privacy' | null;

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  profile,
  vehicles,
  notifications,
  receipts,
  lang,
  networkMode,
  ambientTempC,
  t,
  onChangeLang,
  onChangeMode,
  onUpdateProfile,
  onChangeNetworkMode,
  onChangeAmbientTemp,
  onMarkNotificationsRead,
  onOpenAuthModal,
  onSignOutToGuest,
  onTriggerEdgeCase,
  onOpenUxCaseStudy,
}) => {
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>(null);
  const [draftName, setDraftName] = useState(profile.name);
  const [draftEmail, setDraftEmail] = useState(profile.email);
  const [draftPhone, setDraftPhone] = useState(profile.phone);
  const [draftFleetCo, setDraftFleetCo] = useState(profile.fleetCompanyName);

  const selectedVehicle = vehicles.find((v) => v.id === profile.selectedVehicleId) ?? vehicles[0];
  const unreadCount = notifications.filter((n) => !n.read).length;

  const savePersonal = () => {
    onUpdateProfile({
      name: draftName.trim() || profile.name,
      email: draftEmail.trim() || profile.email,
      phone: draftPhone.trim() || profile.phone,
      fleetCompanyName: draftFleetCo.trim() || profile.fleetCompanyName,
    });
    setActiveSheet(null);
  };

  const handleDownloadReceipt = (rec: ReceiptRecord) => {
    downloadReceiptPdf(rec, profile);
  };

  return (
    <div className="animate-soft-fade space-y-5 pb-6">
      {/* Compact Profile Identity Header */}
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#E5ECE7] bg-white p-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#E0F3E9] text-sm font-semibold text-[#142C40]">
            {profile.mode === 'fleet' ? 'FL' : 'EV'}
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold text-[#142C40]">
              {profile.isAuthenticated ? profile.name : t.common.guestLabel}
            </h1>
            <p className="truncate text-xs text-[#718078] tabular-nums">
              {profile.isAuthenticated
                ? profile.authProvider === 'gmail' && profile.email
                  ? profile.email
                  : `+91 ${profile.phone}`
                : selectedVehicle.name}
            </p>
          </div>
        </div>
        {!profile.isAuthenticated && (
          <button
            type="button"
            onClick={onOpenAuthModal}
            className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl bg-[#142C40] px-3 text-xs font-medium text-white"
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>{t.common.signIn}</span>
          </button>
        )}
      </div>

      {/* GROUP 1: ACCOUNT */}
      <section className="space-y-2">
        <h2 className="px-1 text-[11px] font-semibold tracking-wider text-[#718078] uppercase">
          {t.profile.groupAccount}
        </h2>
        <div className="divide-y divide-[#E5ECE7] overflow-hidden rounded-2xl border border-[#E5ECE7] bg-white">
          <button
            type="button"
            onClick={() => {
              setDraftName(profile.name);
              setDraftEmail(profile.email);
              setDraftPhone(profile.phone);
              setDraftFleetCo(profile.fleetCompanyName);
              setActiveSheet('personal');
            }}
            className="flex h-13 w-full items-center justify-between px-4 text-left hover:bg-[#F5F8F6]/60"
          >
            <span className="flex items-center gap-3 text-sm font-medium text-[#182630]">
              <User className="h-4 w-4 text-[#142C40]" />
              <span>{t.profile.personalDetails}</span>
            </span>
            <ChevronRight className="h-4 w-4 text-[#718078]" />
          </button>

          <button
            type="button"
            onClick={() => setActiveSheet('vehicle')}
            className="flex h-13 w-full items-center justify-between px-4 text-left hover:bg-[#F5F8F6]/60"
          >
            <span className="flex items-center gap-3 text-sm font-medium text-[#182630]">
              <Car className="h-4 w-4 text-[#142C40]" />
              <span>{t.profile.vehicleLabel}</span>
            </span>
            <span className="flex items-center gap-1.5 text-xs text-[#718078]">
              <span className="max-w-[130px] truncate">{selectedVehicle.name}</span>
              <ChevronRight className="h-4 w-4" />
            </span>
          </button>
        </div>
      </section>

      {/* GROUP 2: PREFERENCES */}
      <section className="space-y-2">
        <h2 className="px-1 text-[11px] font-semibold tracking-wider text-[#718078] uppercase">
          {t.profile.groupPreferences}
        </h2>
        <div className="divide-y divide-[#E5ECE7] overflow-hidden rounded-2xl border border-[#E5ECE7] bg-white">
          <div className="flex h-13 items-center justify-between px-4">
            <span className="flex items-center gap-3 text-sm font-medium text-[#182630]">
              <Globe className="h-4 w-4 text-[#239B68]" />
              <span>{lang === 'hi' ? 'भाषा' : 'Language'}</span>
            </span>
            <div className="inline-flex rounded-lg bg-[#F5F8F6] p-0.5">
              <button
                type="button"
                onClick={() => onChangeLang('en')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  lang === 'en' ? 'bg-[#142C40] text-white' : 'text-[#718078]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onChangeLang('hi')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  lang === 'hi' ? 'bg-[#142C40] text-white' : 'text-[#718078]'
                }`}
              >
                हिंदी
              </button>
            </div>
          </div>

          <div className="flex h-13 items-center justify-between px-4">
            <span className="flex items-center gap-3 text-sm font-medium text-[#182630]">
              <Building2 className="h-4 w-4 text-[#142C40]" />
              <span>{lang === 'hi' ? 'फ्लीट ड्राइवर मोड' : 'Fleet driver mode'}</span>
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={profile.mode === 'fleet'}
              onClick={() => onChangeMode(profile.mode === 'fleet' ? 'personal' : 'fleet')}
              className={`relative h-6 w-11 rounded-full transition-colors ${
                profile.mode === 'fleet' ? 'bg-[#239B68]' : 'bg-[#D5DDD9]'
              }`}
              aria-label="Fleet driver mode"
            >
              <span
                className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                  profile.mode === 'fleet' ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onMarkNotificationsRead();
              setActiveSheet('notifications');
            }}
            className="flex h-13 w-full items-center justify-between px-4 text-left hover:bg-[#F5F8F6]/60"
          >
            <span className="flex items-center gap-3 text-sm font-medium text-[#182630]">
              <Bell className="h-4 w-4 text-[#142C40]" />
              <span>{t.profile.notifications}</span>
            </span>
            <span className="flex items-center gap-1.5">
              {unreadCount > 0 && (
                <span className="rounded-full bg-[#E0F3E9] px-2 py-0.5 text-[11px] font-semibold text-[#239B68]">
                  {unreadCount}
                </span>
              )}
              <ChevronRight className="h-4 w-4 text-[#718078]" />
            </span>
          </button>
        </div>
      </section>

      {/* GROUP 3: SUPPORT */}
      <section className="space-y-2">
        <h2 className="px-1 text-[11px] font-semibold tracking-wider text-[#718078] uppercase">
          {t.profile.groupSupport}
        </h2>
        <div className="divide-y divide-[#E5ECE7] overflow-hidden rounded-2xl border border-[#E5ECE7] bg-white">
          <button
            type="button"
            onClick={() => setActiveSheet('help')}
            className="flex h-13 w-full items-center justify-between px-4 text-left hover:bg-[#F5F8F6]/60"
          >
            <span className="flex items-center gap-3 text-sm font-medium text-[#182630]">
              <HelpCircle className="h-4 w-4 text-[#142C40]" />
              <span>{t.profile.helpLabel}</span>
            </span>
            <ChevronRight className="h-4 w-4 text-[#718078]" />
          </button>

          <button
            type="button"
            onClick={() => setActiveSheet('history')}
            className="flex h-13 w-full items-center justify-between px-4 text-left hover:bg-[#F5F8F6]/60"
          >
            <span className="flex items-center gap-3 text-sm font-medium text-[#182630]">
              <History className="h-4 w-4 text-[#142C40]" />
              <span>{t.profile.paymentHistoryLabel}</span>
            </span>
            <ChevronRight className="h-4 w-4 text-[#718078]" />
          </button>

          <button
            type="button"
            onClick={() => setActiveSheet('privacy')}
            className="flex h-13 w-full items-center justify-between px-4 text-left hover:bg-[#F5F8F6]/60"
          >
            <span className="flex items-center gap-3 text-sm font-medium text-[#182630]">
              <ShieldCheck className="h-4 w-4 text-[#239B68]" />
              <span>{t.profile.privacyLabel}</span>
            </span>
            <ChevronRight className="h-4 w-4 text-[#718078]" />
          </button>

          <button
            type="button"
            onClick={profile.isAuthenticated ? onSignOutToGuest : onOpenAuthModal}
            className="flex h-13 w-full items-center justify-between px-4 text-left hover:bg-[#F5F8F6]/60"
          >
            <span className="flex items-center gap-3 text-sm font-medium text-[#D9534F]">
              {profile.isAuthenticated ? (
                <LogOut className="h-4 w-4" />
              ) : (
                <LogIn className="h-4 w-4 text-[#142C40]" />
              )}
              <span className={profile.isAuthenticated ? 'text-[#D9534F]' : 'text-[#142C40]'}>
                {profile.isAuthenticated ? t.profile.logoutLabel : t.common.signIn}
              </span>
            </span>
          </button>
        </div>
      </section>

      {/* SUB-SHEETS FOR EACH ROW */}
      {activeSheet && (
        <Portal>
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#142C40]/45 p-0 sm:items-center sm:p-4"
          >
            <div className="animate-sheet-up max-h-[85vh] w-full max-w-[440px] overflow-y-auto rounded-t-[20px] bg-white p-5 pb-safe sm:rounded-2xl">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E5ECE7] sm:hidden" />
              <div className="flex items-center justify-between border-b border-[#E5ECE7] pb-3">
                <h3 className="text-base font-semibold text-[#142C40]">
                  {activeSheet === 'personal'
                    ? t.profile.personalDetails
                    : activeSheet === 'vehicle'
                      ? t.profile.vehicleLabel
                      : activeSheet === 'notifications'
                        ? t.profile.notifications
                        : activeSheet === 'help'
                          ? t.profile.helpLabel
                          : activeSheet === 'history'
                            ? t.profile.paymentHistoryLabel
                            : t.profile.privacyLabel}
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveSheet(null)}
                  className="rounded-full p-1 text-[#718078]"
                  aria-label={t.common.close}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Personal Details Sheet */}
              {activeSheet === 'personal' && (
                <div className="mt-4 space-y-3">
                  <div>
                    <label className="text-xs font-medium text-[#718078]">
                      {lang === 'hi' ? 'नाम' : 'Name'}
                    </label>
                    <input
                      type="text"
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      className="mt-1 h-11 w-full rounded-xl border border-[#E5ECE7] px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[#718078]">
                      {t.onboarding.gmailLabel}
                    </label>
                    <input
                      type="email"
                      value={draftEmail}
                      onChange={(e) => setDraftEmail(e.target.value)}
                      className="mt-1 h-11 w-full rounded-xl border border-[#E5ECE7] px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[#718078]">
                      {t.onboarding.phoneLabel}
                    </label>
                    <input
                      type="tel"
                      value={draftPhone}
                      onChange={(e) => setDraftPhone(e.target.value)}
                      className="mt-1 h-11 w-full rounded-xl border border-[#E5ECE7] px-3 text-sm tabular-nums"
                    />
                  </div>
                  {profile.mode === 'fleet' && (
                    <div>
                      <label className="text-xs font-medium text-[#718078]">
                        {lang === 'hi' ? 'कंपनी का नाम' : 'Fleet Company'}
                      </label>
                      <input
                        type="text"
                        value={draftFleetCo}
                        onChange={(e) => setDraftFleetCo(e.target.value)}
                        className="mt-1 h-11 w-full rounded-xl border border-[#E5ECE7] px-3 text-sm"
                      />
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={savePersonal}
                    className="mt-2 flex h-11 w-full items-center justify-center gap-1.5 rounded-[14px] bg-[#239B68] text-xs font-medium text-white"
                  >
                    <Check className="h-4 w-4" />
                    <span>{t.common.save}</span>
                  </button>
                </div>
              )}

              {/* Vehicle Sheet */}
              {activeSheet === 'vehicle' && (
                <div className="mt-4 space-y-2">
                  {vehicles.map((veh) => {
                    const active = veh.id === profile.selectedVehicleId;
                    return (
                      <button
                        key={veh.id}
                        type="button"
                        onClick={() => {
                          onUpdateProfile({ selectedVehicleId: veh.id });
                          setActiveSheet(null);
                        }}
                        className={`flex h-12 w-full items-center justify-between rounded-xl border px-3.5 text-left text-xs ${
                          active
                            ? 'border-[#239B68] bg-[#E0F3E9]/50 font-semibold text-[#142C40]'
                            : 'border-[#E5ECE7] bg-[#F5F8F6] text-[#182630]'
                        }`}
                      >
                        <span>{veh.name}</span>
                        <span className="text-[#718078]">
                          {veh.connector} · {veh.maxDcKw} kW
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Notifications Sheet */}
              {activeSheet === 'notifications' && (
                <div className="mt-4 space-y-2.5">
                  {notifications.map((n) => (
                    <div key={n.id} className="rounded-xl border border-[#E5ECE7] bg-[#F5F8F6] p-3 text-xs">
                      <div className="flex justify-between gap-2 font-semibold text-[#142C40]">
                        <span>{lang === 'hi' ? n.titleHi : n.titleEn}</span>
                        <span className="shrink-0 text-[10px] font-normal text-[#718078]">
                          {lang === 'hi'
                            ? n.timeLabel
                                .replace('min ago', 'मिनट पहले')
                                .replace('hr ago', 'घंटे पहले')
                                .replace('Yesterday', 'कल')
                            : n.timeLabel}
                        </span>
                      </div>
                      <p className="mt-1 text-[#718078]">{lang === 'hi' ? n.bodyHi : n.bodyEn}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Help & 12 Field Edge-Case Simulator Sheet */}
              {activeSheet === 'help' && (
                <div className="mt-4 space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-xl bg-[#F5F8F6] p-3">
                      <div className="flex items-center gap-1 text-[11px] font-medium text-[#142C40]">
                        <Wifi className="h-3.5 w-3.5" />
                        <span>{lang === 'hi' ? 'नेटवर्क' : 'Network'}</span>
                      </div>
                      <div className="mt-2 grid grid-cols-3 gap-1">
                        {(['online', 'basement_weak', 'offline'] as const).map((net) => (
                          <button
                            key={net}
                            type="button"
                            onClick={() => onChangeNetworkMode(net)}
                            className={`h-7 rounded-md text-[10px] font-medium ${
                              networkMode === net
                                ? 'bg-[#142C40] text-white'
                                : 'bg-white text-[#182630]'
                            }`}
                          >
                            {net === 'online' ? '4G' : net === 'basement_weak' ? 'B2' : 'Off'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-xl bg-[#F5F8F6] p-3">
                      <div className="flex items-center justify-between text-[11px] font-medium text-[#142C40]">
                        <span className="flex items-center gap-1">
                          <ThermometerSun className="h-3.5 w-3.5 text-[#E5A23B]" />
                          <span>{lang === 'hi' ? 'तापमान' : 'Temp'}</span>
                        </span>
                        <span className="tabular-nums">{ambientTempC}°C</span>
                      </div>
                      <div className="mt-2 grid grid-cols-3 gap-1">
                        {[28, 44, 47].map((temp) => (
                          <button
                            key={temp}
                            type="button"
                            onClick={() => onChangeAmbientTemp(temp)}
                            className={`h-7 rounded-md text-[10px] font-medium tabular-nums ${
                              ambientTempC === temp
                                ? 'bg-[#142C40] text-white'
                                : 'bg-white text-[#182630]'
                            }`}
                          >
                            {temp}°
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    {ALL_EDGE_CASES.map((ec, idx) => (
                      <button
                        key={ec}
                        type="button"
                        onClick={() => {
                          setActiveSheet(null);
                          onTriggerEdgeCase(ec);
                        }}
                        className="flex h-10 w-full items-center justify-between rounded-xl border border-[#E5ECE7] px-3 text-left text-xs font-medium text-[#142C40] hover:bg-[#F5F8F6]"
                      >
                        <span className="truncate">
                          {idx + 1}. {t.edgeCases[ec].title}
                        </span>
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#239B68]" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Payment History Sheet */}
              {activeSheet === 'history' && (
                <div className="mt-4 space-y-2.5">
                  {receipts.map((rec) => (
                    <div
                      key={rec.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#E5ECE7] p-3 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-[#142C40]">
                          {lang === 'hi' ? rec.stationNameHi : rec.stationNameEn}
                        </div>
                        <div className="mt-0.5 text-[#718078]">
                          {localizeLabel(rec.dateLabel, lang)} · {rec.energyKwh.toFixed(1)} kWh
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2 tabular-nums">
                        <span className="font-semibold text-[#142C40]">
                          ₹{rec.totalPaidInr.toFixed(2)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDownloadReceipt(rec)}
                          className="rounded-lg bg-[#F5F8F6] p-1.5 text-[#142C40]"
                          aria-label={t.charging.downloadReceipt}
                        >
                          <Download className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Privacy & UX Strategy Sheet */}
              {activeSheet === 'privacy' && (
                <div className="mt-4 space-y-3 text-xs leading-relaxed text-[#718078]">
                  <p>{t.checkout.noWalletLockNote}</p>
                  <p>{t.profile.demoAuthBanner}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSheet(null);
                      onOpenUxCaseStudy();
                    }}
                    className="h-11 w-full rounded-[14px] bg-[#142C40] text-xs font-medium text-white"
                  >
                    {t.profile.uxCaseStudyBtn}
                  </button>
                </div>
              )}
            </div>
          </div>
        </Portal>
      )}
    </div>
  );
};
