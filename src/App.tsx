import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Map as MapIcon,
  User,
  WifiOff,
  Zap,
} from 'lucide-react';
import {
  ActiveSession,
  AppNotification,
  Booking,
  ChargingBay,
  ChargingStation,
  EdgeCaseType,
  Language,
  NavTab,
  NetworkMode,
  ReceiptRecord,
  UserMode,
  UserProfile,
} from './types';
import {
  INITIAL_NOTIFICATIONS,
  INITIAL_RECEIPTS,
  JAIPUR_STATIONS,
  VEHICLE_PRESETS,
} from './data/stations';
import { TRANSLATIONS } from './i18n/translations';
import { getHeatFactor } from './utils/stationHelpers';
import { ExploreScreen } from './components/ExploreScreen';
import { StationDetailScreen } from './components/StationDetailScreen';
import { CheckoutFlowModal } from './components/CheckoutFlowModal';
import { ChargingDashboard } from './components/ChargingDashboard';
import { BookingsScreen } from './components/BookingsScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { OnboardingModal } from './components/OnboardingModal';
import { ErrorRecoveryModal } from './components/ErrorRecoveryModal';
import { UxCaseStudyModal } from './components/UxCaseStudyModal';

export function App() {
  const [lang, setLang] = useState<Language>('en');
  const [activeTab, setActiveTab] = useState<NavTab>('explore');
  const [stations, setStations] = useState<ChargingStation[]>(JAIPUR_STATIONS);
  const [detailStationId, setDetailStationId] = useState<string | null>(null);
  const [ambientTempC, setAmbientTempC] = useState<number>(44);
  const [networkMode, setNetworkMode] = useState<NetworkMode>('online');

  const [profile, setProfile] = useState<UserProfile>({
    isAuthenticated: false,
    authProvider: 'guest',
    name: 'Aarav Mathur',
    email: 'aarav.mathur@gmail.com',
    phone: '98290 11402',
    mode: 'personal',
    fleetCompanyName: 'PinkCity EV Cabs',
    fleetDriverId: 'JPR-FL-209',
    selectedVehicleId: 'veh-nexon',
    preferredPayment: 'upi_gpay',
    savedStationIds: ['st-cscheme', 'st-vaishali'],
  });

  const [showOnboarding, setShowOnboarding] = useState<boolean>(true);
  const [authPromptMode, setAuthPromptMode] = useState<{
    open: boolean;
    pendingAction?: () => void;
  }>({ open: false });

  const [checkoutTarget, setCheckoutTarget] = useState<{
    station: ChargingStation;
    bay: ChargingBay;
  } | null>(null);

  const [bookings, setBookings] = useState<Booking[]>([
    {
      id: 'bk-initial-1',
      stationId: 'st-cscheme',
      stationNameEn: 'C-Scheme Central Plaza Hub',
      stationNameHi: 'सी-स्कीम सेंट्रल प्लाज़ा हब',
      bayId: 'bay-cs-1',
      bayLabel: 'Bay A1',
      connector: 'CCS2',
      status: 'completed',
      createdAt: '28 Nov 2026',
      expiresAtTimestamp: Date.now() - 86400000,
      holdMinutes: 15,
      holdFeeInr: 0,
    },
  ]);

  const [activeSession, setActiveSession] = useState<ActiveSession | null>(null);
  const [simSpeedFast, setSimSpeedFast] = useState<boolean>(true);
  const [receipts, setReceipts] = useState<ReceiptRecord[]>(INITIAL_RECEIPTS);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [activeEdgeCase, setActiveEdgeCase] = useState<{
    type: EdgeCaseType;
    station?: ChargingStation;
    booking?: Booking;
  } | null>(null);
  const [showUxCaseStudy, setShowUxCaseStudy] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string>('');

  const t = TRANSLATIONS[lang];

  const selectedVehicle = useMemo(
    () => VEHICLE_PRESETS.find((v) => v.id === profile.selectedVehicleId) ?? VEHICLE_PRESETS[0],
    [profile.selectedVehicleId]
  );

  const liveStations = useMemo(() => {
    const activeBookingBays = new Set(
      bookings
        .filter((b) => b.status === 'active')
        .map((b) => `${b.stationId}::${b.bayId}`)
    );
    const activeChargingKey =
      activeSession?.status === 'charging'
        ? `${activeSession.stationId}::${activeSession.bayId}`
        : null;

    return stations.map((st) => {
      let touched = false;
      const updatedBays = st.bays.map((bay) => {
        const key = `${st.id}::${bay.id}`;
        if (activeBookingBays.has(key) || activeChargingKey === key) {
          touched = true;
          return { ...bay, status: 'occupied' as const };
        }
        return bay;
      });

      if (!touched) return st;

      const availableCount = updatedBays.filter((b) => b.status === 'available').length;
      const offlineCount = updatedBays.filter((b) => b.status === 'offline').length;

      let nextStatus = st.status;
      if (offlineCount === updatedBays.length) {
        nextStatus = 'offline';
      } else if (availableCount === 0) {
        nextStatus = 'occupied';
      } else if (st.status === 'occupied') {
        nextStatus = 'verified_available';
      }

      return {
        ...st,
        bays: updatedBays,
        status: nextStatus,
        lastVerifiedMinutesAgo: 0,
      };
    });
  }, [stations, bookings, activeSession]);

  const detailStation = useMemo(
    () => liveStations.find((s) => s.id === detailStationId) ?? null,
    [liveStations, detailStationId]
  );

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  // Live Charging Simulation Tick
  useEffect(() => {
    if (!activeSession || activeSession.status !== 'charging') return;

    const interval = setInterval(() => {
      setActiveSession((prev) => {
        if (!prev || prev.status !== 'charging') return prev;
        const stepSec = simSpeedFast ? 15 : 1;
        const { throttleRatio } = getHeatFactor(ambientTempC);
        const liveKw = +(prev.ratedPowerKw * throttleRatio).toFixed(1);
        const kwhIncrement = (liveKw * stepSec) / 3600;
        const newEnergy = +(prev.energyDeliveredKwh + kwhIncrement).toFixed(3);
        const socIncrement = (kwhIncrement / prev.batteryCapacityKwh) * 100;
        const newSoc = Math.min(prev.targetSocPct, +(prev.currentSocPct + socIncrement).toFixed(2));
        const reachedTarget = newSoc >= prev.targetSocPct;

        if (reachedTarget) {
          return {
            ...prev,
            ambientTempC,
            currentPowerKw: liveKw,
            energyDeliveredKwh: newEnergy,
            currentSocPct: prev.targetSocPct,
            elapsedSeconds: prev.elapsedSeconds + stepSec,
            status: 'completed',
            lastUpdatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          };
        }

        return {
          ...prev,
          ambientTempC,
          currentPowerKw: liveKw,
          energyDeliveredKwh: newEnergy,
          currentSocPct: newSoc,
          elapsedSeconds: prev.elapsedSeconds + stepSec,
          lastUpdatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [activeSession?.status, simSpeedFast, ambientTempC]);

  // Save Receipt automatically when active session completes
  useEffect(() => {
    if (!activeSession || activeSession.status !== 'completed') return;
    setReceipts((prev) => {
      if (prev.some((r) => r.transactionId === activeSession.transactionId)) return prev;
      const energyCost = +(activeSession.energyDeliveredKwh * activeSession.tariffPerKwh).toFixed(2);
      const gstInr = +(energyCost * activeSession.gstRate).toFixed(2);
      const totalPaid = +(energyCost + activeSession.serviceFeeInr + gstInr).toFixed(2);

      const stationObj = stations.find((s) => s.id === activeSession.stationId);
      const newRec: ReceiptRecord = {
        id: `rcpt-${Date.now()}`,
        transactionId: activeSession.transactionId,
        stationNameEn: activeSession.stationNameEn,
        stationNameHi: activeSession.stationNameHi,
        stationAddressEn: stationObj?.addressEn,
        bayLabel: `${activeSession.bayLabel} (${activeSession.connector})`,
        vehicleName: activeSession.vehicleName,
        dateLabel: new Date().toLocaleString([], {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        energyKwh: +activeSession.energyDeliveredKwh.toFixed(2),
        durationMinutes: Math.max(1, Math.round(activeSession.elapsedSeconds / 60)),
        tariffPerKwh: activeSession.tariffPerKwh,
        energyCostInr: energyCost,
        serviceFeeInr: activeSession.serviceFeeInr,
        gstInr,
        totalPaidInr: totalPaid,
        paymentMethodEn: activeSession.paymentMethodLabelEn,
        paymentMethodHi: activeSession.paymentMethodLabelHi,
        customerName: profile.isAuthenticated ? profile.name : 'Guest Driver',
        customerEmail: profile.isAuthenticated ? profile.email || `+91 ${profile.phone}` : 'Guest session',
        fleetCompanyName: profile.mode === 'fleet' ? profile.fleetCompanyName : undefined,
        mode: profile.mode,
        status: 'completed',
      };
      return [newRec, ...prev];
    });
  }, [activeSession?.status]);

  const requireAuthThen = (action: () => void) => {
    if (profile.isAuthenticated) {
      action();
      return;
    }
    setAuthPromptMode({ open: true, pendingAction: action });
  };

  const handleReserveBay = (station: ChargingStation, bay: ChargingBay) => {
    requireAuthThen(() => {
      const newBooking: Booking = {
        id: `bk-${Date.now()}`,
        stationId: station.id,
        stationNameEn: station.nameEn,
        stationNameHi: station.nameHi,
        bayId: bay.id,
        bayLabel: bay.label,
        connector: bay.connector,
        status: 'active',
        createdAt: 'Today',
        expiresAtTimestamp: Date.now() + 15 * 60 * 1000,
        holdMinutes: 15,
        holdFeeInr: 0,
      };
      setBookings((prev) => [newBooking, ...prev]);
      setDetailStationId(null);
      setActiveTab('bookings');
      showToast(
        lang === 'hi'
          ? `${bay.label} 15 मिनट के लिए मुफ़्त होल्ड किया गया।`
          : `${bay.label} reserved free for 15 minutes.`
      );
    });
  };

  const handleOpenCheckout = (station: ChargingStation, bay: ChargingBay) => {
    requireAuthThen(() => {
      setCheckoutTarget({ station, bay });
    });
  };

  const handleConfirmStartCharging = ({
    bay,
    paymentMethodEn,
    paymentMethodHi,
  }: {
    bay: ChargingBay;
    paymentMethodEn: string;
    paymentMethodHi: string;
    includePass: boolean;
  }) => {
    if (!checkoutTarget) return;
    const { station } = checkoutTarget;
    const ratedKw = Math.min(bay.powerKw, selectedVehicle.maxDcKw);
    const { throttleRatio } = getHeatFactor(ambientTempC);
    const startSoc = 32;
    const targetSoc = 80;
    const kwhNeeded = ((targetSoc - startSoc) / 100) * selectedVehicle.batteryCapacityKwh;
    const normalEstMin = Math.max(10, Math.round((kwhNeeded / ratedKw) * 60));
    const heatAdjustedEstMin = Math.max(normalEstMin, Math.round(normalEstMin / throttleRatio));

    const newSession: ActiveSession = {
      id: `sess-${Date.now()}`,
      stationId: station.id,
      stationNameEn: station.nameEn,
      stationNameHi: station.nameHi,
      bayId: bay.id,
      bayLabel: bay.label,
      vehicleName: selectedVehicle.name,
      connector: bay.connector,
      paymentMethodLabelEn: paymentMethodEn,
      paymentMethodLabelHi: paymentMethodHi,
      tariffPerKwh: bay.pricePerKwh,
      serviceFeeInr: 0,
      gstRate: 0.05,
      startSocPct: startSoc,
      currentSocPct: startSoc,
      targetSocPct: targetSoc,
      batteryCapacityKwh: selectedVehicle.batteryCapacityKwh,
      energyDeliveredKwh: 0.1,
      ratedPowerKw: ratedKw,
      currentPowerKw: +(ratedKw * throttleRatio).toFixed(1),
      ambientTempC,
      elapsedSeconds: 1,
      normalEstTotalMin: normalEstMin,
      heatAdjustedEstTotalMin: heatAdjustedEstMin,
      status: 'charging',
      startedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      lastUpdatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      transactionId: `JPR-TXN-${Math.floor(100000 + Math.random() * 900000)}`,
      heatConfidence: ambientTempC >= 40 ? 'moderate' : 'high',
    };

    setBookings((prev) =>
      prev.map((b) =>
        b.stationId === station.id && b.bayId === bay.id && b.status === 'active'
          ? { ...b, status: 'completed' }
          : b
      )
    );

    setActiveSession(newSession);
    setCheckoutTarget(null);
    setDetailStationId(null);
    setActiveTab('charging');
  };

  const handleStopSessionConfirmed = () => {
    setActiveSession((prev) => (prev ? { ...prev, status: 'completed' } : null));
  };

  const handleTriggerQuickScan = () => {
    const firstFreeStation =
      liveStations.find((s) => s.status === 'verified_available') ?? liveStations[0];
    const firstFreeBay =
      firstFreeStation.bays.find((b) => b.status === 'available') ?? firstFreeStation.bays[0];
    handleOpenCheckout(firstFreeStation, firstFreeBay);
  };

  const handleEdgeCasePrimary = (ec: EdgeCaseType) => {
    const nearestVerified =
      liveStations.find(
        (s) =>
          s.status === 'verified_available' && s.id !== activeEdgeCase?.station?.id
      ) ?? liveStations[0];

    switch (ec) {
      case 'petrol_blocking':
        if (activeEdgeCase?.booking) {
          setBookings((prev) =>
            prev.map((b) =>
              b.id === activeEdgeCase.booking?.id ? { ...b, status: 'cancelled' } : b
            )
          );
        }
        setActiveEdgeCase(null);
        setDetailStationId(nearestVerified.id);
        setActiveTab('explore');
        showToast(
          lang === 'hi'
            ? 'गार्ड को अलर्ट भेजा गया व बुकिंग ₹0 शुल्क पर रद्द हुई।'
            : 'Security alerted & hold released with ₹0 penalty.'
        );
        break;

      case 'occupied_on_arrival':
      case 'charger_broken':
      case 'incorrect_availability':
        if (ec === 'incorrect_availability' && activeEdgeCase?.station) {
          setStations((prev) =>
            prev.map((s) =>
              s.id === activeEdgeCase.station?.id
                ? { ...s, status: 'limited_predicted', lastVerifiedMinutesAgo: 15 }
                : s
            )
          );
        }
        setActiveEdgeCase(null);
        setDetailStationId(nearestVerified.id);
        setActiveTab('explore');
        showToast(
          lang === 'hi'
            ? `सबसे नज़दीकी खाली हब: ${nearestVerified.nameHi}`
            : `Routed to nearest verified hub: ${nearestVerified.nameEn}`
        );
        break;

      case 'internet_unavailable':
        setNetworkMode('online');
        setActiveEdgeCase(null);
        showToast(lang === 'hi' ? 'नेटवर्क वापस जुड़ गया है।' : '4G connectivity restored.');
        break;

      case 'charging_interrupted':
        setActiveEdgeCase(null);
        if (activeSession) {
          setActiveSession({ ...activeSession, status: 'completed' });
          setActiveTab('charging');
        }
        break;

      case 'reservation_expired':
        if (activeEdgeCase?.booking) {
          setBookings((prev) =>
            prev.map((b) =>
              b.id === activeEdgeCase.booking?.id ? { ...b, status: 'expired' } : b
            )
          );
        }
        setActiveEdgeCase(null);
        setDetailStationId(nearestVerified.id);
        setActiveTab('explore');
        break;

      default:
        setActiveEdgeCase(null);
        showToast(
          lang === 'hi'
            ? 'समाधान लागू किया गया — अब आप जारी रख सकते हैं।'
            : 'Recovery step applied — ready to continue.'
        );
    }
  };

  const handleEdgeCaseSecondary = (ec: EdgeCaseType) => {
    setActiveEdgeCase(null);
    if (ec === 'heat_slowdown') {
      setDetailStationId(null);
      setActiveTab('explore');
    }
  };

  const toggleSaveStation = (stationId: string) => {
    setProfile((prev) => ({
      ...prev,
      savedStationIds: prev.savedStationIds.includes(stationId)
        ? prev.savedStationIds.filter((id) => id !== stationId)
        : [...prev.savedStationIds, stationId],
    }));
  };

  const handleModeChange = (mode: UserMode) => {
    setProfile((prev) => ({
      ...prev,
      mode,
      preferredPayment: mode === 'fleet' ? 'fleet_billing' : 'upi_gpay',
      selectedVehicleId: mode === 'fleet' ? 'veh-byd-fleet' : 'veh-nexon',
    }));
  };

  const navItems: {
    id: NavTab;
    label: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }[] = [
    { id: 'explore', label: t.nav.explore, icon: MapIcon },
    { id: 'bookings', label: t.nav.bookings, icon: Calendar },
    { id: 'charging', label: t.nav.charging, icon: Zap },
    { id: 'profile', label: t.nav.profile, icon: User },
  ];

  return (
    <div className="min-h-screen bg-[#E9EFEC]/60">
      {/* Portrait-First Mobile App Shell */}
      <div className="mx-auto flex min-h-screen w-full max-w-[440px] flex-col bg-[#F5F8F6] text-[#182630] sm:border-x sm:border-[#E5ECE7]">
        {/* Minimal Sticky Header */}
        <header className="sticky top-0 z-30 border-b border-[#E5ECE7] bg-white/95 pt-safe backdrop-blur-sm">
          <div className="flex h-13 items-center justify-between gap-2 px-4">
            <button
              type="button"
              onClick={() => {
                setDetailStationId(null);
                setActiveTab('explore');
              }}
              className="flex min-w-0 items-center gap-2 text-left"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#142C40]">
                <Zap className="h-4 w-4 text-[#239B68]" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold tracking-tight text-[#142C40]">
                  {t.appName}
                </div>
              </div>
            </button>

            <div className="flex shrink-0 items-center gap-2">
              {activeSession?.status === 'charging' && activeTab !== 'charging' && (
                <button
                  type="button"
                  onClick={() => {
                    setDetailStationId(null);
                    setActiveTab('charging');
                  }}
                  className="inline-flex h-7 items-center gap-1 rounded-full bg-[#E0F3E9] px-2.5 text-[11px] font-semibold text-[#239B68] tabular-nums"
                >
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#239B68]" />
                  <span>{Math.round(activeSession.currentSocPct)}%</span>
                </button>
              )}

              {/* Simple Language Switcher */}
              <div className="inline-flex rounded-xl border border-[#E5ECE7] bg-[#F5F8F6] p-0.5">
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`rounded-lg px-2 py-1 text-[11px] font-medium transition-colors ${
                    lang === 'en' ? 'bg-[#142C40] text-white' : 'text-[#718078]'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLang('hi')}
                  className={`rounded-lg px-2 py-1 text-[11px] font-medium transition-colors ${
                    lang === 'hi' ? 'bg-[#142C40] text-white' : 'text-[#718078]'
                  }`}
                >
                  हिंदी
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Basement Offline / Weak Signal Indicator */}
        {networkMode !== 'online' && (
          <div className="flex items-center justify-between border-b border-[#E5A23B]/30 bg-[#E5A23B]/12 px-4 py-2 text-[11px] font-medium text-[#8A5A08]">
            <span className="flex items-center gap-1.5">
              <WifiOff className="h-3.5 w-3.5" />
              <span>{networkMode === 'offline' ? t.common.offlineBasement : t.common.weakSignal}</span>
            </span>
            <button
              type="button"
              onClick={() => setNetworkMode('online')}
              className="font-semibold underline"
            >
              {lang === 'hi' ? '4G रीसेट' : 'Restore 4G'}
            </button>
          </div>
        )}

        {/* Toast */}
        {toastMsg && (
          <div className="fixed top-16 left-1/2 z-[65] -translate-x-1/2 whitespace-nowrap rounded-full bg-[#142C40] px-4 py-2 text-xs font-medium text-white shadow-sm">
            {toastMsg}
          </div>
        )}

        {/* Main Scrollable Screen Content */}
        <main className="flex-1 px-4 pt-4 pb-24">
          {detailStation ? (
            <StationDetailScreen
              station={detailStation}
              lang={lang}
              t={t}
              isSaved={profile.savedStationIds.includes(detailStation.id)}
              onToggleSave={toggleSaveStation}
              onBack={() => setDetailStationId(null)}
              onStartCharging={handleOpenCheckout}
              onReserveBay={handleReserveBay}
              onTriggerEdgeCase={(ec, st) => setActiveEdgeCase({ type: ec, station: st })}
            />
          ) : activeTab === 'explore' ? (
            <ExploreScreen
              stations={liveStations}
              lang={lang}
              t={t}
              userMode={profile.mode}
              onOpenStation={(st) => setDetailStationId(st.id)}
            />
          ) : activeTab === 'bookings' ? (
            <BookingsScreen
              bookings={bookings}
              lang={lang}
              t={t}
              onCancelBooking={(id) => {
                setBookings((prev) =>
                  prev.map((b) => (b.id === id ? { ...b, status: 'cancelled' } : b))
                );
                showToast(
                  lang === 'hi' ? 'बुकिंग ₹0 शुल्क पर रद्द।' : 'Reservation cancelled (₹0 fee).'
                );
              }}
              onStartFromBooking={(bk) => {
                const st = liveStations.find((s) => s.id === bk.stationId) ?? liveStations[0];
                const bay = st.bays.find((b) => b.id === bk.bayId) ?? st.bays[0];
                handleOpenCheckout(st, bay);
              }}
              onViewStationById={(stationId) => setDetailStationId(stationId)}
              onOpenExplore={() => setActiveTab('explore')}
            />
          ) : activeTab === 'charging' ? (
            <ChargingDashboard
              session={activeSession}
              receipts={receipts}
              profile={profile}
              lang={lang}
              t={t}
              simSpeedFast={simSpeedFast}
              onToggleSimSpeed={() => setSimSpeedFast((v) => !v)}
              onStopSessionConfirmed={handleStopSessionConfirmed}
              onClearSession={() => setActiveSession(null)}
              onOpenExplore={() => setActiveTab('explore')}
              onTriggerQuickScan={handleTriggerQuickScan}
              onTriggerEdgeCase={(ec) => setActiveEdgeCase({ type: ec })}
            />
          ) : (
            <ProfileScreen
              profile={profile}
              vehicles={VEHICLE_PRESETS}
              notifications={notifications}
              receipts={receipts}
              lang={lang}
              networkMode={networkMode}
              ambientTempC={ambientTempC}
              t={t}
              onChangeLang={setLang}
              onChangeMode={handleModeChange}
              onUpdateProfile={(partial) => setProfile((prev) => ({ ...prev, ...partial }))}
              onChangeNetworkMode={setNetworkMode}
              onChangeAmbientTemp={setAmbientTempC}
              onMarkNotificationsRead={() =>
                setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
              }
              onOpenAuthModal={() => setAuthPromptMode({ open: true })}
              onSignOutToGuest={() =>
                setProfile((prev) => ({
                  ...prev,
                  isAuthenticated: false,
                  authProvider: 'guest',
                }))
              }
              onTriggerEdgeCase={(ec) => setActiveEdgeCase({ type: ec })}
              onOpenUxCaseStudy={() => setShowUxCaseStudy(true)}
            />
          )}
        </main>

        {/* Fixed 4-Item Mobile Bottom Navigation */}
        <nav
          className="fixed right-0 bottom-0 left-0 z-30 mx-auto max-w-[440px] border-t border-[#E5ECE7] bg-white/95 pb-safe backdrop-blur-sm"
          aria-label="Mobile navigation"
        >
          <div className="grid grid-cols-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id && !detailStation;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setDetailStationId(null);
                    setActiveTab(item.id);
                  }}
                  className={`relative flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium transition-colors ${
                    isActive ? 'text-[#142C40]' : 'text-[#718078]'
                  }`}
                >
                  <span
                    className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
                      isActive ? 'bg-[#E0F3E9]' : ''
                    }`}
                  >
                    <Icon
                      className={`h-5 w-5 ${isActive ? 'text-[#239B68]' : 'text-[#718078]'}`}
                      strokeWidth={isActive ? 2.1 : 1.75}
                    />
                  </span>
                  <span>{item.label}</span>
                  {item.id === 'charging' && activeSession?.status === 'charging' && (
                    <span className="absolute top-2 right-5 h-2 w-2 animate-pulse rounded-full bg-[#239B68]" />
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Initial Onboarding */}
        {showOnboarding && (
          <OnboardingModal
            lang={lang}
            onChangeLang={setLang}
            vehicles={VEHICLE_PRESETS}
            initialMode={profile.mode}
            initialVehicleId={profile.selectedVehicleId}
            t={t}
            onCompleteGuest={(mode, vehicleId) => {
              setProfile((prev) => ({
                ...prev,
                isAuthenticated: false,
                authProvider: 'guest',
                mode,
                selectedVehicleId: vehicleId,
                preferredPayment: mode === 'fleet' ? 'fleet_billing' : 'upi_gpay',
              }));
              setShowOnboarding(false);
            }}
            onCompleteAuth={({ name, email, phone, authProvider, mode, vehicleId }) => {
              setProfile((prev) => ({
                ...prev,
                isAuthenticated: true,
                authProvider,
                name,
                email,
                phone,
                mode,
                selectedVehicleId: vehicleId,
                preferredPayment: mode === 'fleet' ? 'fleet_billing' : 'upi_gpay',
              }));
              setShowOnboarding(false);
            }}
          />
        )}

        {/* Just-in-time Demo Sign-In */}
        {authPromptMode.open && (
          <OnboardingModal
            lang={lang}
            onChangeLang={setLang}
            vehicles={VEHICLE_PRESETS}
            initialMode={profile.mode}
            initialVehicleId={profile.selectedVehicleId}
            onlyAuthStep
            t={t}
            onClose={() => setAuthPromptMode({ open: false })}
            onCompleteGuest={() => setAuthPromptMode({ open: false })}
            onCompleteAuth={({ name, email, phone, authProvider, mode, vehicleId }) => {
              setProfile((prev) => ({
                ...prev,
                isAuthenticated: true,
                authProvider,
                name,
                email,
                phone,
                mode,
                selectedVehicleId: vehicleId,
              }));
              const pending = authPromptMode.pendingAction;
              setAuthPromptMode({ open: false });
              if (pending) pending();
            }}
          />
        )}

        {/* Direct QR Scanner & Clean Checkout */}
        {checkoutTarget && (
          <CheckoutFlowModal
            station={checkoutTarget.station}
            initialBay={checkoutTarget.bay}
            vehicle={selectedVehicle}
            profile={profile}
            userMode={profile.mode}
            networkMode={networkMode}
            lang={lang}
            t={t}
            onClose={() => setCheckoutTarget(null)}
            onConfirmStart={handleConfirmStartCharging}
            onTriggerEdgeCase={(ec, st) => setActiveEdgeCase({ type: ec, station: st })}
            onSwitchNetworkOnline={() => setNetworkMode('online')}
          />
        )}

        {/* Guided Edge-Case Recovery */}
        {activeEdgeCase && (
          <ErrorRecoveryModal
            edgeCase={activeEdgeCase.type}
            lang={lang}
            t={t}
            onClose={() => setActiveEdgeCase(null)}
            onPrimaryAction={handleEdgeCasePrimary}
            onSecondaryAction={handleEdgeCaseSecondary}
          />
        )}

        {/* UX Strategy & Architecture Report */}
        {showUxCaseStudy && (
          <UxCaseStudyModal lang={lang} onClose={() => setShowUxCaseStudy(false)} />
        )}
      </div>
    </div>
  );
}

export default App;
