import { AmenityKey, EdgeCaseType, Language } from '../types';

export interface Translations {
  appName: string;
  tagline: string;
  nav: {
    explore: string;
    bookings: string;
    charging: string;
    profile: string;
  };
  common: {
    english: string;
    hindi: string;
    back: string;
    close: string;
    cancel: string;
    confirm: string;
    retry: string;
    save: string;
    navigate: string;
    viewDetails: string;
    startCharging: string;
    reserveBay: string;
    kmAway: string;
    minDrive: string;
    perKwh: string;
    freeNow: string;
    occupied: string;
    offline: string;
    limitedPredicted: string;
    verifiedLive: string;
    predictedInfo: string;
    illustrativePricing: string;
    illustrativeDemo: string;
    online: string;
    weakSignal: string;
    offlineBasement: string;
    personalMode: string;
    fleetMode: string;
    guestLabel: string;
    signIn: string;
  };
  explore: {
    greetingPersonal: string;
    greetingFleet: string;
    searchPlaceholder: string;
    mapView: string;
    listView: string;
    filters: string;
    clearFilters: string;
    nearbyHubs: string;
    chargersAvailableNearby: (count: number) => string;
    heatPill: (temp: number) => string;
    legendVerified: string;
    legendPredicted: string;
    legendOccupied: string;
    legendOffline: string;
    filterFast: string;
    filterAvailable: string;
    filter24h: string;
    filterShade: string;
    filterAc: string;
    filterCafe: string;
    filterWashroom: string;
    filterConnector: string;
    filterDistance: string;
    filterPrice: string;
    allConnectors: string;
    anyDistance: string;
    anyPrice: string;
    noStationsMatch: string;
    resetAndShowAll: string;
    basementWarningShort: string;
    reliability: string;
    viewStation: string;
    moreFilters: string;
    currentLocation: string;
    filterFreeOnly: string;
    filterPaidOnly: string;
    filterAllPrices: string;
    directions: string;
  };
  station: {
    liveTelemetryTitle: string;
    predictedAvailabilityTitle: string;
    lastUpdated: (mins: number) => string;
    staleWarning: string;
    waitEst: (mins: number) => string;
    noWait: string;
    selectBay: string;
    connectorExplainTitle: string;
    connectorExplainCcs2: string;
    connectorExplainType2: string;
    connectorExplainGbt: string;
    amenitiesTitle: string;
    smartLockNote: string;
    noLockNote: string;
    reserveTermsTitle: string;
    reserveTermsBody: string;
    confirmReserve: string;
    reportIssue: string;
    reportMismatch: string;
    directionsTitle: string;
    landmarkLabel: string;
  };
  checkout: {
    stepScanTitle: string;
    stepConfirmTitle: string;
    scanInstruction: string;
    scanDemoBtn: string;
    qrDamagedBtn: string;
    manualCodeLabel: string;
    manualCodePlaceholder: string;
    verifyCodeBtn: string;
    connectorMatched: string;
    connectorMismatch: string;
    priceBreakdownTitle: string;
    tariffRate: string;
    estEnergy: string;
    energySubtotal: string;
    serviceFee: string;
    taxesGst: string;
    estTotal: string;
    noWalletLockNote: string;
    optionalPassTitle: string;
    optionalPassDesc: string;
    paymentMethodTitle: string;
    upiGeneric: string;
    upiGpay: string;
    upiPhonepe: string;
    upiPaytm: string;
    savedCard: string;
    fleetCompanyBilling: string;
    fleetInstantNote: string;
    confirmAndStart: string;
    payAndStart: string;
    scanFramePrompt: string;
    enterIdManually: string;
    scanFailedRetry: string;
    connectingTitle: string;
    connectingSub: string;
    basementOfflineLock: string;
    basementOfflineGuide: string;
    duplicatePrevented: string;
    testEdgeCasesLabel: string;
    simUpiFail: string;
    simPaymentPending: string;
    simHandshakeFail: string;
  };
  charging: {
    noActiveTitle: string;
    noActiveBody: string;
    scanToCharge: string;
    activeStatus: string;
    interruptedStatus: string;
    completedStatus: string;
    energyDelivered: string;
    chargingSpeed: string;
    timeRemaining: string;
    elapsedTime: string;
    runningBill: string;
    heatTitle: string;
    heatDetectedTitle: string;
    heatWarning: string;
    normalEstLabel: string;
    heatAdjustedEstLabel: string;
    confidenceLabel: string;
    stopCharging: string;
    pauseCharging: string;
    resumeCharging: string;
    pausedStatus: string;
    stopConfirmTitle: string;
    stopConfirmBody: string;
    keepCharging: string;
    yesStopNow: string;
    chargingHelp: string;
    reportProblem: string;
    receiptTitle: string;
    finalEnergy: string;
    totalDuration: string;
    finalAmount: string;
    transactionId: string;
    downloadReceipt: string;
    shareReceipt: string;
    viewHistory: string;
    findAnother: string;
    historyTitle: string;
    simSpeedNormal: string;
    simSpeedFast: string;
  };
  bookings: {
    title: string;
    tabUpcoming: string;
    tabActive: string;
    tabCompleted: string;
    activeUpcoming: string;
    pastBookings: string;
    emptyTitle: string;
    emptyBody: string;
    findStationBtn: string;
    viewStationBtn: string;
    holdExpiresIn: string;
    bayReservedNote: string;
    scanToStart: string;
    cancelBooking: string;
    cancelConfirmTitle: string;
    cancelConfirmBody: string;
    petrolBlockingBtn: string;
    simExpiredBtn: string;
    statusActive: string;
    statusCompleted: string;
    statusCancelled: string;
    statusExpired: string;
  };
  profile: {
    title: string;
    groupAccount: string;
    groupPreferences: string;
    groupSupport: string;
    personalDetails: string;
    vehicleLabel: string;
    helpLabel: string;
    paymentHistoryLabel: string;
    privacyLabel: string;
    aboutLabel: string;
    logoutLabel: string;
    editProfile: string;
    languageLabel: string;
    accountModeLabel: string;
    personalDesc: string;
    fleetDesc: string;
    myVehicle: string;
    paymentMethods: string;
    savedStations: string;
    notifications: string;
    helpAndEdgeCases: string;
    edgeCaseSandboxDesc: string;
    networkSimLabel: string;
    heatSimLabel: string;
    uxCaseStudyBtn: string;
    demoAuthBanner: string;
    signOut: string;
  };
  onboarding: {
    welcomeTitle: string;
    welcomeSub: string;
    welcomeFooter: string;
    chooseLanguage: string;
    whoAreYou: string;
    personalOption: string;
    personalOptionSub: string;
    fleetOption: string;
    fleetOptionSub: string;
    selectVehicle: string;
    exploreAsGuest: string;
    continueWithGoogle: string;
    googleConfigMissingTitle: string;
    googleConfigMissingBody: string;
    useDemoGoogleBtn: string;
    continueWithGmail: string;
    gmailTab: string;
    phoneTab: string;
    gmailLabel: string;
    gmailPlaceholder: string;
    gmailInvalid: string;
    gmailDemoNote: string;
    demoLoginTitle: string;
    demoLoginSub: string;
    phoneLabel: string;
    sendOtp: string;
    otpLabel: string;
    verifyOtp: string;
    demoOtpHint: string;
  };
  amenities: Record<AmenityKey, string>;
  edgeCases: Record<
    EdgeCaseType,
    {
      title: string;
      whatHappened: string;
      whyHappened: string;
      nextSteps: string[];
      primaryAction: string;
      secondaryAction: string;
    }
  >;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: 'EVPluginJaipur',
    tagline: 'Find. Plug. Charge.',
    nav: {
      explore: 'Explore',
      bookings: 'Bookings',
      charging: 'Charging',
      profile: 'Profile',
    },
    common: {
      english: 'English',
      hindi: 'हिंदी',
      back: 'Back',
      close: 'Close',
      cancel: 'Cancel',
      confirm: 'Confirm',
      retry: 'Try Again',
      save: 'Save',
      navigate: 'Navigate',
      viewDetails: 'View Details',
      startCharging: 'Start Charging',
      reserveBay: 'Reserve Bay',
      kmAway: 'km',
      minDrive: 'min',
      perKwh: '/kWh',
      freeNow: 'Verified Free',
      occupied: 'Occupied',
      offline: 'Offline',
      limitedPredicted: 'Limited / Predicted',
      verifiedLive: 'Live Verified',
      predictedInfo: 'Predicted Availability',
      illustrativePricing: 'Illustrative sample pricing',
      illustrativeDemo: 'Illustrative demo telemetry',
      online: 'Online • Good 4G',
      weakSignal: 'Basement • Weak Signal',
      offlineBasement: 'Offline • Cached Mode',
      personalMode: 'Personal EV',
      fleetMode: 'Fleet Driver',
      guestLabel: 'Guest Explorer',
      signIn: 'Demo Sign In',
    },
    explore: {
      greetingPersonal: 'Namaste, Jaipur!',
      greetingFleet: 'Fleet Mode • Quick Charge',
      searchPlaceholder: 'Search Jaipur chargers',
      mapView: 'Map',
      listView: 'List',
      filters: 'Filters',
      clearFilters: 'Reset',
      nearbyHubs: 'Nearby Jaipur Hubs',
      chargersAvailableNearby: (count) =>
        count === 1
          ? '1 verified charger available nearby.'
          : `${count} verified chargers available nearby.`,
      heatPill: (temp) => `${temp}°C Jaipur Heat`,
      legendVerified: 'Verified Free',
      legendPredicted: 'Predicted / Limited',
      legendOccupied: 'Occupied',
      legendOffline: 'Offline',
      filterFast: 'Fast DC (50kW+)',
      filterAvailable: 'Verified Free Only',
      filter24h: 'Open 24h',
      filterShade: 'Shaded Bay',
      filterAc: 'AC Waiting',
      filterCafe: 'Café',
      filterWashroom: 'Washroom',
      filterConnector: 'Connector Type',
      filterDistance: 'Max Distance',
      filterPrice: 'Max Price / kWh',
      allConnectors: 'All Connectors',
      anyDistance: 'Any distance',
      anyPrice: 'Any price',
      noStationsMatch: 'No charging hubs match these filters.',
      resetAndShowAll: 'Show all Jaipur hubs',
      basementWarningShort: 'Basement parking • Offline backup ready',
      reliability: 'Uptime',
      viewStation: 'View Details',
      moreFilters: 'More Filters',
      currentLocation: 'C-Scheme, Jaipur',
      filterFreeOnly: 'Free Chargers',
      filterPaidOnly: 'Paid Chargers',
      filterAllPrices: 'All',
      directions: 'Directions',
    },
    station: {
      liveTelemetryTitle: 'Live Verified Charger Status',
      predictedAvailabilityTitle: 'AI Arrival Forecast (Not Guaranteed)',
      lastUpdated: (mins) => (mins <= 1 ? 'Verified just now' : `Verified ${mins} min ago`),
      staleWarning: 'Telemetry is older than 10 min. Availability may have changed.',
      waitEst: (mins) => `Est. wait ~${mins} min`,
      noWait: 'No wait • Plug in directly',
      selectBay: 'Choose a Charging Bay',
      connectorExplainTitle: 'Plug guide (Plain language)',
      connectorExplainCcs2: 'CCS2: Standard fast DC plug for Tata, MG & Mahindra EVs.',
      connectorExplainType2: 'Type 2: Slower AC top-up plug for longer mall stops.',
      connectorExplainGbt: 'GB/T: DC plug used by select commercial fleet sedans.',
      amenitiesTitle: 'Comfort & Jaipur Heat Amenities',
      smartLockNote: 'Bay sensor & bollard lock supported for 15-min hold.',
      noLockNote: 'Open bay without physical bollard lock — we hold your queue slot, not a physical barrier.',
      reserveTermsTitle: 'Honest 15-Minute Hold Terms',
      reserveTermsBody:
        'Free 15-minute reservation hold. Zero penalty if you cancel or if another vehicle is blocking the bay on arrival.',
      confirmReserve: 'Confirm 15-Min Hold (₹0)',
      reportIssue: 'Bay Blocked / Issue?',
      reportMismatch: 'Report Wrong Status',
      directionsTitle: 'Directions to Hub',
      landmarkLabel: 'Jaipur Landmark Cue',
    },
    checkout: {
      stepScanTitle: 'One-Scan Plug-In',
      stepConfirmTitle: 'Transparent Checkout',
      scanInstruction: 'Point camera at the charger QR sticker — no 10-digit typing needed.',
      scanDemoBtn: 'Simulate QR Scan',
      qrDamagedBtn: 'QR Faded or Damaged?',
      manualCodeLabel: 'Fallback: Select bay or enter 10-char Charger ID',
      manualCodePlaceholder: 'e.g. JP-CS-10421',
      verifyCodeBtn: 'Identify Charger',
      connectorMatched: 'Plug matches your vehicle',
      connectorMismatch: 'Plug mismatch — check adapter or pick another bay',
      priceBreakdownTitle: 'Clear Cost Estimate',
      tariffRate: 'Energy Tariff',
      estEnergy: 'Est. Session Energy',
      energySubtotal: 'Estimated Energy Cost',
      serviceFee: 'Platform / Service Fee',
      taxesGst: 'Estimated GST (5% illustrative)',
      estTotal: 'Estimated Total',
      noWalletLockNote: 'Pay only for what you charge. No ₹1,000 wallet reload required.',
      optionalPassTitle: 'Add optional EVPluginPass (₹499/month)',
      optionalPassDesc: 'Unchecked by default. Save 10% after 8+ monthly charges. Skip anytime.',
      paymentMethodTitle: 'Select Payment Method',
      upiGeneric: 'UPI (Any UPI ID / App)',
      upiGpay: 'Google Pay (UPI)',
      upiPhonepe: 'PhonePe (UPI)',
      upiPaytm: 'Paytm (UPI)',
      savedCard: 'Saved RuPay / Visa Card (•• 4821)',
      fleetCompanyBilling: 'Company Fleet Account (Direct Bill)',
      fleetInstantNote: 'Zero personal UPI needed — billed directly to your fleet company.',
      confirmAndStart: 'Confirm & Start Charging',
      payAndStart: 'Pay & Start Charging',
      scanFramePrompt: 'Scan the QR on your charger',
      enterIdManually: 'Enter ID manually',
      scanFailedRetry: 'Could not read QR. Check charger lighting and retry.',
      connectingTitle: 'Connecting to Charger...',
      connectingSub: 'Checking safety lock & starting power flow',
      basementOfflineLock: 'Basement Offline Safeguard Active',
      basementOfflineGuide:
        'Cannot confirm online UPI payment without signal. We will NOT falsely show payment success. Move near basement ramp for 4G, or switch to Fleet Offline Voucher.',
      duplicatePrevented: 'Duplicate payment protection active — you will never be charged twice.',
      testEdgeCasesLabel: 'Evaluator Edge-Case Triggers',
      simUpiFail: 'Test UPI Failure',
      simPaymentPending: 'Test Payment Pending',
      simHandshakeFail: 'Test Handshake Error',
    },
    charging: {
      noActiveTitle: 'No Active Charging Session',
      noActiveBody: 'Scan a charger QR at any Jaipur hub or select a station from Explore to begin.',
      scanToCharge: 'One-Scan Start Charging',
      activeStatus: 'Charging Safely',
      interruptedStatus: 'Charging Interrupted',
      completedStatus: 'Charging Completed',
      energyDelivered: 'Energy Added',
      chargingSpeed: 'Live Speed',
      timeRemaining: 'Est. Left',
      elapsedTime: 'Elapsed',
      runningBill: 'Running Est. Bill',
      heatTitle: 'Jaipur Heat Intelligence',
      heatDetectedTitle: 'High temperature detected',
      heatWarning: 'Charging may take longer due to heat.',
      normalEstLabel: 'Standard (25°C) Est.',
      heatAdjustedEstLabel: 'Heat-Adjusted Est.',
      confidenceLabel: 'Confidence',
      stopCharging: 'Stop Charging',
      pauseCharging: 'Pause Charging',
      resumeCharging: 'Resume Charging',
      pausedStatus: 'Charging Paused',
      stopConfirmTitle: 'Stop charging now?',
      stopConfirmBody: 'You will only be billed for the exact energy delivered so far.',
      keepCharging: 'Continue Charging',
      yesStopNow: 'Yes, Stop & Get Receipt',
      chargingHelp: 'Charging Help',
      reportProblem: 'Report a Problem',
      receiptTitle: 'Digital Charging Receipt',
      finalEnergy: 'Final Energy Delivered',
      totalDuration: 'Total Duration',
      finalAmount: 'Final Amount Paid',
      transactionId: 'Transaction ID',
      downloadReceipt: 'Download PDF Receipt',
      shareReceipt: 'Share Summary',
      viewHistory: 'Charging History',
      findAnother: 'Find Another Charger',
      historyTitle: 'Past Charging Receipts',
      simSpeedNormal: '1x Live',
      simSpeedFast: 'Fast Demo',
    },
    bookings: {
      title: 'Bookings',
      tabUpcoming: 'Upcoming',
      tabActive: 'Active',
      tabCompleted: 'Completed',
      activeUpcoming: 'Active Hold',
      pastBookings: 'Past Reservations',
      emptyTitle: 'No bookings yet',
      emptyBody: 'Find a charger near you.',
      findStationBtn: 'Explore Chargers',
      viewStationBtn: 'View Station',
      holdExpiresIn: 'Hold expires in',
      bayReservedNote: 'Arriving? Tap Scan & Plug In when parked.',
      scanToStart: 'Plug In & Start',
      cancelBooking: 'Cancel Hold',
      cancelConfirmTitle: 'Cancel this reservation?',
      cancelConfirmBody: 'There is ₹0 cancellation fee. Your bay will be released for other Jaipur drivers.',
      petrolBlockingBtn: 'Petrol Car Blocking Bay?',
      simExpiredBtn: 'Test Expired Hold',
      statusActive: 'Active Hold',
      statusCompleted: 'Completed',
      statusCancelled: 'Cancelled',
      statusExpired: 'Expired',
    },
    profile: {
      title: 'Profile',
      groupAccount: 'ACCOUNT',
      groupPreferences: 'PREFERENCES',
      groupSupport: 'SUPPORT',
      personalDetails: 'Personal details',
      vehicleLabel: 'Vehicle',
      helpLabel: 'Help',
      paymentHistoryLabel: 'Payment history',
      privacyLabel: 'Privacy Policy',
      aboutLabel: 'About EVPluginJaipur',
      logoutLabel: 'Logout',
      editProfile: 'Edit Details',
      languageLabel: 'Language Preferences',
      accountModeLabel: 'Fleet Driver Mode',
      personalDesc: 'B2C: UPI / Card pay-per-session',
      fleetDesc: 'B2B2C: Company billing & Hindi-first shortcuts',
      myVehicle: 'My Vehicles',
      paymentMethods: 'Payment Methods',
      savedStations: 'Saved Jaipur Stations',
      notifications: 'Alerts & Notifications',
      helpAndEdgeCases: 'Help & Field Edge-Case Simulator',
      edgeCaseSandboxDesc: 'Inspect recovery flows for all 12 real-world Jaipur EV friction scenarios.',
      networkSimLabel: 'Simulate Connectivity (Basement Test)',
      heatSimLabel: 'Simulate Jaipur Ambient Temp',
      uxCaseStudyBtn: 'Product & UX Architecture Report',
      demoAuthBanner: 'Demo Auth Active (No live SMS gateway connected)',
      signOut: 'Switch to Guest',
    },
    onboarding: {
      welcomeTitle: 'Power Your Journey, Jaipur.',
      welcomeSub: 'Find, book and charge your EV with confidence.',
      welcomeFooter: 'Smart Charging. Greener Jaipur.',
      chooseLanguage: 'Choose your preferred language',
      whoAreYou: 'How do you drive in Jaipur?',
      personalOption: 'Personal EV Owner',
      personalOptionSub: 'Daily commute, family trips, pay-per-session UPI',
      fleetOption: 'Commercial Fleet / Cab Driver',
      fleetOptionSub: 'Company billing, simple Hindi steps, fast repeat hubs',
      selectVehicle: 'Select your EV (optional)',
      exploreAsGuest: 'Continue as Guest',
      continueWithGoogle: 'Continue with Google',
      googleConfigMissingTitle: 'Google OAuth Not Configured',
      googleConfigMissingBody:
        'Live Google Sign-In requires a configured Google OAuth Client ID (VITE_GOOGLE_CLIENT_ID) and backend session verifier. You can explore as Guest or test with a clearly labelled Demo Google account below.',
      useDemoGoogleBtn: 'Sign in with Demo Google Account',
      continueWithGmail: 'Continue with Google',
      gmailTab: 'Gmail',
      phoneTab: 'Phone OTP',
      gmailLabel: 'Gmail Address',
      gmailPlaceholder: 'yourname@gmail.com',
      gmailInvalid: 'Please enter a valid @gmail.com address.',
      gmailDemoNote: 'Demo Gmail sign-in — no external Google OAuth server connected.',
      demoLoginTitle: 'Quick Demo Sign-In',
      demoLoginSub: 'Required only to hold a bay or pay. Simulated OTP — no real SMS sent.',
      phoneLabel: 'Mobile Number (+91)',
      sendOtp: 'Get Demo OTP',
      otpLabel: 'Enter 4-digit OTP',
      verifyOtp: 'Verify & Continue',
      demoOtpHint: 'Demo OTP is 1234',
    },
    amenities: {
      shade: 'Shaded Bay',
      ac_lounge: 'AC Waiting',
      cafe: 'Café',
      washroom: 'Washroom',
      parking: 'Paved Parking',
      security: '24/7 Guard',
      water: 'Drinking Water',
    },
    edgeCases: {
      occupied_on_arrival: {
        title: 'Charger Occupied on Arrival',
        whatHappened: 'Another EV plugged into this bay just before you arrived.',
        whyHappened: 'Open bays without physical bollard locks can be taken by walk-in drivers.',
        nextSteps: [
          'Check if an adjacent bay at this hub is free.',
          'Tap below to reroute to the nearest verified green charger (4 min away).',
        ],
        primaryAction: 'Route to Nearest Free Bay',
        secondaryAction: 'Join 10-Min Queue',
      },
      charger_broken: {
        title: 'Charger Out of Service',
        whatHappened: 'This charger unit is not powering on or shows a fault light.',
        whyHappened: 'Local power fluctuation or screen hardware fault.',
        nextSteps: [
          'We have marked this bay Offline to warn other Jaipur drivers.',
          'Move to the next working bay or nearest open hub.',
        ],
        primaryAction: 'Switch to Working Bay',
        secondaryAction: 'Report Fault Photo',
      },
      petrol_blocking: {
        title: 'Petrol/Diesel Vehicle Blocking Bay',
        whatHappened: 'A non-EV vehicle is parked in the EV charging bay.',
        whyHappened: 'Unmonitored mall or roadside parking overflow.',
        nextSteps: [
          'Your reservation is cancelled with ₹0 penalty immediately.',
          'Alert sent to the hub security marshal to clear the bay.',
          'View nearest guarded hub with physical bay barriers.',
        ],
        primaryAction: 'Alert Guard & Release Hold',
        secondaryAction: 'Find Guarded Hub Nearby',
      },
      qr_damaged: {
        title: 'QR Sticker Faded or Unreadable',
        whatHappened: 'Camera could not read the QR code on the charger.',
        whyHappened: 'Jaipur summer sun fade, dust, or low basement lighting.',
        nextSteps: [
          'Tap the bay label printed on the pillar (e.g. Bay A1).',
          'Or enter the short Charger ID shown above the screen.',
        ],
        primaryAction: 'Pick Bay From List',
        secondaryAction: 'Enter Charger ID Manually',
      },
      internet_unavailable: {
        title: 'Weak or No Internet (Basement Parking)',
        whatHappened: 'Your phone lost mobile data inside basement parking.',
        whyHappened: 'Thick concrete floors (e.g. WTP B2 / GT B1) block 4G/5G.',
        nextSteps: [
          'Station & bay details saved earlier are still visible below.',
          'Do NOT retry UPI payment blindly — duplicate protection is locked.',
          'Step near the parking ramp for 10 seconds to confirm UPI, or use Fleet Offline Pass.',
        ],
        primaryAction: 'Retry Connection Check',
        secondaryAction: 'Use Cached Station Info',
      },
      upi_failed: {
        title: 'UPI Payment Did Not Go Through',
        whatHappened: 'Your bank or UPI app declined or timed out the request.',
        whyHappened: 'Bank server slowdown or UPI PIN timeout.',
        nextSteps: [
          'No money was deducted. Charging has not started.',
          'Retry with another UPI app (PhonePe / GPay) or saved card.',
        ],
        primaryAction: 'Retry UPI Payment',
        secondaryAction: 'Switch Payment Method',
      },
      payment_pending: {
        title: 'Payment Waiting for Bank Confirmation',
        whatHappened: 'UPI payment is still processing at your bank.',
        whyHappened: 'Bank server response is delayed by 15–30 seconds.',
        nextSteps: [
          'Please wait — do NOT pay a second time.',
          'We are checking status automatically; if it fails, banks auto-refund within 24h.',
        ],
        primaryAction: 'Check Payment Status',
        secondaryAction: 'Cancel Safely',
      },
      handshake_failed: {
        title: 'Car & Charger Could Not Connect',
        whatHappened: 'The charger and your car stopped before power started flowing.',
        whyHappened: 'Loose plug latch, car unlocked/locked state, or cable weight pulling down.',
        nextSteps: [
          '1. Unplug the cable completely.',
          '2. Lock your car doors for 10 seconds, then unlock.',
          '3. Push the plug firmly straight in until you hear a click, then retry.',
        ],
        primaryAction: 'Retry Connection',
        secondaryAction: 'Switch to Adjacent Bay',
      },
      charging_interrupted: {
        title: 'Charging Stopped Early',
        whatHappened: 'Power flow paused before reaching your target battery level.',
        whyHappened: 'Grid trip, emergency button press, or thermal safety cut-off.',
        nextSteps: [
          'You are billed ONLY for the exact energy already delivered.',
          'Download your partial receipt or resume on another bay.',
        ],
        primaryAction: 'View Partial Receipt',
        secondaryAction: 'Resume on Working Bay',
      },
      heat_slowdown: {
        title: 'Slower Speed Due to Jaipur Heat (45°C+)',
        whatHappened: 'Charging power dropped below the charger’s top speed.',
        whyHappened: 'At 44–46°C, your car slows charging automatically to keep the battery safe.',
        nextSteps: [
          'We updated your completion time honestly based on live speed.',
          'Use the station’s shaded waiting area or AC lounge while it finishes.',
        ],
        primaryAction: 'View Heat-Adjusted Time',
        secondaryAction: 'Find Shaded Hub',
      },
      reservation_expired: {
        title: '15-Minute Hold Expired',
        whatHappened: 'Your free bay hold ended because arrival took longer than 15 minutes.',
        whyHappened: 'Jaipur traffic delay — no penalty has been charged to you.',
        nextSteps: [
          'Check if the same bay is still free right now.',
          'Or tap to reserve again if available.',
        ],
        primaryAction: 'Re-check Bay Availability',
        secondaryAction: 'Explore Nearby Hubs',
      },
      incorrect_availability: {
        title: 'Bay Status Looks Wrong?',
        whatHappened: 'You arrived and the physical bay does not match what the app showed.',
        whyHappened: 'Charger telemetry delayed or unplugged improperly by previous user.',
        nextSteps: [
          'Flag this station in one tap so we lower its confidence score immediately.',
          'See verified working chargers closest to you.',
        ],
        primaryAction: 'Flag Status & Reroute',
        secondaryAction: 'Select Another Bay Here',
      },
    },
  },
  hi: {
    appName: 'EVPluginJaipur',
    tagline: 'खोजें। प्लग लगाएं। चार्ज करें।',
    nav: {
      explore: 'खोजें',
      bookings: 'बुकिंग',
      charging: 'चार्जिंग',
      profile: 'प्रोफ़ाइल',
    },
    common: {
      english: 'English',
      hindi: 'हिंदी',
      back: 'वापस',
      close: 'बंद करें',
      cancel: 'रद्द करें',
      confirm: 'पक्का करें',
      retry: 'फिर से कोशिश करें',
      save: 'सेव करें',
      navigate: 'रास्ता देखें',
      viewDetails: 'पूरी जानकारी',
      startCharging: 'चार्जिंग शुरू करें',
      reserveBay: 'बे बुक करें',
      kmAway: 'किमी',
      minDrive: 'मिनट',
      perKwh: '/यूनिट',
      freeNow: 'पक्का खाली है',
      occupied: 'व्यस्त है',
      offline: 'बंद है',
      limitedPredicted: 'सीमित / अनुमानित',
      verifiedLive: 'लाइव जांच की गई',
      predictedInfo: 'अनुमानित उपलब्धता',
      illustrativePricing: 'उदाहरण के लिए नमूना दरें',
      illustrativeDemo: 'डेमो उदाहरण डेटा',
      online: 'ऑनलाइन • अच्छा नेटवर्क',
      weakSignal: 'बेसमेंट • नेटवर्क कमज़ोर',
      offlineBasement: 'ऑफलाइन • सेव डेटा मोड',
      personalMode: 'निजी EV',
      fleetMode: 'फ्लीट ड्राइवर',
      guestLabel: 'मेहमान मोड',
      signIn: 'डेमो लॉगिन',
    },
    explore: {
      greetingPersonal: 'नमस्ते, जयपुर!',
      greetingFleet: 'फ्लीट मोड • तेज़ चार्जिंग',
      searchPlaceholder: 'जयपुर चार्जर खोजें',
      mapView: 'मैप',
      listView: 'सूची',
      filters: 'फ़िल्टर',
      clearFilters: 'रीसेट',
      nearbyHubs: 'पास के जयपुर स्टेशन',
      chargersAvailableNearby: (count) => `आपके पास ${count} चार्जर उपलब्ध हैं।`,
      heatPill: (temp) => `${temp}°C जयपुर गर्मी`,
      legendVerified: 'पक्का खाली',
      legendPredicted: 'सीमित / अनुमानित',
      legendOccupied: 'व्यस्त',
      legendOffline: 'बंद',
      filterFast: 'फास्ट चार्जर (50kW+)',
      filterAvailable: 'सिर्फ पक्के खाली',
      filter24h: '24 घंटे खुले',
      filterShade: 'छायादार पार्किंग',
      filterAc: 'AC प्रतीक्षा कक्ष',
      filterCafe: 'कैफ़े',
      filterWashroom: 'वॉशरूम',
      filterConnector: 'प्लग का प्रकार',
      filterDistance: 'अधिकतम दूरी',
      filterPrice: 'अधिकतम दर / यूनिट',
      allConnectors: 'सभी प्लग',
      anyDistance: 'कोई भी दूरी',
      anyPrice: 'कोई भी दर',
      noStationsMatch: 'इन फ़िल्टर के अनुसार कोई स्टेशन नहीं मिला।',
      resetAndShowAll: 'सभी जयपुर स्टेशन दिखाएं',
      basementWarningShort: 'बेसमेंट पार्किंग • ऑफलाइन मदद तैयार',
      reliability: 'भरोसा स्कोर',
      viewStation: 'पूरी जानकारी',
      moreFilters: 'और फ़िल्टर',
      currentLocation: 'सी-स्कीम, जयपुर',
      filterFreeOnly: 'मुफ़्त चार्जर',
      filterPaidOnly: 'पेड चार्जर',
      filterAllPrices: 'सभी',
      directions: 'रास्ता देखें',
    },
    station: {
      liveTelemetryTitle: 'लाइव जांची गई चार्जर स्थिति',
      predictedAvailabilityTitle: 'AI पहुंचने का अनुमान (पक्की गारंटी नहीं)',
      lastUpdated: (mins) => (mins <= 1 ? 'अभी-अभी जांच की गई' : `${mins} मिनट पहले जांचा गया`),
      staleWarning: 'जानकारी 10 मिनट से पुरानी है। स्थिति बदल सकती है।',
      waitEst: (mins) => `अनुमानित इंतज़ार ~${mins} मिनट`,
      noWait: 'कोई इंतज़ार नहीं • सीधे प्लग लगाएं',
      selectBay: 'चार्जिंग बे चुनें',
      connectorExplainTitle: 'प्लग की आसान जानकारी',
      connectorExplainCcs2: 'CCS2: टाटा, एमजी और महिंद्रा की ज़्यादातर कारों के लिए फास्ट प्लग।',
      connectorExplainType2: 'Type 2: मॉल में लंबे ठहराव के लिए धीमा AC प्लग।',
      connectorExplainGbt: 'GB/T: कुछ कमर्शियल कैब और फ्लीट गाड़ियों का प्लग।',
      amenitiesTitle: 'सुविधाएं और गर्मी से बचाव',
      smartLockNote: '15 मिनट होल्ड के लिए बे लॉक सुविधा उपलब्ध है।',
      noLockNote: 'खुला बे (बैरियर लॉक नहीं) — हम आपका नंबर सुरक्षित रखते हैं, शारीरिक लॉक नहीं।',
      reserveTermsTitle: 'साफ-सुथरे 15 मिनट होल्ड नियम',
      reserveTermsBody:
        'मुफ़्त 15 मिनट की बुकिंग। समय पर रद्द करने या बे पर दूसरी गाड़ी खड़ी मिलने पर ₹0 शुल्क।',
      confirmReserve: '15 मिनट होल्ड पक्का करें (₹0)',
      reportIssue: 'रास्ता रुका / समस्या?',
      reportMismatch: 'गलत जानकारी बताएं',
      directionsTitle: 'स्टेशन का रास्ता',
      landmarkLabel: 'जयपुर पहचान चिह्न',
    },
    checkout: {
      stepScanTitle: 'एक स्कैन में चार्जिंग शुरू',
      stepConfirmTitle: 'पारदर्शी भुगतान',
      scanInstruction: 'चार्जर के QR कोड पर कैमरा रखें — 10 अंकों का कोड टाइप करने की ज़रूरत नहीं।',
      scanDemoBtn: 'QR स्कैन डेमो करें',
      qrDamagedBtn: 'QR धुंधला या फटा है?',
      manualCodeLabel: 'विकल्प: नीचे से बे चुनें या चार्जर कोड लिखें',
      manualCodePlaceholder: 'जैसे JP-CS-10421',
      verifyCodeBtn: 'चार्जर पहचानें',
      connectorMatched: 'यह प्लग आपकी गाड़ी के लिए सही है',
      connectorMismatch: 'प्लग मेल नहीं खाता — कृपया दूसरा बे चुनें',
      priceBreakdownTitle: 'खर्च का पूरा हिसाब',
      tariffRate: 'बिजली की दर',
      estEnergy: 'अनुमानित बिजली',
      energySubtotal: 'अनुमानित बिजली खर्च',
      serviceFee: 'सर्विस शुल्क',
      taxesGst: 'अनुमानित GST (5% नमूना)',
      estTotal: 'अनुमानित कुल राशि',
      noWalletLockNote: 'जितनी चार्जिंग, उतना ही भुगतान। ₹1,000 वॉलेट रीचार्ज की कोई शर्त नहीं।',
      optionalPassTitle: 'वैकल्पिक EVPluginPass जोड़ें (₹499/माह)',
      optionalPassDesc: 'यह पहले से चुना हुआ नहीं है। महीने में 8+ बार चार्ज करने पर 10% बचत।',
      paymentMethodTitle: 'भुगतान का तरीका चुनें',
      upiGeneric: 'UPI (कोई भी UPI ऐप)',
      upiGpay: 'गूगल पे (UPI)',
      upiPhonepe: 'फोनपे (UPI)',
      upiPaytm: 'पेटीएम (UPI)',
      savedCard: 'सेव किया हुआ कार्ड (•• 4821)',
      fleetCompanyBilling: 'कंपनी फ्लीट खाता (सीधा बिल)',
      fleetInstantNote: 'निजी UPI की ज़रूरत नहीं — बिल सीधे आपकी कंपनी के खाते में जाएगा।',
      confirmAndStart: 'पक्का करें और चार्जिंग शुरू करें',
      payAndStart: 'भुगतान करें और चार्ज शुरू करें',
      scanFramePrompt: 'चार्जर पर लगा QR स्कैन करें',
      enterIdManually: 'कोड खुद लिखें',
      scanFailedRetry: 'QR पढ़ा नहीं जा सका। रोशनी जांचें और फिर कोशिश करें।',
      connectingTitle: 'चार्जर से जुड़ रहा है...',
      connectingSub: 'सुरक्षा जांच और बिजली सप्लाई शुरू हो रही है',
      basementOfflineLock: 'बेसमेंट ऑफलाइन सुरक्षा चालू',
      basementOfflineGuide:
        'बिना इंटरनेट के ऑनलाइन UPI भुगतान पक्का नहीं हो सकता। हम झूठा "सफल" संदेश नहीं दिखाएंगे। रैंप के पास जाकर नेटवर्क लें या फ्लीट पास चुनें।',
      duplicatePrevented: 'दोबारा पेमेंट से सुरक्षा चालू — आपके पैसे दो बार नहीं कटेंगे।',
      testEdgeCasesLabel: 'समस्या जांच डेमो बटन',
      simUpiFail: 'UPI फेल टेस्ट करें',
      simPaymentPending: 'पेमेंट अटका टेस्ट करें',
      simHandshakeFail: 'कनेक्शन एरर टेस्ट करें',
    },
    charging: {
      noActiveTitle: 'अभी कोई चार्जिंग चालू नहीं है',
      noActiveBody: 'चार्जिंग शुरू करने के लिए किसी भी जयपुर स्टेशन पर QR स्कैन करें।',
      scanToCharge: 'एक स्कैन में चार्जिंग शुरू करें',
      activeStatus: 'चार्जिंग सुरक्षित चल रही है',
      interruptedStatus: 'चार्जिंग बीच में रुकी',
      completedStatus: 'चार्जिंग पूरी हो गई',
      energyDelivered: 'बिजली मिली',
      chargingSpeed: 'अभी की गति',
      timeRemaining: 'बचा समय (अनुमान)',
      elapsedTime: 'बीता समय',
      runningBill: 'अभी तक का बिल',
      heatTitle: 'जयपुर गर्मी सलाह',
      heatDetectedTitle: 'अधिक तापमान पाया गया',
      heatWarning: 'गर्मी के कारण चार्जिंग में अधिक समय लग सकता है।',
      normalEstLabel: 'सामान्य (25°C) समय',
      heatAdjustedEstLabel: 'गर्मी अनुसार समय',
      confidenceLabel: 'सटीकता स्तर',
      stopCharging: 'चार्जिंग रोकें',
      pauseCharging: 'चार्जिंग पॉज़ करें',
      resumeCharging: 'चार्जिंग फिर शुरू करें',
      pausedStatus: 'चार्जिंग रुकी हुई है',
      stopConfirmTitle: 'क्या आप चार्जिंग रोकना चाहते हैं?',
      stopConfirmBody: 'आपसे केवल अब तक मिली बिजली का ही बिल लिया जाएगा।',
      keepCharging: 'चार्जिंग जारी रखें',
      yesStopNow: 'हाँ, रोकें और रसीद लें',
      chargingHelp: 'मदद लें',
      reportProblem: 'समस्या बताएं',
      receiptTitle: 'डिजिटल चार्जिंग रसीद',
      finalEnergy: 'कुल बिजली मिली',
      totalDuration: 'कुल समय',
      finalAmount: 'कुल भुगतान राशि',
      transactionId: 'लेनदेन नंबर',
      downloadReceipt: 'PDF रसीद डाउनलोड करें',
      shareReceipt: 'रसीद शेयर करें',
      viewHistory: 'पुरानी रसीदें देखें',
      findAnother: 'दूसरा चार्जर खोजें',
      historyTitle: 'पिछली चार्जिंग रसीदें',
      simSpeedNormal: '1x लाइव',
      simSpeedFast: 'तेज़ डेमो',
    },
    bookings: {
      title: 'बुकिंग',
      tabUpcoming: 'आगामी',
      tabActive: 'सक्रिय',
      tabCompleted: 'पूर्ण',
      activeUpcoming: 'चालू होल्ड',
      pastBookings: 'पिछली बुकिंग',
      emptyTitle: 'अभी कोई बुकिंग नहीं है',
      emptyBody: 'अपने पास का चार्जर खोजें।',
      findStationBtn: 'चार्जर खोजें',
      viewStationBtn: 'स्टेशन देखें',
      holdExpiresIn: 'बुकिंग समय शेष',
      bayReservedNote: 'स्टेशन पहुँच गए? पार्क करके स्कैन और चार्ज शुरू करें।',
      scanToStart: 'प्लग लगाएं और शुरू करें',
      cancelBooking: 'बुकिंग रद्द करें',
      cancelConfirmTitle: 'बुकिंग रद्द करें?',
      cancelConfirmBody: 'रद्द करने का कोई शुल्क नहीं है। यह बे दूसरे ड्राइवरों के लिए खाली हो जाएगा।',
      petrolBlockingBtn: 'पेट्रोल गाड़ी ने जगह रोकी है?',
      simExpiredBtn: 'समय समाप्त टेस्ट करें',
      statusActive: 'सक्रिय बुकिंग',
      statusCompleted: 'पूर्ण',
      statusCancelled: 'रद्द की गई',
      statusExpired: 'समय समाप्त',
    },
    profile: {
      title: 'प्रोफ़ाइल',
      groupAccount: 'खाता',
      groupPreferences: 'पसंद',
      groupSupport: 'सहायता',
      personalDetails: 'निजी जानकारी',
      vehicleLabel: 'वाहन',
      helpLabel: 'मदद',
      paymentHistoryLabel: 'भुगतान इतिहास',
      privacyLabel: 'गोपनीयता नीति',
      aboutLabel: 'EVPluginJaipur के बारे में',
      logoutLabel: 'लॉगआउट',
      editProfile: 'जानकारी बदलें',
      languageLabel: 'भाषा प्राथमिकता',
      accountModeLabel: 'फ्लीट ड्राइवर मोड',
      personalDesc: 'निजी: सीधा UPI या कार्ड भुगतान',
      fleetDesc: 'फ्लीट: कंपनी बिलिंग और आसान हिंदी विकल्प',
      myVehicle: 'मेरी गाड़ियाँ',
      paymentMethods: 'भुगतान के तरीके',
      savedStations: 'सेव किए गए स्टेशन',
      notifications: 'सूचनाएं और अलर्ट',
      helpAndEdgeCases: 'मदद और सभी 12 समस्याओं के समाधान',
      edgeCaseSandboxDesc: 'जयपुर की वास्तविक चार्जिंग समस्याओं के आसान समाधान यहाँ टेस्ट करें।',
      networkSimLabel: 'इंटरनेट स्थिति टेस्ट (बेसमेंट मोड)',
      heatSimLabel: 'जयपुर का तापमान बदलें',
      uxCaseStudyBtn: 'प्रोडक्ट और UX डिज़ाइन रिपोर्ट',
      demoAuthBanner: 'डेमो लॉगिन चालू (असली SMS सेवा से जुड़ा नहीं है)',
      signOut: 'मेहमान मोड में जाएं',
    },
    onboarding: {
      welcomeTitle: 'अपनी यात्रा को ऊर्जा दें, जयपुर।',
      welcomeSub: 'भरोसे के साथ अपना EV चार्जर खोजें, बुक करें और चार्ज करें।',
      welcomeFooter: 'स्मार्ट चार्जिंग। हरित जयपुर।',
      chooseLanguage: 'अपनी भाषा चुनें',
      whoAreYou: 'आप जयपुर में गाड़ी कैसे चलाते हैं?',
      personalOption: 'निजी EV मालिक',
      personalOptionSub: 'रोज़ाना सफ़र, परिवार के साथ घूमना, सीधा UPI भुगतान',
      fleetOption: 'कमर्शियल फ्लीट / कैब ड्राइवर',
      fleetOptionSub: 'कंपनी बिलिंग, आसान हिंदी निर्देश, तेज़ हब',
      selectVehicle: 'अपनी EV चुनें (वैकल्पिक)',
      exploreAsGuest: 'मेहमान के रूप में जारी रखें',
      continueWithGoogle: 'Google से जारी रखें',
      googleConfigMissingTitle: 'Google OAuth कॉन्फ़िगर नहीं है',
      googleConfigMissingBody:
        'लाइव Google लॉगिन के लिए Google Cloud OAuth Client ID (VITE_GOOGLE_CLIENT_ID) आवश्यक है। आप मेहमान के रूप में आगे बढ़ सकते हैं या नीचे डेमो Google खाते से टेस्ट कर सकते हैं।',
      useDemoGoogleBtn: 'डेमो Google खाते से लॉगिन करें',
      continueWithGmail: 'Google से जारी रखें',
      gmailTab: 'Gmail',
      phoneTab: 'फ़ोन OTP',
      gmailLabel: 'Gmail पता',
      gmailPlaceholder: 'yourname@gmail.com',
      gmailInvalid: 'कृपया सही @gmail.com ईमेल पता लिखें।',
      gmailDemoNote: 'डेमो Gmail लॉगिन — किसी बाहरी Google सर्वर से जुड़ा नहीं है।',
      demoLoginTitle: 'त्वरित डेमो लॉगिन',
      demoLoginSub: 'केवल बुकिंग या पेमेंट के समय ज़रूरी। यह डेमो OTP है — कोई असली SMS नहीं जाएगा।',
      phoneLabel: 'मोबाइल नंबर (+91)',
      sendOtp: 'डेमो OTP पाएं',
      otpLabel: '4 अंकों का OTP लिखें',
      verifyOtp: 'सत्यापित करें और आगे बढ़ें',
      demoOtpHint: 'डेमो OTP 1234 है',
    },
    amenities: {
      shade: 'छायादार पार्किंग',
      ac_lounge: 'AC प्रतीक्षा कक्ष',
      cafe: 'कैफ़े',
      washroom: 'वॉशरूम',
      parking: 'पक्की पार्किंग',
      security: '24/7 गार्ड',
      water: 'पीने का पानी',
    },
    edgeCases: {
      occupied_on_arrival: {
        title: 'पहुंचने पर चार्जर व्यस्त मिला',
        whatHappened: 'आपके पहुंचने से ठीक पहले किसी दूसरी गाड़ी ने यह बे ले लिया।',
        whyHappened: 'बिना बैरियर लॉक वाले खुले बे पर कोई भी वॉक-इन ड्राइवर गाड़ी लगा सकता है।',
        nextSteps: [
          'देखें कि इसी स्टेशन पर कोई दूसरा बे खाली है या नहीं।',
          'नीचे टैप करके पास के पक्के खाली चार्जर (4 मिनट दूर) का रास्ता देखें।',
        ],
        primaryAction: 'पास का खाली बे देखें',
        secondaryAction: '10 मिनट कतार में लगें',
      },
      charger_broken: {
        title: 'चार्जर खराब या बंद है',
        whatHappened: 'यह चार्जर मशीन चालू नहीं हो रही या खराबी दिखा रही है।',
        whyHappened: 'बिजली वोल्टेज में उतार-चढ़ाव या स्क्रीन की खराबी।',
        nextSteps: [
          'हमने बाकी ड्राइवरों को सतर्क करने के लिए इसे ऑफलाइन मार्क कर दिया है।',
          'बगल वाले चालू बे या पास के स्टेशन पर जाएं।',
        ],
        primaryAction: 'बगल का चालू बे चुनें',
        secondaryAction: 'खराबी की रिपोर्ट भेजें',
      },
      petrol_blocking: {
        title: 'पेट्रोल/डीज़ल गाड़ी ने रास्ता रोका है',
        whatHappened: 'EV चार्जिंग की जगह पर कोई साधारण पेट्रोल/डीज़ल गाड़ी खड़ी है।',
        whyHappened: 'मॉल या सड़क किनारे अनियंत्रित पार्किंग के कारण।',
        nextSteps: [
          'आपकी बुकिंग बिना ₹0 शुल्क के तुरंत रद्द कर दी गई है।',
          'जगह खाली कराने के लिए स्टेशन गार्ड को अलर्ट भेज दिया गया है।',
          'पास का गार्ड वाला सुरक्षित स्टेशन देखें।',
        ],
        primaryAction: 'गार्ड को अलर्ट भेजें',
        secondaryAction: 'पास का सुरक्षित हब देखें',
      },
      qr_damaged: {
        title: 'QR कोड धुंधला या फटा हुआ है',
        whatHappened: 'कैमरा चार्जर पर लगे QR स्टिकर को पढ़ नहीं पा रहा।',
        whyHappened: 'जयपुर की तेज़ धूप, धूल या बेसमेंट में कम रोशनी के कारण।',
        nextSteps: [
          'खंभे पर लिखा बे नंबर (जैसे Bay A1) सूची से चुनें।',
          'या चार्जर स्क्रीन के ऊपर लिखा कोड दर्ज करें।',
        ],
        primaryAction: 'सूची से बे चुनें',
        secondaryAction: 'चार्जर कोड खुद लिखें',
      },
      internet_unavailable: {
        title: 'इंटरनेट कमज़ोर या बंद (बेसमेंट पार्किंग)',
        whatHappened: 'बेसमेंट पार्किंग के अंदर आपके फोन में इंटरनेट नहीं आ रहा।',
        whyHappened: 'मोटे कंक्रीट बेसमेंट (जैसे WTP B2 / GT B1) में 4G सिग्नल नहीं आता।',
        nextSteps: [
          'स्टेशन की पहले से सेव जानकारी नीचे दिख रही है।',
          'बार-बार UPI पेमेंट न दबाएं — दोहरा पेमेंट लॉक चालू है।',
          'रैंप के पास आकर 10 सेकंड में पेमेंट पूरा करें या फ्लीट ऑफलाइन पास चुनें।',
        ],
        primaryAction: 'नेटवर्क फिर से जांचें',
        secondaryAction: 'सेव जानकारी देखें',
      },
      upi_failed: {
        title: 'UPI भुगतान पूरा नहीं हो सका',
        whatHappened: 'आपके बैंक या UPI ऐप से भुगतान रद्द या समय समाप्त हो गया।',
        whyHappened: 'बैंक सर्वर धीमा होना या गलत UPI पिन समय सीमा।',
        nextSteps: [
          'आपके खाते से कोई पैसा नहीं कटा है। चार्जिंग शुरू नहीं हुई।',
          'दूसरे UPI ऐप (फोनपे / गूगल पे) या कार्ड से फिर कोशिश करें।',
        ],
        primaryAction: 'UPI फिर से कोशिश करें',
        secondaryAction: 'भुगतान तरीका बदलें',
      },
      payment_pending: {
        title: 'बैंक से भुगतान पुष्टि का इंतज़ार है',
        whatHappened: 'आपका UPI भुगतान अभी बैंक प्रक्रिया में अटका है।',
        whyHappened: 'बैंक सर्वर से जवाब आने में 15–30 सेकंड की देरी हो रही है।',
        nextSteps: [
          'कृपया प्रतीक्षा करें — दोबारा भुगतान न करें।',
          'हम स्थिति जांच रहे हैं; फेल होने पर बैंक 24 घंटे में पैसे लौटा देते हैं।',
        ],
        primaryAction: 'भुगतान स्थिति जांचें',
        secondaryAction: 'सुरक्षित रद्द करें',
      },
      handshake_failed: {
        title: 'गाड़ी और चार्जर का संपर्क नहीं हो पाया',
        whatHappened: 'बिजली शुरू होने से पहले ही चार्जर और कार का कनेक्शन रुक गया।',
        whyHappened: 'प्लग ढीला लगना, कार लॉक न होना या केबल का वज़न नीचे लटकना।',
        nextSteps: [
          '1. प्लग को पूरी तरह बाहर निकालें।',
          '2. कार को 10 सेकंड के लिए लॉक करें, फिर अनलॉक करें।',
          '3. प्लग को क्लिक की आवाज़ आने तक सीधा और मज़बूती से दबाएं।',
        ],
        primaryAction: 'फिर से कनेक्ट करें',
        secondaryAction: 'बगल का बे चुनें',
      },
      charging_interrupted: {
        title: 'चार्जिंग बीच में ही रुक गई',
        whatHappened: 'तय स्तर तक पहुंचने से पहले बिजली सप्लाई बंद हो गई।',
        whyHappened: 'बिजली ट्रिप होना, इमरजेंसी बटन दबना या ज़्यादा गर्मी से सुरक्षा कट-ऑफ।',
        nextSteps: [
          'आपसे केवल अब तक मिली बिजली का ही पैसा लिया जाएगा।',
          'अभी की रसीद डाउनलोड करें या दूसरे बे पर चार्जिंग जारी रखें।',
        ],
        primaryAction: 'आंशिक रसीद देखें',
        secondaryAction: 'चालू बे पर जारी रखें',
      },
      heat_slowdown: {
        title: 'जयपुर गर्मी (45°C+) से गति धीमी हुई',
        whatHappened: 'चार्जिंग की रफ़्तार सामान्य से थोड़ी कम हो गई है।',
        whyHappened: '44–46°C गर्मी में बैटरी को सुरक्षित रखने के लिए कार खुद गति कम करती है।',
        nextSteps: [
          'हमने ताज़ा गति के हिसाब से सही अनुमानित समय अपडेट कर दिया है।',
          'चार्जिंग पूरी होने तक स्टेशन के छायादार या AC कक्ष में आराम करें।',
        ],
        primaryAction: 'गर्मी अनुसार समय देखें',
        secondaryAction: 'छायादार हब खोजें',
      },
      reservation_expired: {
        title: '15 मिनट होल्ड समय पूरा हो गया',
        whatHappened: '15 मिनट में न पहुंच पाने के कारण आपका मुफ़्त होल्ड समाप्त हो गया।',
        whyHappened: 'जयपुर ट्रैफ़िक की वजह से देरी — कोई जुर्माना नहीं लगा है।',
        nextSteps: [
          'जांचें कि क्या वही बे अभी भी खाली है।',
          'या पास के दूसरे खाली चार्जर पर जाएं।',
        ],
        primaryAction: 'बे की स्थिति फिर जांचें',
        secondaryAction: 'पास के स्टेशन देखें',
      },
      incorrect_availability: {
        title: 'क्या ऐप में दिख रही स्थिति गलत है?',
        whatHappened: 'स्टेशन पर बे की स्थिति ऐप से अलग दिख रही है।',
        whyHappened: 'चार्जर नेटवर्क में देरी या पिछले ड्राइवर द्वारा प्लग ठीक से न रखना।',
        nextSteps: [
          'एक क्लिक में गलत स्थिति रिपोर्ट करें ताकि हम भरोसा स्कोर अपडेट करें।',
          'तुरंत पास के पक्के चालू चार्जर देखें।',
        ],
        primaryAction: 'गलत स्थिति रिपोर्ट करें',
        secondaryAction: 'यहीं दूसरा बे चुनें',
      },
    },
  },
};
