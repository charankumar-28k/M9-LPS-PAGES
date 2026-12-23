import { CalendarDays, List, RotateCcw, Search } from 'lucide-react';
import { EVENT_TYPES } from '../../data/dashboardData';

export default function FollowUpFilters({
  filters,
  onChange,
  onClear,
  viewMode,
  onViewModeChange,
}) {
  const hasActiveFilters =
    filters.search ||
    filters.status !== 'All' ||
    filters.eventType !== 'All' ||
    filters.priority !== 'All' ||
    filters.date ||
    filters.sort !== 'earliest';

  return (
    <section
      aria-label="Search and Filter Follow-ups"
      className="bg-light-surface-container rounded-lg border border-light-outline p-gutter-md shadow-sm flex flex-col gap-gutter-md"
    >
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        {/* Search */}
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="Search customer name, enquiry ID, or phone..."
            aria-label="Search follow-ups by customer name, enquiry ID, or phone number"
            className="w-full pl-10 pr-4 py-gutter-sm rounded-full bg-light-surface-container-high border border-light-outline text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-champagne-gold focus:ring-1 focus:ring-champagne-gold"
          />
        </div>

        {/* View Toggle */}
        <div className="inline-flex items-center rounded-full bg-light-surface-container-high border border-light-outline p-1">
          <button
            type="button"
            onClick={() => onViewModeChange('list')}
            aria-pressed={viewMode === 'list'}
            className={`inline-flex items-center gap-gutter-xs px-gutter-md py-1.5 rounded-full font-label text-label-md transition-colors ${
              viewMode === 'list'
                ? 'bg-champagne-gold text-light-on-primary font-semibold'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            <List className="w-4 h-4" />
            <span>List View</span>
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange('calendar')}
            aria-pressed={viewMode === 'calendar'}
            className={`inline-flex items-center gap-gutter-xs px-gutter-md py-1.5 rounded-full font-label text-label-md transition-colors ${
              viewMode === 'calendar'
                ? 'bg-champagne-gold text-light-on-primary font-semibold'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            <CalendarDays className="w-4 h-4" />
            <span>Calendar View</span>
          </button>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-gutter-sm items-end">
        <div>
          <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">
            Status
          </label>
          <select
            value={filters.status}
            onChange={(e) => onChange({ ...filters, status: e.target.value })}
            className="w-full rounded-md border-light-outline bg-light-surface-container text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">All Pending</option>
            <option value="overdue">Overdue</option>
            <option value="today">Today</option>
            <option value="upcoming">Upcoming</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div>
          <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">
            Event Type
          </label>
          <select
            value={filters.eventType}
            onChange={(e) => onChange({ ...filters, eventType: e.target.value })}
            className="w-full rounded-md border-light-outline bg-light-surface-container text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
          >
            <option value="All">All Event Types</option>
            {EVENT_TYPES.map((evt) => (
              <option key={evt} value={evt}>
                {evt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">
            Priority
          </label>
          <select
            value={filters.priority}
            onChange={(e) => onChange({ ...filters, priority: e.target.value })}
            className="w-full rounded-md border-light-outline bg-light-surface-container text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
          >
            <option value="All">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        <div>
          <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">
            Scheduled Date
          </label>
          <input
            type="date"
            value={filters.date}
            onChange={(e) => onChange({ ...filters, date: e.target.value })}
            className="w-full rounded-md border-light-outline bg-light-surface-container text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
          />
        </div>

        <div>
          <label className="block font-label text-label-sm text-light-on-surface-variant mb-1">
            Sort Order
          </label>
          <select
            value={filters.sort}
            onChange={(e) => onChange({ ...filters, sort: e.target.value })}
            className="w-full rounded-md border-light-outline bg-light-surface-container text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
          >
            <option value="earliest">Earliest First</option>
            <option value="latest">Latest First</option>
          </select>
        </div>

        <div>
          <button
            type="button"
            onClick={onClear}
            disabled={!hasActiveFilters}
            className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2 rounded-md border border-light-outline-variant font-label text-label-md text-light-on-surface hover:bg-champagne-gold-tint disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Clear Filters</span>
          </button>
        </div>
      </div>
    </section>
  );
}
