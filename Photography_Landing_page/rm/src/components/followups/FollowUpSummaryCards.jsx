import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Clock,
  ListChecks,
} from 'lucide-react';

export default function FollowUpSummaryCards({ counts, onSelectCategory }) {
  const cards = [
    {
      id: 'today',
      label: "Today's Follow-ups",
      description: 'Scheduled for today',
      count: counts.today,
      icon: Clock,
      cardClass: 'bg-[#E8F1FC] border-[#C6DAF9] hover:border-[#3B6FC4]',
      titleClass: 'text-[#1E4B94]',
      valueClass: 'text-[#1E4B94]',
      descClass: 'text-[#3B6FC4]',
      iconClass: 'bg-white/80 text-[#3B6FC4]',
    },
    {
      id: 'completed',
      label: 'Completed Follow-ups',
      description: 'Logged & closed',
      count: counts.completed,
      icon: CheckCircle2,
      cardClass: 'bg-[#E5F5ED] border-[#B7E4C7] hover:border-[#218653]',
      titleClass: 'text-[#176B42]',
      valueClass: 'text-[#176B42]',
      descClass: 'text-[#218653]',
      iconClass: 'bg-white/80 text-[#218653]',
    },
    {
      id: 'overdue',
      label: 'Overdue Follow-ups',
      description: 'Requires immediate attention',
      count: counts.overdue,
      icon: AlertCircle,
      cardClass: 'bg-[#FCE8E8] border-[#F5C2C2] hover:border-[#C45151]',
      titleClass: 'text-[#A83D3D]',
      valueClass: 'text-[#A83D3D]',
      descClass: 'text-[#B54A4A]',
      iconClass: 'bg-white/80 text-[#C45151]',
    },
    {
      id: 'all',
      label: 'Total Follow-ups',
      description: 'Active & completed records',
      count: counts.total,
      icon: ListChecks,
      cardClass: 'bg-[#FAF9F6] border-[#EAE5DC] hover:border-[#C5A46D]',
      titleClass: 'text-[#292929]',
      valueClass: 'text-[#292929]',
      descClass: 'text-[#6B7280]',
      iconClass: 'bg-[#F3E5D0] text-[#786140]',
    },
    {
      id: 'upcoming',
      label: 'Upcoming Follow-ups',
      description: 'Future scheduled touchpoints',
      count: counts.upcoming,
      icon: CalendarClock,
      cardClass: 'bg-[#F0EBFC] border-[#D9CDF7] hover:border-[#7655B5]',
      titleClass: 'text-[#54398A]',
      valueClass: 'text-[#54398A]',
      descClass: 'text-[#7655B5]',
      iconClass: 'bg-white/80 text-[#7655B5]',
    },
  ];

  return (
    <section
      aria-label="Follow-up Summary"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-md"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <button
            key={card.id}
            type="button"
            onClick={() => onSelectCategory?.(card.id)}
            className={`text-left rounded-lg border p-gutter-md shadow-sm hover:-translate-y-1 hover:scale-[1.02] hover:shadow-lg transition-all duration-state-change ease-state-change flex flex-col justify-between gap-gutter-sm ${card.cardClass}`}
          >
            <div className="flex items-start justify-between gap-gutter-sm w-full">
              <span className={`font-title text-title-md ${card.titleClass}`}>
                {card.label}
              </span>
              <span
                className={`inline-flex items-center justify-center w-9 h-9 rounded-md shrink-0 ${card.iconClass}`}
              >
                <Icon className="w-4 h-4" />
              </span>
            </div>
            <div>
              <p className={`font-title text-headline-lg font-normal tracking-tight tabular-nums ${card.valueClass}`}>
                {card.count}
              </p>
              <p className={`font-body text-body-sm ${card.descClass}`}>
                {card.description}
              </p>
            </div>
          </button>
        );
      })}
    </section>
  );
}
