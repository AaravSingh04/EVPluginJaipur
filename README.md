# EVPluginJaipur — Find. Plug. Charge.

A minimalist, bilingual (**English | हिंदी**), mobile-first EV charging platform designed for the Jaipur public fast-charging ecosystem.

**Live Demo:** https://ev-plugin-jaipur.vercel.app/

---

## Overview

`EVPluginJaipur` is a complete UI/UX redesign and interactive frontend application built around Jaipur's charging corridors — including **C-Scheme, Malviya Nagar (WTP & GT), Vaishali Nagar, Sitapura Industrial Area, JLN Marg, Amer Road, Johari Bazaar perimeter, Ajmer Road (NH-48),** and **Tonk Road**.

The application addresses the core drop-off points in the legacy `11.9%` charging completion funnel (`40,000 → 26,000 → 12,000 → 7,500 → 4,750`) through honest status communication, progressive disclosure, ethical checkout, and guided error recovery.

---

## Key Features

- **Bilingual Experience (`English | हिंदी`)**: Instant live switching across navigation, search, filters, station details, QR scanner, checkout, live charging, notifications, and error recovery using `Inter` and `Noto Sans Devanagari`.
- **Guest, Gmail & Fleet Modes**:
  - **Continue as Guest** to explore Jaipur stations before signing in.
  - **Sign in with Gmail** (demo) or **Phone OTP (`1234` demo)** when reserving a bay or starting a charge.
  - **Personal EV (B2C)** and **Commercial Fleet / Cab Driver (B2B2C)** modes with company billing support.
- **Explore & Real-Time Station Sync**:
  - Interactive Jaipur vector map with semantic pins: **Green** (Verified Free), **Amber** (Limited / Predicted — never disguised as green), **Red** (Occupied), and **Grey** (Offline).
  - Real-time `liveStations` synchronization: reserving a bay or starting a charging session updates bay counts (`2/3 → 1/3 → 0/3`) across the map, preview card, list view, and station details, and releases bays when stopped or cancelled.
  - Progressive **Filters** bottom sheet (Fast DC, Verified Free, 24h, Connector type, Distance, Price/kWh, Shade, AC Lounge, Café, Washroom).
- **Station Details & Honest 15-Minute Hold**:
  - Clear 3-tier hierarchy (availability & distance -> charger type, speed, price, hours -> compact amenity icons) and ₹0 15-minute reservation hold.
- **Direct QR Scanner & Transparent Checkout**:
  - Camera QR frame with flashlight toggle and manual Charger ID / bay fallback.
  - Itemized cost estimate with **zero mandatory ₹1,000 wallet reload** and **no preselected ₹499 subscription**.
  - Basement Low-Network safeguard that caches station data with timestamps and prevents duplicate payment attempts.
- **Live Charging & Jaipur Heat Intelligence**:
  - Circular battery progress gauge with live `kWh`, `kW` speed, remaining time, and running `₹` bill.
  - Contextual **Jaipur Heat Intelligence** card at high ambient temperatures (`44°C+`) showing heat-adjusted estimated completion time.
- **Branded PDF Receipt Download**:
  - Generates and downloads an itemized `.pdf` receipt (`EVPluginJaipur-JPR-TXN-*.pdf`) via `jsPDF` including company details, driver/vehicle info, station address, energy delivered, duration, GST breakdown, and payment method.
- **Bookings, Profile & 12-Scenario Guided Error Recovery**:
  - 3-tab **Bookings** (`Upcoming`, `Active`, `Completed`) with live countdowns.
  - 3-group **Profile** (`Account`, `Preferences`, `Support`) with a built-in **12-Scenario Field Edge-Case Simulator** (ICEing/petrol car blocking bay, charger broken, faded QR, basement offline, UPI failure, payment pending, handshake failure, heat slowdown, etc.) and an interactive **Product & UX Architecture Report** (Funnel audit, Sitemap & Decision Tree, 3-Phase RICE Roadmap, Google HEART Framework, and 3-Pillar Tool Stack).

---

## Visual Design System

| Token | Value |
|---|---|
| Background | `#F5F5EF` |
| Surface | `#FFFFFF` |
| Primary Forest Green | `#245C43` |
| Secondary Green | `#3A7959` |
| Light Green | `#E8F1EA` |
| Charcoal | `#252C29` |
| Secondary Text | `#777F78` |
| Border | `#E5E8E1` |
| Warning Amber | `#E5A13B` |
| Critical Red | `#C83F39` |
| Light Red | `#FFF0EE` |
| Disabled Grey | `#A2A8A2` |

---

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite 8
- **Styling:** Tailwind CSS v4
- **Map:** `leaflet` + OpenStreetMap raster tiles (`https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`, no API key required; station coordinates are illustrative locality demo values)
- **Icons:** `lucide-react`
- **PDF Generation:** `jspdf`

---

## Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Typecheck
npm run typecheck

# Production build
npm run build
```

---

## Project Structure

```text
src/
├── App.tsx                       # Portrait-first app shell, navigation & liveStations sync
├── index.css                     # Design tokens, typography & reduced-motion utilities
├── types.ts                      # TypeScript interfaces for stations, sessions & receipts
├── data/stations.ts              # Jaipur hubs, EV presets, sample receipts & notifications
├── i18n/translations.ts          # Complete English & Hindi dictionary
├── utils/
│   ├── pdfReceipt.ts             # Branded A4 PDF receipt generator (jsPDF)
│   └── stationHelpers.ts         # Bay counts, heat curve factor & localization helpers
└── components/
    ├── JaipurMap.tsx             # Interactive Jaipur vector map
    ├── ExploreScreen.tsx         # Map/List discovery, search & Filters bottom sheet
    ├── StationDetailScreen.tsx   # 3-tier station info, amenities & bay picker
    ├── CheckoutFlowModal.tsx     # Direct QR scanner & transparent UPI/Fleet checkout
    ├── ChargingDashboard.tsx     # Live charging gauge, Heat AI & PDF receipt screen
    ├── BookingsScreen.tsx        # Upcoming / Active / Completed reservations
    ├── ProfileScreen.tsx         # Account, Preferences, Support & Edge-Case Sandbox
    ├── OnboardingModal.tsx       # Guest, Gmail & Phone OTP (1234) onboarding
    ├── ErrorRecoveryModal.tsx    # 3-part guided recovery for 12 field scenarios
    ├── UxCaseStudyModal.tsx      # Funnel audit, Roadmap, Sitemap & HEART framework
    └── Portal.tsx                # Root portal for mobile bottom sheets
```

---

*Note: Station telemetry, ambient temperatures, tariffs, and payment/authentication flows in this frontend prototype use clearly labelled illustrative demonstration data.*
