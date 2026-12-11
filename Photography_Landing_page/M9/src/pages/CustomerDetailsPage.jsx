import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';

const GOLD = '#B88846';

const inputStyle = (err) => ({
  width: '100%', padding: '10px 14px', borderRadius: 8, boxSizing: 'border-box',
  border: `1px solid ${err ? '#BA1A1A' : '#E5E7EB'}`,
  background: '#FFFFFF', fontFamily: "'Inter', sans-serif", fontSize: 13, color: '#111827', outline: 'none',
});

const labelStyle = { fontFamily: "'Inter', sans-serif", fontSize: 13, fontWeight: 500, color: '#111827', marginBottom: 6, display: 'block' };
const errStyle = { fontFamily: "'Inter', sans-serif", fontSize: 11, color: '#BA1A1A', marginTop: 4 };

function Field({ label, required, error, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <label style={labelStyle}>
        {label}
        {required ? <span style={{ color: '#BA1A1A' }}> *</span> : <span style={{ color: '#6B7280', fontWeight: 400 }}> (Optional)</span>}
      </label>
      {children}
      {error && <span style={errStyle}>{error}</span>}
    </div>
  );
}

function validate(c) {
  const errs = {};
  if (!c.fullName?.trim() || c.fullName.trim().length < 2) errs.fullName = 'Please enter your full name.';
  const mob = (c.mobile || '').replace(/[\s\-+]/g, '').replace(/^91/, '');
  if (!/^[6-9]\d{9}$/.test(mob)) errs.mobile = 'Please enter a valid 10-digit Indian mobile number.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((c.email || '').trim())) errs.email = 'Please enter a valid email address.';
  if (!c.eventDate) errs.eventDate = 'Please select your event date.';
  if (!c.eventLocation?.trim() || c.eventLocation.trim().length < 2) errs.eventLocation = 'Please enter your event location.';
  if (!c.venue?.trim() || c.venue.trim().length < 2) errs.venue = 'Please enter your event venue.';
  return errs;
}

export default function CustomerDetailsPage() {
  const { formData, updateCustomer } = useBooking();
  const navigate = useNavigate();
  const c = formData.customer;
  const [errors, setErrors] = useState({});
  const today = new Date().toISOString().split('T')[0];

  function set(field, val) {
    updateCustomer({ [field]: val });
    if (errors[field]) setErrors(prev => { const e = { ...prev }; delete e[field]; return e; });
  }

  function handleContinue() {
    const errs = validate(c);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    navigate('/requirements');
  }

  return (
    <div className="m9-page">
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, color: '#BA1A1A' }}>* indicates required field</span>
      </div>

      <div style={{ background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: 12, padding: '24px 20px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
        <div className="m9-form-grid">
          <Field label="Full Name" required error={errors.fullName}>
            <input style={inputStyle(errors.fullName)} type="text" placeholder="e.g. Ananya Krishnan" value={c.fullName} onChange={e => set('fullName', e.target.value)} />
          </Field>
          <Field label="Mobile Number" required error={errors.mobile}>
            <input style={inputStyle(errors.mobile)} type="tel" placeholder="e.g. 9876543210" value={c.mobile} onChange={e => set('mobile', e.target.value)} />
          </Field>
          <Field label="Email Address" required error={errors.email}>
            <input style={inputStyle(errors.email)} type="email" placeholder="e.g. ananya@example.com" value={c.email} onChange={e => set('email', e.target.value)} />
          </Field>
          <Field label="Event Date" required error={errors.eventDate}>
            <input style={inputStyle(errors.eventDate)} type="date" min={today} value={c.eventDate} onChange={e => set('eventDate', e.target.value)} />
          </Field>
          <Field label="Event Location" required error={errors.eventLocation}>
            <input style={inputStyle(errors.eventLocation)} type="text" placeholder="e.g. Chennai, Tamil Nadu" value={c.eventLocation} onChange={e => set('eventLocation', e.target.value)} />
          </Field>
          <Field label="Event Venue" required error={errors.venue}>
            <input style={inputStyle(errors.venue)} type="text" placeholder="e.g. Taj Coromandel / Residence" value={c.venue} onChange={e => set('venue', e.target.value)} />
          </Field>
          <Field label="Preferred Contact Time">
            <select style={inputStyle(false)} value={c.preferredContactTime} onChange={e => set('preferredContactTime', e.target.value)}>
              <option value="">Anytime during business hours</option>
              <option value="Morning (9 AM – 12 PM)">Morning (9 AM – 12 PM)</option>
              <option value="Afternoon (12 PM – 4 PM)">Afternoon (12 PM – 4 PM)</option>
              <option value="Evening (4 PM – 8 PM)">Evening (4 PM – 8 PM)</option>
            </select>
          </Field>
          <Field label="Special Instructions">
            <input style={inputStyle(false)} type="text" placeholder="e.g. Gate entry details or ceremony timings" value={c.specialInstructions} onChange={e => set('specialInstructions', e.target.value)} />
          </Field>
          <div style={{ gridColumn: '1 / -1' }}>
            <Field label="Additional Notes">
              <textarea rows={3} style={{ ...inputStyle(false), resize: 'vertical' }}
                placeholder="Tell us about your ceremony schedule, multi-day events, or anything else..."
                value={c.additionalNotes} onChange={e => set('additionalNotes', e.target.value)} />
            </Field>
          </div>
        </div>
      </div>

      <div className="m9-footer">
        <button style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 20px', borderRadius: 8, background: '#FFFFFF', color: '#111827', fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 500, border: '1px solid #E5E7EB', cursor: 'pointer' }}
          onClick={() => navigate('/deliverables-and-packages')}>
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_back</span>
          Back
        </button>
        <button style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 28px', borderRadius: 8, background: GOLD, color: '#FFFFFF', fontFamily: "'Inter', sans-serif", fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer' }}
          onClick={handleContinue}>
          Continue
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_forward</span>
        </button>
      </div>
    </div>
  );
}
