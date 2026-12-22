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
      <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F6F3] p-3 text-xs text-[#1E1712]">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-semibold text-[#3F2512]">Review Event Enquiry Draft</span>
          <button
            type="button"
            onClick={() => setReviewMode(false)}
            className="text-[#7F5618] underline hover:text-[#3F2512]"
          >
            Edit
          </button>
        </div>
        <dl className="space-y-1 text-[#4A3320]">
          <div><dt className="inline font-medium">Category:</dt> <dd className="inline">{draft.eventCategory}</dd></div>
          <div><dt className="inline font-medium">City / Venue:</dt> <dd className="inline">{draft.cityOrVenue}</dd></div>
          <div><dt className="inline font-medium">Date:</dt> <dd className="inline">{draft.eventDate}</dd></div>
          <div><dt className="inline font-medium">Guests:</dt> <dd className="inline">{draft.guestCount || 'Not specified'}</dd></div>
          <div><dt className="inline font-medium">Package Tier:</dt> <dd className="inline capitalize">{draft.packageTier}</dd></div>
          <div><dt className="inline font-medium">Budget (INR):</dt> <dd className="inline">{draft.budgetInr ? `₹${draft.budgetInr}` : 'Not specified'}</dd></div>
          {draft.specialRequirements ? (
            <div><dt className="inline font-medium">Notes:</dt> <dd className="inline">{draft.specialRequirements}</dd></div>
          ) : null}
        </dl>
        <p className="mt-2 rounded bg-[#FFF2DF] px-2 py-1.5 text-[11px] text-[#462B00]">
          Note: An enquiry is not a confirmed booking. Live submission to the backend is pending endpoint integration; you can open the Event Booking portal (/m9/) to submit directly.
        </p>
        <div className="mt-2.5 flex gap-2">
          <button
            type="button"
            onClick={handleConfirmDraft}
            className="flex-1 rounded-lg bg-[#3F2512] px-3 py-1.5 font-medium text-white hover:bg-[#1E1712]"
          >
            Save Draft to Chat
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 font-medium text-[#4A3320] hover:bg-[#EFECE6]"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleReview} className="rounded-xl border border-[#E5E7EB] bg-[#F7F6F3] p-3 text-xs text-[#1E1712]">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-semibold text-[#3F2512]">Prepare Event Enquiry</span>
        <button type="button" onClick={onClose} className="text-[#4A3320] hover:text-[#1E1712]">
          Close
        </button>
      </div>
      <div className="space-y-2">
        <div>
          <label className="mb-0.5 block font-medium text-[#4A3320]">Event Category *</label>
          <select
            value={draft.eventCategory}
            onChange={(e) => updateField('eventCategory', e.target.value)}
            className="w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs focus:border-[#B88846] focus:outline-none"
          >
            <option value="">Select category...</option>
            {EVENT_CATEGORY_OPTIONS.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          {errors.eventCategory ? <p className="mt-0.5 text-[11px] text-[#BA1A1A]">{errors.eventCategory}</p> : null}
        </div>

        <div>
          <label className="mb-0.5 block font-medium text-[#4A3320]">City or Venue *</label>
          <input
            type="text"
            value={draft.cityOrVenue}
            onChange={(e) => updateField('cityOrVenue', e.target.value)}
            placeholder="e.g. Udaipur / New Delhi"
            className="w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs focus:border-[#B88846] focus:outline-none"
          />
          {errors.cityOrVenue ? <p className="mt-0.5 text-[11px] text-[#BA1A1A]">{errors.cityOrVenue}</p> : null}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-0.5 block font-medium text-[#4A3320]">Event Date *</label>
            <input
              type="date"
              value={draft.eventDate}
              onChange={(e) => updateField('eventDate', e.target.value)}
              className="w-full rounded-lg border border-[#E5E7EB] bg-white px-2 py-1.5 text-xs focus:border-[#B88846] focus:outline-none"
            />
            {errors.eventDate ? <p className="mt-0.5 text-[11px] text-[#BA1A1A]">{errors.eventDate}</p> : null}
          </div>
          <div>
            <label className="mb-0.5 block font-medium text-[#4A3320]">Guest Count</label>
            <input
              type="number"
              min="1"
              value={draft.guestCount}
              onChange={(e) => updateField('guestCount', e.target.value)}
              placeholder="e.g. 150"
              className="w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs focus:border-[#B88846] focus:outline-none"
            />
            {errors.guestCount ? <p className="mt-0.5 text-[11px] text-[#BA1A1A]">{errors.guestCount}</p> : null}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-0.5 block font-medium text-[#4A3320]">Package Tier</label>
            <select
              value={draft.packageTier}
              onChange={(e) => updateField('packageTier', e.target.value)}
              className="w-full rounded-lg border border-[#E5E7EB] bg-white px-2 py-1.5 text-xs capitalize focus:border-[#B88846] focus:outline-none"
            >
              {PACKAGE_TIERS.map((tier) => (
                <option key={tier} value={tier}>{tier}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-0.5 block font-medium text-[#4A3320]">Budget (INR ₹)</label>
            <input
              type="number"
              min="1"
              value={draft.budgetInr}
              onChange={(e) => updateField('budgetInr', e.target.value)}
              placeholder="e.g. 150000"
              className="w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs focus:border-[#B88846] focus:outline-none"
            />
            {errors.budgetInr ? <p className="mt-0.5 text-[11px] text-[#BA1A1A]">{errors.budgetInr}</p> : null}
          </div>
        </div>

        <div>
          <label className="mb-0.5 block font-medium text-[#4A3320]">Special Requirements</label>
          <textarea
            rows={2}
            value={draft.specialRequirements}
            onChange={(e) => updateField('specialRequirements', e.target.value)}
            placeholder="Optional coverage notes..."
            className="w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs focus:border-[#B88846] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          className="w-full rounded-lg bg-[#3F2512] px-3 py-1.5 font-medium text-white hover:bg-[#1E1712]"
        >
          Review Enquiry Draft
        </button>
      </div>
    </form>
  );
}
