import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Calendar,
  Map as MapIcon,
  User,
  WifiOff,
  Zap,
} from 'lucide-react';
import {
  ActiveSession,
  AmenityKey,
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
  Vehicle,
} from './types';
import {
  INITIAL_NOTIFICATIONS,
  JAIPUR_STATIONS,
  VEHICLE_PRESETS,
} from './data/stations';
import { TRANSLATIONS } from './i18n/translations';
import {
  canStartChargingFromBay,
  findNearestAvailableStationAndBay,
  getHeatFactor,
  isBookingValidAndUnexpired,
  isFleetMode,
} from './utils/stationHelpers';
import { ChargingEstimate } from './utils/chargingEstimate';
import { ExploreScreen } from './components/ExploreScreen';
import { StationDetailScreen } from './components/StationDetailScreen';
import { CheckoutFlowModal } from './components/CheckoutFlowModal';
import { ChargingDashboard } from './components/ChargingDashboard';
import { BookingsScreen } from './components/BookingsScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { FleetDriverScreen } from './components/FleetDriverScreen';
import { FleetManagerDashboard } from './components/FleetManagerDashboard';
import { OnboardingModal } from './components/OnboardingModal';
import { ErrorRecoveryModal } from './components/ErrorRecoveryModal';
import { UxCaseStudyModal } from './components/UxCaseStudyModal';

const STORAGE_KEY = 'evpluginjaipur_state_v2';

interface PersistedState {
  lang: Language;
  hasOnboarded: boolean;
  profile: UserProfile;
  userVehicles: Vehicle[];
  bookings: Booking[];
  receipts: ReceiptRecord[];
  activeSession: ActiveSession | null;
}

const DEFAULT_PROFILE: UserProfile = {
  isAuthenticated: false,
  authProvider: 'guest',
  name: 'Aarav Mathur',
  email: 'aarav.mathur@gmail.com',
  phone: '98290 11402',
  mode: 'personal',
  fleetCompanyName: 'PinkCity EV Cabs',
  fleetDriverId: 'JPR-FL-209',
  allowPersonalPaymentFallback: false,
  selectedVehicleId: null,
  preferredPayment: 'upi_gpay',
  savedStationIds: [],
};

function loadInitialState(): Partial<PersistedState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<PersistedState>;
  } catch {
    return {};
  }
}

