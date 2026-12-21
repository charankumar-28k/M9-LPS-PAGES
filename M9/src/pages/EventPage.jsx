import { useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import { EVENTS_CONFIG, EVENT_RECOMMENDED } from '../config';

export default function EventPage() {
  const { formData, update } = useBooking();
  const navigate = useNavigate();

  const handleSelect = (id) => {
    const allowedIds = new Set(EVENT_RECOMMENDED[id] || []);
    const filteredServices =
      allowedIds.size > 0
        ? (formData.services || []).filter((serviceId) => allowedIds.has(serviceId))
        : formData.services || [];
    update({
      event: id,
      services: filteredServices,
      additionalFeatures: [],
    });
    navigate('/services');
  };

  return (
    <div className="m9-page">
      <div className="m9-grid-events">
        {EVENTS_CONFIG.map((ev) => {
          const isSelected = formData.event === ev.id;
          return (
            <button
              key={ev.id}
              type="button"
              className={`m9-event-tile${isSelected ? ' is-selected' : ''}`}
              title={`${ev.name} — ${ev.description}`}
              onClick={() => handleSelect(ev.id)}
            >
              <span className="m9-event-thumb">
                <img src={ev.image} alt={ev.name} className="m9-event-img" />
                <span className="m9-event-rim" aria-hidden="true" />
              </span>
              <span className="m9-event-label">{ev.name.replace(/\s+Memories$/i, '')}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
