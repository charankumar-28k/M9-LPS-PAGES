import { IndianRupee, Repeat, UserPlus, Users } from 'lucide-react';
import { formatInr } from '../../utils/customerUtils';

export default function CustomerSummaryCards({
  totalCustomers,
  newCustomers,
  returningCustomers,
  totalBookedRevenue,
  onSelectSegment,
}) {
  const cards = [
    {
      id: 'New Leads',
      label: 'New Customers',
      description: 'Fresh leads awaiting booking',
      value: newCustomers,
      icon: UserPlus,
      iconClass: 'bg-[#E8F0FE] text-[#3B6FC4]',
    },
    {
      id: 'All Customers',
      label: 'Total Customers',
      description: 'Profiles in your directory',
      value: totalCustomers,
      icon: Users,
      iconClass: 'bg-[#F8F9FA] text-[#64748B]',
    },
    {
      id: 'Returning Customers',
      label: 'Returning Customers',
      description: 'Repeat studio clients',
      value: returningCustomers,
      icon: Repeat,
      iconClass: 'bg-success-tint text-on-success-tint',
    },
    {
      id: 'Booked Customers',
      label: 'Total Booked Revenue',
      description: 'Confirmed bookings only',
      value: formatInr(totalBookedRevenue),
      icon: IndianRupee,
      iconClass: 'bg-champagne-gold-tint text-champagne-gold-deep',
    },
  ];

  return (
    <section
      aria-label="Customer Directory Summary"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <button
            key={card.label}
            type="button"
            onClick={() => onSelectSegment?.(card.id)}
            className="text-left bg-light-surface-container rounded-lg border border-light-outline p-gutter-md shadow-sm hover:-translate-y-1 hover:scale-[1.015] hover:shadow-lg hover:border-champagne-gold transition-all duration-state-change ease-state-change flex flex-col justify-between gap-gutter-sm"
          >
            <div className="flex items-start justify-between gap-gutter-sm w-full">
              <span className="font-title text-title-md text-light-on-surface">
                {card.label}
              </span>
              <span
                className={`inline-flex items-center justify-center w-9 h-9 rounded-md shrink-0 ${card.iconClass}`}
              >
                <Icon className="w-4 h-4" />
              </span>
            </div>
            <div>
              <p className="font-title text-headline-lg font-normal tracking-tight text-light-on-surface tabular-nums">
                {card.value}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {card.description}
              </p>
            </div>
          </button>
        );
      })}
    </section>
  );
}
