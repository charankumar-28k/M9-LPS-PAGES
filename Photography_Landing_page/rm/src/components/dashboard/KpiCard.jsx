import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  CalendarCheck,
  Clock,
  FileText,
  Inbox,
  PhoneForwarded,
  Sparkles,
  TrendingUp,
} from 'lucide-react';

const ICON_MAP = {
  inbox: Inbox,
  sparkles: Sparkles,
  'phone-forwarded': PhoneForwarded,
  'file-text': FileText,
  'calendar-check': CalendarCheck,
  'trending-up': TrendingUp,
  'arrow-up-right': ArrowUpRight,
  clock: Clock,
};

export default function KpiCard({
  title,
  subtitle,
  value,
  icon,
  cardClass = 'bg-white border-[#E5E7EB]',
  titleClass = 'text-[#252525]',
  subtitleClass = 'text-[#6B7280]',
  valueClass = 'text-[#252525]',
  iconBgClass = 'bg-[#F8F9FA] text-[#64748B]',
  badgeText,
  badgeIcon,
  badgeClass = 'bg-[#F8F9FA] text-[#6B7280]',
  route,
}) {
  const navigate = useNavigate();
  const IconComponent = ICON_MAP[icon] || Inbox;
  const BadgeIconComponent = ICON_MAP[badgeIcon] || ArrowUpRight;

  return (
    <button
      type="button"
      onClick={() => route && navigate(route)}
      className={`text-left rounded-lg border p-gutter-lg shadow-sm hover:-translate-y-1 hover:scale-[1.015] hover:shadow-lg transition-all duration-state-change ease-state-change flex flex-col justify-between gap-gutter-md h-full w-full ${cardClass}`}
    >
      <header className="flex items-start justify-between gap-gutter-md w-full">
        <div>
          <h2 className={`font-title text-[16px] leading-[24px] font-semibold ${titleClass}`}>
            {title}
          </h2>
          <p className={`font-body text-body-sm mt-0.5 ${subtitleClass}`}>{subtitle}</p>
        </div>
        <span
          className={`inline-flex items-center justify-center w-10 h-10 rounded-md shrink-0 ${iconBgClass}`}
        >
          <IconComponent className="w-5 h-5" />
        </span>
      </header>

      <div className="flex items-baseline justify-between gap-gutter-sm w-full">
        <p
          className={`font-title text-headline-lg font-semibold tracking-tight tabular-nums ${valueClass}`}
        >
          {value}
        </p>
        {badgeText && (
          <span
            className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm tabular-nums ${badgeClass}`}
          >
            <BadgeIconComponent className="w-3.5 h-3.5" /> {badgeText}
          </span>
        )}
      </div>
    </button>
  );
}