export function App() {
  const initial = useMemo(() => loadInitialState(), []);

  const rawInitialMode = (initial.profile as { mode?: string } | undefined)?.mode;
  const normalizedInitialMode: UserMode =
    rawInitialMode === 'fleet'
      ? 'fleet_driver'
      : rawInitialMode === 'fleet_driver' || rawInitialMode === 'fleet_manager'
        ? rawInitialMode
        : 'personal';

  const [lang, setLang] = useState<Language>(initial.lang ?? 'en');
  const [activeTab, setActiveTab] = useState<NavTab>(
    normalizedInitialMode === 'personal' ? 'explore' : 'fleet'
  );
  const [stations, setStations] = useState<ChargingStation[]>(JAIPUR_STATIONS);
  const [detailStationId, setDetailStationId] = useState<string | null>(null);
  const [ambientTempC, setAmbientTempC] = useState<number>(44);
  const [networkMode, setNetworkMode] = useState<NetworkMode>('online');
  const [presetExploreAmenities, setPresetExploreAmenities] = useState<AmenityKey[] | null>(null);

  const [profile, setProfile] = useState<UserProfile>({
    ...DEFAULT_PROFILE,
    ...(initial.profile ?? {}),
    mode: normalizedInitialMode,
  });
  const [userVehicles, setUserVehicles] = useState<Vehicle[]>(initial.userVehicles ?? []);
  const [showOnboarding, setShowOnboarding] = useState<boolean>(!(initial.hasOnboarded ?? false));
  const [authPromptMode, setAuthPromptMode] = useState<{
    open: boolean;
    pendingAction?: () => void;
  }>({ open: false });

  const [checkoutTarget, setCheckoutTarget] = useState<{
    station: ChargingStation;
    bay: ChargingBay;
  } | null>(null);

  const [bookings, setBookings] = useState<Booking[]>(initial.bookings ?? []);
  const [activeSession, setActiveSession] = useState<ActiveSession | null>(
    initial.activeSession ?? null
  );
  const [simSpeedFast, setSimSpeedFast] = useState<boolean>(true);
  const [receipts, setReceipts] = useState<ReceiptRecord[]>(initial.receipts ?? []);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [activeEdgeCase, setActiveEdgeCase] = useState<{
    type: EdgeCaseType;
    station?: ChargingStation;
    booking?: Booking;
  } | null>(null);
  const [showUxCaseStudy, setShowUxCaseStudy] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string>('');

  const t = TRANSLATIONS[lang];

  // Persist user state across page refreshes
  useEffect(() => {
    try {
      const payload: PersistedState = {
        lang,
        hasOnboarded: !showOnboarding,
        profile,
        userVehicles,
        bookings,
        receipts,
        activeSession,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [lang, showOnboarding, profile, userVehicles, bookings, receipts, activeSession]);

  const fleetVehicles = useMemo(
    () => VEHICLE_PRESETS.filter((v) => v.isFleetModel),
    []
  );

  const selectedVehicle = useMemo(() => {
    const fromUser =
      userVehicles.find((v) => v.id === profile.selectedVehicleId) ?? userVehicles[0] ?? null;
    if (fromUser) return fromUser;
    if (profile.mode === 'fleet_driver') {
      return (
        fleetVehicles.find((v) => v.id === profile.selectedVehicleId) ?? fleetVehicles[0] ?? null
      );
    }
    return null;
  }, [userVehicles, profile.selectedVehicleId, profile.mode, fleetVehicles]);

  // Live station & bay availability synchronized with active unexpired bookings and active charging session
  const liveStations = useMemo(() => {
    const now = Date.now();
    const activeBookingBays = new Set(
      bookings
        .filter((b) => isBookingValidAndUnexpired(b, now))
        .map((b) => `${b.stationId}::${b.bayId}`)
    );
    const activeChargingKey =
      activeSession && (activeSession.status === 'charging' || activeSession.status === 'paused')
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

  // Live Charging Simulation Tick (Respects Pause State)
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
      const gstInr =
        activeSession.tariffPerKwh === 0 ? 0 : +(energyCost * activeSession.gstRate).toFixed(2);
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
        customerEmail: profile.isAuthenticated
          ? profile.email || `+91 ${profile.phone}`
          : 'Guest session',
        fleetCompanyName: isFleetMode(profile.mode) ? profile.fleetCompanyName : undefined,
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

  const handleReserveBay = (
    station: ChargingStation,
    bay: ChargingBay,
    slotOption: { mode: 'now' | 'upcoming'; slotLabel?: string }
  ) => {
    if (bay.status === 'offline' || station.status === 'offline') {
      showToast(
        lang === 'hi'
          ? 'ऑफलाइन बे पर बुकिंग नहीं की जा सकती।'
          : 'Offline bays cannot be reserved.'
      );
      return;
    }
    requireAuthThen(() => {
      const estCost = +(bay.pricePerKwh * 20).toFixed(2);
      const newBooking: Booking = {
        id: `bk-${Date.now()}`,
        stationId: station.id,
        stationNameEn: station.nameEn,
        stationNameHi: station.nameHi,
        bayId: bay.id,
        bayLabel: bay.label,
        connector: bay.connector,
        powerKw: bay.powerKw,
        pricePerKwh: bay.pricePerKwh,
        estimatedCostInr: estCost,
        status: slotOption.mode === 'upcoming' ? 'upcoming' : 'active',
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        scheduledSlotLabel: slotOption.slotLabel,
        expiresAtTimestamp: Date.now() + 15 * 60 * 1000,
        holdMinutes: 15,
        holdFeeInr: 0,
      };
      setBookings((prev) => [newBooking, ...prev]);
      setDetailStationId(null);
      setActiveTab('bookings');
      showToast(
        slotOption.mode === 'upcoming'
          ? lang === 'hi'
            ? `स्लॉट बुक हो गया: ${slotOption.slotLabel}`
            : `Scheduled for ${slotOption.slotLabel}`
          : lang === 'hi'
            ? `${bay.label} 15 मिनट के लिए मुफ़्त होल्ड किया गया।`
            : `${bay.label} reserved free for 15 minutes.`
      );
    });
  };

  const handleOpenCheckout = (station: ChargingStation, bay: ChargingBay) => {
    const check = canStartChargingFromBay(station, bay, bookings);
    if (!check.allowed) {
      showToast(
        check.reason === 'offline'
          ? lang === 'hi'
            ? `${bay.label} ऑफलाइन है। कृपया दूसरा बे चुनें।`
            : `${bay.label} is offline. Please choose another bay.`
          : check.reason === 'reservation_expired'
            ? lang === 'hi'
              ? 'आपकी बुकिंग समाप्त हो गई है। कृपया उपलब्ध बे चुनें।'
              : 'Reservation expired. Please select an available bay.'
            : lang === 'hi'
              ? `${bay.label} अभी व्यस्त है। कृपया उपलब्ध बे चुनें।`
              : `${bay.label} is currently occupied. Please select an available bay.`
      );
      return;
    }
    requireAuthThen(() => {
      setCheckoutTarget({ station, bay });
    });
  };

  const handleConfirmStartCharging = ({
    bay,
    paymentMethodEn,
    paymentMethodHi,
    startSocPct,
    targetSocPct,
    estimate,
  }: {
    bay: ChargingBay;
    paymentMethodEn: string;
    paymentMethodHi: string;
    includePass: boolean;
    startSocPct: number;
    targetSocPct: number;
    estimate: ChargingEstimate;
  }) => {
    if (!checkoutTarget) return;
    const latestStation =
      liveStations.find((s) => s.id === checkoutTarget.station.id) ?? checkoutTarget.station;
    const latestBay = latestStation.bays.find((b) => b.id === bay.id) ?? bay;
    const check = canStartChargingFromBay(latestStation, latestBay, bookings);
    if (!check.allowed) {
      showToast(
        lang === 'hi'
          ? `${latestBay.label} अब उपलब्ध नहीं है। कृपया दूसरा बे चुनें।`
          : `${latestBay.label} is no longer available. Please select another bay.`
      );
      return;
    }

    const vehicleLabel =
      selectedVehicle?.name ??
      (lang === 'hi' ? 'अनुमानित डिफ़ॉल्ट EV' : 'Illustrative Default EV');

    const newSession: ActiveSession = {
      id: `sess-${Date.now()}`,
      stationId: latestStation.id,
      stationNameEn: latestStation.nameEn,
      stationNameHi: latestStation.nameHi,
      bayId: latestBay.id,
      bayLabel: latestBay.label,
      vehicleName: vehicleLabel,
      connector: latestBay.connector,
      paymentMethodLabelEn: paymentMethodEn,
      paymentMethodLabelHi: paymentMethodHi,
      tariffPerKwh: latestBay.pricePerKwh,
      serviceFeeInr: estimate.serviceFeeInr,
      gstRate: estimate.gstRate,
      startSocPct,
      currentSocPct: startSocPct,
      targetSocPct,
      batteryCapacityKwh: estimate.batteryCapacityKwh,
      energyDeliveredKwh: 0.1,
      ratedPowerKw: estimate.effectivePowerKw,
      currentPowerKw: estimate.heatAdjustedPowerKw,
      ambientTempC,
      elapsedSeconds: 1,
      normalEstTotalMin: estimate.normalDurationMin,
      heatAdjustedEstTotalMin: estimate.heatAdjustedDurationMin,
      status: 'charging',
      startedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      lastUpdatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      transactionId: `JPR-TXN-${Math.floor(100000 + Math.random() * 900000)}`,
      heatConfidence: ambientTempC >= 40 ? 'moderate' : 'high',
    };

    setBookings((prev) =>
      prev.map((b) =>
        b.stationId === latestStation.id && b.bayId === latestBay.id && b.status === 'active'
          ? { ...b, status: 'completed' }
          : b
      )
    );

    setActiveSession(newSession);
    setCheckoutTarget(null);
    setDetailStationId(null);
    setActiveTab('charging');
  };

  const handleTogglePauseSession = () => {
    setActiveSession((prev) => {
      if (!prev) return null;
      if (prev.status === 'charging') return { ...prev, status: 'paused' };
      if (prev.status === 'paused') return { ...prev, status: 'charging' };
      return prev;
    });
  };

  const handleStopSessionConfirmed = () => {
    setActiveSession((prev) => (prev ? { ...prev, status: 'completed' } : null));
  };

  const handleTriggerQuickScan = () => {
    const match = findNearestAvailableStationAndBay(
      liveStations,
      undefined,
      selectedVehicle?.connector
    );
    if (!match) {
      setDetailStationId(null);
      setActiveTab('explore');
      showToast(
        lang === 'hi'
          ? 'अभी कोई खाली चार्जर उपलब्ध नहीं है। एक्सप्लोर में नजदीकी विकल्प देखें।'
          : 'No available charger found right now. Showing nearby alternatives in Explore.'
      );
      return;
    }
    handleOpenCheckout(match.station, match.bay);
  };

  const handleEdgeCasePrimary = (ec: EdgeCaseType) => {
    const nearestMatch = findNearestAvailableStationAndBay(
      liveStations,
      activeEdgeCase?.station?.id,
      selectedVehicle?.connector
    );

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
        setDetailStationId(nearestMatch?.station.id ?? null);
        setActiveTab('explore');
        showToast(
          lang === 'hi'
            ? 'डेमो रिपोर्ट दर्ज हुई व होल्ड ₹0 शुल्क पर रद्द किया गया।'
            : 'Demo report logged & hold released with ₹0 penalty (simulated).'
        );
        break;

      case 'occupied_on_arrival':
      case 'charger_broken':
      case 'incorrect_availability':
        if (ec === 'charger_broken' && activeEdgeCase?.station) {
          // Mark the affected bay offline in demo state so it cannot be selected
          const targetSt = activeEdgeCase.station;
          const targetBay = targetSt.bays.find((b) => b.status === 'available') ?? targetSt.bays[0];
          setStations((prev) =>
            prev.map((s) => {
              if (s.id !== targetSt.id) return s;
              const updatedBays = s.bays.map((b) =>
                b.id === targetBay?.id ? { ...b, status: 'offline' as const } : b
              );
              const anyFree = updatedBays.some((b) => b.status === 'available');
              return {
                ...s,
                bays: updatedBays,
                status: anyFree ? s.status : 'offline',
                lastVerifiedMinutesAgo: 0,
              };
            })
          );
        }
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
        setDetailStationId(nearestMatch?.station.id ?? null);
        setActiveTab('explore');
        showToast(
          ec === 'incorrect_availability'
            ? lang === 'hi'
              ? 'डेमो स्थिति में उपलब्धता सुधार रिपोर्ट दर्ज की गई।'
              : 'Availability mismatch recorded in demo state.'
            : ec === 'charger_broken'
              ? lang === 'hi'
                ? 'डेमो में चार्जर बे ऑफलाइन चिह्नित किया गया।'
                : 'Affected bay marked offline in demo state.'
              : nearestMatch
                ? lang === 'hi'
                  ? `नजदीकी उपलब्ध हब: ${nearestMatch.station.nameHi}`
                  : `Showing available hub: ${nearestMatch.station.nameEn}`
                : lang === 'hi'
                  ? 'एक्सप्लोर में विकल्प देखें।'
                  : 'Showing alternatives in Explore.'
        );
        break;

      case 'internet_unavailable':
        setNetworkMode('online');
        setActiveEdgeCase(null);
        showToast(
          lang === 'hi'
            ? 'डेमो परीक्षण के लिए ऑनलाइन नेटवर्क सिम्युलेट किया गया।'
            : 'Simulated online 4G mode enabled for demo.'
        );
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
        setDetailStationId(nearestMatch?.station.id ?? null);
        setActiveTab('explore');
        break;

      default:
        setActiveEdgeCase(null);
        showToast(
          lang === 'hi'
            ? 'डेमो रिकवरी चरण लागू किया गया।'
            : 'Simulated recovery step applied.'
        );
    }
  };

  const handleEdgeCaseSecondary = (ec: EdgeCaseType) => {
    setActiveEdgeCase(null);
    if (ec === 'heat_slowdown') {
      setPresetExploreAmenities(['shade', 'ac_lounge']);
      setDetailStationId(null);
      setActiveTab('explore');
      showToast(
        lang === 'hi'
          ? 'छाया और AC लाउंज वाले हब फ़िल्टर किए गए।'
          : 'Filtered Explore to shaded & AC-equipped hubs.'
      );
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
      preferredPayment: isFleetMode(mode) ? 'fleet_billing' : 'upi_gpay',
    }));
    setDetailStationId(null);
    setActiveTab(mode === 'personal' ? 'explore' : 'fleet');
  };

  const handleAddVehicle = (vehicle: Vehicle, setAsPreferred: boolean) => {
    setUserVehicles((prev) => [...prev, vehicle]);
    if (setAsPreferred) {
      setProfile((prev) => ({ ...prev, selectedVehicleId: vehicle.id }));
    }
    showToast(lang === 'hi' ? `${vehicle.name} जोड़ा गया` : `Added ${vehicle.name}`);
  };

  const handleUpdateVehicle = (updated: Vehicle) => {
    setUserVehicles((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
    showToast(lang === 'hi' ? 'वाहन अपडेट किया गया' : 'Vehicle updated');
  };

  const handleRemoveVehicle = (vehicleId: string) => {
    setUserVehicles((prev) => {
      const next = prev.filter((v) => v.id !== vehicleId);
      if (profile.selectedVehicleId === vehicleId) {
        setProfile((p) => ({ ...p, selectedVehicleId: next[0]?.id ?? null }));
      }
      return next;
    });
  };

  const navItems: {
    id: NavTab;
    label: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }[] =
    profile.mode === 'fleet_manager'
      ? [
          {
            id: 'fleet',
            label: lang === 'hi' ? 'फ्लीट डैशबोर्ड' : 'Fleet Ops',
            icon: Building2,
          },
          { id: 'explore', label: t.nav.explore, icon: MapIcon },
          { id: 'profile', label: t.nav.profile, icon: User },
        ]
      : profile.mode === 'fleet_driver'
        ? [
            {
              id: 'fleet',
              label: lang === 'hi' ? 'फ्लीट हब' : 'Fleet Hub',
              icon: Building2,
            },
            { id: 'explore', label: t.nav.explore, icon: MapIcon },
            { id: 'bookings', label: t.nav.bookings, icon: Calendar },
            { id: 'charging', label: t.nav.charging, icon: Zap },
            { id: 'profile', label: t.nav.profile, icon: User },
          ]
        : [
            { id: 'explore', label: t.nav.explore, icon: MapIcon },
            { id: 'bookings', label: t.nav.bookings, icon: Calendar },
            { id: 'charging', label: t.nav.charging, icon: Zap },
            { id: 'profile', label: t.nav.profile, icon: User },
          ];

  const isChargingLive =
    activeSession?.status === 'charging' || activeSession?.status === 'paused';

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5EF] text-[#252C29]">
      {/* Minimal Responsive Header */}
      <header className="sticky top-0 z-[450] border-b border-[#E5E8E1] bg-white/95 pt-safe backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => {
              setDetailStationId(null);
              setActiveTab('explore');
            }}
            className="flex min-w-0 items-center gap-2.5 text-left"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#245C43]">
              <Zap className="h-4 w-4 text-white" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold tracking-tight text-[#252C29]">
                {t.appName}
              </div>
              <div className="hidden text-[10px] font-medium text-[#777F78] sm:block">
                {t.onboarding.welcomeFooter}
              </div>
            </div>
          </button>

          {/* Desktop / Tablet Clean Tab Navigation */}
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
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
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#E8F1EA] text-[#245C43]'
                      : 'text-[#777F78] hover:bg-[#F5F5EF] hover:text-[#252C29]'
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={isActive ? 2.1 : 1.75} />
                  <span>{item.label}</span>
                  {item.id === 'charging' && isChargingLive && (
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#16A36A]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Utilities: Live Charging Pill + Language Switcher */}
          <div className="flex shrink-0 items-center gap-2">
            {isChargingLive && activeTab !== 'charging' && activeSession && (
              <button
                type="button"
                onClick={() => {
                  setDetailStationId(null);
                  setActiveTab('charging');
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#E8F1EA] px-2.5 text-[11px] font-semibold text-[#245C43] tabular-nums"
              >
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#245C43]" />
                <span>{Math.round(activeSession.currentSocPct)}%</span>
              </button>
            )}

            <div className="inline-flex rounded-xl border border-[#E5E8E1] bg-[#F5F5EF] p-0.5">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  lang === 'en' ? 'bg-[#252C29] text-white' : 'text-[#777F78]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  lang === 'hi' ? 'bg-[#252C29] text-white' : 'text-[#777F78]'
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
        <div className="border-b border-[#E5A13B]/35 bg-[#E5A13B]/12 px-4 py-2 text-xs font-medium text-[#8A5A08]">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-2">
            <span className="flex items-center gap-1.5">
              <WifiOff className="h-3.5 w-3.5" />
              <span>{networkMode === 'offline' ? t.common.offlineBasement : t.common.weakSignal}</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setNetworkMode('online');
                showToast(
                  lang === 'hi'
                    ? 'डेमो परीक्षण के लिए ऑनलाइन नेटवर्क सिम्युलेट किया गया।'
                    : 'Simulated online 4G mode enabled.'
                );
              }}
              className="font-semibold underline"
            >
              {lang === 'hi' ? '4G सिम्युलेट करें' : 'Simulate 4G'}
            </button>
          </div>
        </div>
      )}

      {/* Toast */}
      {toastMsg && (
        <div className="fixed bottom-20 left-1/2 z-[440] -translate-x-1/2 whitespace-nowrap rounded-full bg-[#252C29] px-4 py-2 text-xs font-medium text-white shadow-lg md:bottom-6">
          {toastMsg}
        </div>
      )}

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-4 pb-24 sm:px-6 md:pb-10">
        {detailStation ? (
          <StationDetailScreen
            station={detailStation}
            allStations={liveStations}
            bookings={bookings}
            vehicle={selectedVehicle}
            ambientTempC={ambientTempC}
            lang={lang}
            t={t}
            isSaved={profile.savedStationIds.includes(detailStation.id)}
            onToggleSave={toggleSaveStation}
            onBack={() => setDetailStationId(null)}
            onSelectStation={(st) => setDetailStationId(st.id)}
            onStartCharging={handleOpenCheckout}
            onReserveBay={handleReserveBay}
            onTriggerEdgeCase={(ec, st) => setActiveEdgeCase({ type: ec, station: st })}
          />
        ) : activeTab === 'fleet' && profile.mode === 'fleet_manager' ? (
          <FleetManagerDashboard
            profile={profile}
            liveSession={activeSession}
            sessionReceipts={receipts}
            lang={lang}
            onTogglePersonalFallback={(allowed) =>
              setProfile((prev) => ({ ...prev, allowPersonalPaymentFallback: allowed }))
            }
            onOpenExplore={() => setActiveTab('explore')}
          />
        ) : activeTab === 'fleet' && profile.mode === 'fleet_driver' ? (
          <FleetDriverScreen
            profile={profile}
            stations={liveStations}
            assignedVehicle={selectedVehicle}
            fleetVehicles={fleetVehicles}
            receipts={receipts}
            lang={lang}
            t={t}
            onSelectVehicle={(vehicleId) =>
              setProfile((prev) => ({ ...prev, selectedVehicleId: vehicleId }))
            }
            onTriggerQuickScan={handleTriggerQuickScan}
            onOpenStation={(st) => setDetailStationId(st.id)}
            onOpenExplore={() => setActiveTab('explore')}
          />
        ) : activeTab === 'explore' ? (
          <ExploreScreen
            stations={liveStations}
            notifications={notifications}
            lang={lang}
            t={t}
            userMode={profile.mode}
            ambientTempC={ambientTempC}
            networkMode={networkMode}
            presetAmenities={presetExploreAmenities}
            onClearPresetAmenities={() => setPresetExploreAmenities(null)}
            onOpenStation={(st) => setDetailStationId(st.id)}
            onMarkNotificationsRead={() =>
              setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
            }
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
                lang === 'hi' ? 'बुकिंग ₹0 शुल्क पर रद्द।' : 'Booking cancelled (₹0 fee).'
              );
            }}
            onStartFromBooking={(bk) => {
              if (!isBookingValidAndUnexpired(bk)) {
                setBookings((prev) =>
                  prev.map((b) => (b.id === bk.id ? { ...b, status: 'expired' } : b))
                );
                showToast(
                  lang === 'hi'
                    ? 'बुकिंग की समय-सीमा समाप्त हो गई है। कृपया नया खाली बे चुनें।'
                    : 'Reservation expired. Please select an available bay.'
                );
                return;
              }
              const st = liveStations.find((s) => s.id === bk.stationId);
              const bay = st?.bays.find((b) => b.id === bk.bayId);
              if (!st || !bay) {
                setActiveTab('explore');
                showToast(
                  lang === 'hi'
                    ? 'स्टेशन उपलब्ध नहीं है। कृपया एक्सप्लोर से चुनें।'
                    : 'Station not found. Please select from Explore.'
                );
                return;
              }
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
            onTogglePauseSession={handleTogglePauseSession}
            onStopSessionConfirmed={handleStopSessionConfirmed}
            onClearSession={() => setActiveSession(null)}
            onOpenExplore={() => setActiveTab('explore')}
            onTriggerQuickScan={handleTriggerQuickScan}
            onTriggerEdgeCase={(ec) => setActiveEdgeCase({ type: ec })}
          />
        ) : (
          <ProfileScreen
            profile={profile}
            userVehicles={userVehicles}
            catalogVehicles={VEHICLE_PRESETS}
            notifications={notifications}
            receipts={receipts}
            lang={lang}
            networkMode={networkMode}
            ambientTempC={ambientTempC}
            t={t}
            onChangeLang={setLang}
            onChangeMode={handleModeChange}
            onUpdateProfile={(partial) => setProfile((prev) => ({ ...prev, ...partial }))}
            onAddVehicle={handleAddVehicle}
            onUpdateVehicle={handleUpdateVehicle}
            onRemoveVehicle={handleRemoveVehicle}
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

      {/* Fixed Mobile Bottom Navigation */}
      <nav
        className="fixed right-0 bottom-0 left-0 z-[450] border-t border-[#E5E8E1] bg-white/95 pb-safe backdrop-blur-sm md:hidden"
        aria-label="Mobile navigation"
      >
        <div
          className={`mx-auto grid max-w-md ${
            navItems.length === 3
              ? 'grid-cols-3'
              : navItems.length === 5
                ? 'grid-cols-5'
                : 'grid-cols-4'
          }`}
        >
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
                className={`relative flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold transition-colors ${
                  isActive ? 'text-[#252C29]' : 'text-[#777F78]'
                }`}
              >
                <span
                  className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
                    isActive ? 'bg-[#E8F1EA]' : ''
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 ${isActive ? 'text-[#245C43]' : 'text-[#777F78]'}`}
                    strokeWidth={isActive ? 2.1 : 1.75}
                  />
                </span>
                <span>{item.label}</span>
                {item.id === 'charging' && isChargingLive && (
                  <span className="absolute top-2 right-5 h-2 w-2 animate-pulse rounded-full bg-[#245C43]" />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Welcome Screen (No Mandatory Vehicle Selection) */}
      {showOnboarding && (
        <OnboardingModal
          lang={lang}
          onChangeLang={setLang}
          initialMode={profile.mode}
          t={t}
          onCompleteGuest={(mode) => {
            setProfile((prev) => ({
              ...prev,
              isAuthenticated: false,
              authProvider: 'guest',
              mode,
              preferredPayment: isFleetMode(mode) ? 'fleet_billing' : 'upi_gpay',
            }));
            setActiveTab(mode === 'personal' ? 'explore' : 'fleet');
            setShowOnboarding(false);
          }}
          onCompleteAuth={({ name, email, phone, authProvider, mode }) => {
            setProfile((prev) => ({
              ...prev,
              isAuthenticated: true,
              authProvider,
              name,
              email,
              phone,
              mode,
              preferredPayment: isFleetMode(mode) ? 'fleet_billing' : 'upi_gpay',
            }));
            setActiveTab(mode === 'personal' ? 'explore' : 'fleet');
            setShowOnboarding(false);
          }}
        />
      )}

      {/* Just-in-time Sign-In */}
      {authPromptMode.open && (
        <OnboardingModal
          lang={lang}
          onChangeLang={setLang}
          initialMode={profile.mode}
          onlyAuthStep
          t={t}
          onClose={() => setAuthPromptMode({ open: false })}
          onCompleteGuest={() => setAuthPromptMode({ open: false })}
          onCompleteAuth={({ name, email, phone, authProvider, mode }) => {
            setProfile((prev) => ({
              ...prev,
              isAuthenticated: true,
              authProvider,
              name,
              email,
              phone,
              mode,
              preferredPayment: isFleetMode(mode) ? 'fleet_billing' : 'upi_gpay',
            }));
            const pending = authPromptMode.pendingAction;
            setAuthPromptMode({ open: false });
            if (pending) pending();
          }}
        />
      )}

      {/* Direct QR Scanner & Demo Payment Flow */}
      {checkoutTarget && (
        <CheckoutFlowModal
          station={
            liveStations.find((s) => s.id === checkoutTarget.station.id) ?? checkoutTarget.station
          }
          initialBay={checkoutTarget.bay}
          bookings={bookings}
          vehicle={selectedVehicle}
          profile={profile}
          userMode={profile.mode}
          networkMode={networkMode}
          ambientTempC={ambientTempC}
          lang={lang}
          t={t}
          onClose={() => setCheckoutTarget(null)}
          onBrowseAlternatives={() => {
            setCheckoutTarget(null);
            setDetailStationId(null);
            setActiveTab('explore');
          }}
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
  );
}

export default App;
