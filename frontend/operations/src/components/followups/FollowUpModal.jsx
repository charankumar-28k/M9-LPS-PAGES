import { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EVENT_TYPES } from '../../data/dashboardData';
import { getLocalDateStr } from '../../utils/followUpUtils';

const CHANNELS = ['Phone Call', 'WhatsApp', 'Email', 'Meeting'];
const PRIORITIES = ['High', 'Medium', 'Low'];

export default function FollowUpModal({
  isOpen,
  mode = 'create', // 'create' | 'edit' | 'reschedule'
  initialItem = null,
  onClose,
}) {
  const { customers, enquiries, addFollowUp, updateFollowUp, profile } = useApp();

  const [customerId, setCustomerId] = useState('');
  const [enquiryId, setEnquiryId] = useState('');
  const [channel, setChannel] = useState('Phone Call');
  const [eventType, setEventType] = useState('Marriage');
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('11:00');
  const [priority, setPriority] = useState('Medium');
  const [note, setNote] = useState('');
  const [reminderNotification, setReminderNotification] = useState(true);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    if (initialItem && (mode === 'edit' || mode === 'reschedule' || mode === 'create')) {
      setCustomerId(initialItem.customerId || customers[0]?.id || '');
      setEnquiryId(initialItem.enquiryId || enquiries[0]?.id || '');
      setChannel(initialItem.channel || 'Phone Call');
      setEventType(initialItem.eventType || 'Marriage');
      setScheduledDate(initialItem.scheduledDate || getLocalDateStr());
      setScheduledTime(initialItem.scheduledTime || '11:00');
      setPriority(initialItem.priority || 'Medium');
      setNote(initialItem.note || '');
      setReminderNotification(initialItem.reminderNotification ?? true);
    } else {
      const firstCust = customers[0];
      const firstEnq = firstCust
        ? enquiries.find((e) => e.customer === firstCust.name) || enquiries[0]
        : enquiries[0];
      setCustomerId(firstCust?.id || '');
      setEnquiryId(firstEnq?.id || '');
      setChannel('Phone Call');
      setEventType('Marriage');
      setScheduledDate(getLocalDateStr());
      setScheduledTime('11:00');
      setPriority('Medium');
      setNote('');
      setReminderNotification(true);
    }
  }, [isOpen, mode, initialItem, customers, enquiries]);

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === customerId),
    [customers, customerId]
  );

  const matchingEnquiries = useMemo(() => {
    if (!selectedCustomer) return enquiries;
    const filtered = enquiries.filter((e) => e.customer === selectedCustomer.name);
    return filtered.length > 0 ? filtered : enquiries;
  }, [enquiries, selectedCustomer]);

  if (!isOpen) return null;

  const isRescheduleOnly = mode === 'reschedule';

  const handleCustomerChange = (nextCustomerId) => {
    setCustomerId(nextCustomerId);
    const cust = customers.find((c) => c.id === nextCustomerId);
    if (cust) {
      const firstMatch = enquiries.find((e) => e.customer === cust.name);
      if (firstMatch) setEnquiryId(firstMatch.id);
    }
    setErrors((prev) => ({ ...prev, customerId: '' }));
  };

  const validate = () => {
    const next = {};
    if (!isRescheduleOnly) {
      if (!customerId && !initialItem?.customer) next.customerId = 'Customer is required.';
      if (!enquiryId) next.enquiryId = 'Related enquiry is required.';
      if (!channel) next.channel = 'Follow-up type is required.';
      if (!note.trim()) next.note = 'Follow-up description is required.';
    }
    if (!scheduledDate) next.scheduledDate = 'Follow-up date is required.';
    if (!scheduledTime) next.scheduledTime = 'Follow-up time is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (mode === 'create') {
      const cust = selectedCustomer || {};
      const enq = enquiries.find((item) => item.id === enquiryId) || {};
      addFollowUp({
        customerId: cust.id || `CUST-${Date.now()}`,
        customer: cust.name || enq.customer || 'Customer',
        phone: cust.phone || enq.phone || '',
        email: cust.email || enq.email || '',
        enquiryId,
        rmId: 'RM-01',
        rmName: profile.name,
        channel,
        eventType,
        scheduledDate,
        scheduledTime,
        priority,
        note,
        reminderNotification,
      });
    } else if (initialItem) {
      const cust = selectedCustomer;
      const enq = enquiries.find((item) => item.id === enquiryId);
      updateFollowUp(initialItem.id, {
        ...(isRescheduleOnly
          ? {}
          : {
              customerId: cust?.id || initialItem.customerId,
              customer: cust?.name || initialItem.customer,
              phone: cust?.phone || initialItem.phone,
              email: cust?.email || initialItem.email,
              enquiryId: enq?.id || enquiryId,
              channel,
              eventType,
              priority,
              note: note.trim(),
              reminderNotification,
            }),
        scheduledDate,
        scheduledTime,
      });
    }

    onClose();
  };

  const modalTitle =
    mode === 'reschedule'
      ? 'Reschedule Follow-up'
      : mode === 'edit'
      ? 'Edit Follow-up'
      : 'Schedule New Follow-up';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-dark-brown/45 p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="followup-modal-title"
    >
      <div className="bg-light-surface-container rounded-lg border border-light-outline shadow-xl w-full max-w-lg overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-gutter-lg py-gutter-md border-b border-light-outline bg-light-surface-container-high">
          <h2 id="followup-modal-title" className="font-headline text-headline-sm text-light-on-surface">
            {modalTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-gutter-xs rounded-full text-light-on-surface-variant hover:bg-champagne-gold-tint"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-gutter-lg flex flex-col gap-gutter-md overflow-y-auto" noValidate>
          {isRescheduleOnly && initialItem && (
            <div className="p-gutter-sm rounded-md bg-light-surface-container-high border border-light-outline text-body-sm">
              <span className="font-title text-title-md text-light-on-surface block">
                {initialItem.customer}
              </span>
              <span className="text-light-on-surface-variant">
                {initialItem.enquiryId} · {initialItem.channel}
              </span>
            </div>
          )}

          {!isRescheduleOnly && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div>
                <label className="block font-label text-label-md text-light-on-surface mb-1">
                  Select Customer *
                </label>
                <select
                  value={customerId}
                  onChange={(e) => handleCustomerChange(e.target.value)}
                  className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
                >
                  <option value="">Choose customer...</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                {errors.customerId && (
                  <span className="font-body text-body-sm text-danger mt-0.5 block">
                    {errors.customerId}
                  </span>
                )}
              </div>

              <div>
                <label className="block font-label text-label-md text-light-on-surface mb-1">
                  Select Related Enquiry *
                </label>
                <select
                  value={enquiryId}
                  onChange={(e) => {
                    setEnquiryId(e.target.value);
                    setErrors((prev) => ({ ...prev, enquiryId: '' }));
                  }}
                  className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
                >
                  <option value="">Choose enquiry...</option>
                  {matchingEnquiries.map((enq) => (
                    <option key={enq.id} value={enq.id}>
                      {enq.id} — {enq.category}
                    </option>
                  ))}
                </select>
                {errors.enquiryId && (
                  <span className="font-body text-body-sm text-danger mt-0.5 block">
                    {errors.enquiryId}
                  </span>
                )}
              </div>

              <div>
                <label className="block font-label text-label-md text-light-on-surface mb-1">
                  Event Type *
                </label>
                <select
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
                >
                  {EVENT_TYPES.map((evt) => (
                    <option key={evt} value={evt}>
                      {evt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-label text-label-md text-light-on-surface mb-1">
                  Follow-up Mode *
                </label>
                <select
                  value={channel}
                  onChange={(e) => {
                    setChannel(e.target.value);
                    setErrors((prev) => ({ ...prev, channel: '' }));
                  }}
                  className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
                >
                  {CHANNELS.map((ch) => (
                    <option key={ch} value={ch}>
                      {ch}
                    </option>
                  ))}
                </select>
                {errors.channel && (
                  <span className="font-body text-body-sm text-danger mt-0.5 block">
                    {errors.channel}
                  </span>
                )}
              </div>

              <div>
                <label className="block font-label text-label-md text-light-on-surface mb-1">
                  Priority
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div>
              <label className="block font-label text-label-md text-light-on-surface mb-1">
                Follow-up Date *
              </label>
              <input
                type="date"
                value={scheduledDate}
                onChange={(e) => {
                  setScheduledDate(e.target.value);
                  setErrors((prev) => ({ ...prev, scheduledDate: '' }));
                }}
                className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
              />
              {errors.scheduledDate && (
                <span className="font-body text-body-sm text-danger mt-0.5 block">
                  {errors.scheduledDate}
                </span>
              )}
            </div>

            <div>
              <label className="block font-label text-label-md text-light-on-surface mb-1">
                Follow-up Time *
              </label>
              <input
                type="time"
                value={scheduledTime}
                onChange={(e) => {
                  setScheduledTime(e.target.value);
                  setErrors((prev) => ({ ...prev, scheduledTime: '' }));
                }}
                className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
              />
              {errors.scheduledTime && (
                <span className="font-body text-body-sm text-danger mt-0.5 block">
                  {errors.scheduledTime}
                </span>
              )}
            </div>
          </div>

          {!isRescheduleOnly && (
            <>
              <div>
                <label className="block font-label text-label-md text-light-on-surface mb-1">
                  Follow-up Description *
                </label>
                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => {
                    setNote(e.target.value);
                    setErrors((prev) => ({ ...prev, note: '' }));
                  }}
                  placeholder="Describe what needs to be discussed or shared with the client..."
                  className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
                />
                {errors.note && (
                  <span className="font-body text-body-sm text-danger mt-0.5 block">
                    {errors.note}
                  </span>
                )}
              </div>

              <label className="inline-flex items-center gap-gutter-sm cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={reminderNotification}
                  onChange={(e) => setReminderNotification(e.target.checked)}
                  className="rounded text-champagne-gold focus:ring-champagne-gold"
                />
                <span className="font-body text-body-sm text-light-on-surface">
                  Enable reminder notification before scheduled time
                </span>
              </label>
            </>
          )}

          <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-md py-gutter-xs rounded-full border border-light-outline-variant font-label text-label-md text-light-on-surface hover:bg-champagne-gold-tint"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-gutter-lg py-gutter-xs rounded-full bg-champagne-gold text-light-on-primary font-label text-label-md font-semibold hover:bg-champagne-gold-hover"
            >
              {isRescheduleOnly ? 'Save New Schedule' : 'Save Follow-up'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
