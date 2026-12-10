import { useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import { EVENTS_CONFIG } from '../config';

const S = {
  page: { padding: '28px 32px 40px', width: '100%' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 },
  card: {
    borderRadius: 12,
    overflow: 'hidden',
    cursor: 'pointer',
    border: '1px solid #E5E7EB',
    background: '#FFFFFF',
    boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
    transition: 'transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease',
    display: 'flex',
    flexDirection: 'column',
  },
  imgWrap: { position: 'relative', aspectRatio: '4/3', background: '#F9FAFB', overflow: 'hidden' },
  img: { width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 25%', display: 'block' },
  body: { padding: '14px 16px 16px', display: 'flex', flexDirection: 'column', flex: 1 },
  name: { fontFamily: "'Inter', sans-serif", fontSize: 17, fontWeight: 700, color: '#111827', marginBottom: 4 },
  desc: { fontFamily: "'Inter', sans-serif", fontSize: 13, color: '#6B7280', lineHeight: 1.5, marginBottom: 14, flex: 1 },
};

export default function EventPage() {
  const { update } = useBooking();
  const navigate = useNavigate();

  const handleSelect = (id) => {
    update({ event: id });
    navigate('/services');
  };

  return (
    <div className="m9-page">
      <div className="m9-grid-events">
        {EVENTS_CONFIG.map(ev => (
          <div
            key={ev.id}
            role="button"
            tabIndex={0}
            style={S.card}
            onClick={() => handleSelect(ev.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleSelect(ev.id);
              }
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-3px)';
              e.currentTarget.style.borderColor = '#B88846';
              e.currentTarget.style.boxShadow = '0 6px 18px rgba(184,136,70,0.16)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.borderColor = '#E5E7EB';
              e.currentTarget.style.boxShadow = '0 1px 4px rgba(0,0,0,0.05)';
            }}
          >
            <div style={S.imgWrap}>
              <img src={ev.image} alt={ev.name} style={S.img} />
            </div>
            <div style={S.body}>
              <div style={S.name}>{ev.name}</div>
              <div style={S.desc}>{ev.description}</div>
              <button
                type="button"
                className="m9-liquid-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelect(ev.id);
                }}
              >
                Click
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>arrow_forward</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
