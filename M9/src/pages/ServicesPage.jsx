import { useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import {
  EVENTS_CONFIG,
  getServicesForEvent,
  getCombinedSelections,
} from '../config';

const GOLD = '#B88846';

const S = {
  heading: { fontFamily: "'Inter', sans-serif", fontSize: 18, fontWeight: 700, color: '#111827' },
  badge: { fontFamily: "'Inter', sans-serif", fontSize: 12, color: '#6B7280', background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 20, padding: '4px 12px' },
  label: { fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 500, color: '#111827', marginBottom: 8, display: 'block' },
  textarea: { width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid #E5E7EB', background: '#FFFFFF', fontFamily: "'Inter', sans-serif", fontSize: 13, color: '#111827', resize: 'vertical', outline: 'none', boxSizing: 'border-box' },
  backBtn: { display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 20px', borderRadius: 8, background: '#FFFFFF', color: '#111827', fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 500, border: '1px solid #E5E7EB', cursor: 'pointer' },
  contBtn: (disabled) => ({ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 28px', borderRadius: 8, background: disabled ? '#F3F4F6' : GOLD, color: disabled ? '#9CA3AF' : '#FFFFFF', fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 600, border: 'none', cursor: disabled ? 'not-allowed' : 'pointer' }),
};

export default function ServicesPage() {
  const { formData, update } = useBooking();
  const navigate = useNavigate();
  const { services, additionalFeatures, specialRequirements, event } = formData;
  const activeEvent = EVENTS_CONFIG.find((ev) => ev.id === event);

  const combinedItems = activeEvent
    ? getServicesForEvent(activeEvent.id).map((item) => ({ ...item, kind: 'service' }))
    : [];

  const totalSelected = getCombinedSelections(services, additionalFeatures).length;

  function toggleItem(item) {
    if (item.kind === 'service') {
      const next = services.includes(item.id)
        ? services.filter((id) => id !== item.id)
        : [...services, item.id];
      update({ services: next });
      return;
    }
    const next = additionalFeatures.includes(item.id)
      ? additionalFeatures.filter((id) => id !== item.id)
      : [...additionalFeatures, item.id];
    update({ additionalFeatures: next });
  }

  return (
    <div className="m9-page">
      <div className="m9-topbar">
        <h2 style={S.heading}>
          {activeEvent
            ? `${activeEvent.name.replace(/\s+Memories$/i, '')} Services`
            : 'Select an Event'}
        </h2>
        <span style={S.badge}>{totalSelected} selected</span>
      </div>

      {!activeEvent ? (
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E5E7EB',
            borderRadius: 12,
            padding: '32px 24px',
            textAlign: 'center',
            maxWidth: 520,
            margin: '16px auto',
          }}
        >
          <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, color: '#4B5563', margin: '0 0 16px' }}>
            Please choose an event first to view the services curated for that occasion.
          </p>
          <button
            type="button"
            className="m9-service-btn"
            style={S.contBtn(false)}
            onClick={() => navigate('/#events')}
          >
            Choose an Event
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_forward</span>
          </button>
        </div>
      ) : (
      <div className="m9-grid-services">
        {combinedItems.map((item) => {
          const isSelected =
            item.kind === 'service'
              ? services.includes(item.id)
              : additionalFeatures.includes(item.id);
          const imgSrc = (item.images || []).find(Boolean) || '';
          return (
            <div
              key={`${item.kind}-${item.id}`}
              className={`m9-event-tile m9-event-tile--with-action${isSelected ? ' is-selected' : ''}`}
              title={`${item.name} — ${item.description}`}
            >
              <button
                type="button"
                className="m9-event-card-trigger"
                aria-pressed={isSelected}
                onClick={() => toggleItem(item)}
              >
                <span className="m9-event-thumb">
                  {imgSrc && <img src={imgSrc} alt={item.name} className="m9-event-img" loading="lazy" />}
                  {isSelected && (
                    <span className="m9-tile-check" aria-hidden="true">
                      <span className="material-symbols-outlined" style={{ fontSize: 15 }}>check</span>
                    </span>
                  )}
                  <span className="m9-event-rim" aria-hidden="true" />
                </span>
                <span className="m9-event-label">{item.name}</span>
              </button>
              <button
                type="button"
                className={`m9-tile-action-btn ${isSelected ? 'is-remove' : 'is-add'}`}
                onClick={() => toggleItem(item)}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 14 }}>
                  {isSelected ? 'remove_circle' : 'add_shopping_cart'}
                </span>
                {isSelected ? 'Remove' : 'Add to Cart'}
              </button>
            </div>
          );
        })}
      </div>
      )}

      <div className="m9-req-notes-box">
        <label style={S.label}>Any other special requirements?</label>
        <textarea
          rows={3}
          style={S.textarea}
          placeholder="Share any specific rituals, venue setup preferences, or creative ideas..."
          value={specialRequirements}
          onChange={(e) => update({ specialRequirements: e.target.value })}
        />
      </div>

      <div className="m9-footer">
        <button className="m9-service-btn" style={S.backBtn} onClick={() => navigate('/#events')}>
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_back</span>
          Back
        </button>
        <button
          className="m9-service-btn"
          style={S.contBtn(totalSelected === 0)}
          disabled={totalSelected === 0}
          onClick={() => totalSelected > 0 && navigate('/deliverables-and-packages')}
        >
          Continue
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_forward</span>
        </button>
      </div>
    </div>
  );
}
