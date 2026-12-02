import { ReceiptRecord } from '../types';

export interface FleetDriverSummary {
  driverId: string;
  name: string;
  phone: string;
  assignedVehicleId: string;
  assignedVehicleName: string;
  vehicleRegNo: string;
  status: 'charging_now' | 'on_duty' | 'off_shift';
  activeStationEn?: string;
  activeStationHi?: string;
  activeBayLabel?: string;
  activeSocPct?: number;
  sessionsThisMonth: number;
  energyKwhThisMonth: number;
  spendInrThisMonth: number;
}

export interface FleetVehicleUsage {
  vehicleId: string;
  regNo: string;
  modelName: string;
  connector: 'CCS2' | 'Type 2' | 'GB/T';
  assignedDriverId: string;
  assignedDriverName: string;
  sessionsCount: number;
  energyKwh: number;
  spendInr: number;
  avgEfficiencyKmPerKwh: number;
}

export interface FleetStationUsage {
  stationId: string;
  stationNameEn: string;
  stationNameHi: string;
  sessionsCount: number;
  energyKwh: number;
  spendInr: number;
}

export interface FleetInvoice {
  id: string;
  invoiceNo: string;
  periodEn: string;
  periodHi: string;
  totalSessions: number;
  totalEnergyKwh: number;
  subtotalInr: number;
  gstInr: number;
  totalInr: number;
  status: 'paid' | 'pending_cycle';
  issuedDate: string;
}

export interface FleetTransaction {
  id: string;
  transactionId: string;
  driverId: string;
  driverName: string;
  vehicleName: string;
  vehicleRegNo: string;
  stationId: string;
  stationNameEn: string;
  stationNameHi: string;
  bayLabel: string;
  dateLabel: string;
  energyKwh: number;
  durationMinutes: number;
  totalInr: number;
  billingLabelEn: string;
  billingLabelHi: string;
}

export const DEMO_FLEET_COMPANY = {
  name: 'PinkCity EV Cabs',
  accountId: 'PC-CORP-JPR-2026',
  gstin: '08AABCP9021K1Z8',
  monthlyCreditLimitInr: 150000,
  billingCycleEn: 'Monthly Corporate Postpaid (Demo)',
  billingCycleHi: 'मासिक कॉर्पोरेट पोस्टपेड (डेमो)',
};

export const DEMO_FLEET_DRIVERS: FleetDriverSummary[] = [
  {
    driverId: 'JPR-FL-209',
    name: 'Aarav Mathur',
    phone: '98290 11402',
    assignedVehicleId: 'veh-byd-fleet',
    assignedVehicleName: 'BYD e6 (Cab Fleet)',
    vehicleRegNo: 'RJ-14-EV-4821',
    status: 'on_duty',
    sessionsThisMonth: 18,
    energyKwhThisMonth: 412.4,
    spendInrThisMonth: 7578.8,
  },
  {
    driverId: 'JPR-FL-214',
    name: 'Raghavendra Rathore',
    phone: '98291 44510',
    assignedVehicleId: 'veh-xprest-fleet',
    assignedVehicleName: 'Tata Xpres-T EV (Fleet)',
    vehicleRegNo: 'RJ-14-EV-3109',
    status: 'charging_now',
    activeStationEn: 'Sitapura Fleet & Highway Hub',
    activeStationHi: 'सीतापुरा फ्लीट और हाईवे हब',
    activeBayLabel: 'Fleet Bay 3 (GB/T)',
    activeSocPct: 68,
    sessionsThisMonth: 24,
    energyKwhThisMonth: 386.0,
    spendInrThisMonth: 6687.45,
  },
  {
    driverId: 'JPR-FL-221',
    name: 'Imran Qureshi',
    phone: '97842 99201',
    assignedVehicleId: 'veh-byd-fleet',
    assignedVehicleName: 'BYD e6 (Cab Fleet)',
    vehicleRegNo: 'RJ-14-EV-5590',
    status: 'charging_now',
    activeStationEn: 'Ajmer Road NH-48 Highway Plaza',
    activeStationHi: 'अजमेर रोड NH-48 हाईवे प्लाज़ा',
    activeBayLabel: 'Highway 1 (CCS2)',
    activeSocPct: 54,
    sessionsThisMonth: 21,
    energyKwhThisMonth: 498.5,
    spendInrThisMonth: 9645.98,
  },
  {
    driverId: 'JPR-FL-228',
    name: 'Mahendra Shekhawat',
    phone: '99280 77312',
    assignedVehicleId: 'veh-xprest-fleet',
    assignedVehicleName: 'Tata Xpres-T EV (Fleet)',
    vehicleRegNo: 'RJ-14-EV-2274',
    status: 'off_shift',
    sessionsThisMonth: 15,
    energyKwhThisMonth: 248.2,
    spendInrThisMonth: 4554.47,
  },
];

