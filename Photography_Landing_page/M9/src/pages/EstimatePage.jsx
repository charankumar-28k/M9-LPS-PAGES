import { useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import { BUDGETS_CONFIG, EVENTS_CONFIG, SERVICES_CONFIG, FEATURES_CONFIG, PACKAGES_CONFIG } from '../config';

const GOLD = '#B88846';

const S = {
  budgetList: { display: 'flex', flexDirection: 'column', gap: 12 },
  card: (sel) => ({ borderRadius: 10, padding: '16px 20px', cursor: 'pointer', border: sel ? `2px solid ${GOLD}` : '1px solid #E5E7EB', background: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }),
  cardLeft: { display: 'flex', alignItems: 'center', gap: 14 },
  iconWrap: { width: 40, height: 40, borderRadius: '50%', background: '#F3F4F6', color: '#111827', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  label: { fontFamily: "'Inter', sans-serif", fontSize: 17, fontWeight: 700, color: '#111827' },
  tier: { fontFamily: "'Inter', sans-serif", fontSize: 12, color: '#6B7280', marginTop: 2 },
  check: (sel) => ({ width: 24, height: 24, borderRadius: '50%', flexShrink: 0, background: sel ? GOLD : '#FFFFFF', border: sel ? 'none' : '1px solid #E5E7EB', display: 'flex', alignItems: 'center', justifyContent: 'center' }),
  note: { marginTop: 16, padding: '12px 16px', borderRadius: 8, background: '#F9FAFB', border: '1px solid #E5E7EB', display: 'flex', alignItems: 'flex-start', gap: 8, fontFamily: "'Inter', sans-serif", fontSize: 12, color: '#374151', lineHeight: 1.5 },
  sidebar: { background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: 12, padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' },
  sideHeading: { fontFamily: "'Inter', sans-serif", fontSize: 17, fontWeight: 700, color: '#111827', marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid #E5E7EB' },
  dl: { display: 'flex', flexDirection: 'column', gap: 14 },
  dt: { fontFamily: "'Inter', sans-serif", fontSize: 10, fontWeight: 500, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 3 },
  dd: { fontFamily: "'Inter', sans-serif", fontSize: 13, color: '#111827', fontWeight: 500 },
  ddGold: { fontFamily: "'Inter', sans-serif", fontSize: 16, fontWeight: 600, color: GOLD },
  footer: { marginTop: 32, borderTop: '1px solid #E5E7EB', padding: '20px 0 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  backBtn: { display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 20px', borderRadius: 8, background: '#FFFFFF', color: '#111827', fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 500, border: '1px solid #E5E7EB', cursor: 'pointer' },
  contBtn: (disabled) => ({ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 28px', borderRadius: 8, background: disabled ? '#F3F4F6' : GOLD, color: disabled ? '#9CA3AF' : '#FFFFFF', fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 600, border: 'none', cursor: disabled ? 'not-allowed' : 'pointer' }),
};

export default function EstimatePage() {
  const { formData, update } = useBooking();
  const navigate = useNavigate();
  const { budget, event, services, additionalFeatures, package: pkg } = formData;

  const eventName = EVENTS_CONFIG.find(e => e.id === event)?.name || '—';
  const pkgName = PACKAGES_CONFIG.find(p => p.id === pkg)?.name;
  const budgetLabel = BUDGETS_CONFIG.find(b => b.id === budget)?.label;
  const srvNames = services.map(id => SERVICES_CONFIG.find(s => s.id === id)?.name).filter(Boolean).join(', ') || '—';
  const featNames = additionalFeatures.map(id => FEATURES_CONFIG.find(f => f.id === id)?.name).filter(Boolean).join(', ') || '—';

  return (
    <div className="m9-page">
      <div className="m9-estimate-layout">
        <div>
          <div style={S.budgetList}>
            {BUDGETS_CONFIG.map(b => {
              const sel = budget === b.id;
              return (
                <div key={b.id} style={S.card(sel)} onClick={() => update({ budget: b.id })}>
                  <div style={S.cardLeft}>
                    <div style={S.iconWrap}>
                      <span className="material-symbols-outlined" style={{ fontSize: 20 }}>account_balance_wallet</span>
                    </div>
                    <div>
                      <div style={S.label}>{b.label}</div>
                      <div style={S.tier}>{b.tier}</div>
                    </div>
                  </div>
                  <div style={S.check(sel)}>
                    {sel && <span className="material-symbols-outlined" style={{ fontSize: 14, color: '#FFFFFF' }}>check</span>}
                  </div>
                </div>
              );
            })}
          </div>
          <div style={S.note}>
            <span className="material-symbols-outlined" style={{ fontSize: 18, color: GOLD, flexShrink: 0 }}>info</span>
            Your final quotation will be prepared by our Relationship Manager after understanding your complete requirements.
          </div>
        </div>

        <div style={S.sidebar}>
          <div style={S.sideHeading}>Selected Requirements</div>
          <div style={S.dl}>
            <div><div style={S.dt}>Selected Event</div><div style={S.dd}>{eventName}</div></div>
            <div><div style={S.dt}>Photography Services</div><div style={{ ...S.dd, color: GOLD, fontSize: 12 }}>{srvNames}</div></div>
            <div><div style={S.dt}>Additional Features</div><div style={{ ...S.dd, color: GOLD, fontSize: 12 }}>{featNames}</div></div>
            <div><div style={S.dt}>Selected Package</div><div style={S.dd}>{pkgName ? `${pkgName} Package` : '—'}</div></div>
            <div style={{ borderTop: '1px solid #E5E7EB', paddingTop: 12 }}>
              <div style={S.dt}>Preferred Budget</div>
              <div style={S.ddGold}>{budgetLabel || 'Select a budget range'}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="m9-footer">
        <button style={S.backBtn} onClick={() => navigate('/deliverables-and-packages')}>
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_back</span>
          Back
        </button>
        <button style={S.contBtn(!budget)} disabled={!budget} onClick={() => budget && navigate('/customer-details')}>
          Continue
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_forward</span>
        </button>
      </div>
    </div>
  );
}
