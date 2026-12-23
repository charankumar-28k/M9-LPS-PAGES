import { useMemo, useState } from 'react';
import { Clock, Download, Eye, LogIn, LogOut, Shield } from 'lucide-react';
import { PRODUCT_MANAGERS, RELATIONSHIP_MANAGERS } from '../../data/team.js';
import useLocalStorage from '../../hooks/useLocalStorage.js';
import { downloadCsv, toCsv } from '../../utils/csv.js';
import SearchBar from '../../components/common/SearchBar.jsx';
import FilterDropdown from '../../components/common/FilterDropdown.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Modal from '../../components/common/Modal.jsx';

const LOGIN_TIMES = ['09:02 AM', '09:15 AM', '08:55 AM', '09:30 AM', '09:10 AM', '09:20 AM', '09:05 AM', '08:50 AM'];
const LOGOUT_TIMES = ['Active now', '06:15 PM', 'Active now', '06:30 PM', 'Active now', '05:55 PM', 'Active now', '06:10 PM'];
const DAILY_HOURS = ['7h 45m', '8h 15m', '7h 50m', '8h 05m', '7h 30m', '8h 20m', '7h 55m', '8h 10m'];
const AVG_HOURS = ['8h 05m', '8h 12m', '7h 55m', '8h 18m', '7h 48m', '8h 10m', '8h 00m', '8h 15m'];
const LAST_ACTIONS = [
  'Updated checklist & balance status',
  'Verified customer advance payment',
  'Uploaded product delivery receipt',
  'Assigned event vendor & venue details',
  'Reviewed weekly delivery report',
  'Updated order progress to Completed',
];

function buildDailyLogs(idx) {
  const days = ['11 Dec 2026', '10 Dec 2026', '09 Dec 2026', '08 Dec 2026', '07 Dec 2026'];
  return days.map((date, dIdx) => ({
    date,
    login: LOGIN_TIMES[(idx + dIdx) % LOGIN_TIMES.length],
    logout: dIdx === 0 ? LOGOUT_TIMES[idx % LOGOUT_TIMES.length] : ['06:10 PM', '06:25 PM', '05:50 PM', '06:15 PM', '06:00 PM'][(idx + dIdx) % 5],
    hours: DAILY_HOURS[(idx + dIdx) % DAILY_HOURS.length],
  }));
}

