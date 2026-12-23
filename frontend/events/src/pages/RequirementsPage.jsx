import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import { EVENTS_CONFIG, PACKAGES_CONFIG, BUDGETS_CONFIG, getCombinedSelections } from '../config';

const GOLD = '#B88846';

function EditBtn({ onClick }) {
  return (
    <button onClick={onClick} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '5px 12px', borderRadius: 6, background: '#FFFFFF', border: '1px solid #E5E7EB', color: '#111827', fontFamily: "'Inter', sans-serif", fontSize: 12, cursor: 'pointer' }}>
      <span className="material-symbols-outlined" style={{ fontSize: 14 }}>edit</span>
      Edit
    </button>
  );
}

function Card({ children, style }) {
  return <div style={{ background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: 12, padding: '18px 20px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)', ...style }}>{children}</div>;
}

function CardHeader({ title, onEdit }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 12, marginBottom: 12, borderBottom: '1px solid #E5E7EB' }}>
      <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 16, fontWeight: 700, color: '#111827' }}>{title}</span>
      <EditBtn onClick={onEdit} />
    </div>
  );
}

function Badge({ label, gold }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', padding: '4px 12px', borderRadius: 20, background: '#F9FAFB', border: `1px solid ${gold ? 'rgba(184,136,70,0.45)' : '#E5E7EB'}`, fontFamily: "'Inter', sans-serif", fontSize: 12, color: '#111827' }}>
      {label}
    </span>
  );
}

