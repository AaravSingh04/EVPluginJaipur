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
import { VehicleSilhouette } from './EvIllustrations';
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

  // Vehicle Manager State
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
      {/* User Identity Header */}
      <div className="card-shadow mint-gradient flex items-center justify-between gap-3 rounded-2xl border border-[#E4ECE8] p-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#142B3D] text-sm font-bold text-white">
            {profile.mode === 'fleet' ? 'FL' : 'EV'}
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold text-[#142B3D]">
              {profile.isAuthenticated ? profile.name : t.common.guestLabel}
            </h1>
            <p className="truncate text-xs text-[#718096] tabular-nums">
              {profile.isAuthenticated
                ? profile.authProvider === 'google_demo' && profile.email
                  ? profile.email
                  : `+91 ${profile.phone}`
                : lang === 'hi'
                  ? 'मेहमान मोड • कभी भी साइन इन करें'
                  : 'Guest mode • Sign in anytime'}
            </p>
          </div>
        </div>
        {!profile.isAuthenticated && (
          <button
            type="button"
            onClick={onOpenAuthModal}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-[#16A36A] px-3.5 text-xs font-semibold text-white active:scale-95"
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>{t.common.signIn}</span>
          </button>
        )}
      </div>

      {/* Preferred Vehicle Quick Card */}
      <div className="card-shadow flex items-center justify-between gap-3 rounded-2xl border border-[#E4ECE8] bg-white p-4">
        <div className="flex min-w-0 items-center gap-3">
          <VehicleSilhouette className="h-11 w-18 shrink-0" />
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-[#718096]">
              {lang === 'hi' ? 'पसंदीदा वाहन' : 'Preferred Vehicle'}
            </div>
            <div className="truncate text-sm font-semibold text-[#142B3D]">
              {preferredVehicle
                ? preferredVehicle.name
                : lang === 'hi'
                  ? 'कोई वाहन नहीं चुना (वैकल्पिक)'
                  : 'No vehicle set (Optional)'}
            </div>
            {preferredVehicle && (
              <div className="text-[11px] text-[#16A36A]">
                {preferredVehicle.connector} · {preferredVehicle.batteryCapacityKwh} kWh
              </div>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActiveSheet('vehicles')}
          className="h-9 shrink-0 rounded-xl bg-[#E7F7EF] px-3 text-xs font-semibold text-[#16A36A]"
        >
          {preferredVehicle
            ? lang === 'hi'
              ? 'बदलें'
              : 'Manage'
            : lang === 'hi'
              ? 'जोड़ें'
              : 'Add EV'}
        </button>
      </div>

      {/* GROUP 1: ACCOUNT */}
      <section className="space-y-2">
        <h2 className="px-1 text-[11px] font-semibold tracking-wider text-[#718096] uppercase">
          {t.profile.groupAccount}
        </h2>
        <div className="card-shadow divide-y divide-[#E4ECE8] overflow-hidden rounded-2xl border border-[#E4ECE8] bg-white">
          <button
            type="button"
            onClick={() => {
              setDraftName(profile.name);
              setDraftEmail(profile.email);
              setDraftPhone(profile.phone);
              setDraftFleetCo(profile.fleetCompanyName);
              setActiveSheet('personal');
            }}
            className="flex h-13 w-full items-center justify-between px-4 text-left hover:bg-[#F6FAF8]"
          >
            <span className="flex items-center gap-3 text-sm font-medium text-[#142B3D]">
              <User className="h-4 w-4 text-[#142B3D]" />
              <span>{t.profile.personalDetails}</span>
            </span>
            <ChevronRight className="h-4 w-4 text-[#718096]" />
          </button>

          <button
            type="button"
            onClick={() => setActiveSheet('vehicles')}
            className="flex h-13 w-full items-center justify-between px-4 text-left hover:bg-[#F6FAF8]"
          >
            <span className="flex items-center gap-3 text-sm font-medium text-[#142B3D]">
              <Car className="h-4 w-4 text-[#16A36A]" />
              <span>{t.profile.myVehicle}</span>
            </span>
            <span className="flex items-center gap-1.5 text-xs text-[#718096]">
              <span>{userVehicles.length}</span>
              <ChevronRight className="h-4 w-4" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSheet('history')}
            className="flex h-13 w-full items-center justify-between px-4 text-left hover:bg-[#F6FAF8]"
          >
            <span className="flex items-center gap-3 text-sm font-medium text-[#142B3D]">
              <History className="h-4 w-4 text-[#142B3D]" />
              <span>{t.profile.paymentHistoryLabel}</span>
            </span>
            <ChevronRight className="h-4 w-4 text-[#718096]" />
          </button>
        </div>
      </section>

      {/* GROUP 2: PREFERENCES */}
      <section className="space-y-2">
        <h2 className="px-1 text-[11px] font-semibold tracking-wider text-[#718096] uppercase">
          {t.profile.groupPreferences}
        </h2>
        <div className="card-shadow divide-y divide-[#E4ECE8] overflow-hidden rounded-2xl border border-[#E4ECE8] bg-white">
          <div className="flex h-13 items-center justify-between px-4">
            <span className="flex items-center gap-3 text-sm font-medium text-[#142B3D]">
              <Globe className="h-4 w-4 text-[#16A36A]" />
              <span>{t.profile.languageLabel}</span>
            </span>
            <div className="inline-flex rounded-lg bg-[#F6FAF8] p-0.5">
              <button
                type="button"
                onClick={() => onChangeLang('en')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  lang === 'en' ? 'bg-[#142B3D] text-white' : 'text-[#718096]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onChangeLang('hi')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  lang === 'hi' ? 'bg-[#142B3D] text-white' : 'text-[#718096]'
                }`}
              >
                हिंदी
              </button>
            </div>
          </div>

          <div className="flex h-13 items-center justify-between px-4">
            <span className="flex items-center gap-3 text-sm font-medium text-[#142B3D]">
              <Building2 className="h-4 w-4 text-[#142B3D]" />
              <span>{t.profile.accountModeLabel}</span>
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={profile.mode === 'fleet'}
              onClick={() => onChangeMode(profile.mode === 'fleet' ? 'personal' : 'fleet')}
              className={`relative h-6 w-11 rounded-full transition-colors ${
                profile.mode === 'fleet' ? 'bg-[#16A36A]' : 'bg-[#CBD8D1]'
              }`}
              aria-label={t.profile.accountModeLabel}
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
            className="flex h-13 w-full items-center justify-between px-4 text-left hover:bg-[#F6FAF8]"
          >
            <span className="flex items-center gap-3 text-sm font-medium text-[#142B3D]">
              <Bell className="h-4 w-4 text-[#142B3D]" />
              <span>{t.profile.notifications}</span>
            </span>
            <span className="flex items-center gap-1.5">
              {unreadCount > 0 && (
                <span className="rounded-full bg-[#E7F7EF] px-2 py-0.5 text-[11px] font-semibold text-[#16A36A]">
                  {unreadCount}
                </span>
              )}
              <ChevronRight className="h-4 w-4 text-[#718096]" />
            </span>
          </button>
        </div>
      </section>

      {/* GROUP 3: SUPPORT */}
      <section className="space-y-2">
        <h2 className="px-1 text-[11px] font-semibold tracking-wider text-[#718096] uppercase">
          {t.profile.groupSupport}
        </h2>
        <div className="card-shadow divide-y divide-[#E4ECE8] overflow-hidden rounded-2xl border border-[#E4ECE8] bg-white">
          <button
            type="button"
            onClick={() => setActiveSheet('help')}
            className="flex h-13 w-full items-center justify-between px-4 text-left hover:bg-[#F6FAF8]"
          >
            <span className="flex items-center gap-3 text-sm font-medium text-[#142B3D]">
              <HelpCircle className="h-4 w-4 text-[#142B3D]" />
              <span>{t.profile.helpLabel}</span>
            </span>
            <ChevronRight className="h-4 w-4 text-[#718096]" />
          </button>

          <button
            type="button"
            onClick={() => setActiveSheet('about')}
            className="flex h-13 w-full items-center justify-between px-4 text-left hover:bg-[#F6FAF8]"
          >
            <span className="flex items-center gap-3 text-sm font-medium text-[#142B3D]">
              <Info className="h-4 w-4 text-[#16A36A]" />
              <span>{t.profile.aboutLabel}</span>
            </span>
            <ChevronRight className="h-4 w-4 text-[#718096]" />
          </button>

          <button
            type="button"
            onClick={() => setActiveSheet('privacy')}
            className="flex h-13 w-full items-center justify-between px-4 text-left hover:bg-[#F6FAF8]"
          >
            <span className="flex items-center gap-3 text-sm font-medium text-[#142B3D]">
              <ShieldCheck className="h-4 w-4 text-[#16A36A]" />
              <span>{t.profile.privacyLabel}</span>
            </span>
            <ChevronRight className="h-4 w-4 text-[#718096]" />
          </button>

          {profile.isAuthenticated && (
            <button
              type="button"
              onClick={onSignOutToGuest}
              className="flex h-13 w-full items-center justify-between px-4 text-left hover:bg-[#F6FAF8]"
            >
              <span className="flex items-center gap-3 text-sm font-medium text-[#E65353]">
                <LogOut className="h-4 w-4" />
                <span>{t.profile.logoutLabel}</span>
              </span>
            </button>
          )}
        </div>
      </section>

      {/* MODALS / SHEETS */}
      {activeSheet && (
        <Portal>
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#142B3D]/45 p-0 sm:items-center sm:p-4"
          >
            <div className="animate-sheet-up max-h-[88vh] w-full max-w-[480px] overflow-y-auto rounded-t-[24px] bg-white p-5 pb-safe sm:rounded-3xl">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E4ECE8] sm:hidden" />
              <div className="flex items-center justify-between border-b border-[#E4ECE8] pb-3">
                <h3 className="text-base font-semibold text-[#142B3D]">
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
                  className="rounded-full p-1 text-[#718096]"
                  aria-label={t.common.close}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Personal Details */}
              {activeSheet === 'personal' && (
                <div className="mt-4 space-y-3">
                  <div>
                    <label className="text-xs font-medium text-[#718096]">
                      {lang === 'hi' ? 'नाम' : 'Name'}
                    </label>
                    <input
                      type="text"
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      className="mt-1 h-11 w-full rounded-xl border border-[#E4ECE8] px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[#718096]">
                      {t.onboarding.gmailLabel}
                    </label>
                    <input
                      type="email"
                      value={draftEmail}
                      onChange={(e) => setDraftEmail(e.target.value)}
                      className="mt-1 h-11 w-full rounded-xl border border-[#E4ECE8] px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[#718096]">
                      {t.onboarding.phoneLabel}
                    </label>
                    <input
                      type="tel"
                      value={draftPhone}
                      onChange={(e) => setDraftPhone(e.target.value)}
                      className="mt-1 h-11 w-full rounded-xl border border-[#E4ECE8] px-3 text-sm tabular-nums"
                    />
                  </div>
                  {profile.mode === 'fleet' && (
                    <div>
                      <label className="text-xs font-medium text-[#718096]">
                        {lang === 'hi' ? 'कंपनी का नाम' : 'Fleet Company'}
                      </label>
                      <input
                        type="text"
                        value={draftFleetCo}
                        onChange={(e) => setDraftFleetCo(e.target.value)}
                        className="mt-1 h-11 w-full rounded-xl border border-[#E4ECE8] px-3 text-sm"
                      />
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={savePersonal}
                    className="mt-2 flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[#16A36A] text-xs font-semibold text-white"
                  >
                    <Check className="h-4 w-4" />
                    <span>{t.common.save}</span>
                  </button>
                </div>
              )}

              {/* MY VEHICLES MANAGER (Searchable Catalog + Manual Entry + Edit + Remove) */}
              {activeSheet === 'vehicles' && (
                <div className="mt-4 space-y-4">
                  {/* Saved Vehicles List */}
                  {userVehicles.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-[11px] font-semibold tracking-wider text-[#718096] uppercase">
                        {lang === 'hi' ? 'मेरी सहेजी गई गाड़ियाँ' : 'Saved Vehicles'}
                      </div>
                      {userVehicles.map((veh) => {
                        const isPref = veh.id === profile.selectedVehicleId;
                        return (
                          <div
                            key={veh.id}
                            className={`flex items-center justify-between gap-2 rounded-2xl border p-3 ${
                              isPref
                                ? 'border-[#16A36A] bg-[#E7F7EF]/45'
                                : 'border-[#E4ECE8] bg-[#F6FAF8]'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => onUpdateProfile({ selectedVehicleId: veh.id })}
                              className="min-w-0 flex-1 text-left"
                            >
                              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#142B3D]">
                                {isPref && <Star className="h-3.5 w-3.5 fill-[#16A36A] text-[#16A36A]" />}
                                <span className="truncate">{veh.name}</span>
                              </div>
                              <div className="mt-0.5 text-[11px] text-[#718096]">
                                {veh.connector} · {veh.batteryCapacityKwh} kWh
                                {isPref
                                  ? lang === 'hi'
                                    ? ' • पसंदीदा'
                                    : ' • Preferred'
                                  : lang === 'hi'
                                    ? ' • पसंदीदा बनाने के लिए टैप करें'
                                    : ' • Tap to set preferred'}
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
                                className="rounded-lg p-1.5 text-[#718096] hover:bg-white hover:text-[#142B3D]"
                                aria-label="Edit vehicle"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onRemoveVehicle(veh.id)}
                                className="rounded-lg p-1.5 text-[#E65353] hover:bg-white"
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

                  {/* Add Manually / Edit Form */}
                  {showManualForm ? (
                    <div className="space-y-3 rounded-2xl border border-[#E4ECE8] bg-[#F6FAF8] p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#142B3D]">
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
                          className="text-xs text-[#718096] underline"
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
                          className="h-10 rounded-xl border border-[#E4ECE8] bg-white px-3 text-xs"
                        />
                        <input
                          type="text"
                          value={formModel}
                          onChange={(e) => setFormModel(e.target.value)}
                          placeholder={lang === 'hi' ? 'मॉडल (जैसे Harrier EV)' : 'Model (e.g. Harrier EV)'}
                          className="h-10 rounded-xl border border-[#E4ECE8] bg-white px-3 text-xs"
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-1.5">
                        {(['CCS2', 'Type 2', 'GB/T'] as ConnectorType[]).map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setFormConnector(c)}
                            className={`h-9 rounded-xl border text-xs font-semibold ${
                              formConnector === c
                                ? 'border-[#142B3D] bg-[#142B3D] text-white'
                                : 'border-[#E4ECE8] bg-white text-[#142B3D]'
                            }`}
                          >
                            {c}
                          </button>
                        ))}
                      </div>

                      <div>
                        <label className="text-[11px] text-[#718096]">
                          {lang === 'hi' ? 'बैटरी क्षमता (kWh)' : 'Battery Capacity (kWh)'}
                        </label>
                        <input
                          type="number"
                          value={formCapacity}
                          onChange={(e) => setFormCapacity(e.target.value)}
                          className="mt-1 h-10 w-full rounded-xl border border-[#E4ECE8] bg-white px-3 text-xs tabular-nums"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={handleSaveManualOrEditVehicle}
                        className="h-10 w-full rounded-xl bg-[#16A36A] text-xs font-semibold text-white"
                      >
                        {t.common.save}
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold tracking-wider text-[#718096] uppercase">
                          {lang === 'hi' ? 'कैटलॉग से वाहन जोड़ें' : 'Add From EV Catalogue'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowManualForm(true)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#E7F7EF] px-2.5 py-1 text-xs font-semibold text-[#16A36A]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>{lang === 'hi' ? 'अन्य / मैनुअल जोड़ें' : 'Other / Add Manually'}</span>
                        </button>
                      </div>

                      <div className="relative">
                        <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#718096]" />
                        <input
                          type="text"
                          value={vehicleSearch}
                          onChange={(e) => setVehicleSearch(e.target.value)}
                          placeholder={
                            lang === 'hi' ? 'वाहन खोजें (जैसे Punch, Windsor, BE 6)' : 'Search EV model or brand'
                          }
                          className="h-10 w-full rounded-xl border border-[#E4ECE8] bg-[#F6FAF8] pr-3 pl-9 text-xs"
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
                              className="flex h-11 w-full items-center justify-between rounded-xl border border-[#E4ECE8] bg-white px-3 text-left text-xs hover:bg-[#F6FAF8]"
                            >
                              <span className="font-medium text-[#142B3D]">{veh.name}</span>
                              <span className="text-[11px] font-semibold text-[#16A36A]">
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

              {/* Notifications */}
              {activeSheet === 'notifications' && (
                <div className="mt-4 space-y-2.5">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className="rounded-xl border border-[#E4ECE8] bg-[#F6FAF8] p-3 text-xs"
                    >
                      <div className="flex justify-between gap-2 font-semibold text-[#142B3D]">
                        <span>{lang === 'hi' ? n.titleHi : n.titleEn}</span>
                        <span className="shrink-0 text-[10px] font-normal text-[#718096]">
                          {n.timeLabel}
                        </span>
                      </div>
                      <p className="mt-1 text-[#718096]">{lang === 'hi' ? n.bodyHi : n.bodyEn}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Help & 12 Edge-Case Simulator */}
              {activeSheet === 'help' && (
                <div className="mt-4 space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-xl bg-[#F6FAF8] p-3">
                      <div className="flex items-center gap-1 text-[11px] font-semibold text-[#142B3D]">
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
                                ? 'bg-[#142B3D] text-white'
                                : 'bg-white text-[#142B3D]'
                            }`}
                          >
                            {net === 'online' ? '4G' : net === 'basement_weak' ? 'B2' : 'Off'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-xl bg-[#F6FAF8] p-3">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-[#142B3D]">
                        <span className="flex items-center gap-1">
                          <ThermometerSun className="h-3.5 w-3.5 text-[#F2A43A]" />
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
                                ? 'bg-[#142B3D] text-white'
                                : 'bg-white text-[#142B3D]'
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
                        className="flex h-10 w-full items-center justify-between rounded-xl border border-[#E4ECE8] px-3 text-left text-xs font-medium text-[#142B3D] hover:bg-[#F6FAF8]"
                      >
                        <span className="truncate">
                          {idx + 1}. {t.edgeCases[ec].title}
                        </span>
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#16A36A]" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Payment History */}
              {activeSheet === 'history' && (
                <div className="mt-4 space-y-2.5">
                  {receipts.length === 0 ? (
                    <p className="py-6 text-center text-xs text-[#718096]">
                      {lang === 'hi'
                        ? 'अभी तक कोई चार्जिंग रसीद नहीं है।'
                        : 'No completed charging receipts yet.'}
                    </p>
                  ) : (
                    receipts.map((rec) => (
                      <div
                        key={rec.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#E4ECE8] p-3 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-[#142B3D]">
                            {lang === 'hi' ? rec.stationNameHi : rec.stationNameEn}
                          </div>
                          <div className="mt-0.5 text-[#718096]">
                            {localizeLabel(rec.dateLabel, lang)} · {rec.energyKwh.toFixed(1)} kWh ·{' '}
                            {rec.transactionId}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-2 tabular-nums">
                          <span className="font-semibold text-[#142B3D]">
                            ₹{rec.totalPaidInr.toFixed(2)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDownloadReceipt(rec)}
                            className="rounded-lg bg-[#E7F7EF] p-1.5 text-[#16A36A]"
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

              {/* About EVPluginJaipur */}
              {activeSheet === 'about' && (
                <div className="mt-4 space-y-3 text-xs leading-relaxed text-[#718096]">
                  <p className="font-semibold text-[#142B3D]">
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
                    className="h-11 w-full rounded-xl bg-[#142B3D] text-xs font-semibold text-white"
                  >
                    {t.profile.uxCaseStudyBtn}
                  </button>
                </div>
              )}

              {/* Privacy Policy */}
              {activeSheet === 'privacy' && (
                <div className="mt-4 space-y-3 text-xs leading-relaxed text-[#718096]">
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
