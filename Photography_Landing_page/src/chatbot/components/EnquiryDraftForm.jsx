import React, { useState } from 'react';
import {
  INITIAL_ENQUIRY_DRAFT,
  PACKAGE_TIERS,
  validateEnquiryDraft,
} from '../enquiry/enquiryDraft';

const EVENT_CATEGORY_OPTIONS = [
  'Wedding',
  'Pre-Wedding',
  'Engagement',
  'Maternity',
  'Birthday',
  'Corporate',
  'Other',
];

export default function EnquiryDraftForm({ onClose, onPrepared }) {
  const [draft, setDraft] = useState(INITIAL_ENQUIRY_DRAFT);
  const [errors, setErrors] = useState({});
  const [reviewMode, setReviewMode] = useState(false);

  const updateField = (field, value) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleReview = (e) => {
    e.preventDefault();
    const result = validateEnquiryDraft(draft);
    if (!result.isValid) {
      setErrors(result.errors);
      return;
    }
    setReviewMode(true);
  };

  const handleConfirmDraft = () => {
    onPrepared?.(draft);
  };

  if (reviewMode) {
    return (
      <div className="m9-enquiry-card">
        <div className="m9-enquiry-header">
          <span className="m9-enquiry-title">Review Event Enquiry Draft</span>
          <button
            type="button"
            onClick={() => setReviewMode(false)}
            className="m9-enquiry-link-btn"
          >
            Edit
          </button>
        </div>
        <dl className="m9-enquiry-dl">
          <div><dt style={{ display: 'inline', fontWeight: 600 }}>Category:</dt> <dd style={{ display: 'inline', margin: 0 }}>{draft.eventCategory}</dd></div>
          <div><dt style={{ display: 'inline', fontWeight: 600 }}>City / Venue:</dt> <dd style={{ display: 'inline', margin: 0 }}>{draft.cityOrVenue}</dd></div>
          <div><dt style={{ display: 'inline', fontWeight: 600 }}>Date:</dt> <dd style={{ display: 'inline', margin: 0 }}>{draft.eventDate}</dd></div>
          <div><dt style={{ display: 'inline', fontWeight: 600 }}>Package Tier:</dt> <dd style={{ display: 'inline', margin: 0, textTransform: 'capitalize' }}>{draft.packageTier}</dd></div>
          {draft.specialRequirements ? (
            <div><dt style={{ display: 'inline', fontWeight: 600 }}>Notes:</dt> <dd style={{ display: 'inline', margin: 0 }}>{draft.specialRequirements}</dd></div>
          ) : null}
        </dl>
        <p className="m9-enquiry-note">
          Note: An enquiry is not a confirmed booking. Live submission to the backend is pending endpoint integration; you can open the Event Booking portal (/m9/) to submit directly.
        </p>
        <div className="m9-enquiry-actions">
          <button
            type="button"
            onClick={handleConfirmDraft}
            className="m9-enquiry-submit"
          >
            Save Draft to Chat
          </button>
          <button
            type="button"
            onClick={onClose}
            className="m9-enquiry-cancel"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleReview} className="m9-enquiry-card">
      <div className="m9-enquiry-header">
        <span className="m9-enquiry-title">Prepare Event Enquiry</span>
        <button type="button" onClick={onClose} className="m9-enquiry-link-btn">
          Close
        </button>
      </div>
      <div className="m9-enquiry-fields">
        <div>
          <label className="m9-enquiry-label">Event Category *</label>
          <select
            value={draft.eventCategory}
            onChange={(e) => updateField('eventCategory', e.target.value)}
            className="m9-enquiry-control"
          >
            <option value="">Select category...</option>
            {EVENT_CATEGORY_OPTIONS.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          {errors.eventCategory ? <p className="m9-enquiry-error">{errors.eventCategory}</p> : null}
        </div>

        <div>
          <label className="m9-enquiry-label">City or Venue *</label>
          <input
            type="text"
            value={draft.cityOrVenue}
            onChange={(e) => updateField('cityOrVenue', e.target.value)}
            placeholder="e.g. Udaipur / New Delhi"
            className="m9-enquiry-control"
          />
          {errors.cityOrVenue ? <p className="m9-enquiry-error">{errors.cityOrVenue}</p> : null}
        </div>

        <div>
          <label className="m9-enquiry-label">Event Date *</label>
          <input
            type="date"
            value={draft.eventDate}
            onChange={(e) => updateField('eventDate', e.target.value)}
            className="m9-enquiry-control"
          />
          {errors.eventDate ? <p className="m9-enquiry-error">{errors.eventDate}</p> : null}
        </div>

        <div>
          <label className="m9-enquiry-label">Package Tier</label>
          <select
            value={draft.packageTier}
            onChange={(e) => updateField('packageTier', e.target.value)}
            className="m9-enquiry-control"
            style={{ textTransform: 'capitalize' }}
          >
            {PACKAGE_TIERS.map((tier) => (
              <option key={tier} value={tier}>{tier}</option>
            ))}
          </select>
          <p className="m9-enquiry-note" style={{ marginTop: '6px' }}>
            Selected tier: <strong style={{ textTransform: 'capitalize' }}>{draft.packageTier}</strong> — Your Relationship Manager will share the exact INR quotation for this tier.
          </p>
        </div>

        <div>
          <label className="m9-enquiry-label">Special Requirements</label>
          <textarea
            rows={2}
            value={draft.specialRequirements}
            onChange={(e) => updateField('specialRequirements', e.target.value)}
            placeholder="Optional coverage notes..."
            className="m9-enquiry-control"
          />
        </div>

        <button type="submit" className="m9-enquiry-submit">
          Review Enquiry Draft
        </button>
      </div>
    </form>
  );
}