export default function ActivityLogsPage() {
  const [rms] = useLocalStorage('m9_relationship_managers', RELATIONSHIP_MANAGERS);
  const [pms] = useLocalStorage('m9_product_managers', PRODUCT_MANAGERS);
  const [q, setQ] = useState('');
  const [positionFilter, setPositionFilter] = useState('All');
  const [selectedMember, setSelectedMember] = useState(null);

  const memberLogs = useMemo(() => {
    const adminEntry = {
      id: 'admin-1',
      userId: 'ADM-001',
      name: 'Admin User',
      position: 'Super Admin',
      status: 'Working',
    };
    const combined = [
      adminEntry,
      ...rms.map((m) => ({
        id: m.id,
        userId: m.userId,
        name: m.name,
        position: m.role || 'Relationship Manager',
        status: m.status || 'Working',
      })),
      ...pms.map((m) => ({
        id: m.id,
        userId: m.userId,
        name: m.name,
        position: m.role || 'Product Manager',
        status: m.status || 'Working',
      })),
    ];

    return combined.map((m, idx) => {
      const loginTime = LOGIN_TIMES[idx % LOGIN_TIMES.length];
      const logoutTime = LOGOUT_TIMES[idx % LOGOUT_TIMES.length];
      return {
        ...m,
        loginTime,
        logoutTime,
        activeHoursToday: DAILY_HOURS[idx % DAILY_HOURS.length],
        avgHoursPerDay: AVG_HOURS[idx % AVG_HOURS.length],
        lastAction: LAST_ACTIONS[idx % LAST_ACTIONS.length],
        dailyLogs: buildDailyLogs(idx),
      };
    });
  }, [rms, pms]);

  const positions = useMemo(() => ['All', ...new Set(memberLogs.map((m) => m.position))], [memberLogs]);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return memberLogs.filter((m) => {
      const matchesQuery =
        !query ||
        m.name.toLowerCase().includes(query) ||
        m.userId.toLowerCase().includes(query) ||
        m.position.toLowerCase().includes(query) ||
        m.lastAction.toLowerCase().includes(query);
      const matchesPos = positionFilter === 'All' || m.position === positionFilter;
      return matchesQuery && matchesPos;
    });
  }, [memberLogs, q, positionFilter]);

  const exportCsv = () => {
    const cols = ['User ID', 'Member Name', 'Position', 'Login Time', 'Logout Time', 'Active Hours Today', 'Avg Hours / Day', 'Status'];
    const rows = filtered.map((m) => ({
      'User ID': m.userId,
      'Member Name': m.name,
      Position: m.position,
      'Login Time': m.loginTime,
      'Logout Time': m.logoutTime,
      'Active Hours Today': m.activeHoursToday,
      'Avg Hours / Day': m.avgHoursPerDay,
      Status: m.status,
    }));
    downloadCsv('member-activity-logs', toCsv(cols, rows));
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Activity Logs</h1>
          <p className="mt-1 text-muted">Track each member&apos;s position, daily active hours, login and logout time details.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={exportCsv}>
          <Download size={15} />
          Export CSV
        </button>
      </div>

      <div className="mb-5 flex flex-wrap gap-3">
        <SearchBar
          className="min-w-[220px] flex-1"
          value={q}
          onChange={setQ}
          placeholder="Search member name, ID, position or activity…"
        />
        <FilterDropdown
          value={positionFilter === 'All' ? 'All positions' : positionFilter}
          options={positions}
          onChange={setPositionFilter}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="card p-10 text-center text-muted">No members match your search or filter.</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((member) => (
            <div key={member.id} className="card flex flex-col justify-between p-5">
              <div>
                <div className="mb-3 flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-medium text-muted">{member.userId}</span>
                    <h3 className="text-base font-semibold text-ink">{member.name}</h3>
                  </div>
                  <StatusBadge status={member.status} />
                </div>

                <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-activeNav px-2.5 py-0.5 text-xs font-medium text-ink">
                  <Shield size={12} className="text-gold" />
                  {member.position}
                </div>

                <div className="space-y-2 rounded-xl bg-beige p-3.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-muted">
                      <LogIn size={13} className="text-success" />
                      Login Time
                    </span>
                    <span className="font-medium text-ink">{member.loginTime}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-muted">
                      <LogOut size={13} className="text-danger" />
                      Logout Time
                    </span>
                    <span className={`font-medium ${member.logoutTime === 'Active now' ? 'text-success' : 'text-ink'}`}>
                      {member.logoutTime}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-muted">
                      <Clock size={13} className="text-gold" />
                      Active Hours (Today)
                    </span>
                    <span className="font-semibold text-ink">{member.activeHoursToday}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted">Avg Active / Day</span>
                    <span className="font-medium text-ink">{member.avgHoursPerDay}</span>
                  </div>
                </div>

                <p className="mt-3 text-xs text-muted">
                  <span className="font-medium text-ink">Last Activity: </span>
                  {member.lastAction}
                </p>
              </div>

              <div className="mt-4 border-t border-cardBorder/60 pt-3">
                <button
                  type="button"
                  className="btn btn-primary btn-sm w-full justify-center"
                  onClick={() => setSelectedMember(member)}
                >
                  <Eye size={14} />
                  View Daily Log
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Member Daily Active Hours & Login/Logout History Modal */}
      <Modal
        open={Boolean(selectedMember)}
        title={selectedMember ? `${selectedMember.name} (${selectedMember.userId}) — Activity Log` : 'Activity Log'}
        onClose={() => setSelectedMember(null)}
        maxWidth="max-w-2xl"
        footer={<button type="button" className="btn btn-primary" onClick={() => setSelectedMember(null)}>Close</button>}
      >
        {selectedMember && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-beige p-3.5 text-xs">
              <div>
                <p className="text-muted">Position</p>
                <p className="font-semibold text-ink">{selectedMember.position}</p>
              </div>
              <div>
                <p className="text-muted">Avg Active Hours / Day</p>
                <p className="font-semibold text-ink">{selectedMember.avgHoursPerDay}</p>
              </div>
              <StatusBadge status={selectedMember.status} />
            </div>

            <div className="overflow-x-auto rounded-xl border border-cardBorder">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-cardBorder bg-beige text-muted">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Date</th>
                    <th className="px-4 py-2.5 font-medium">Login Time</th>
                    <th className="px-4 py-2.5 font-medium">Logout Time</th>
                    <th className="px-4 py-2.5 font-medium">Active Hours</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cardBorder/60">
                  {selectedMember.dailyLogs.map((log) => (
                    <tr key={log.date} className="hover:bg-beige/40">
                      <td className="px-4 py-2.5 font-medium text-ink">{log.date}</td>
                      <td className="px-4 py-2.5 text-ink">{log.login}</td>
                      <td className={`px-4 py-2.5 ${log.logout === 'Active now' ? 'font-medium text-success' : 'text-ink'}`}>
                        {log.logout}
                      </td>
                      <td className="px-4 py-2.5 font-semibold text-ink">{log.hours}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
