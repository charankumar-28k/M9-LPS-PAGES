import { useMemo } from 'react';
import { Calendar, Mail, MapPin, Phone, User, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function BookingViewModal({ followUp, isOpen, onClose }) {
  const { enquiries, quotations, communications } = useApp();

  const enquiry = useMemo(
    () => enquiries.find((e) => e.id === followUp?.enquiryId) || null,
    [enquiries, followUp]
  );

  const quotation = useMemo(
    () => quotations.find((q) => q.enquiryId === followUp?.enquiryId) || null,
    [quotations, followUp]
  );

  const history = useMemo(() => {
    if (!followUp) return [];
    return communications.filter(
      (c) =>
        c.enquiryId === followUp.enquiryId ||
        (c.customer || '').toLowerCase() === (followUp.customer || '').toLowerCase()
    );
  }, [communications, followUp]);

  if (!isOpen || !followUp) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-view-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-[16px] border border-[#E5E7EB] shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
      >
        <div className="flex items-center justify-between px-gutter-lg py-gutter-md border-b border-[#E5E7EB] bg-[#F8F9FA]">
          <div>
            <span className="text-[12px] font-medium text-[#6B7280]">
              {followUp.enquiryId}
            </span>
            <h2 id="booking-view-title" className="text-[18px] font-semibold text-[#252525]">
              {enquiry?.customer || followUp.customer}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="p-gutter-xs rounded-full text-[#6B7280] hover:bg-[#E5E7EB]/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-gutter-lg overflow-y-auto flex flex-col gap-gutter-md text-[14px]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md rounded-lg border border-[#E5E7EB] p-gutter-md">
            <div>
              <span className="text-[12px] text-[#6B7280] flex items-center gap-1">
                <Phone className="w-3.5 h-3.5" /> Contact Number
              </span>
              <p className="font-medium text-[#252525] mt-0.5">
                {enquiry?.phone || followUp.phone || '—'}
              </p>
            </div>
            <div>
              <span className="text-[12px] text-[#6B7280] flex items-center gap-1">
                <Mail className="w-3.5 h-3.5" /> Email Address
              </span>
              <p className="font-medium text-[#252525] mt-0.5 break-all">
                {enquiry?.email || followUp.email || '—'}
              </p>
            </div>
            <div>
              <span className="text-[12px] text-[#6B7280]">Event Category</span>
              <p className="font-medium text-[#252525] mt-0.5">
                {enquiry?.category || followUp.eventType || '—'}
              </p>
            </div>
            <div>
              <span className="text-[12px] text-[#6B7280] flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Event Date
              </span>
              <p className="font-medium text-[#252525] mt-0.5">
                {enquiry?.eventDate || '—'}
              </p>
            </div>
            <div>
              <span className="text-[12px] text-[#6B7280] flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> Event Location
              </span>
              <p className="font-medium text-[#252525] mt-0.5">
                {enquiry?.venue || '—'}
              </p>
            </div>
            <div>
              <span className="text-[12px] text-[#6B7280] flex items-center gap-1">
                <User className="w-3.5 h-3.5" /> Assigned RM
              </span>
              <p className="font-medium text-[#252525] mt-0.5">
                {enquiry?.assignedTo || followUp.rmName || 'Ananya Verma'}
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-[#E5E7EB] p-gutter-md">
            <h3 className="text-[13px] font-semibold text-[#252525] uppercase tracking-wider mb-2">
              Selected Package &amp; Quotation Information
            </h3>
            {quotation ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm text-[13px]">
                <div>
                  <span className="text-[#6B7280] block">Package</span>
                  <strong className="text-[#252525]">{quotation.packageName}</strong>
                </div>
                <div>
                  <span className="text-[#6B7280] block">Quotation</span>
                  <strong className="text-[#252525]">
                    {quotation.id} · {quotation.amount}
                  </strong>
                </div>
                <div>
                  <span className="text-[#6B7280] block">Status</span>
                  <strong className="text-[#252525]">{quotation.status}</strong>
                </div>
              </div>
            ) : (
              <p className="text-[13px] text-[#6B7280]">
                No quotation generated yet. Estimated Budget: {enquiry?.budget || '—'}
              </p>
            )}
          </div>

          <div className="rounded-lg border border-[#E5E7EB] p-gutter-md">
            <h3 className="text-[13px] font-semibold text-[#252525] uppercase tracking-wider mb-2">
              Communication History
            </h3>
            {history.length === 0 ? (
              <p className="text-[13px] text-[#6B7280]">No communication history yet.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {history.map((h) => (
                  <div
                    key={h.id}
                    className="p-2.5 rounded-md bg-[#F8F9FA] border border-[#E5E7EB] text-[13px]"
                  >
                    <div className="flex items-center justify-between text-[12px] text-[#6B7280]">
                      <span className="font-medium text-[#252525]">{h.channel}</span>
                      <span>{h.timestamp}</span>
                    </div>
                    <p className="text-[#252525] mt-0.5">{h.summary}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
