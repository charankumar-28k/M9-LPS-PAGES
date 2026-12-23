import { useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function RequestAssignmentModal({ isOpen, onClose }) {
  const { showToast, profile } = useApp();
  const [category, setCategory] = useState('Any Category');
  const [count, setCount] = useState('3');
  const [note, setNote] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    showToast(
      `Requested ${count} new ${category} assignment(s) from Admin (${profile.name})`
    );
    setNote('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="req-assignment-title"
    >
      <div className="bg-white rounded-lg border border-[#E5E7EB] shadow-xl w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between px-gutter-lg py-gutter-md border-b border-[#E5E7EB] bg-[#F8F9FA]">
          <h2 id="req-assignment-title" className="text-[18px] font-semibold text-[#252525]">
            Request New Assignment
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-gutter-xs rounded-full text-[#6B7280] hover:bg-[#E5E7EB]/50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-gutter-lg flex flex-col gap-gutter-md">
          <div>
            <label className="block text-[13px] font-medium text-[#252525] mb-1">
              Preferred Event Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-md border-[#E5E7EB] bg-white text-[14px] focus:border-[#64748B] focus:ring-[#64748B]"
            >
              <option>Any Category</option>
              <option>Wedding Photography</option>
              <option>Pre-Wedding Shoot</option>
              <option>Engagement Ceremony</option>
              <option>Maternity &amp; Album</option>
              <option>Birthday Photography</option>
              <option>Corporate Events</option>
            </select>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#252525] mb-1">
              Number of Enquiries
            </label>
            <select
              value={count}
              onChange={(e) => setCount(e.target.value)}
              className="w-full rounded-md border-[#E5E7EB] bg-white text-[14px] focus:border-[#64748B] focus:ring-[#64748B]"
            >
              <option value="1">1 Enquiry</option>
              <option value="3">3 Enquiries</option>
              <option value="5">5 Enquiries</option>
              <option value="10">10 Enquiries</option>
            </select>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#252525] mb-1">
              Note to Studio Admin
            </label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional bandwidth or city preference..."
              className="w-full rounded-md border-[#E5E7EB] bg-white text-[14px] focus:border-[#64748B] focus:ring-[#64748B]"
            />
          </div>

          <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-[#E5E7EB]">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-md py-gutter-xs rounded-full border border-[#E5E7EB] bg-white text-[14px] font-medium text-[#252525] hover:bg-[#F8F9FA]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-gutter-lg py-gutter-xs rounded-full bg-[#252525] text-white text-[14px] font-semibold hover:bg-[#374151]"
            >
              Send Request
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
