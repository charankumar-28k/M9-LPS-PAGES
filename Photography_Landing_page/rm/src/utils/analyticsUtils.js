import { parseInrAmount } from './customerUtils';
import { computePaymentSummary } from './verificationUtils';
import { classifyFollowUp, getLocalDateStr, offsetDateStr } from './followUpUtils';

/**
 * Parses loose date strings (YYYY-MM-DD or "DD MMM YYYY" or "DD MMM YYYY · HH:MM AM") into YYYY-MM-DD.
 */
export function normalizeToIsoDate(val) {
  if (!val) return '';
  const str = String(val).split('·')[0].trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const parsed = new Date(str);
  if (Number.isNaN(parsed.getTime())) return '';
  return getLocalDateStr(parsed);
}

export function getDateRangeBounds(rangeKey, customStart, customEnd) {
  const today = getLocalDateStr();
  const now = new Date();
  switch (rangeKey) {
    case 'today':
      return { start: today, end: today, label: `Today (${today})` };
    case 'week':
      return {
        start: offsetDateStr(-6),
        end: today,
        label: `This Week (${offsetDateStr(-6)} to ${today})`,
      };
    case 'month': {
      const start = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
      return { start, end: today, label: `This Month (${start} to ${today})` };
    }
    case '3months':
      return {
        start: offsetDateStr(-90),
        end: today,
        label: `Last 3 Months (${offsetDateStr(-90)} to ${today})`,
      };
    case 'year': {
      const start = `${now.getFullYear()}-01-01`;
      return { start, end: `${now.getFullYear()}-12-31`, label: `This Year (${now.getFullYear()})` };
    }
    case 'custom':
      return {
        start: customStart || '2020-01-01',
        end: customEnd || '2099-12-31',
        label: `Custom (${customStart || 'Start'} to ${customEnd || 'End'})`,
      };
    case 'all':
    default:
      return { start: '2020-01-01', end: '2099-12-31', label: 'All Time' };
  }
}

export function isIsoInRange(iso, bounds) {
  if (!iso) return true;
  if (bounds.start && iso < bounds.start) return false;
  if (bounds.end && iso > bounds.end) return false;
  return true;
}

export function getMonthLabel(iso) {
  if (!iso || iso.length < 7) return 'Unknown';
  const [y, m] = iso.slice(0, 7).split('-');
  const dt = new Date(Number(y), Number(m) - 1, 1);
  if (Number.isNaN(dt.getTime())) return 'Unknown';
  return dt.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
}

export function computeVerifiedBookingFinancials(booking, verification, progressRecord) {
  const paySummary = verification?.payment ? computePaymentSummary(verification.payment) : null;
  const totalPackage =
    Number(progressRecord?.totalPackageAmount) ||
    Number(paySummary?.total) ||
    parseInrAmount(booking?.bookingAmount);

  const hasTxns = Array.isArray(verification?.payment?.transactions) && verification.payment.transactions.length > 0;
  const verifiedFromTxns = Number(paySummary?.verifiedAmount || 0);

  const advanceReceived = hasTxns
    ? verifiedFromTxns
    : Number(progressRecord?.advanceAmount) ||
      (booking?.status === 'Confirmed' || booking?.status === 'Completed' || booking?.status === 'In Progress'
        ? parseInrAmount(booking?.advancePaid)
        : 0);

  const additionalReceived = hasTxns
    ? 0
    : (progressRecord?.additionalPayments || [])
        .filter((p) => p.verified)
        .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  const isCompleted =
    booking?.status === 'Completed' ||
    Boolean(progressRecord?.stages?.delivered?.completed);

  const rawReceived = advanceReceived + additionalReceived;
  const totalReceived = isCompleted && totalPackage > 0
    ? totalPackage
    : totalPackage > 0
      ? Math.min(totalPackage, rawReceived)
      : rawReceived;
  const remainingBalance = Math.max(0, totalPackage - totalReceived);

  let paymentStatus = 'Payment Pending';
  if (totalPackage > 0 && remainingBalance === 0) {
    paymentStatus = 'Fully Paid';
  } else if (additionalReceived > 0) {
    paymentStatus = 'Partially Paid';
  } else if (advanceReceived > 0) {
    paymentStatus = 'Advance Paid';
  }

  return {
    totalPackage,
    advanceReceived,
    additionalReceived,
    totalReceived,
    remainingBalance,
    paymentStatus,
  };
}

