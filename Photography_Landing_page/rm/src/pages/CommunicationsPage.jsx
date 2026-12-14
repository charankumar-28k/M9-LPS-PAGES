import { useState } from 'react';
import { Mail, MessageSquare, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';

const CHANNEL_ICON = {
  Email: Mail,
  WhatsApp: MessageSquare,
  'Phone Call': Phone,
};

export default function CommunicationsPage() {
  const { communications, logCommunication } = useApp();
  const [customer, setCustomer] = useState('');
  const [channel, setChannel] = useState('Phone Call');
  const [summary, setSummary] = useState('');

  const handleLog = (e) => {
    e.preventDefault();
    if (!customer.trim() || !summary.trim()) return;
    logCommunication({
      customer: customer.trim(),
      enquiryId: 'Manual Log',
      channel,
      summary: summary.trim(),
    });
    setCustomer('');
    setSummary('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      <div className="lg:col-span-8 bg-light-surface-container rounded-lg border border-light-outline divide-y divide-light-outline shadow-sm">
        {communications.map((entry) => {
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
        })}
      </div>

      <form
        onSubmit={handleLog}
        className="lg:col-span-4 bg-light-surface-container rounded-lg border border-light-outline p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
      >
        <h2 className="font-headline text-headline-sm text-light-on-surface">
          Log Interaction
        </h2>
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
          className="w-full py-gutter-sm rounded-full bg-champagne-gold text-light-on-primary font-label text-label-md font-semibold hover:bg-champagne-gold-hover"
        >
          Save Log
        </button>
      </form>
    </div>
  );
}
