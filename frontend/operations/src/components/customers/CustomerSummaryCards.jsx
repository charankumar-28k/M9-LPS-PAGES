import { IndianRupee, UserPlus, Users } from 'lucide-react';
import { formatInr } from '../../utils/customerUtils';

export default function CustomerSummaryCards({
  totalCustomers,
  newCustomers,
  totalBookedRevenue,
  onSelectSegment,
}) {
  const cards = [
    {
      id: 'All Customers',
      label: 'New Customers',
      description: 'Fresh leads awaiting booking',
      value: newCustomers,
      icon: UserPlus,
      cardClass: 'bg-[#E8F0FE] border-[#C6DAF9] hover:border-[#3B6FC4]',
      titleClass: 'text-[#1E4B94]',
      descClass: 'text-[#3B6FC4]',
      valueClass: 'text-[#1E4B94]',
      iconClass: 'bg-white/80 text-[#1D5FBF]',
    },
    {
      id: 'All Customers',
      label: 'Total Customers',
      description: 'Profiles in your directory',
      value: totalCustomers,
      icon: Users,
      cardClass: 'bg-[#FFF3D8] border-[#FDE68A] hover:border-[#D97706]',
      titleClass: 'text-[#956716]',
      descClass: 'text-[#B45309]',
      valueClass: 'text-[#956716]',
      iconClass: 'bg-white/80 text-[#B45309]',
    },
    {
      id: 'Completed',
      label: 'Total Booked Revenue',
      description: 'Confirmed bookings only',
      value: formatInr(totalBookedRevenue),
      icon: IndianRupee,
      cardClass: 'bg-[#E5F5ED] border-[#B7E4C7] hover:border-[#176B42]',
      titleClass: 'text-[#176B42]',
      descClass: 'text-[#218653]',
      valueClass: 'text-[#176B42]',
      iconClass: 'bg-white/80 text-[#176B42]',
    },
  ];

  return (
    <section
      aria-label="Customer Directory Summary"
      className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <button
            key={card.label}
            type="button"
            onClick={() => onSelectSegment?.(card.id)}
            className={`text-left rounded-lg border p-gutter-md shadow-sm hover:-translate-y-1 hover:scale-[1.015] hover:shadow-lg transition-all duration-state-change ease-state-change flex flex-col justify-between gap-gutter-sm ${card.cardClass}`}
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
                {card.value}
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
