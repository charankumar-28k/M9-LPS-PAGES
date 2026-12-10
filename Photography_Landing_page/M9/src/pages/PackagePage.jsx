import { useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import { PACKAGES_CONFIG } from '../config';

const RED = '#c91925';
const GOLD = '#B88846';

const S = {
  page: { padding: '28px 32px 40px', width: '100%' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 },
  card: (pkg, sel) => {
    if (sel && pkg.id === 'luxury') return { border: `2px solid ${RED}`, background: '#FFFFFF', boxShadow: '0 4px 20px rgba(201,25,37,0.12)', borderRadius: 12 };
    if (sel) return { border: `2px solid ${GOLD}`, background: '#FFFFFF', boxShadow: '0 2px 8px rgba(184,136,70,0.18)', borderRadius: 12 };
    if (pkg.featured) return { border: `2px solid ${RED}`, background: '#FFFFFF', boxShadow: '0 4px 16px rgba(201,25,37,0.08)', borderRadius: 12 };
    return { border: '1px solid #E5E7EB', background: '#FFFFFF', boxShadow: '0 1px 4px rgba(0,0,0,0.05)', borderRadius: 12 };
  },
  cardInner: { padding: '20px 16px', display: 'flex', flexDirection: 'column', gap: 12, height: '100%', boxSizing: 'border-box' },
  iconRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  iconWrap: (luxury) => ({ width: 44, height: 44, borderRadius: '50%', background: luxury ? RED : '#F3F4F6', color: luxury ? '#fff' : '#111827', display: 'flex', alignItems: 'center', justifyContent: 'center' }),
  luxBadge: { fontFamily: "'Inter', sans-serif", fontSize: 11, fontWeight: 600, background: RED, color: '#fff', borderRadius: 20, padding: '3px 10px' },
  name: (luxury) => ({ fontFamily: "'Inter', sans-serif", fontSize: 20, fontWeight: 700, color: luxury ? RED : '#111827', marginBottom: 4 }),
  desc: { fontFamily: "'Inter', sans-serif", fontSize: 12, color: '#6B7280', lineHeight: 1.5 },
  list: { listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 6, borderTop: '1px solid #E5E7EB', paddingTop: 12, flex: 1 },
  listItem: { display: 'flex', alignItems: 'flex-start', gap: 6, fontFamily: "'Inter', sans-serif", fontSize: 12, color: '#111827' },
  addBtn: { marginTop: 8, width: '100%', padding: '8px 0', borderRadius: 7, background: GOLD, color: '#FFFFFF', fontFamily: "'Inter', sans-serif", fontSize: 12, fontWeight: 600, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 },
  note: { marginTop: 20, padding: '12px 16px', borderRadius: 8, background: '#F9FAFB', border: '1px solid #E5E7EB', display: 'flex', alignItems: 'flex-start', gap: 8, fontFamily: "'Inter', sans-serif", fontSize: 12, color: '#374151', lineHeight: 1.5 },
  footer: { marginTop: 32, borderTop: '1px solid #E5E7EB', padding: '20px 0 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  backBtn: { display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 20px', borderRadius: 8, background: '#FFFFFF', color: '#111827', fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 500, border: '1px solid #E5E7EB', cursor: 'pointer' },
};

export default function PackagePage() {
  const { formData, update } = useBooking();
  const navigate = useNavigate();
  const selected = formData.package;

  return (
    <div className="m9-page">
      <div className="m9-grid-packages">
        {PACKAGES_CONFIG.map(pkg => {
          const sel = selected === pkg.id;
          const luxury = pkg.id === 'luxury';
          return (
            <div key={pkg.id} style={S.card(pkg, sel)}>
              <div style={S.cardInner}>
                <div style={S.iconRow}>
                  <div style={S.iconWrap(luxury)}>
                    <span className="material-symbols-outlined" style={{ fontSize: 20 }}>{pkg.icon}</span>
                  </div>
                  {!sel && luxury && <span style={S.luxBadge}>Signature</span>}
                  {sel && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, padding: '2px 8px', borderRadius: 20, background: GOLD, fontFamily: "'Inter', sans-serif", fontSize: 10, fontWeight: 600, color: '#FFFFFF' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 12 }}>check</span> Added
                    </span>
                  )}
                </div>
                <div>
                  <div style={S.name(luxury)}>{pkg.name}</div>
                  <div style={S.desc}>{pkg.description}</div>
                </div>
                <ul style={S.list}>
                  {pkg.highlights.map(h => (
                    <li key={h} style={S.listItem}>
                      <span className="material-symbols-outlined" style={{ fontSize: 16, color: luxury ? RED : GOLD, flexShrink: 0 }}>check_circle</span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
                <button
                  style={S.addBtn}
                  onClick={() => {
                    update({ package: pkg.id });
                    navigate('/estimation');
                  }}
                >
                  Continue
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>arrow_forward</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div style={S.note}>
        <span className="material-symbols-outlined" style={{ fontSize: 18, color: GOLD, flexShrink: 0 }}>info</span>
        Each package is tailored to your selected event and services. Our Relationship Manager will confirm the exact deliverables and schedule with you personally.
      </div>

      <div className="m9-footer">
        <button style={S.backBtn} onClick={() => navigate('/features')}>
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_back</span>
          Back
        </button>
      </div>
    </div>
  );
}
