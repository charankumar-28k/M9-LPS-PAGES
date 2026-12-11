import { useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import { EVENTS_CONFIG } from '../config';

export default function EventPage() {
  const { formData, update } = useBooking();
  const navigate = useNavigate();

  const handleSelect = (id) => {
    update({ event: id });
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