export const DEMO_FLEET_VEHICLES: FleetVehicleUsage[] = [
  {
    vehicleId: 'veh-byd-fleet',
    regNo: 'RJ-14-EV-4821',
    modelName: 'BYD e6 (Cab Fleet)',
    connector: 'CCS2',
    assignedDriverId: 'JPR-FL-209',
    assignedDriverName: 'Aarav Mathur',
    sessionsCount: 18,
    energyKwh: 412.4,
    spendInr: 7578.8,
    avgEfficiencyKmPerKwh: 6.4,
  },
  {
    vehicleId: 'veh-xprest-fleet',
    regNo: 'RJ-14-EV-3109',
    modelName: 'Tata Xpres-T EV (Fleet)',
    connector: 'GB/T',
    assignedDriverId: 'JPR-FL-214',
    assignedDriverName: 'Raghavendra Rathore',
    sessionsCount: 24,
    energyKwh: 386.0,
    spendInr: 6687.45,
    avgEfficiencyKmPerKwh: 7.1,
  },
  {
    vehicleId: 'veh-byd-fleet-2',
    regNo: 'RJ-14-EV-5590',
    modelName: 'BYD e6 (Cab Fleet)',
    connector: 'CCS2',
    assignedDriverId: 'JPR-FL-221',
    assignedDriverName: 'Imran Qureshi',
    sessionsCount: 21,
    energyKwh: 498.5,
    spendInr: 9645.98,
    avgEfficiencyKmPerKwh: 6.2,
  },
  {
    vehicleId: 'veh-xprest-fleet-2',
    regNo: 'RJ-14-EV-2274',
    modelName: 'Tata Xpres-T EV (Fleet)',
    connector: 'GB/T',
    assignedDriverId: 'JPR-FL-228',
    assignedDriverName: 'Mahendra Shekhawat',
    sessionsCount: 15,
    energyKwh: 248.2,
    spendInr: 4554.47,
    avgEfficiencyKmPerKwh: 6.9,
  },
];

export const DEMO_FLEET_STATION_USAGE: FleetStationUsage[] = [
  {
    stationId: 'st-sitapura',
    stationNameEn: 'Sitapura Fleet & Highway Hub',
    stationNameHi: 'सीतापुरा फ्लीट और हाईवे हब',
    sessionsCount: 34,
    energyKwh: 694.2,
    spendInr: 12443.54,
  },
  {
    stationId: 'st-ajmer',
    stationNameEn: 'Ajmer Road NH-48 Highway Plaza',
    stationNameHi: 'अजमेर रोड NH-48 हाईवे प्लाज़ा',
    sessionsCount: 19,
    energyKwh: 412.6,
    spendInr: 7942.55,
  },
  {
    stationId: 'st-cscheme',
    stationNameEn: 'C-Scheme Central Plaza Hub',
    stationNameHi: 'सी-स्कीम सेंट्रल प्लाज़ा हब',
    sessionsCount: 14,
    energyKwh: 256.8,
    spendInr: 4988.34,
  },
  {
    stationId: 'st-vaishali',
    stationNameEn: 'Vaishali Nagar Amrapali Park',
    stationNameHi: 'वैशाली नगर आम्रपाली पार्क',
    sessionsCount: 11,
    energyKwh: 181.5,
    spendInr: 3092.27,
  },
];

export const DEMO_FLEET_TRANSACTIONS: FleetTransaction[] = [
  {
    id: 'ftx-1',
    transactionId: 'JPR-FL-884120',
    driverId: 'JPR-FL-209',
    driverName: 'Aarav Mathur',
    vehicleName: 'BYD e6 (Cab Fleet)',
    vehicleRegNo: 'RJ-14-EV-4821',
    stationId: 'st-sitapura',
    stationNameEn: 'Sitapura Fleet & Highway Hub',
    stationNameHi: 'सीतापुरा फ्लीट और हाईवे हब',
    bayLabel: 'Fleet Bay 1 (CCS2)',
    dateLabel: 'Today, 09:40 AM',
    energyKwh: 28.4,
    durationMinutes: 36,
    totalInr: 521.85,
    billingLabelEn: 'Company Billing • PinkCity EV Cabs',
    billingLabelHi: 'कंपनी बिलिंग • PinkCity EV Cabs',
  },
  {
    id: 'ftx-2',
    transactionId: 'JPR-FL-884094',
    driverId: 'JPR-FL-214',
    driverName: 'Raghavendra Rathore',
    vehicleName: 'Tata Xpres-T EV (Fleet)',
    vehicleRegNo: 'RJ-14-EV-3109',
    stationId: 'st-vaishali',
    stationNameEn: 'Vaishali Nagar Amrapali Park',
    stationNameHi: 'वैशाली नगर आम्रपाली पार्क',
    bayLabel: 'Bay V3 (GB/T)',
    dateLabel: 'Today, 07:15 AM',
    energyKwh: 16.2,
    durationMinutes: 38,
    totalInr: 280.67,
    billingLabelEn: 'Company Billing • PinkCity EV Cabs',
    billingLabelHi: 'कंपनी बिलिंग • PinkCity EV Cabs',
  },
  {
    id: 'ftx-3',
    transactionId: 'JPR-FL-883912',
    driverId: 'JPR-FL-221',
    driverName: 'Imran Qureshi',
    vehicleName: 'BYD e6 (Cab Fleet)',
    vehicleRegNo: 'RJ-14-EV-5590',
    stationId: 'st-ajmer',
    stationNameEn: 'Ajmer Road NH-48 Highway Plaza',
    stationNameHi: 'अजमेर रोड NH-48 हाईवे प्लाज़ा',
    bayLabel: 'Highway 1 (CCS2)',
    dateLabel: 'Yesterday, 08:20 PM',
    energyKwh: 34.0,
    durationMinutes: 39,
    totalInr: 696.15,
    billingLabelEn: 'Company Billing • PinkCity EV Cabs',
    billingLabelHi: 'कंपनी बिलिंग • PinkCity EV Cabs',
  },
  {
    id: 'ftx-4',
    transactionId: 'JPR-FL-883745',
    driverId: 'JPR-FL-209',
    driverName: 'Aarav Mathur',
    vehicleName: 'BYD e6 (Cab Fleet)',
    vehicleRegNo: 'RJ-14-EV-4821',
    stationId: 'st-cscheme',
    stationNameEn: 'C-Scheme Central Plaza Hub',
    stationNameHi: 'सी-स्कीम सेंट्रल प्लाज़ा हब',
    bayLabel: 'Bay A1 (CCS2)',
    dateLabel: 'Yesterday, 02:10 PM',
    energyKwh: 24.8,
    durationMinutes: 34,
    totalInr: 481.74,
    billingLabelEn: 'Company Billing • PinkCity EV Cabs',
    billingLabelHi: 'कंपनी बिलिंग • PinkCity EV Cabs',
  },
];

