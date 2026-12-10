import { useState } from 'react';
import { useBooking } from '../context/BookingContext';
import { EVENTS_CONFIG, SERVICES_CONFIG, FEATURES_CONFIG, PACKAGES_CONFIG, BUDGETS_CONFIG } from '../config';

function Cart({ onClose }) {
  const { formData, update } = useBooking();
  const { event, services, additionalFeatures, package: pkg, budget } = formData;
  const eventObj  = EVENTS_CONFIG.find(e => e.id === event);
  const pkgObj    = PACKAGES_CONFIG.find(p => p.id === pkg);
  const budgetObj = BUDGETS_CONFIG.find(b => b.id === budget);
  const srvList   = services.map(id => SERVICES_CONFIG.find(s => s.id === id)).filter(Boolean);
  const featList  = additionalFeatures.map(id => FEATURES_CONFIG.find(f => f.id === id)).filter(Boolean);

  const GOLD = '#B88846';
  const dt = { fontFamily: "'Inter', sans-serif", fontSize: 10, fontWeight: 600, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 };
  const empty = { fontFamily: "'Inter', sans-serif", fontSize: 12, color: '#9CA3AF', fontStyle: 'italic' };

  function ItemRow({ label, onRemove }) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 10px', borderRadius: 8, background: '#F9FAFB', border: '1px solid #E5E7EB', marginBottom: 6 }}>
        <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, color: '#111827', flex: 1 }}>{label}</span>
        <button onClick={onRemove} title="Remove" style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#BA1A1A', display: 'flex', alignItems: 'center', padding: '0 0 0 8px', flexShrink: 0 }}>
          <span className="material-symbols-outlined" style={{ fontSize: 16 }}>close</span>
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Backdrop */}
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.25)', zIndex: 90 }} />
      {/* Panel */}
      <div className="m9-cart-drawer">
        {/* Header */}
        <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid #E5E7EB', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 20, color: GOLD }}>shopping_bag</span>
            <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 17, fontWeight: 700, color: '#111827' }}>Your Selections</span>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6B7280', display: 'flex', alignItems: 'center' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 22 }}>close</span>
          </button>
        </div>
        {/* Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div>
            <div style={dt}>Event</div>
            {eventObj
              ? <ItemRow label={eventObj.name} onRemove={() => update({ event: null })} />
              : <span style={empty}>Not selected</span>}
          </div>
          <div>
            <div style={dt}>Photography Services</div>
            {srvList.length > 0
              ? srvList.map(s => <ItemRow key={s.id} label={s.name} onRemove={() => update({ services: services.filter(x => x !== s.id) })} />)
              : <span style={empty}>None selected</span>}
          </div>
          <div>
            <div style={dt}>Additional Features</div>
            {featList.length > 0
              ? featList.map(f => <ItemRow key={f.id} label={f.name} onRemove={() => update({ additionalFeatures: additionalFeatures.filter(x => x !== f.id) })} />)
              : <span style={empty}>None selected</span>}
          </div>
          <div>
            <div style={dt}>Package</div>
            {pkgObj
              ? <ItemRow label={`${pkgObj.name} Package`} onRemove={() => update({ package: null })} />
              : <span style={empty}>Not selected</span>}
          </div>
          <div>
            <div style={dt}>Budget</div>
            {budgetObj
              ? <ItemRow label={budgetObj.label} onRemove={() => update({ budget: null })} />
              : <span style={empty}>Not selected</span>}
          </div>
        </div>
        {/* Footer note */}
        <div style={{ padding: '14px 20px', borderTop: '1px solid #E5E7EB', background: '#FFFFFF' }}>
          <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, color: '#6B7280', lineHeight: 1.6, margin: 0 }}>
            Selections update as you progress through each step.
          </p>
        </div>
      </div>
    </>
  );
}

export default function FloatingCart() {
  const [cartOpen, setCartOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const { formData } = useBooking();
  const totalSelected =
    (formData.event ? 1 : 0) +
    formData.services.length +
    formData.additionalFeatures.length +
    (formData.package ? 1 : 0) +
    (formData.budget ? 1 : 0);

  return (
    <>
      <button
        className="m9-cart-fab"
        onClick={() => setCartOpen(true)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        title="View Cart"
        style={{
          borderRadius: '50%',
          background: hovered ? '#A07535' : '#B88846',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: hovered
            ? '0 8px 28px rgba(184,136,70,0.55), 0 2px 8px rgba(0,0,0,0.18)'
            : '0 4px 18px rgba(184,136,70,0.4), 0 2px 6px rgba(0,0,0,0.12)',
          transform: hovered ? 'scale(1.08)' : 'scale(1)',
          transition: 'background 180ms ease, box-shadow 180ms ease, transform 180ms ease',
        }}
      >
        <span
          className="material-symbols-outlined"
          style={{ fontSize: 26, color: '#fff', lineHeight: 1 }}
        >
          shopping_bag
        </span>

        {/* Badge */}
        {totalSelected > 0 && (
          <span
            style={{
              position: 'absolute',
              top: -4,
              right: -4,
              minWidth: 20,
              height: 20,
              borderRadius: 10,
              background: '#111827',
              color: '#fff',
              fontFamily: "'Inter', sans-serif",
              fontSize: 11,
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 5px',
              border: '2px solid #fff',
              boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
              lineHeight: 1,
            }}
          >
            {totalSelected}
          </span>
        )}
      </button>

      {cartOpen && <Cart onClose={() => setCartOpen(false)} />}
    </>
  );
}
