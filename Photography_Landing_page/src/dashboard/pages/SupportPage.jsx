import React, { useState } from 'react';

export default function SupportPage() {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    setSent(true);
    setSubject('');
    setMessage('');
    setTimeout(() => setSent(false), 4000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      <aside className="lg:col-span-5 bg-surface border border-border-beige rounded-md p-6 flex flex-col gap-4">
        <h2 className="font-headline text-headline-sm text-heading">Dedicated Relationship Manager</h2>
        <p className="text-body-sm text-secondary-text">
          Have a question about your wedding coverage, album proofs, or delivery? Reach out directly.
        </p>
        <div className="p-4 rounded bg-sidebar-bg border border-border-beige flex flex-col gap-2">
          <p className="text-title-sm text-heading">Rohan Kapoor</p>
          <p className="text-body-sm text-secondary-text">Senior Client Concierge · Memories 9</p>
          <p className="text-body-sm text-heading tabular-nums">+91 98100 54321</p>
          <p className="text-body-sm text-heading">concierge@memories9.com</p>
        </div>
      </aside>

      <section className="lg:col-span-7 bg-surface border border-border-beige rounded-md p-6 flex flex-col gap-5">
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
              className="min-h-[44px] px-3.5 py-2 rounded bg-surface border border-border-beige text-body-md text-heading focus:border-accent focus:outline-none"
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
              className="p-3.5 rounded bg-surface border border-border-beige text-body-md text-heading focus:border-accent focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="self-start px-6 py-2.5 rounded bg-accent text-on-accent font-semibold text-label-lg hover:bg-warning-tint transition-colors cursor-pointer"
          >
            Send Message
          </button>
        </form>
      </section>
    </div>
  );
}