export const DEMO_FLEET_INVOICES: FleetInvoice[] = [
  {
    id: 'inv-dec',
    invoiceNo: 'INV-JPR-2026-12',
    periodEn: 'Current Cycle (Demo MTD)',
    periodHi: 'वर्तमान चक्र (डेमो MTD)',
    totalSessions: 78,
    totalEnergyKwh: 1545.1,
    subtotalInr: 27111.14,
    gstInr: 1355.56,
    totalInr: 28466.7,
    status: 'pending_cycle',
    issuedDate: '02 Dec 2026',
  },
  {
    id: 'inv-nov',
    invoiceNo: 'INV-JPR-2026-11',
    periodEn: 'November 2026 (Demo)',
    periodHi: 'नवंबर 2026 (डेमो)',
    totalSessions: 142,
    totalEnergyKwh: 2890.4,
    subtotalInr: 50685.71,
    gstInr: 2534.29,
    totalInr: 53220.0,
    status: 'paid',
    issuedDate: '01 Dec 2026',
  },
];

export const DRIVER_SEED_RECEIPTS: ReceiptRecord[] = [
  {
    id: 'rcpt-seed-fl-1',
    transactionId: 'JPR-FL-884120',
    stationNameEn: 'Sitapura Fleet & Highway Hub',
    stationNameHi: 'सीतापुरा फ्लीट और हाईवे हब',
    stationAddressEn: 'Tonk Road Service Lane, JECC Gate 1, Sitapura, Jaipur 302022',
    bayLabel: 'Fleet Bay 1 (CCS2)',
    vehicleName: 'BYD e6 (Cab Fleet) · RJ-14-EV-4821',
    dateLabel: 'Today, 09:40 AM',
    energyKwh: 28.4,
    durationMinutes: 36,
    tariffPerKwh: 17.5,
    energyCostInr: 497.0,
    serviceFeeInr: 0,
    gstInr: 24.85,
    totalPaidInr: 521.85,
    paymentMethodEn: 'Fleet • PinkCity EV Cabs',
    paymentMethodHi: 'फ्लीट • PinkCity EV Cabs',
    customerName: 'Aarav Mathur (JPR-FL-209)',
    customerEmail: 'fleet-ops@pinkcitycabs.demo',
    fleetCompanyName: 'PinkCity EV Cabs',
    mode: 'fleet_driver',
    status: 'completed',
  },
  {
    id: 'rcpt-seed-fl-2',
    transactionId: 'JPR-FL-883745',
    stationNameEn: 'C-Scheme Central Plaza Hub',
    stationNameHi: 'सी-स्कीम सेंट्रल प्लाज़ा हब',
    stationAddressEn: 'Ahinsa Circle, Ashok Marg, C-Scheme, Jaipur 302001',
    bayLabel: 'Bay A1 (CCS2)',
    vehicleName: 'BYD e6 (Cab Fleet) · RJ-14-EV-4821',
    dateLabel: 'Yesterday, 02:10 PM',
    energyKwh: 24.8,
    durationMinutes: 34,
    tariffPerKwh: 18.5,
    energyCostInr: 458.8,
    serviceFeeInr: 0,
    gstInr: 22.94,
    totalPaidInr: 481.74,
    paymentMethodEn: 'Fleet • PinkCity EV Cabs',
    paymentMethodHi: 'फ्लीट • PinkCity EV Cabs',
    customerName: 'Aarav Mathur (JPR-FL-209)',
    customerEmail: 'fleet-ops@pinkcitycabs.demo',
    fleetCompanyName: 'PinkCity EV Cabs',
    mode: 'fleet_driver',
    status: 'completed',
  },
];
