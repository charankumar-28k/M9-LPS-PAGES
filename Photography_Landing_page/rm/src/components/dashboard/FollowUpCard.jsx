import { Link } from 'react-router-dom';
import { Bell, Phone } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function FollowUpCard({ followUp, reminders = [] }) {
  const { logCommunication } = useApp();

  const handleCallCustomer = () => {
    logCommunication({
      customer: followUp.customer,
      enquiryId: followUp.enquiryId,
      channel: 'Phone Call',
      summary: `Outbound follow-up call placed regarding ${followUp.enquiryId}.`,
    });
  };

  const timeBadge = followUp.dueTime || followUp.time || 'Scheduled';
  const deadlineLabel = followUp.deadlineLabel || '';
  const extraReminders = reminders.slice(1, 4);

  return (
    <article className="bg-light-surface-container rounded-lg border border-light-outline p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
      <header className="flex items-start justify-between gap-gutter-sm">
        <div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <Bell className="w-4 h-4 text-champagne-gold-deep" />
            <h2 className="font-title text-title-lg text-light-on-surface">
              Follow-up Reminder
            </h2>
            {deadlineLabel && (
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                  deadlineLabel === 'Overdue'
                    ? 'bg-[#FCE4E4] text-[#C45151]'
                    : deadlineLabel === 'Due Today'
                    ? 'bg-[#FFF3D8] text-[#956716]'
                    : 'bg-[#E8F0FE] text-[#1D5FBF]'
                }`}
              >
                {deadlineLabel}
              </span>
            )}
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
            {followUp.customer} · {followUp.enquiryId}
          </p>
        </div>
        <span className="px-gutter-sm py-gutter-xs rounded-full bg-warning-tint text-on-warning-tint font-label text-label-sm shrink-0">
          {timeBadge}
        </span>
      </header>

      <p className="font-body text-body-md text-light-on-surface-variant">{followUp.note}</p>

      {extraReminders.length > 0 && (
        <div className="rounded-md bg-[#FAF9F6] border border-[#EAE5DC] p-2.5 flex flex-col gap-1.5">
          <span className="text-[11px] font-semibold text-[#888888] uppercase tracking-wider">
            Upcoming Reminders ({reminders.length})
          </span>
          {extraReminders.map((rem) => (
            <div
              key={rem.id}
              className="flex items-center justify-between gap-2 text-[12px] text-[#292929]"
            >
              <span className="truncate font-medium">
                {rem.customer} · {rem.channel}
              </span>
              <span className="text-[#888888] shrink-0 tabular-nums">
                {rem.deadlineLabel ? `${rem.deadlineLabel} · ` : ''}
                {rem.dueTime}
              </span>
            </div>
          ))}
        </div>
      )}

      <footer className="flex flex-wrap items-center gap-gutter-sm pt-gutter-sm border-t border-light-outline">
        <button
          type="button"
          onClick={handleCallCustomer}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-champagne-gold text-light-on-primary font-label text-label-md hover:bg-champagne-gold-hover transition-colors duration-state-change"
        >
          <Phone aria-hidden="true" className="w-4 h-4" />
          <span>Call Customer</span>
        </button>
        <Link
          to={`/enquiries/${followUp.enquiryId}`}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-champagne-gold-tint transition-colors duration-state-change"
        >
          <span>View Brief</span>
        </Link>
        <Link
          to="/tasks"
          className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full text-champagne-gold-deep font-label text-label-sm hover:underline ml-auto"
        >
          All Reminders
        </Link>
      </footer>
    </article>
  );
}
