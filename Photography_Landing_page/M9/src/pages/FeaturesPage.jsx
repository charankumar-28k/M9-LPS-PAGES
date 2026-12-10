import { useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import { FEATURES_CONFIG } from '../config';
import LoopImage from '../components/LoopImage';

const GOLD = '#B88846';
const HIDDEN_FEATURES = new Set([
  'led-wall',
  'live-stream-feat',
  'same-day-delivery',
  'premium-album',
  'custom-frames',
  'instant-printing',
  'custom-gifts',
]);

const S = {
  page: { padding: '28px 32px 40px', width: '100%' },
  topBar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  sub: { fontFamily: "'Inter', sans-serif", fontSize: 13, color: '#6B7280' },
  badge: { fontFamily: "'Inter', sans-serif", fontSize: 12, color: '#6B7280', background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 20, padding: '4px 12px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginBottom: 24 },
  card: (sel) => ({
    borderRadius: 10, padding: '14px',
    border: sel ? '2px solid #B88846' : '1px solid #E5E7EB',
    background: '#FFFFFF',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    display: 'flex', flexDirection: 'column', gap: 8,
  }),
  cardTop: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  iconWrap: { width: 36, height: 36, borderRadius: '50%', background: '#F3F4F6', color: '#111827', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  name: { fontFamily: "'Inter', sans-serif", fontSize: 13, fontWeight: 600, color: '#111827' },
  desc: { fontFamily: "'Inter', sans-serif", fontSize: 12, color: '#6B7280', lineHeight: 1.5, flex: 1 },
  addBtn: { marginTop: 4, width: '100%', padding: '7px 0', borderRadius: 7, background: GOLD, color: '#FFFFFF', fontFamily: "'Inter', sans-serif", fontSize: 12, fontWeight: 600, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 },
  removeBtn: { marginTop: 4, width: '100%', padding: '7px 0', borderRadius: 7, background: '#fff', color: '#BA1A1A', fontFamily: "'Inter', sans-serif", fontSize: 12, fontWeight: 600, border: '1px solid #BA1A1A', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 },
  textBox: { background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: 10, padding: '16px 20px' },
  label: { fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 500, color: '#111827', marginBottom: 8, display: 'block' },
  textarea: { width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid #E5E7EB', background: '#FFFFFF', fontFamily: "'Inter', sans-serif", fontSize: 13, color: '#111827', resize: 'vertical', outline: 'none', boxSizing: 'border-box' },
  footer: { marginTop: 32, borderTop: '1px solid #E5E7EB', padding: '20px 0 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  backBtn: { display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 20px', borderRadius: 8, background: '#FFFFFF', color: '#111827', fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 500, border: '1px solid #E5E7EB', cursor: 'pointer' },
  contBtn: { display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 28px', borderRadius: 8, background: GOLD, color: '#FFFFFF', fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer' },
};

export default function FeaturesPage() {
  const { formData, update } = useBooking();
  const navigate = useNavigate();
  const { additionalFeatures, specialRequirements } = formData;

  function add(id) { update({ additionalFeatures: [...additionalFeatures, id] }); }
  function remove(id) { update({ additionalFeatures: additionalFeatures.filter(f => f !== id) }); }

  return (
    <div className="m9-page">
      <div className="m9-topbar">
        <p style={S.sub}>Select any optional enhancements below, or skip directly to choose your package.</p>
        <span style={S.badge}>{additionalFeatures.length} selected (Optional)</span>
      </div>

      <div className="m9-grid-3" style={{ marginBottom: 24 }}>
        {FEATURES_CONFIG.filter(feat => !HIDDEN_FEATURES.has(feat.id)).map((feat, idx) => {
          const sel = additionalFeatures.includes(feat.id);
          return (
            <div
              key={feat.id}
              className="m9-service-card"
              style={{
                ...S.card(sel),
                animationDelay: `${Math.min(idx, 11) * 45}ms`,
              }}
            >
              <LoopImage images={feat.images} alt={feat.name} />
              <div style={S.cardTop}>
                <div className="m9-service-icon" style={S.iconWrap}>
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>{feat.icon}</span>
                </div>
                {sel && (
                  <span className="m9-service-added" style={{ display: 'inline-flex', alignItems: 'center', gap: 3, padding: '2px 8px', borderRadius: 20, background: GOLD, fontFamily: "'Inter', sans-serif", fontSize: 10, fontWeight: 600, color: '#FFFFFF' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 12 }}>check</span> Added
                  </span>
                )}
              </div>
              <span style={S.name}>{feat.name}</span>
              <p style={S.desc}>{feat.description}</p>
              {sel ? (
                <button className="m9-service-btn" style={S.removeBtn} onClick={() => remove(feat.id)}>
                  <span className="material-symbols-outlined" style={{ fontSize: 14 }}>remove_circle</span>
                  Remove
                </button>
              ) : (
                <button className="m9-service-btn" style={S.addBtn} onClick={() => add(feat.id)}>
                  <span className="material-symbols-outlined" style={{ fontSize: 14 }}>add_shopping_cart</span>
                  Add to Cart
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div style={S.textBox}>
        <label style={S.label}>Any other special requirements?</label>
        <textarea rows={3} style={S.textarea} placeholder="Share any specific rituals, venue setup preferences, or creative ideas..."
          value={specialRequirements} onChange={e => update({ specialRequirements: e.target.value })} />
      </div>

      <div className="m9-footer">
        <button className="m9-service-btn" style={S.backBtn} onClick={() => navigate('/services')}>
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_back</span>
          Back
        </button>
        <button className="m9-service-btn" style={S.contBtn} onClick={() => navigate('/deliverables-and-packages')}>
          Continue
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_forward</span>
        </button>
      </div>
    </div>
  );
}
