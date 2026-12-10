export const STEP_HEADINGS = {
  '/event-booking-experience': { heading: "Let's Create Your Memories",        sub: 'Tell us about your special occasion and photography requirements.' },
  '/services':                  { heading: 'What Services Are You Looking For?', sub: 'Choose the photography and videography services you need.' },
  '/features':                  { heading: 'Enhance Your Special Event',         sub: 'Add special features to make your memories even more memorable.' },
  '/deliverables-and-packages': { heading: 'Choose Your Deliverables',           sub: 'Select the experience that best matches your expectations.' },
  '/estimation':                { heading: 'Plan Your Photography Budget',       sub: 'Select your preferred investment range for your special occasion.' },
  '/customer-details':          { heading: 'Contact & Event Information',        sub: 'Share your details so our team can understand your requirements.' },
  '/requirements':              { heading: 'Review Your Requirements',           sub: 'Please review your selections before submitting your enquiry.' },
};

export default function PageHeader({ path }) {
  const info = STEP_HEADINGS[path];
  if (!info) return null;
  return (
    <div className="m9-page-header">
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
        <span style={{ width: 28, height: 28, borderRadius: '50%', background: '#F9FAFB', border: '1px solid #E5E7EB', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#B88846', flexShrink: 0 }}>
          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>photo_camera</span>
        </span>
        <img src={`${import.meta.env.BASE_URL}memories-9-logo.png`} alt="Memories 9" style={{ height: 32, width: 'auto', display: 'block' }} />
      </div>
      <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#6B7280', marginBottom: 10 }}>Capture. Create. Cherish.</p>
      <h1 className="m9-page-header-title">{info.heading}</h1>
      <p className="m9-page-header-sub">{info.sub}</p>
    </div>
  );
}
