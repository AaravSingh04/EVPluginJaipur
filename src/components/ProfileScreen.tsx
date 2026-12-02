import React, { useMemo, useState } from 'react';
import {
  Bell,
  Building2,
  Car,
  Check,
  ChevronRight,
  Download,
  Edit3,
  Globe,
  HelpCircle,
  History,
  Info,
  LogIn,
  LogOut,
  Plus,
  Search,
  ShieldCheck,
  Star,
  ThermometerSun,
  Trash2,
  User,
  Wifi,
  X,
} from 'lucide-react';
import {
  AppNotification,
  ConnectorType,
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
  userVehicles: Vehicle[];
  catalogVehicles: Vehicle[];
  notifications: AppNotification[];
  receipts: ReceiptRecord[];
  lang: Language;
  networkMode: NetworkMode;
  ambientTempC: number;
  t: Translations;
  onChangeLang: (lang: Language) => void;
  onChangeMode: (mode: UserMode) => void;
  onUpdateProfile: (partial: Partial<UserProfile>) => void;
  onAddVehicle: (vehicle: Vehicle, setAsPreferred: boolean) => void;
  onUpdateVehicle: (vehicle: Vehicle) => void;
  onRemoveVehicle: (vehicleId: string) => void;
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

type ActiveSheet =
  | 'personal'
  | 'vehicles'
  | 'notifications'
  | 'help'
  | 'history'
  | 'about'
  | 'privacy'
  | null;

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  profile,
  userVehicles,
  catalogVehicles,
  notifications,
  receipts,
  lang,
  networkMode,
  ambientTempC,
  t,
  onChangeLang,
  onChangeMode,
  onUpdateProfile,
  onAddVehicle,
  onUpdateVehicle,
  onRemoveVehicle,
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

  const [vehicleSearch, setVehicleSearch] = useState('');
  const [showManualForm, setShowManualForm] = useState(false);
  const [editingVehicleId, setEditingVehicleId] = useState<string | null>(null);
  const [formBrand, setFormBrand] = useState('');
  const [formModel, setFormModel] = useState('');
  const [formConnector, setFormConnector] = useState<ConnectorType>('CCS2');
  const [formCapacity, setFormCapacity] = useState('40');

  const preferredVehicle =
    userVehicles.find((v) => v.id === profile.selectedVehicleId) ?? userVehicles[0] ?? null;
  const unreadCount = notifications.filter((n) => !n.read).length;

  const filteredCatalog = useMemo(() => {
    const q = vehicleSearch.trim().toLowerCase();
    if (!q) return catalogVehicles;
    return catalogVehicles.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        v.brand.toLowerCase().includes(q) ||
        v.model.toLowerCase().includes(q)
    );
  }, [catalogVehicles, vehicleSearch]);

  const savePersonal = () => {
    onUpdateProfile({
      name: draftName.trim() || profile.name,
      email: draftEmail.trim() || profile.email,
      phone: draftPhone.trim() || profile.phone,
      fleetCompanyName: draftFleetCo.trim() || profile.fleetCompanyName,
    });
    setActiveSheet(null);
  };

  const resetVehicleForm = () => {
    setShowManualForm(false);
    setEditingVehicleId(null);
    setFormBrand('');
    setFormModel('');
    setFormConnector('CCS2');
    setFormCapacity('40');
  };

  const handleSaveManualOrEditVehicle = () => {
    const brand = formBrand.trim() || 'EV';
    const model = formModel.trim();
    if (!model) return;
    const cap = Math.max(10, Math.min(150, Number(formCapacity) || 40));

    if (editingVehicleId) {
      const existing = userVehicles.find((v) => v.id === editingVehicleId);
      if (existing) {
        onUpdateVehicle({
          ...existing,
          brand,
          model,
          name: `${brand} ${model}`.trim(),
          connector: formConnector,
          batteryCapacityKwh: cap,
        });
      }
    } else {
      const newVeh: Vehicle = {
        id: `veh-custom-${Date.now()}`,
        brand,
        model,
        name: `${brand} ${model}`.trim(),
        connector: formConnector,
        batteryCapacityKwh: cap,
        maxDcKw: formConnector === 'Type 2' ? 22 : 60,
        isCustom: true,
      };
      onAddVehicle(newVeh, true);
    }
    resetVehicleForm();
  };

  const handleDownloadReceipt = (rec: ReceiptRecord) => {
    downloadReceiptPdf(rec, profile);
  };

  return (
    <div className="animate-soft-fade mx-auto max-w-2xl space-y-5 pb-6">
      {/* Compact User Identity Row */}
      <div className="surface-shadow flex items-center justify-between gap-3 rounded-2xl border border-[#E5E8E1] bg-white p-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#E8F1EA] text-xs font-semibold text-[#245C43]">
            {profile.mode === 'fleet_driver' ? 'FD' : profile.mode === 'fleet_manager' ? 'FM' : 'EV'}
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold text-[#252C29]">
              {profile.isAuthenticated ? profile.name : t.common.guestLabel}
            </h1>
            <p className="truncate text-xs text-[#777F78] tabular-nums">
              {profile.isAuthenticated
                ? profile.authProvider === 'google_demo' && profile.email
                  ? profile.email
                  : `+91 ${profile.phone}`
                : lang === 'hi'
                  ? 'मेहमान मोड • कभी भी साइन इन करें'
                  : 'Guest mode'}
            </p>
          </div>
        </div>
        {!profile.isAuthenticated && (
          <button
            type="button"
            onClick={onOpenAuthModal}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-[#245C43] px-3 text-xs font-medium text-white active:scale-95"
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>{t.common.signIn}</span>
          </button>
        )}
      </div>

      {/* SECTION 1: Account */}
      <section className="space-y-1.5">
        <h2 className="px-1 text-xs font-medium text-[#777F78]">{t.profile.groupAccount}</h2>
        <div className="divide-y divide-[#E5E8E1] overflow-hidden rounded-2xl border border-[#E5E8E1] bg-white">
          <button
            type="button"
            onClick={() => {
              setDraftName(profile.name);
              setDraftEmail(profile.email);
              setDraftPhone(profile.phone);
              setDraftFleetCo(profile.fleetCompanyName);
              setActiveSheet('personal');
            }}
            className="flex h-12 w-full items-center justify-between px-4 text-left hover:bg-[#F5F5EF]/60"
          >
            <span className="flex items-center gap-3 text-sm text-[#252C29]">
              <User className="h-4 w-4 text-[#777F78]" />
              <span>{t.profile.personalDetails}</span>
            </span>
            <ChevronRight className="h-4 w-4 text-[#A2A8A2]" />
          </button>

          <button
            type="button"
            onClick={() => setActiveSheet('vehicles')}
            className="flex h-12 w-full items-center justify-between px-4 text-left hover:bg-[#F5F5EF]/60"
          >
            <span className="flex items-center gap-3 text-sm text-[#252C29]">
              <Car className="h-4 w-4 text-[#245C43]" />
              <span>{t.profile.myVehicle}</span>
            </span>
            <span className="flex items-center gap-1.5 text-xs text-[#777F78]">
              <span className="max-w-[130px] truncate">
                {preferredVehicle ? preferredVehicle.name : `${userVehicles.length}`}
              </span>
              <ChevronRight className="h-4 w-4 text-[#A2A8A2]" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSheet('history')}
            className="flex h-12 w-full items-center justify-between px-4 text-left hover:bg-[#F5F5EF]/60"
          >
            <span className="flex items-center gap-3 text-sm text-[#252C29]">
              <History className="h-4 w-4 text-[#777F78]" />
              <span>{t.profile.paymentHistoryLabel}</span>
            </span>
            <ChevronRight className="h-4 w-4 text-[#A2A8A2]" />
          </button>
        </div>
      </section>

      {/* SECTION 2: Preferences */}
      <section className="space-y-1.5">
        <h2 className="px-1 text-xs font-medium text-[#777F78]">{t.profile.groupPreferences}</h2>
        <div className="divide-y divide-[#E5E8E1] overflow-hidden rounded-2xl border border-[#E5E8E1] bg-white">
          <div className="flex h-12 items-center justify-between px-4">
            <span className="flex items-center gap-3 text-sm text-[#252C29]">
              <Globe className="h-4 w-4 text-[#245C43]" />
              <span>{t.profile.languageLabel}</span>
            </span>
            <div className="inline-flex rounded-lg bg-[#F5F5EF] p-0.5">
              <button
                type="button"
                onClick={() => onChangeLang('en')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  lang === 'en' ? 'bg-[#245C43] text-white' : 'text-[#777F78]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onChangeLang('hi')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  lang === 'hi' ? 'bg-[#245C43] text-white' : 'text-[#777F78]'
                }`}
              >
                हिंदी
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2 px-4 py-3">
            <span className="flex items-center gap-3 text-sm text-[#252C29]">
              <Building2 className="h-4 w-4 text-[#777F78]" />
              <span>{lang === 'hi' ? 'खाता अनुभव (मोड)' : 'Account Experience'}</span>
            </span>
            <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#F5F5EF] p-1">
              {(
                [
                  { id: 'personal', en: 'Personal', hi: 'निजी EV' },
                  { id: 'fleet_driver', en: 'Fleet Driver', hi: 'फ्लीट ड्राइवर' },
                  { id: 'fleet_manager', en: 'Fleet Manager', hi: 'फ्लीट मैनेजर' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onChangeMode(m.id)}
                  className={`h-8 rounded-lg text-[11px] font-semibold transition-colors ${
                    profile.mode === m.id
                      ? 'bg-[#245C43] text-white'
                      : 'text-[#777F78] hover:text-[#252C29]'
                  }`}
                >
                  {lang === 'hi' ? m.hi : m.en}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onMarkNotificationsRead();
              setActiveSheet('notifications');
            }}
            className="flex h-12 w-full items-center justify-between px-4 text-left hover:bg-[#F5F5EF]/60"
          >
            <span className="flex items-center gap-3 text-sm text-[#252C29]">
              <Bell className="h-4 w-4 text-[#777F78]" />
              <span>{t.profile.notifications}</span>
            </span>
            <span className="flex items-center gap-1.5">
              {unreadCount > 0 && (
                <span className="rounded-full bg-[#E8F1EA] px-2 py-0.5 text-[11px] font-medium text-[#245C43]">
                  {unreadCount}
                </span>
              )}
              <ChevronRight className="h-4 w-4 text-[#A2A8A2]" />
            </span>
          </button>
        </div>
      </section>

      {/* SECTION 3: Support */}
      <section className="space-y-1.5">
        <h2 className="px-1 text-xs font-medium text-[#777F78]">{t.profile.groupSupport}</h2>
        <div className="divide-y divide-[#E5E8E1] overflow-hidden rounded-2xl border border-[#E5E8E1] bg-white">
          <button
            type="button"
            onClick={() => setActiveSheet('help')}
            className="flex h-12 w-full items-center justify-between px-4 text-left hover:bg-[#F5F5EF]/60"
          >
            <span className="flex items-center gap-3 text-sm text-[#252C29]">
              <HelpCircle className="h-4 w-4 text-[#777F78]" />
              <span>{t.profile.helpLabel}</span>
            </span>
            <ChevronRight className="h-4 w-4 text-[#A2A8A2]" />
          </button>

          <button
            type="button"
            onClick={() => setActiveSheet('privacy')}
            className="flex h-12 w-full items-center justify-between px-4 text-left hover:bg-[#F5F5EF]/60"
          >
            <span className="flex items-center gap-3 text-sm text-[#252C29]">
              <ShieldCheck className="h-4 w-4 text-[#245C43]" />
              <span>{t.profile.privacyLabel}</span>
            </span>
            <ChevronRight className="h-4 w-4 text-[#A2A8A2]" />
          </button>

          <button
            type="button"
            onClick={() => setActiveSheet('about')}
            className="flex h-12 w-full items-center justify-between px-4 text-left hover:bg-[#F5F5EF]/60"
          >
            <span className="flex items-center gap-3 text-sm text-[#252C29]">
              <Info className="h-4 w-4 text-[#777F78]" />
              <span>{t.profile.aboutLabel}</span>
            </span>
            <ChevronRight className="h-4 w-4 text-[#A2A8A2]" />
          </button>

          {profile.isAuthenticated && (
            <button
              type="button"
              onClick={onSignOutToGuest}
              className="flex h-12 w-full items-center justify-between px-4 text-left hover:bg-[#FFF0EE]/50"
            >
              <span className="flex items-center gap-3 text-sm font-medium text-[#C83F39]">
                <LogOut className="h-4 w-4" />
                <span>{t.profile.logoutLabel}</span>
              </span>
            </button>
          )}
        </div>
      </section>

      {/* SHEETS */}
      {activeSheet && (
        <Portal>
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[500] flex items-end justify-center bg-[#252C29]/40 p-0 sm:items-center sm:p-4"
          >
            <div className="animate-sheet-up max-h-[88vh] w-full max-w-[480px] overflow-y-auto rounded-t-[24px] bg-white p-5 pb-safe sm:rounded-3xl">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E5E8E1] sm:hidden" />
              <div className="flex items-center justify-between border-b border-[#E5E8E1] pb-3">
                <h3 className="text-base font-semibold text-[#252C29]">
                  {activeSheet === 'personal'
                    ? t.profile.personalDetails
                    : activeSheet === 'vehicles'
                      ? t.profile.myVehicle
                      : activeSheet === 'notifications'
                        ? t.profile.notifications
                        : activeSheet === 'help'
                          ? t.profile.helpLabel
                          : activeSheet === 'history'
                            ? t.profile.paymentHistoryLabel
                            : activeSheet === 'about'
                              ? t.profile.aboutLabel
                              : t.profile.privacyLabel}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    resetVehicleForm();
                    setActiveSheet(null);
                  }}
                  className="rounded-full p-1 text-[#777F78]"
                  aria-label={t.common.close}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {activeSheet === 'personal' && (
                <div className="mt-4 space-y-3">
                  <div>
                    <label className="text-xs font-medium text-[#777F78]">
                      {lang === 'hi' ? 'नाम' : 'Name'}
                    </label>
                    <input
                      type="text"
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      className="mt-1 h-11 w-full rounded-xl border border-[#E5E8E1] px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[#777F78]">
                      {t.onboarding.gmailLabel}
                    </label>
                    <input
                      type="email"
                      value={draftEmail}
                      onChange={(e) => setDraftEmail(e.target.value)}
                      className="mt-1 h-11 w-full rounded-xl border border-[#E5E8E1] px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[#777F78]">
                      {t.onboarding.phoneLabel}
                    </label>
                    <input
                      type="tel"
                      value={draftPhone}
                      onChange={(e) => setDraftPhone(e.target.value)}
                      className="mt-1 h-11 w-full rounded-xl border border-[#E5E8E1] px-3 text-sm tabular-nums"
                    />
                  </div>
                  {(profile.mode === 'fleet_driver' || profile.mode === 'fleet_manager') && (
                    <div>
                      <label className="text-xs font-medium text-[#777F78]">
                        {lang === 'hi' ? 'कंपनी का नाम' : 'Fleet Company'}
                      </label>
                      <input
                        type="text"
                        value={draftFleetCo}
                        onChange={(e) => setDraftFleetCo(e.target.value)}
                        className="mt-1 h-11 w-full rounded-xl border border-[#E5E8E1] px-3 text-sm"
                      />
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={savePersonal}
                    className="mt-2 flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[#245C43] text-xs font-medium text-white"
                  >
                    <Check className="h-4 w-4" />
                    <span>{t.common.save}</span>
                  </button>
                </div>
              )}

              {activeSheet === 'vehicles' && (
                <div className="mt-4 space-y-4">
                  {userVehicles.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-medium text-[#777F78]">
                        {lang === 'hi' ? 'मेरी सहेजी गई गाड़ियाँ' : 'Saved Vehicles'}
                      </div>
                      {userVehicles.map((veh) => {
                        const isPref = veh.id === profile.selectedVehicleId;
                        return (
                          <div
                            key={veh.id}
                            className={`flex items-center justify-between gap-2 rounded-xl border p-3 ${
                              isPref
                                ? 'border-[#245C43] bg-[#E8F1EA]/55'
                                : 'border-[#E5E8E1] bg-[#F5F5EF]'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => onUpdateProfile({ selectedVehicleId: veh.id })}
                              className="min-w-0 flex-1 text-left"
                            >
                              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#252C29]">
                                {isPref && <Star className="h-3.5 w-3.5 fill-[#245C43] text-[#245C43]" />}
                                <span className="truncate">{veh.name}</span>
                              </div>
                              <div className="mt-0.5 text-[11px] text-[#777F78]">
                                {veh.connector} · {veh.batteryCapacityKwh} kWh
                                {isPref
                                  ? lang === 'hi'
                                    ? ' · पसंदीदा'
                                    : ' · Preferred'
                                  : lang === 'hi'
                                    ? ' · पसंदीदा चुनें'
                                    : ' · Tap to set preferred'}
                              </div>
                            </button>

                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingVehicleId(veh.id);
                                  setFormBrand(veh.brand);
                                  setFormModel(veh.model);
                                  setFormConnector(veh.connector);
                                  setFormCapacity(String(veh.batteryCapacityKwh));
                                  setShowManualForm(true);
                                }}
                                className="rounded-lg p-1.5 text-[#777F78] hover:bg-white hover:text-[#252C29]"
                                aria-label="Edit vehicle"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onRemoveVehicle(veh.id)}
                                className="rounded-lg p-1.5 text-[#C83F39] hover:bg-white"
                                aria-label="Remove vehicle"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {showManualForm ? (
                    <div className="space-y-3 rounded-2xl border border-[#E5E8E1] bg-[#F5F5EF] p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#252C29]">
                          {editingVehicleId
                            ? lang === 'hi'
                              ? 'वाहन संपादित करें'
                              : 'Edit Vehicle'
                            : lang === 'hi'
                              ? 'नया वाहन मैनुअल जोड़ें'
                              : 'Other / Add Manually'}
                        </span>
                        <button
                          type="button"
                          onClick={resetVehicleForm}
                          className="text-xs text-[#777F78] underline"
                        >
                          {t.common.cancel}
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={formBrand}
                          onChange={(e) => setFormBrand(e.target.value)}
                          placeholder={lang === 'hi' ? 'निर्माता (जैसे Tata)' : 'Brand (e.g. Tata)'}
                          className="h-10 rounded-xl border border-[#E5E8E1] bg-white px-3 text-xs"
                        />
                        <input
                          type="text"
                          value={formModel}
                          onChange={(e) => setFormModel(e.target.value)}
                          placeholder={lang === 'hi' ? 'मॉडल (जैसे Harrier EV)' : 'Model (e.g. Harrier EV)'}
                          className="h-10 rounded-xl border border-[#E5E8E1] bg-white px-3 text-xs"
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-1.5">
                        {(['CCS2', 'Type 2', 'GB/T'] as ConnectorType[]).map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setFormConnector(c)}
                            className={`h-9 rounded-xl border text-xs font-medium ${
                              formConnector === c
                                ? 'border-[#245C43] bg-[#245C43] text-white'
                                : 'border-[#E5E8E1] bg-white text-[#252C29]'
                            }`}
                          >
                            {c}
                          </button>
                        ))}
                      </div>

                      <div>
                        <label className="text-[11px] text-[#777F78]">
                          {lang === 'hi' ? 'बैटरी क्षमता (kWh)' : 'Battery Capacity (kWh)'}
                        </label>
                        <input
                          type="number"
                          value={formCapacity}
                          onChange={(e) => setFormCapacity(e.target.value)}
                          className="mt-1 h-10 w-full rounded-xl border border-[#E5E8E1] bg-white px-3 text-xs tabular-nums"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={handleSaveManualOrEditVehicle}
                        className="h-10 w-full rounded-xl bg-[#245C43] text-xs font-medium text-white"
                      >
                        {t.common.save}
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-[#777F78]">
                          {lang === 'hi' ? 'कैटलॉग से वाहन जोड़ें' : 'Add From Catalogue'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowManualForm(true)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#E8F1EA] px-2.5 py-1 text-xs font-medium text-[#245C43]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>{lang === 'hi' ? 'अन्य / मैनुअल जोड़ें' : 'Other / Add Manually'}</span>
                        </button>
                      </div>

                      <div className="relative">
                        <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#777F78]" />
                        <input
                          type="text"
                          value={vehicleSearch}
                          onChange={(e) => setVehicleSearch(e.target.value)}
                          placeholder={
                            lang === 'hi'
                              ? 'वाहन खोजें (जैसे Punch, Windsor, BE 6)'
                              : 'Search EV model or brand'
                          }
                          className="h-10 w-full rounded-xl border border-[#E5E8E1] bg-[#F5F5EF] pr-3 pl-9 text-xs"
                        />
                      </div>

                      <div className="max-h-52 space-y-1.5 overflow-y-auto">
                        {filteredCatalog.map((veh) => {
                          const alreadyAdded = userVehicles.some((u) => u.id === veh.id);
                          return (
                            <button
                              key={veh.id}
                              type="button"
                              onClick={() => {
                                if (!alreadyAdded) {
                                  onAddVehicle(veh, true);
                                } else {
                                  onUpdateProfile({ selectedVehicleId: veh.id });
                                }
                              }}
                              className="flex h-11 w-full items-center justify-between rounded-xl border border-[#E5E8E1] bg-white px-3 text-left text-xs hover:bg-[#F5F5EF]"
                            >
                              <span className="font-medium text-[#252C29]">{veh.name}</span>
                              <span className="text-[11px] font-medium text-[#245C43]">
                                {alreadyAdded
                                  ? lang === 'hi'
                                    ? 'पसंदीदा चुनें'
                                    : 'Select'
                                  : `+ ${veh.connector}`}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              )}

              {activeSheet === 'notifications' && (
                <div className="mt-4 space-y-2.5">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className="rounded-xl border border-[#E5E8E1] bg-[#F5F5EF] p-3 text-xs"
                    >
                      <div className="flex justify-between gap-2 font-semibold text-[#252C29]">
                        <span>{lang === 'hi' ? n.titleHi : n.titleEn}</span>
                        <span className="shrink-0 text-[10px] font-normal text-[#777F78]">
                          {n.timeLabel}
                        </span>
                      </div>
                      <p className="mt-1 text-[#777F78]">{lang === 'hi' ? n.bodyHi : n.bodyEn}</p>
                    </div>
                  ))}
                </div>
              )}

              {activeSheet === 'help' && (
                <div className="mt-4 space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-xl bg-[#F5F5EF] p-3">
                      <div className="flex items-center gap-1 text-[11px] font-medium text-[#252C29]">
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
                                ? 'bg-[#245C43] text-white'
                                : 'bg-white text-[#252C29]'
                            }`}
                          >
                            {net === 'online' ? '4G' : net === 'basement_weak' ? 'B2' : 'Off'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-xl bg-[#F5F5EF] p-3">
                      <div className="flex items-center justify-between text-[11px] font-medium text-[#252C29]">
                        <span className="flex items-center gap-1">
                          <ThermometerSun className="h-3.5 w-3.5 text-[#C83F39]" />
                          <span>{lang === 'hi' ? 'तापमान' : 'Temp'}</span>
                        </span>
                        <span className="tabular-nums">{ambientTempC}°C</span>
                      </div>
                      <div className="mt-2 grid grid-cols-3 gap-1">
                        {[28, 39, 44].map((temp) => (
                          <button
                            key={temp}
                            type="button"
                            onClick={() => onChangeAmbientTemp(temp)}
                            className={`h-7 rounded-md text-[10px] font-medium tabular-nums ${
                              ambientTempC === temp
                                ? 'bg-[#245C43] text-white'
                                : 'bg-white text-[#252C29]'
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
                        className="flex h-10 w-full items-center justify-between rounded-xl border border-[#E5E8E1] px-3 text-left text-xs font-medium text-[#252C29] hover:bg-[#F5F5EF]"
                      >
                        <span className="truncate">
                          {idx + 1}. {t.edgeCases[ec].title}
                        </span>
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#245C43]" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeSheet === 'history' && (
                <div className="mt-4 space-y-2.5">
                  {receipts.length === 0 ? (
                    <p className="py-6 text-center text-xs text-[#777F78]">
                      {lang === 'hi'
                        ? 'अभी तक कोई चार्जिंग रसीद नहीं है।'
                        : 'No completed charging receipts yet.'}
                    </p>
                  ) : (
                    receipts.map((rec) => (
                      <div
                        key={rec.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#E5E8E1] p-3 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-[#252C29]">
                            {lang === 'hi' ? rec.stationNameHi : rec.stationNameEn}
                          </div>
                          <div className="mt-0.5 text-[#777F78]">
                            {localizeLabel(rec.dateLabel, lang)} · {rec.energyKwh.toFixed(1)} kWh ·{' '}
                            {rec.transactionId}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-2 tabular-nums">
                          <span className="font-semibold text-[#252C29]">
                            ₹{rec.totalPaidInr.toFixed(2)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDownloadReceipt(rec)}
                            className="rounded-lg bg-[#E8F1EA] p-1.5 text-[#245C43]"
                            aria-label={t.charging.downloadReceipt}
                          >
                            <Download className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeSheet === 'about' && (
                <div className="mt-4 space-y-3 text-xs leading-relaxed text-[#777F78]">
                  <p className="font-semibold text-[#252C29]">
                    EVPluginJaipur — {t.onboarding.welcomeFooter}
                  </p>
                  <p>
                    {lang === 'hi'
                      ? 'जयपुर के EV ड्राइवरों और कमर्शियल फ्लीट के लिए पारदर्शी, भरोसेमंद और आसान चार्जिंग प्लेटफ़ॉर्म।'
                      : 'Built for Jaipur daily commuters, weekend travellers, and commercial cab fleets with verified bay clarity, heat-aware time estimates, and direct UPI checkout.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSheet(null);
                      onOpenUxCaseStudy();
                    }}
                    className="h-11 w-full rounded-xl bg-[#245C43] text-xs font-medium text-white"
                  >
                    {t.profile.uxCaseStudyBtn}
                  </button>
                </div>
              )}

              {activeSheet === 'privacy' && (
                <div className="mt-4 space-y-3 text-xs leading-relaxed text-[#777F78]">
                  <p>{t.checkout.noWalletLockNote}</p>
                  <p>{t.onboarding.googleConfigMissingBody}</p>
                  <p>
                    {lang === 'hi'
                      ? 'आपका वाहन और बुकिंग डेटा केवल आपके ब्राउज़र के localStorage में सुरक्षित रहता है।'
                      : 'Your vehicles, bookings, and demo receipts are stored locally in your browser via localStorage with no hidden tracking.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </Portal>
      )}
    </div>
  );
};
