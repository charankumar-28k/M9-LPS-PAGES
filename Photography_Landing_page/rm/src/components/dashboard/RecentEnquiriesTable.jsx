import { Link } from 'react-router-dom';
import { ArrowRight, Eye } from 'lucide-react';
import { STATUS_BADGE_MAP } from '../../data/dashboardData';

export default function RecentEnquiriesTable({ enquiries }) {
  return (
    <div className="lg:col-span-8 bg-light-surface-container rounded-lg border border-light-outline shadow-sm overflow-hidden">
      <div className="p-gutter-lg border-b border-light-outline flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Recent Enquiries
          </h2>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <Link
            to="/enquiries"
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full text-champagne-gold-deep hover:bg-champagne-gold-tint transition-colors duration-state-change"
          >
            <span className="font-label text-label-md">View All</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-high border-b border-light-outline">
            <tr>
              <th
                scope="col"
                className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant"
              >
                Enquiry ID
              </th>
              <th
                scope="col"
                className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant"
              >
                Customer
              </th>
              <th
                scope="col"
                className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant"
              >
                Event Category
              </th>
              <th
                scope="col"
                className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant"
              >
                Event Date
              </th>
              <th
                scope="col"
                className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant"
              >
                Status
              </th>
              <th
                scope="col"
                className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant text-right"
              >
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline">
            {enquiries.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-gutter-md py-gutter-xl text-center font-body text-body-sm text-light-on-surface-variant"
                >
                  No enquiries match your search.
                </td>
              </tr>
            ) : (
              enquiries.map((enquiry) => (
                <tr
                  key={enquiry.id}
                  className="hover:bg-light-surface-container-high transition-colors duration-state-change"
                >
                  <td className="px-gutter-md py-gutter-md font-body text-body-sm text-light-on-surface tabular-nums">
                    {enquiry.id}
                  </td>
                  <td className="px-gutter-md py-gutter-md">
                    <span className="font-title text-title-md text-light-on-surface block">
                      {enquiry.customer}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {enquiry.city}
                    </span>
                  </td>
                  <td className="px-gutter-md py-gutter-md font-body text-body-sm text-light-on-surface">
                    {enquiry.category}
                  </td>
                  <td className="px-gutter-md py-gutter-md font-body text-body-sm text-light-on-surface tabular-nums">
                    {enquiry.eventDate}
                  </td>
                  <td className="px-gutter-md py-gutter-md">
                    <span
                      className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${
                        STATUS_BADGE_MAP[enquiry.status] ||
                        'bg-champagne-gold-tint text-champagne-gold-deep'
                      }`}
                    >
                      {enquiry.status}
                    </span>
                  </td>
                  <td className="px-gutter-md py-gutter-md text-right">
                    <Link
                      to={`/enquiries/${enquiry.id}`}
                      aria-label={`View ${enquiry.id}`}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-light-outline text-light-on-surface hover:bg-champagne-gold-tint"
                    >
                      <Eye className="w-4 h-4" />
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
