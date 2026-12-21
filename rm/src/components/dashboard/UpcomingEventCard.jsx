import { Link } from 'react-router-dom';
import { Calendar, MapPin } from 'lucide-react';

export default function UpcomingEventCard({ event }) {
  return (
    <Link
      to={`/enquiries/${event.enquiryId}`}
      className="bg-light-surface-container rounded-lg border border-light-outline p-gutter-lg shadow-sm hover:-translate-y-1 hover:scale-[1.015] hover:shadow-lg hover:border-champagne-gold transition-all duration-state-change ease-state-change flex flex-col gap-gutter-md"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-headline text-headline-sm text-light-on-surface">
          Upcoming Event
        </h2>
        <span className="px-gutter-sm py-gutter-xs rounded-full bg-success-tint text-on-success-tint font-label text-label-sm">
          {event.status}
        </span>
      </div>

      <img
        src={event.imageUrl}
        alt={event.imageAlt}
        className="w-full h-40 object-cover rounded-md"
      />

      <div className="flex flex-col gap-gutter-xs">
        <h3 className="font-title text-title-lg text-light-on-surface">{event.title}</h3>
        <div className="flex items-center gap-gutter-sm text-body-sm text-light-on-surface-variant">
          <Calendar className="w-4 h-4 text-champagne-gold-deep shrink-0" />
          <span className="tabular-nums">{event.dateTime}</span>
        </div>
        <div className="flex items-center gap-gutter-sm text-body-sm text-light-on-surface-variant">
          <MapPin className="w-4 h-4 text-champagne-gold-deep shrink-0" />
          <span>{event.venue}</span>
        </div>
      </div>
    </Link>
  );
}
