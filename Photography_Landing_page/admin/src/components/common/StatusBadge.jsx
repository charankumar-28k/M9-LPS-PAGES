const TONES = {
  success: ['Active', 'Working', 'Completed', 'Paid', 'Success', 'Verified', 'Resolved', 'Approved', 'Available', 'Read'],
  warning: ['Pending', 'Open', 'Unread', 'Medium', 'New', 'Partial', 'On Leave'],
  info: ['In Progress', 'Assigned', 'Advance Paid', 'Review', 'Low'],
  danger: ['Inactive', 'Cancelled', 'Failed', 'Rejected', 'Expired', 'High', 'Unavailable'],
};
const STYLES = {
  success: 'bg-success/10 text-success', warning: 'bg-warning/10 text-warning',
  info: 'bg-info/10 text-info', danger: 'bg-danger/10 text-danger',
};

export default function StatusBadge({ status }) {
  const tone = Object.keys(TONES).find((t) => TONES[t].includes(status)) || 'info';
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${STYLES[tone]}`}>{status}</span>;
}
