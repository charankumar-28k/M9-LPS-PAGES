import { useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import { PACKAGES_CONFIG, BUDGETS_CONFIG, EVENTS_CONFIG, getCombinedSelections } from '../config';

const RED = '#c91925';
const GOLD = '#B88846';

const S = {
  card: (pkg, sel) => {
    if (sel && pkg.id === 'luxury') return { border: `2px solid ${RED}`, background: '#FFFFFF', boxShadow: '0 4px 20px rgba(201,25,37,0.12)', borderRadius: 12, cursor: 'pointer' };
    if (sel) return { border: `2px solid ${GOLD}`, background: '#FFFFFF', boxShadow: '0 2px 8px rgba(184,136,70,0.18)', borderRadius: 12, cursor: 'pointer' };
    if (pkg.featured) return { border: `2px solid ${RED}`, background: '#FFFFFF', boxShadow: '0 4px 16px rgba(201,25,37,0.08)', borderRadius: 12, cursor: 'pointer' };
    return { border: '1px solid #E5E7EB', background: '#FFFFFF', boxShadow: '0 1px 4px rgba(0,0,0,0.05)', borderRadius: 12, cursor: 'pointer' };
  },
  cardInner: { padding: '20px 16px', display: 'flex', flexDirection: 'column', gap: 12, height: '100%', boxSizing: 'border-box' },
  iconRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  iconWrap: (luxury) => ({ width: 44, height: 44, borderRadius: '50%', background: luxury ? RED : '#F3F4F6', color: luxury ? '#fff' : '#111827', display: 'flex', alignItems: 'center', justifyContent: 'center' }),
  luxBadge: { fontFamily: "'Inter', sans-serif", fontSize: 11, fontWeight: 600, background: RED, color: '#fff', borderRadius: 20, padding: '3px 10px' },
  name: (luxury) => ({ fontFamily: "'Inter', sans-serif", fontSize: 20, fontWeight: 700, color: luxury ? RED : '#111827', marginBottom: 4 }),
  desc: { fontFamily: "'Inter', sans-serif", fontSize: 12, color: '#6B7280', lineHeight: 1.5 },
  budgetBox: (luxury) => ({
    padding: '10px 12px',
    borderRadius: 8,
    background: luxury ? '#FEF2F2' : '#FAF8F5',
    border: `1px solid ${luxury ? 'rgba(201,25,37,0.22)' : 'rgba(184,136,70,0.28)'}`,
  }),
  budgetPrice: (luxury) => ({ fontFamily: "'Inter', sans-serif", fontSize: 16, fontWeight: 700, color: luxury ? RED : GOLD }),
  budgetTier: { fontFamily: "'Inter', sans-serif", fontSize: 11, color: '#6B7280', marginTop: 2 },
  list: { listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 6, borderTop: '1px solid #E5E7EB', paddingTop: 12, flex: 1 },
  listItem: { display: 'flex', alignItems: 'flex-start', gap: 6, fontFamily: "'Inter', sans-serif", fontSize: 12, color: '#111827' },
  addBtn: { marginTop: 8, width: '100%', padding: '8px 0', borderRadius: 7, background: GOLD, color: '#FFFFFF', fontFamily: "'Inter', sans-serif", fontSize: 12, fontWeight: 600, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 },
  note: { padding: '12px 16px', borderRadius: 8, background: '#F9FAFB', border: '1px solid #E5E7EB', display: 'flex', alignItems: 'flex-start', gap: 8, fontFamily: "'Inter', sans-serif", fontSize: 12, color: '#374151', lineHeight: 1.5 },
  summaryCard: { marginTop: 24, background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: 12, padding: '18px 20px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' },
  summaryTitle: { fontFamily: "'Inter', sans-serif", fontSize: 15, fontWeight: 700, color: '#111827', marginBottom: 12, paddingBottom: 10, borderBottom: '1px solid #E5E7EB' },
  summaryGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 },
  dt: { fontFamily: "'Inter', sans-serif", fontSize: 10, fontWeight: 600, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 3 },
  dd: { fontFamily: "'Inter', sans-serif", fontSize: 13, color: '#111827', fontWeight: 500 },
  backBtn: { display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 20px', borderRadius: 8, background: '#FFFFFF', color: '#111827', fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 500, border: '1px solid #E5E7EB', cursor: 'pointer' },
  contBtn: (disabled) => ({ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 28px', borderRadius: 8, background: disabled ? '#F3F4F6' : GOLD, color: disabled ? '#9CA3AF' : '#FFFFFF', fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 600, border: 'none', cursor: disabled ? 'not-allowed' : 'pointer' }),
};

export default function PackagePage() {
  const { formData, update } = useBooking();
  const navigate = useNavigate();
  const { package: selectedPkg, budget: selectedBudget, event, services, additionalFeatures } = formData;

  const eventName = EVENTS_CONFIG.find(e => e.id === event)?.name || '—';
  const combinedNames = getCombinedSelections(services, additionalFeatures).map(item => item.name).join(', ') || '—';
  const pkgObj = PACKAGES_CONFIG.find(p => p.id === selectedPkg);
  const budgetLabel = BUDGETS_CONFIG.find(b => b.id === selectedBudget)?.label || pkgObj?.budgetLabel;

  const selectPackage = (pkg, goNext = false) => {
    update({ package: pkg.id, budget: pkg.budgetId });
    if (goNext) navigate('/customer-details');
  };

  return (
    <div className="m9-page">
      <div className="m9-grid-packages">
        {PACKAGES_CONFIG.map(pkg => {
          const sel = selectedPkg === pkg.id;
          const luxury = pkg.id === 'luxury';
          return (
            <div key={pkg.id} style={S.card(pkg, sel)} onClick={() => selectPackage(pkg, false)}>
              <div style={S.cardInner}>
                <div style={S.iconRow}>
                  <div style={S.iconWrap(luxury)}>
                    <span className="material-symbols-outlined" style={{ fontSize: 20 }}>{pkg.icon}</span>
                  </div>
                  {!sel && luxury && <span style={S.luxBadge}>Signature</span>}
                  {sel && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, padding: '2px 8px', borderRadius: 20, background: GOLD, fontFamily: "'Inter', sans-serif", fontSize: 10, fontWeight: 600, color: '#FFFFFF' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 12 }}>check</span> Selected
                    </span>
                  )}
                </div>
                <div>
                  <div style={S.name(luxury)}>{pkg.name}</div>
                  <div style={S.desc}>{pkg.description}</div>
                </div>
                <div style={S.budgetBox(luxury)}>
                  <div style={S.budgetPrice(luxury)}>{pkg.budgetLabel}</div>
                  <div style={S.budgetTier}>{pkg.tier}</div>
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
                  type="button"
                  style={S.addBtn}
                  onClick={(e) => {
                    e.stopPropagation();
                    selectPackage(pkg, true);
                  }}
                >
                  Select &amp; Continue
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>arrow_forward</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div style={S.summaryCard}>
        <div style={S.summaryTitle}>Selected Requirements &amp; Estimated Budget</div>
        <div style={S.summaryGrid}>
          <div><div style={S.dt}>Selected Event</div><div style={S.dd}>{eventName}</div></div>
          <div><div style={S.dt}>Services &amp; Features</div><div style={{ ...S.dd, color: GOLD, fontSize: 12 }}>{combinedNames}</div></div>
          <div><div style={S.dt}>Selected Package</div><div style={S.dd}>{pkgObj ? `${pkgObj.name} Package` : 'Choose a package above'}</div></div>
          <div><div style={S.dt}>Estimated Budget</div><div style={{ ...S.dd, fontSize: 15, fontWeight: 700, color: GOLD }}>{budgetLabel || '—'}</div></div>
        </div>
        <div style={{ ...S.note, marginTop: 14 }}>
          <span className="material-symbols-outlined" style={{ fontSize: 18, color: GOLD, flexShrink: 0 }}>info</span>
          Each package is tailored to your selected event and services. Our Relationship Manager will prepare your final quotation after understanding your complete requirements.
        </div>
      </div>

      <div className="m9-footer">
        <button type="button" style={S.backBtn} onClick={() => navigate('/services')}>
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_back</span>
          Back
        </button>
        <button
          type="button"
          style={S.contBtn(!selectedPkg)}
          disabled={!selectedPkg}
          onClick={() => selectedPkg && navigate('/customer-details')}
        >
          Continue
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_forward</span>
        </button>
      </div>
    </div>
  );
}
