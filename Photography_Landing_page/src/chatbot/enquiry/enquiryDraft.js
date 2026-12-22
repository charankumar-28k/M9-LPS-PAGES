/**
 * Structured preliminary event enquiry draft collector.
 *
 * IMPORTANT:
 * - An event enquiry is NOT a confirmed booking.
 * - Does NOT submit to backend until POST /api/events/enquiries is verified and enabled.
 */

export const PACKAGE_TIERS = ['budget', 'premium', 'elite', 'luxury'];

export const INITIAL_ENQUIRY_DRAFT = {
  eventCategory: '',
  cityOrVenue: '',
  eventDate: '',
  guestCount: '',
  packageTier: 'premium',
  budgetInr: '',
  specialRequirements: '',
};

export function validateEnquiryDraft(draft) {
  const errors = {};
  if (!draft.eventCategory?.trim()) {
    errors.eventCategory = 'Please select or enter an event category.';
  }
  if (!draft.cityOrVenue?.trim()) {
    errors.cityOrVenue = 'Please enter the city or venue.';
  }
  if (!draft.eventDate?.trim()) {
    errors.eventDate = 'Please choose an approximate or exact event date.';
  }
  if (draft.guestCount !== '' && (Number.isNaN(Number(draft.guestCount)) || Number(draft.guestCount) <= 0)) {
    errors.guestCount = 'Guest count must be a positive number.';
  }
  if (!PACKAGE_TIERS.includes(draft.packageTier)) {
    errors.packageTier = 'Please select a valid package tier.';
  }
  if (draft.budgetInr !== '' && (Number.isNaN(Number(draft.budgetInr)) || Number(draft.budgetInr) <= 0)) {
    errors.budgetInr = 'Budget must be a positive INR amount.';
  }
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
