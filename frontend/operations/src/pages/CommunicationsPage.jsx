import { useState } from 'react';
import { Mail, MessageSquare, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';

const CHANNEL_ICON = {
  Email: Mail,
  WhatsApp: MessageSquare,
  'Phone Call': Phone,
};

export default function CommunicationsPage() {
  const { communications, enquiries, customers, logCommunication } = useApp();
  const [selectedEnquiryId, setSelectedEnquiryId] = useState('');
  const [customer, setCustomer] = useState('');
  const [channel, setChannel] = useState('Phone Call');
  const [summary, setSummary] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSelectCustomer = (val) => {
    setSelectedEnquiryId(val);
    const matchedEnq = enquiries.find((e) => e.dbId === val || e.id === val);
    if (matchedEnq) {
      setCustomer(matchedEnq.customer || '');
    }
  };

  const handleLog = async (e) => {
    e.preventDefault();
    if (!customer.trim() || !summary.trim() || saving) return;
    setSaving(true);
    const matchedEnq =
      enquiries.find((enq) => enq.dbId === selectedEnquiryId || enq.id === selectedEnquiryId) ||
      enquiries.find((enq) => (enq.customer || '').toLowerCase() === customer.trim().toLowerCase());
    const matchedCust = customers.find(
      (c) => (c.name || '').toLowerCase() === customer.trim().toLowerCase()
    );
    const res = await logCommunication({
      customer: customer.trim(),
      customerId: matchedEnq?.customerId || matchedCust?.customerId || matchedCust?.id,
      enquiryId: matchedEnq?.id || 'Manual Log',
      enquiryDbId: matchedEnq?.dbId,
      channel,
      summary: summary.trim(),
    });
    setSaving(false);
    if (res?.ok !== false) {
      setSelectedEnquiryId('');
      setCustomer('');
      setSummary('');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      <div className="lg:col-span-8 bg-light-surface-container rounded-lg border border-light-outline divide-y divide-light-outline shadow-sm">
        {communications.length === 0 ? (
          <div className="p-gutter-lg text-center text-body-sm text-light-on-surface-variant">
            No communication logs recorded yet. Log an interaction on the right to save it to the database.
          </div>
        ) : (
          communications.map((entry) => {
            const Icon = CHANNEL_ICON[entry.channel] || MessageSquare;
            return (
              <div key={entry.id} className="p-gutter-lg flex items-start gap-gutter-md">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-champagne-gold-tint text-champagne-gold-deep shrink-0">
                  <Icon className="w-5 h-5" />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
                    <h2 className="font-title text-title-md text-light-on-surface">
                      {entry.customer}
                    </h2>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {entry.timestamp}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-champagne-gold-deep mt-0.5">
                    {entry.channel} · {entry.enquiryId}
                  </p>
                  <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                    {entry.summary}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      <form
        onSubmit={handleLog}
        className="lg:col-span-4 bg-light-surface-container rounded-lg border border-light-outline p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
      >
        <h2 className="font-headline text-headline-sm text-light-on-surface">
          Log Interaction
        </h2>
        {enquiries.length > 0 && (
          <div>
            <label className="block font-label text-label-md mb-1">Select Assigned Enquiry</label>
            <select
              value={selectedEnquiryId}
              onChange={(e) => handleSelectCustomer(e.target.value)}
              className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
            >
              <option value="">-- Choose Customer / Enquiry --</option>
              {enquiries.map((enq) => (
                <option key={enq.dbId || enq.id} value={enq.dbId || enq.id}>
                  {enq.customer} ({enq.id})
                </option>
              ))}
            </select>
          </div>
        )}
        <div>
          <label className="block font-label text-label-md mb-1">Customer Name</label>
          <input
            type="text"
            required
            value={customer}
            onChange={(e) => setCustomer(e.target.value)}
            placeholder="e.g. Sneha Kulkarni"
            className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
          />
        </div>
        <div>
          <label className="block font-label text-label-md mb-1">Channel</label>
          <select
            value={channel}
            onChange={(e) => setChannel(e.target.value)}
            className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
          >
            <option>Phone Call</option>
            <option>WhatsApp</option>
            <option>Email</option>
          </select>
        </div>
        <div>
          <label className="block font-label text-label-md mb-1">Summary</label>
          <textarea
            rows={3}
            required
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Key discussion points..."
            className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="w-full py-gutter-sm rounded-full bg-champagne-gold text-light-on-primary font-label text-label-md font-semibold hover:bg-champagne-gold-hover disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Log'}
        </button>
      </form>
    </div>
  );
}
