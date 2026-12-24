import React, { useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { createAuthenticatedApiClient } from '../../../../../shared/auth/apiClient';

const apiFetch = createAuthenticatedApiClient(async () => {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token || null;
});

export default function SupportPage() {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    try {
      await apiFetch('/api/customer/support-tickets', {
        method: 'POST',
        body: JSON.stringify({ subject: subject.trim(), message: message.trim() }),
      });
      setSent(true);
      setSubject('');
      setMessage('');
      setTimeout(() => setSent(false), 4000);
    } catch {
      // Keep message on failure
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      <aside className="lg:col-span-5 bg-[#FCFBF9] border border-[rgba(28,25,23,0.09)] rounded-3xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col gap-4">
        <h2 className="font-headline text-headline-sm text-heading">Dedicated Relationship Manager</h2>
        <p className="text-body-sm text-secondary-text">
          Have a question about your wedding coverage, album proofs, or delivery? Reach out directly.
        </p>
        <div className="p-4 rounded-2xl bg-[#F5EFE6]/70 border border-[rgba(28,25,23,0.08)] flex flex-col gap-2">
          <p className="text-title-sm text-heading">Rohan Kapoor</p>
          <p className="text-body-sm text-secondary-text">Senior Client Concierge · Memories 9</p>
          <a
            href="tel:+919810054321"
            className="text-body-sm text-heading tabular-nums hover:text-gold-deep transition-colors w-fit"
          >
            +91 98100 54321
          </a>
          <a
            href="mailto:concierge@memories9.com"
            className="text-body-sm text-heading hover:text-gold-deep transition-colors w-fit"
          >
            concierge@memories9.com
          </a>
        </div>
      </aside>

      <section className="lg:col-span-7 bg-[#FCFBF9] border border-[rgba(28,25,23,0.09)] rounded-3xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col gap-5">
        <h2 className="font-headline text-headline-sm text-heading">Send a Support Message</h2>

        {sent && (
          <div className="px-4 py-3 rounded bg-success-tint border border-success/30 text-on-success-tint text-body-sm flex items-center gap-2">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">check_circle</span>
            <span>Message sent! Rohan Kapoor will reply shortly.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="sup-subject" className="text-label-md text-heading">Subject</label>
            <input
              id="sup-subject"
              type="text"
              placeholder="e.g., Album proof revision for ORD-2026-0841"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/80 border border-[rgba(28,25,23,0.12)] text-body-md text-heading focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none transition-all"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="sup-message" className="text-label-md text-heading">Message</label>
            <textarea
              id="sup-message"
              rows={4}
              placeholder="Describe how we can help..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              className="p-3.5 rounded-xl bg-white/80 border border-[rgba(28,25,23,0.12)] text-body-md text-heading focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none transition-all"
            />
          </div>
          <button
            type="submit"
            className="self-start inline-flex items-center justify-center gap-1.5 min-h-[40px] px-5 py-2 rounded-xl bg-accent text-on-accent border border-accent text-[13px] font-semibold whitespace-nowrap hover:bg-gold-hover hover:text-pure-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent transition-colors duration-state-change cursor-pointer shrink-0"
          >
            Send Message
          </button>
        </form>
      </section>
    </div>
  );
}
