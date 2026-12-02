import { jsPDF } from 'jspdf';
import { ReceiptRecord, UserProfile } from '../types';
import { FleetInvoice } from '../data/fleetDemo';

export function downloadReceiptPdf(rec: ReceiptRecord, profile: UserProfile): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const left = 18;
  const right = pageWidth - 18;
  const contentWidth = right - left;

  // Brand Header Band (Forest Green #245C43)
  doc.setFillColor(36, 92, 67);
  doc.rect(0, 0, pageWidth, 34, 'F');

  // Accent Secondary Green Strip (#3A7959)
  doc.setFillColor(58, 121, 89);
  doc.rect(0, 34, pageWidth, 2.5, 'F');

  // Company Name & Tagline
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('EVPluginJaipur', left, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text('EVPluginJaipur Mobility Pvt. Ltd.  |  Find. Plug. Charge.', left, 22);
  doc.setFontSize(8.5);
  doc.text('Jaipur Public Fast-Charging Network, Rajasthan, India  |  Demo GSTIN: 08AABCE1234F1Z5', left, 28.5);

  // Title & Status Badge
  let y = 48;
  doc.setTextColor(37, 44, 41);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('DIGITAL CHARGING RECEIPT', left, y);

  doc.setFillColor(232, 241, 234);
  doc.roundedRect(right - 36, y - 6, 36, 8, 2, 2, 'F');
  doc.setTextColor(36, 92, 67);
  doc.setFontSize(8.5);
  doc.text(rec.status === 'completed' ? 'PAID & COMPLETED' : 'PARTIAL RECEIPT', right - 18, y - 0.8, {
    align: 'center',
  });

  // Transaction Meta Row
  y += 10;
  doc.setDrawColor(229, 232, 225);
  doc.setFillColor(245, 245, 239);
  doc.roundedRect(left, y, contentWidth, 20, 3, 3, 'FD');

  doc.setTextColor(119, 127, 120);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text('Transaction ID', left + 5, y + 6.5);
  doc.text('Date & Time', left + 65, y + 6.5);
  doc.text('Payment Method', left + 122, y + 6.5);

  doc.setTextColor(37, 44, 41);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(rec.transactionId, left + 5, y + 13.5);
  doc.text(rec.dateLabel, left + 65, y + 13.5);
  doc.text(rec.paymentMethodEn, left + 122, y + 13.5, { maxWidth: 48 });

  // Customer & Vehicle Section
  y += 28;
  const customerName = rec.customerName || (profile.isAuthenticated ? profile.name : 'Guest Driver');
  const customerContact =
    rec.customerEmail ||
    (profile.isAuthenticated ? profile.email || `+91 ${profile.phone}` : 'Guest session');
  const accountLabel =
    rec.mode === 'fleet_driver' || rec.mode === 'fleet_manager'
      ? `Commercial Fleet (${rec.fleetCompanyName || profile.fleetCompanyName})`
      : 'Personal EV Account';

  doc.setTextColor(37, 44, 41);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('Driver & Vehicle Details', left, y);

  y += 4;
  doc.setDrawColor(229, 232, 225);
  doc.line(left, y, right, y);

  y += 6;
  const drawPair = (label: string, value: string, rowY: number) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(119, 127, 120);
    doc.text(label, left, rowY);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(37, 44, 41);
    doc.text(value, right, rowY, { align: 'right', maxWidth: 110 });
  };

  drawPair('Customer Name', customerName, y);
  y += 6.5;
  drawPair('Email / Contact', customerContact, y);
  y += 6.5;
  drawPair('Account Type', accountLabel, y);
  y += 6.5;
  drawPair('Vehicle', rec.vehicleName, y);

  // Station & Charging Session Details
  y += 12;
  doc.setTextColor(37, 44, 41);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('Charging Hub & Energy Summary', left, y);

  y += 4;
  doc.line(left, y, right, y);

  y += 6;
  drawPair('Charging Hub', rec.stationNameEn, y);
  if (rec.stationAddressEn) {
    y += 6.5;
    drawPair('Hub Address', rec.stationAddressEn, y);
  }
  y += 6.5;
  drawPair('Charger Bay & Plug', rec.bayLabel, y);
  y += 6.5;
  drawPair('Energy Delivered', `${rec.energyKwh.toFixed(2)} kWh`, y);
  y += 6.5;
  drawPair('Total Charging Duration', `${rec.durationMinutes} minutes`, y);

  // Itemized Billing Breakdown
  y += 13;
  doc.setTextColor(37, 44, 41);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('Payment & Tax Breakdown', left, y);

  y += 4;
  doc.line(left, y, right, y);

  const effectiveRate =
    rec.tariffPerKwh ?? (rec.energyKwh > 0 ? +(rec.energyCostInr / rec.energyKwh).toFixed(2) : 18.5);

  y += 6.5;
  drawPair('Energy Tariff Rate', `INR ${effectiveRate.toFixed(2)} / kWh`, y);
  y += 6.5;
  drawPair(`Energy Cost (${rec.energyKwh.toFixed(2)} kWh)`, `INR ${rec.energyCostInr.toFixed(2)}`, y);
  y += 6.5;
  drawPair('Platform / Service Fee', `INR ${rec.serviceFeeInr.toFixed(2)}`, y);
  y += 6.5;
  drawPair('Estimated GST (5% illustrative)', `INR ${rec.gstInr.toFixed(2)}`, y);

  // Total Paid Highlight Box
  y += 8;
  doc.setFillColor(36, 92, 67);
  doc.roundedRect(left, y, contentWidth, 13, 2.5, 2.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('TOTAL AMOUNT PAID', left + 5, y + 8.3);
  doc.setFontSize(12);
  doc.text(`INR ${rec.totalPaidInr.toFixed(2)}`, right - 5, y + 8.3, { align: 'right' });

  // Footer
  y += 24;
  doc.setDrawColor(229, 232, 225);
  doc.line(left, y, right, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(119, 127, 120);
  doc.text(
    'EVPluginJaipur Mobility Pvt. Ltd. • Support: support@evpluginjaipur.demo • 24x7 Jaipur EV Helpline',
    pageWidth / 2,
    y,
    { align: 'center' }
  );
  doc.text(
    'Note: Illustrative demo pricing & simulated transaction receipt generated for EVPluginJaipur.',
    pageWidth / 2,
    y + 5,
    { align: 'center' }
  );

  doc.save(`EVPluginJaipur-${rec.transactionId}.pdf`);
}

export function downloadFleetInvoicePdf(
  invoice: FleetInvoice,
  companyName: string,
  accountId: string,
  gstin: string
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const left = 18;
  const right = pageWidth - 18;
  const contentWidth = right - left;

  doc.setFillColor(36, 92, 67);
  doc.rect(0, 0, pageWidth, 34, 'F');
  doc.setFillColor(58, 121, 89);
  doc.rect(0, 34, pageWidth, 2.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('EVPluginJaipur Fleet', left, 15);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text('Commercial Fleet Usage Statement & Demo Invoice', left, 22);
  doc.setFontSize(8.5);
  doc.text(`Account: ${accountId}  |  Demo Prototype Statement`, left, 28.5);

  let y = 48;
  doc.setTextColor(37, 44, 41);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(`STATEMENT ${invoice.invoiceNo}`, left, y);

  y += 10;
  doc.setDrawColor(229, 232, 225);
  doc.setFillColor(245, 245, 239);
  doc.roundedRect(left, y, contentWidth, 24, 3, 3, 'FD');

  doc.setTextColor(119, 127, 120);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text('Company', left + 5, y + 6.5);
  doc.text('Billing Period', left + 75, y + 6.5);
  doc.text('Issued Date', left + 135, y + 6.5);

  doc.setTextColor(37, 44, 41);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(companyName, left + 5, y + 13.5);
  doc.text(invoice.periodEn, left + 75, y + 13.5);
  doc.text(invoice.issuedDate, left + 135, y + 13.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(119, 127, 120);
  doc.text(`Demo GSTIN: ${gstin}`, left + 5, y + 20);

  y += 34;
  const drawRow = (label: string, value: string, rowY: number) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(119, 127, 120);
    doc.text(label, left, rowY);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(37, 44, 41);
    doc.text(value, right, rowY, { align: 'right' });
  };

  drawRow('Total Fleet Charging Sessions', `${invoice.totalSessions}`, y);
  y += 8;
  drawRow('Total Energy Consumed', `${invoice.totalEnergyKwh.toFixed(1)} kWh`, y);
  y += 8;
  drawRow('Energy Charges Subtotal', `INR ${invoice.subtotalInr.toFixed(2)}`, y);
  y += 8;
  drawRow('GST (5% illustrative)', `INR ${invoice.gstInr.toFixed(2)}`, y);

  y += 12;
  doc.setFillColor(36, 92, 67);
  doc.roundedRect(left, y, contentWidth, 13, 2.5, 2.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('TOTAL STATEMENT AMOUNT (DEMO)', left + 5, y + 8.3);
  doc.text(`INR ${invoice.totalInr.toFixed(2)}`, right - 5, y + 8.3, { align: 'right' });

  y += 22;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(119, 127, 120);
  doc.text(
    'Note: Illustrative demo fleet statement for prototype demonstration only. Not an actual financial invoice.',
    pageWidth / 2,
    y,
    { align: 'center' }
  );

  doc.save(`EVPluginJaipur-Fleet-${invoice.invoiceNo}.pdf`);
}