export default function RequirementsPage() {
  const { formData, update } = useBooking();
  const navigate = useNavigate();
  const [confirmed, setConfirmed] = useState(formData.confirmed);
  const [error, setError] = useState('');

  const { event, services, additionalFeatures, specialRequirements, package: pkg, budget, customer: c } = formData;
  const evObj = EVENTS_CONFIG.find(e => e.id === event);
  const pkgObj = PACKAGES_CONFIG.find(p => p.id === pkg);
  const bdgObj = BUDGETS_CONFIG.find(b => b.id === budget);
  const combinedList = getCombinedSelections(services, additionalFeatures);
  const selectedServiceNames = combinedList.filter(i => i.kind === 'service').map(i => i.name);
  const selectedFeatureNames = combinedList.filter(i => i.kind === 'feature').map(i => i.name);

  async function sendBookingToAdminServer(orderPayload) {
    const body = JSON.stringify({ booking: orderPayload });
    const endpoints = ['/api/admin/bookings'];
    if (
      typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ) {
      endpoints.push('http://localhost:4101/api/admin/bookings');
    }

    for (const endpoint of endpoints) {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body,
        });
        if (res.ok) return;
      } catch {
        // Try fallback endpoint
      }
    }
  }

  function handleSubmit() {
    if (!confirmed) { setError('Please confirm that the information provided above is correct before submitting.'); return; }
    const refId = `ENQ-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const todayStr = new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const serviceNames = combinedList.map((s) => s.name);
    const budgetLabel = bdgObj?.label || pkgObj?.budgetLabel || 'Pending Quotation';

    try {
      const existing = JSON.parse(localStorage.getItem('m9_synced_enquiries') || '[]');
      const entry = {
        id: refId,
        title: evObj?.name || 'Custom Event Photography',
        date: c.eventDate || 'Upcoming Date',
        location: [c.venue, c.eventLocation].filter(Boolean).join(', ') || 'Location TBD',
        status: 'Submitted to Admin',
        badgeClass: 'bg-accent-tint text-on-accent-tint',
        rm: 'Pending Assignment',
        notes: [
          pkgObj ? `${pkgObj.name} Package` : null,
          serviceNames.length ? `Services & Features: ${serviceNames.join(', ')}` : null,
          c.additionalNotes || null,
        ]
          .filter(Boolean)
          .join(' · ') || 'Submitted from Book Any Event flow.',
        quoteAmount: budgetLabel,
        syncedFrom: 'service',
      };
      localStorage.setItem('m9_synced_enquiries', JSON.stringify([entry, ...existing]));
    } catch {
      // Ignore storage errors
    }

    const adminOrderPayload = {
      id: `ord-${refId}`,
      orderId: refId,
      linkedEnquiryId: refId,
      customerName: c.fullName || 'New Customer',
      email: c.email || 'client@memories9.com',
      phone: c.mobile || '+91 98000 00000',
      city: c.eventLocation || 'TBD',
      eventType: evObj?.name || 'Custom Event Photography',
      eventDate: c.eventDate || 'Upcoming Date',
      budget: budgetLabel,
      guests: 150,
      venue: c.venue || 'Location TBD',
      notes:
        [
          pkgObj ? `${pkgObj.name} Package` : null,
          serviceNames.length ? `Services: ${serviceNames.join(', ')}` : null,
          c.additionalNotes || null,
        ]
          .filter(Boolean)
          .join(' · ') || 'Submitted via Book Any Event flow.',
      status: 'New',
      assignedRm: null,
      checklist: [
        { id: 'chk-1', label: 'Initial customer call & requirement confirmation', done: false },
        { id: 'chk-2', label: 'Venue & theme moodboard finalized', done: false },
        { id: 'chk-3', label: 'Vendor quote & budget approved', done: false },
        { id: 'chk-4', label: 'Advance payment verified', done: false },
        { id: 'chk-5', label: 'Final event execution & handover', done: false },
      ],
      payment: {
        totalAmount: budgetLabel,
        advancePaid: '₹0',
        balanceDue: budgetLabel,
        balanceReceivedAmount: '₹0',
        balanceReceived: false,
        method: 'Pending',
        transactionId: `TXN-${refId}`,
        paymentStatus: 'Pending',
      },
      enquiryDetails: {
        source: 'Book Any Event Website',
        enquiryDate: todayStr,
        packageType: pkgObj ? `${pkgObj.name} Package` : 'Custom Plan',
        budgetTier: bdgObj?.tier || pkgObj?.tier || '',
        selectedServices: serviceNames,
        services: selectedServiceNames,
        features: selectedFeatureNames,
        preferredContactTime: c.preferredContactTime || '',
        specialInstructions: c.specialInstructions || '',
        specialRequests: c.additionalNotes || specialRequirements || 'None',
      },
      screenshots: [],
      syncedFrom: 'm9-booking',
    };

    try {
      const existingOrders = JSON.parse(localStorage.getItem('m9_user_orders') || '[]');
      if (Array.isArray(existingOrders)) {
        localStorage.setItem('m9_user_orders', JSON.stringify([adminOrderPayload, ...existingOrders]));
      }
      if (typeof BroadcastChannel !== 'undefined') {
        const ch = new BroadcastChannel('m9_portal_sync_v1');
        ch.postMessage({ origin: 'm9_booking', keys: ['m9_user_orders'], revision: Date.now() });
        ch.close();
      }
    } catch {
      // Ignore storage/broadcast errors
    }

    sendBookingToAdminServer(adminOrderPayload);
    update({ confirmed: true });
    navigate('/thank-you');
  }

  return (
    <div className="m9-page" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="m9-req-grid">
        <Card>
          <CardHeader title="1. Event Details" onEdit={() => navigate('/#events')} />
          <div className="m9-req-kv" style={{ fontFamily: "'Inter', sans-serif", fontSize: 12 }}>
            {[['Selected Event', evObj?.name], ['Event Date', c.eventDate], ['Event Location', c.eventLocation], ['Event Venue', c.venue]].map(([k, v]) => (
              <div key={k}><div style={{ color: '#6B7280', marginBottom: 2 }}>{k}</div><div style={{ fontWeight: 600, color: '#111827' }}>{v || '—'}</div></div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="2. Services & Features" onEdit={() => navigate('/services')} />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {combinedList.length > 0
              ? combinedList.map(item => <Badge key={`${item.kind}-${item.id}`} label={item.name} gold={item.kind === 'service'} />)
              : <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, color: '#6B7280' }}>No services selected.</span>}
          </div>
        </Card>

        <Card>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 12, marginBottom: 12, borderBottom: '1px solid #E5E7EB' }}>
            <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 16, fontWeight: 700, color: '#111827' }}>3. Package &amp; Budget</span>
            <EditBtn onClick={() => navigate('/deliverables-and-packages')} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div>
              <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, color: '#6B7280', marginBottom: 2 }}>Selected Package</div>
              <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 600, color: '#111827' }}>{pkgObj ? `${pkgObj.name} Package` : '—'}</div>
            </div>
            <div>
              <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, color: '#6B7280', marginBottom: 2 }}>Estimated Budget</div>
              <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 16, fontWeight: 600, color: GOLD }}>{bdgObj?.label || pkgObj?.budgetLabel || '—'}</div>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="4. Customer Information" onEdit={() => navigate('/customer-details')} />
        <div className="m9-req-customer" style={{ fontFamily: "'Inter', sans-serif", fontSize: 12 }}>
          {[['Full Name', c.fullName], ['Mobile Number', c.mobile], ['Email Address', c.email]].map(([k, v]) => (
            <div key={k}><div style={{ color: '#6B7280', marginBottom: 2 }}>{k}</div><div style={{ fontWeight: 600, color: '#111827' }}>{v || '—'}</div></div>
          ))}
        </div>
        {c.additionalNotes && (
          <div style={{ marginTop: 12, fontFamily: "'Inter', sans-serif", fontSize: 12 }}>
            <div style={{ color: '#6B7280', marginBottom: 2 }}>Additional Notes</div>
            <div style={{ color: '#111827' }}>{c.additionalNotes}</div>
          </div>
        )}
      </Card>

      <div style={{ background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 12, padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer' }}>
          <input type="checkbox" checked={confirmed} onChange={e => { setConfirmed(e.target.checked); if (e.target.checked) setError(''); }}
            style={{ width: 18, height: 18, marginTop: 2, accentColor: GOLD, flexShrink: 0 }} />
          <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: '#111827' }}>
            I confirm that the information provided above is correct.
          </span>
        </label>
        {error && <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, color: '#BA1A1A', margin: 0 }}>{error}</p>}
        <button onClick={handleSubmit} style={{ width: '100%', padding: '14px', borderRadius: 8, background: GOLD, color: '#FFFFFF', fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 700, letterSpacing: '0.05em', border: 'none', cursor: 'pointer' }}>
          SUBMIT MY REQUIREMENTS
        </button>
      </div>

      <div className="m9-footer">
        <button style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 20px', borderRadius: 8, background: '#FFFFFF', color: '#111827', fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 500, border: '1px solid #E5E7EB', cursor: 'pointer' }}
          onClick={() => navigate('/customer-details')}>
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_back</span>
          Back
        </button>
      </div>
    </div>
  );
}
