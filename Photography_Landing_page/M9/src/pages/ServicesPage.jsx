import { useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import { SERVICES_CONFIG, EVENT_RECOMMENDED } from '../config';
import LoopImage from '../components/LoopImage';

const GOLD = '#B88846';

const S = {
  page: { padding: '28px 32px 40px', width: '100%' },
  topBar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  heading: { fontFamily: "'Inter', sans-serif", fontSize: 22, fontWeight: 700, color: '#111827' },
  badge: { fontFamily: "'Inter', sans-serif", fontSize: 12, color: '#6B7280', background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 20, padding: '4px 12px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 },
  card: (sel) => ({
    borderRadius: 10, padding: '14px',
    border: sel ? '2px solid #B88846' : '1px solid #E5E7EB',
    background: '#FFFFFF',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    display: 'flex', flexDirection: 'column', gap: 8,
  }),
  cardTop: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  iconWrap: { width: 38, height: 38, borderRadius: '50%', background: '#F3F4F6', color: '#111827', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  name: { fontFamily: "'Inter', sans-serif", fontSize: 13, fontWeight: 600, color: '#111827' },
  desc: { fontFamily: "'Inter', sans-serif", fontSize: 12, color: '#6B7280', lineHeight: 1.5, flex: 1 },
  recBadge: { display: 'inline-block', fontFamily: "'Inter', sans-serif", fontSize: 11, background: '#F3F4F6', color: '#374151', borderRadius: 20, padding: '2px 10px', alignSelf: 'flex-start' },
  addBtn: { marginTop: 4, width: '100%', padding: '7px 0', borderRadius: 7, background: GOLD, color: '#FFFFFF', fontFamily: "'Inter', sans-serif", fontSize: 12, fontWeight: 600, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 },
  removeBtn: { marginTop: 4, width: '100%', padding: '7px 0', borderRadius: 7, background: '#fff', color: '#BA1A1A', fontFamily: "'Inter', sans-serif", fontSize: 12, fontWeight: 600, border: '1px solid #BA1A1A', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 },
  footer: { marginTop: 32, borderTop: '1px solid #E5E7EB', padding: '20px 0 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  backBtn: { display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 20px', borderRadius: 8, background: '#FFFFFF', color: '#111827', fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 500, border: '1px solid #E5E7EB', cursor: 'pointer' },
  contBtn: (disabled) => ({ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 28px', borderRadius: 8, background: disabled ? '#F3F4F6' : GOLD, color: disabled ? '#9CA3AF' : '#FFFFFF', fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 600, border: 'none', cursor: disabled ? 'not-allowed' : 'pointer' }),
};

export default function ServicesPage() {
  const { formData, update } = useBooking();
  const navigate = useNavigate();
  const { services, event } = formData;
  const recIds = EVENT_RECOMMENDED[event] || [];

  const ordered = [
    ...recIds.map(id => ({ item: SERVICES_CONFIG.find(s => s.id === id), rec: true })).filter(x => x.item),
    ...SERVICES_CONFIG.filter(s => !recIds.includes(s.id)).map(s => ({ item: s, rec: false })),
  ];

  function add(id) { update({ services: [...services, id] }); }
  function remove(id) { update({ services: services.filter(s => s !== id) }); }

  return (
    <div className="m9-page">
      <div className="m9-topbar">
        <h2 style={S.heading}>Photography &amp; Videography Services</h2>
        <span style={S.badge}>{services.length} selected</span>
      </div>

      <div className="m9-grid-3">
        {ordered.map(({ item: srv, rec }, idx) => {
          const sel = services.includes(srv.id);
          return (
            <div
              key={srv.id}
              className="m9-service-card"
              style={{
                ...S.card(sel),
                animationDelay: `${Math.min(idx, 11) * 45}ms`,
              }}
            >
              <LoopImage images={srv.images} alt={srv.name} />
              <div style={S.cardTop}>
                <div className="m9-service-icon" style={S.iconWrap}>
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>{srv.icon}</span>
                </div>
                {sel && (
                  <span className="m9-service-added" style={{ display: 'inline-flex', alignItems: 'center', gap: 3, padding: '2px 8px', borderRadius: 20, background: GOLD, fontFamily: "'Inter', sans-serif", fontSize: 10, fontWeight: 600, color: '#FFFFFF' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 12 }}>check</span> Added
                  </span>
                )}
              </div>
              <span style={S.name}>{srv.name}</span>
              <p style={S.desc}>{srv.description}</p>
              {rec && <span style={S.recBadge}>Recommended</span>}
              {sel ? (
                <button className="m9-service-btn" style={S.removeBtn} onClick={() => remove(srv.id)}>
                  <span className="material-symbols-outlined" style={{ fontSize: 14 }}>remove_circle</span>
                  Remove
                </button>
              ) : (
                <button className="m9-service-btn" style={S.addBtn} onClick={() => add(srv.id)}>
                  <span className="material-symbols-outlined" style={{ fontSize: 14 }}>add_shopping_cart</span>
                  Add to Cart
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="m9-footer">
        <button className="m9-service-btn" style={S.backBtn} onClick={() => navigate('/#events')}>
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_back</span>
          Back
        </button>
        <button className="m9-service-btn" style={S.contBtn(services.length === 0)} disabled={services.length === 0} onClick={() => services.length > 0 && navigate('/features')}>
          Continue
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_forward</span>
        </button>
      </div>
    </div>
  );
}
