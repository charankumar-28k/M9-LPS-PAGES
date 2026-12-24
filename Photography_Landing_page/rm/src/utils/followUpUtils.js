/**
 * Date, time, classification, and contact link helpers for Follow-up Management.
 * Uses the browser's local timezone consistently with no hardcoded current dates.
 */

export function getLocalDateStr(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function offsetDateStr(daysOffset) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return getLocalDateStr(d);
}

export function parseLocalDateTime(dateStr, timeStr = '09:00') {
  if (!dateStr) return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = (timeStr || '00:00').split(':').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d, Number.isNaN(hh) ? 0 : hh, Number.isNaN(mm) ? 0 : mm, 0, 0);
}

/**
 * Classifies a follow-up into:
 * 'completed' | 'cancelled' | 'overdue' | 'today' | 'upcoming'
 */
export function classifyFollowUp(item, now = new Date()) {
  if (item.status === 'Completed') return 'completed';
  if (item.status === 'Cancelled') return 'cancelled';

  const todayStr = getLocalDateStr(now);
  if (!item.scheduledDate) return 'upcoming';

  if (item.scheduledDate < todayStr) {
    return 'overdue';
  }

  if (item.scheduledDate === todayStr) {
    // Auto-created quotation-approval follow-ups for future events stay in Today's Follow-ups
    if (
      item.eventDateIso &&
      item.eventDateIso > todayStr &&
      String(item.note || '').includes('Proceed with advance payment verification')
    ) {
      return 'today';
    }
    const scheduledDt = parseLocalDateTime(item.scheduledDate, item.scheduledTime);
    if (scheduledDt && scheduledDt.getTime() < now.getTime()) {
      return 'overdue';
    }
    return 'today';
  }

  return 'upcoming';
}

export function getOverdueDurationLabel(dateStr, timeStr, now = new Date()) {
  const scheduled = parseLocalDateTime(dateStr, timeStr);
  if (!scheduled) return 'Overdue';
  const diffMs = Math.max(0, now.getTime() - scheduled.getTime());
  const totalMinutes = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const mins = totalMinutes % 60;

  if (days > 0) {
    return hours > 0 ? `${days}d ${hours}h overdue` : `${days}d overdue`;
  }
  if (hours > 0) {
    return mins > 0 ? `${hours}h ${mins}m overdue` : `${hours}h overdue`;
  }
  return `${Math.max(1, mins)}m overdue`;
}

export function formatTime12h(time24) {
  if (!time24 || !time24.includes(':')) return time24 || '';
  const [hhRaw, mmRaw] = time24.split(':');
  const hh = Number(hhRaw);
  const mm = mmRaw.padStart(2, '0');
  if (Number.isNaN(hh)) return time24;
  const period = hh >= 12 ? 'PM' : 'AM';
  const hour12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${String(hour12).padStart(2, '0')}:${mm} ${period}`;
}

export function formatDateDisplay(dateStr) {
  const dt = parseLocalDateTime(dateStr, '00:00');
  if (!dt) return dateStr || '';
  return dt.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function compareDateTimeAsc(a, b) {
  const aKey = `${a.scheduledDate || ''}T${a.scheduledTime || '00:00'}`;
  const bKey = `${b.scheduledDate || ''}T${b.scheduledTime || '00:00'}`;
  return aKey.localeCompare(bKey);
}

export function compareCompletedDesc(a, b) {
  const aKey = a.completedAtIso || `${a.completedDate || ''}T${a.completedTime || '00:00'}`;
  const bKey = b.completedAtIso || `${b.completedDate || ''}T${b.completedTime || '00:00'}`;
  return bKey.localeCompare(aKey);
}

export function sanitizePhoneForTel(phone) {
  return (phone || '').replace(/[^\d+]/g, '');
}

export function sanitizePhoneForWhatsApp(phone) {
  return (phone || '').replace(/\D/g, '');
}

export function buildTelHref(phone) {
  const cleaned = sanitizePhoneForTel(phone);
  return cleaned ? `tel:${cleaned}` : 'tel:';
}

export function buildWhatsAppHref(phone, customer, enquiryId) {
  const digits = sanitizePhoneForWhatsApp(phone);
  const text = encodeURIComponent(
    `Hello ${customer}, following up from Memories 9 Studio regarding your enquiry ${enquiryId}.`
  );
  return digits ? `https://wa.me/${digits}?text=${text}` : `https://wa.me/?text=${text}`;
}

export function buildMailtoHref(email, customer, enquiryId) {
  const subject = encodeURIComponent(`Memories 9 Studio — Follow-up on ${enquiryId}`);
  const body = encodeURIComponent(
    `Hi ${customer},\n\nFollowing up regarding your photography enquiry (${enquiryId}) with Memories 9.\n\nWarm regards,\nMemories 9 Studio`
  );
  return `mailto:${email || ''}?subject=${subject}&body=${body}`;
}
