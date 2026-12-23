/**
 * Normalizes structured event details from synced bookings or legacy note strings
 * so both EnquiryDetailsPage and EnquiryDetailsDrawer render complete event data.
 */
export function extractEventDetails(enquiry) {
  if (!enquiry) {
    return {
      packageName: '',
      servicesList: [],
      featuresList: [],
      additionalNotes: '',
    };
  }

  const rawNotes = String(enquiry.notes || '');
  const segments = rawNotes
    .split('·')
    .map((s) => s.trim())
    .filter(Boolean);

  let packageName = enquiry.packageType || '';
  if (!packageName) {
    const pkgSeg = segments.find((s) => /package$/i.test(s));
    if (pkgSeg) packageName = pkgSeg;
  }

  const rawServices = Array.isArray(enquiry.services) && enquiry.services.length > 0
    ? enquiry.services
    : Array.isArray(enquiry.selectedServices) && enquiry.selectedServices.length > 0
    ? enquiry.selectedServices
    : [];

  let servicesList = rawServices;
  if (servicesList.length === 0) {
    const srvSeg = segments.find((s) => /^services(?:\s*&\s*features)?:/i.test(s));
    if (srvSeg) {
      servicesList = srvSeg
        .replace(/^services(?:\s*&\s*features)?:\s*/i, '')
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }

  const featuresList = Array.isArray(enquiry.features) ? enquiry.features.filter(Boolean) : [];

  const remainingSegments = segments.filter(
    (s) => s !== packageName && !/^services(?:\s*&\s*features)?:/i.test(s)
  );
  const parsedTrailing = remainingSegments.join(' · ');
  const explicitSpecial =
    enquiry.specialRequests && enquiry.specialRequests !== 'None' ? enquiry.specialRequests : '';

  const additionalNotes = explicitSpecial || parsedTrailing || rawNotes || 'No additional notes provided.';

  return {
    packageName,
    servicesList,
    featuresList,
    additionalNotes,
  };
}
