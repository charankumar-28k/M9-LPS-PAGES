import { useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import { EVENTS_CONFIG, PACKAGES_CONFIG, BUDGETS_CONFIG } from '../config';
import { getHomeLandingUrl, getUserDashboardUrl } from '../utils/dashboardUrl';

const GOLD = '#B88846';

export default function ThankYouPage() {
  const { formData } = useBooking();
  const navigate = useNavigate();
  const { event, package: pkg, budget } = formData;

  const eventName = EVENTS_CONFIG.find(e => e.id === event)?.name || '—';
  const pkgName = PACKAGES_CONFIG.find(p => p.id === pkg)?.name;
  const budgetLabel = BUDGETS_CONFIG.find(b => b.id === budget)?.label || '—';

  return (
    <div className="m9-ty-page">
      <a
        href={getHomeLandingUrl()}
        aria-label="Memories 9 Home"
        style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}
      >
        <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#F9FAFB', border: `2px solid ${GOLD}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span className="material-symbols-outlined" style={{ fontSize: 24, color: '#111827' }}>photo_camera</span>
        </div>
        <img src={`${import.meta.env.BASE_URL}memories-9-logo.png`} alt="Memories 9" style={{ height: 36, width: 'auto', display: 'block' }} />
      </a>

      <div style={{ textAlign: 'center' }}>
        <h1 style={{ fontFamily: "'Inter', sans-serif", fontSize: 32, fontWeight: 700, color: '#111827', marginBottom: 8 }}>
          Thank You for Trusting Memories 9!
        </h1>
        <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 18, fontWeight: 600, color: '#374151' }}>
          Your memories deserve to be captured beautifully.
        </p>
      </div>

      <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, color: '#6B7280', textAlign: 'center', lineHeight: 1.7, maxWidth: 520 }}>
        Your event requirements have been successfully submitted. Our Relationship Manager will contact you shortly to understand your expectations and assist you with the best possible quotation.
      </p>

      <div style={{ width: '100%', background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: 12, padding: '20px 24px' }}>
        <div className="m9-ty-grid">
          <div>
            <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, fontWeight: 500, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>Enquiry Reference Number</div>
            <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 18, fontWeight: 700, color: '#111827' }}>M9-2026-7492A</div>
          </div>
          <div>
            <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, fontWeight: 500, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>Submission Status</div>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 10px', borderRadius: 999, background: '#EDF7EF', color: '#2E6B3E', fontFamily: "'Inter', sans-serif", fontSize: 12 }}>
              <span className="material-symbols-outlined" style={{ fontSize: 14 }}>check_circle</span>
              Enquiry Submitted
            </span>
          </div>
          <div>
            <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, fontWeight: 500, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>Selected Event</div>
            <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, color: '#111827' }}>{eventName}</div>
          </div>
          <div>
            <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, fontWeight: 500, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>Selected Package</div>
            <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, color: '#111827' }}>{pkgName ? `${pkgName} Package` : '—'}</div>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, fontWeight: 500, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>Preferred Budget</div>
            <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 16, fontWeight: 600, color: GOLD }}>{budgetLabel}</div>
          </div>
        </div>
      </div>

      <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, color: '#6B7280', textAlign: 'center', lineHeight: 1.6 }}>
        Frontend demonstration preview: This enquiry summary is not a confirmed booking and has not been transmitted to a live backend database yet. Only an authorised Relationship Manager can confirm your booking.
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
        <a
          href={getUserDashboardUrl('enquiries')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 24px', borderRadius: 8, background: '#111827', color: '#FFFFFF', fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 600, textDecoration: 'none' }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>space_dashboard</span>
          View in User Dashboard
        </a>
        <button
          onClick={() => navigate('/')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 32px', borderRadius: 8, background: GOLD, color: '#FFFFFF', fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer' }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>home</span>
          Back to Memories 9
        </button>
      </div>
    </div>
  );
}