/**
 * Exports analytics summary and detailed rows as CSV.
 */
export function exportAnalyticsCsv({ dateLabel, kpis, enquiries, bookings, pendingPayments }) {
  const lines = [
    ['Memories 9 Photography Studio CRM — Reports & Analytics'],
    ['Date Range', dateLabel],
    ['Generated At', new Date().toLocaleString('en-IN')],
    [],
    ['KPI Summary'],
    ['Metric', 'Value'],
    ...kpis.map((k) => [k.title, k.value]),
    [],
    ['Recent Enquiries'],
    ['Enquiry ID', 'Customer', 'Category', 'Enquiry Date', 'Assigned Manager', 'Status'],
    ...enquiries.map((e) => [
      e.id,
      e.customer,
      e.category,
      e.receivedDate || '',
      e.assignedTo || '',
      e.status,
    ]),
    [],
    ['Confirmed / Completed Bookings'],
    ['Booking ID', 'Customer', 'Event Date', 'Package Amount', 'Payment Received', 'Remaining Balance'],
    ...bookings.map((b) => [
      b.id,
      b.customer,
      b.date,
      b._fin.totalPackage,
      b._fin.totalReceived,
      b._fin.remainingBalance,
    ]),
    [],
    ['Pending Payments'],
    ['Customer', 'Booking ID', 'Total Amount', 'Amount Paid', 'Remaining Balance', 'Payment Status'],
    ...pendingPayments.map((p) => [
      p.customer,
      p.id,
      p._fin.totalPackage,
      p._fin.totalReceived,
      p._fin.remainingBalance,
      p._fin.paymentStatus,
    ]),
  ];

  const csvContent = lines
    .map((row) =>
      row
        .map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`)
        .join(',')
    )
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `memories9-analytics-${getLocalDateStr()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Exports analytics as an Excel-compatible .xls spreadsheet.
 */
export function exportAnalyticsExcel({ dateLabel, kpis, enquiries, bookings, pendingPayments }) {
  const esc = (v) =>
    String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const html = `<!doctype html>
<html><head><meta charset="utf-8" /></head><body>
  <h2>Memories 9 Photography Studio CRM — Business Intelligence Report</h2>
  <p><strong>Date Range:</strong> ${esc(dateLabel)} | <strong>Generated:</strong> ${esc(new Date().toLocaleString('en-IN'))}</p>
  <h3>KPI Overview</h3>
  <table border="1" cellspacing="0" cellpadding="6">
    <tr><th>Metric</th><th>Value</th><th>Subtitle</th></tr>
    ${kpis.map((k) => `<tr><td>${esc(k.title)}</td><td>${esc(k.value)}</td><td>${esc(k.subtitle)}</td></tr>`).join('')}
  </table>
  <h3>Recent Enquiries</h3>
  <table border="1" cellspacing="0" cellpadding="6">
    <tr><th>Enquiry ID</th><th>Customer</th><th>Event Category</th><th>Enquiry Date</th><th>Assigned Manager</th><th>Status</th></tr>
    ${enquiries.map((e) => `<tr><td>${esc(e.id)}</td><td>${esc(e.customer)}</td><td>${esc(e.category)}</td><td>${esc(e.receivedDate)}</td><td>${esc(e.assignedTo)}</td><td>${esc(e.status)}</td></tr>`).join('')}
  </table>
  <h3>Confirmed Bookings</h3>
  <table border="1" cellspacing="0" cellpadding="6">
    <tr><th>Booking ID</th><th>Customer</th><th>Event Date</th><th>Package Amount</th><th>Payment Received</th><th>Remaining Balance</th></tr>
    ${bookings.map((b) => `<tr><td>${esc(b.id)}</td><td>${esc(b.customer)}</td><td>${esc(b.date)}</td><td>${b._fin.totalPackage}</td><td>${b._fin.totalReceived}</td><td>${b._fin.remainingBalance}</td></tr>`).join('')}
  </table>
  <h3>Pending Payments</h3>
  <table border="1" cellspacing="0" cellpadding="6">
    <tr><th>Customer</th><th>Booking ID</th><th>Total Amount</th><th>Amount Paid</th><th>Remaining Balance</th><th>Status</th></tr>
    ${pendingPayments.map((p) => `<tr><td>${esc(p.customer)}</td><td>${esc(p.id)}</td><td>${p._fin.totalPackage}</td><td>${p._fin.totalReceived}</td><td>${p._fin.remainingBalance}</td><td>${esc(p._fin.paymentStatus)}</td></tr>`).join('')}
  </table>
</body></html>`;

  const blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `memories9-analytics-${getLocalDateStr()}.xls`;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Opens a branded Memories 9 printable PDF report.
 */
export function downloadAnalyticsPdf({ dateLabel, kpis, categories, bookings, pendingPayments }) {
  const esc = (v) =>
    String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Memories 9 — Reports & Analytics</title>
  <style>
    body { font-family: Inter, Arial, sans-serif; color: #292929; padding: 32px; max-width: 960px; margin: 0 auto; }
    .hdr { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #E8E0D2; padding-bottom: 14px; margin-bottom: 22px; }
    .brand { font-size: 22px; font-weight: 700; color: #292929; }
    .sub { font-size: 12px; color: #777777; margin-top: 3px; }
    .gold { color: #C5A46D; font-weight: 600; font-size: 12px; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 22px; }
    .card { border: 1px solid #E8E0D2; border-radius: 10px; padding: 12px; background: #FFFFFF; }
    .card-t { font-size: 11px; color: #777777; text-transform: uppercase; }
    .card-v { font-size: 20px; font-weight: 700; margin-top: 4px; }
    h3 { font-size: 14px; margin: 20px 0 8px; border-left: 3px solid #C5A46D; padding-left: 8px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 16px; }
    th, td { border: 1px solid #E8E0D2; padding: 7px 9px; text-align: left; }
    th { background: #FAF8F4; font-weight: 600; }
    @media print { body { padding: 16px; } }
  </style>
</head>
<body>
  <div class="hdr">
    <div>
      <div class="brand">Memories 9 Photography Studio</div>
      <div class="sub">Reports &amp; Business Intelligence Summary</div>
    </div>
    <div style="text-align:right">
      <div class="gold">${esc(dateLabel)}</div>
      <div class="sub">Generated ${esc(new Date().toLocaleString('en-IN'))}</div>
    </div>
  </div>
  <div class="grid">
    ${kpis.map((k) => `<div class="card"><div class="card-t">${esc(k.title)}</div><div class="card-v">${esc(k.value)}</div><div class="sub">${esc(k.subtitle)}</div></div>`).join('')}
  </div>
  <h3>Top Performing Categories</h3>
  <table>
    <tr><th>Event Category</th><th>Total Enquiries</th><th>Confirmed Bookings</th><th>Verified Revenue</th><th>Conversion %</th></tr>
    ${categories.map((c) => `<tr><td>${esc(c.name)}</td><td>${c.enquiries}</td><td>${c.bookings}</td><td>₹${c.revenue.toLocaleString('en-IN')}</td><td>${c.conversion}%</td></tr>`).join('')}
  </table>
  <h3>Confirmed &amp; Completed Bookings</h3>
  <table>
    <tr><th>Booking ID</th><th>Customer</th><th>Event Date</th><th>Package</th><th>Verified Received</th><th>Remaining</th></tr>
    ${bookings.map((b) => `<tr><td>${esc(b.id)}</td><td>${esc(b.customer)}</td><td>${esc(b.date)}</td><td>₹${b._fin.totalPackage.toLocaleString('en-IN')}</td><td>₹${b._fin.totalReceived.toLocaleString('en-IN')}</td><td>₹${b._fin.remainingBalance.toLocaleString('en-IN')}</td></tr>`).join('')}
  </table>
  <h3>Pending Payments</h3>
  <table>
    <tr><th>Customer</th><th>Booking ID</th><th>Total</th><th>Paid</th><th>Remaining</th><th>Status</th></tr>
    ${pendingPayments.map((p) => `<tr><td>${esc(p.customer)}</td><td>${esc(p.id)}</td><td>₹${p._fin.totalPackage.toLocaleString('en-IN')}</td><td>₹${p._fin.totalReceived.toLocaleString('en-IN')}</td><td>₹${p._fin.remainingBalance.toLocaleString('en-IN')}</td><td>${esc(p._fin.paymentStatus)}</td></tr>`).join('')}
  </table>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=1024,height=760');
  if (win) {
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 300);
  }
}

export { classifyFollowUp };
