import { useCallback, useEffect, useMemo, useState } from 'react';
import { Briefcase, Download, Eye, EyeOff, Pencil, Plus, Trash2, TrendingUp, UserCheck } from 'lucide-react';
import { downloadCsv, toCsv } from '../../utils/csv.js';
import SearchBar from '../../components/common/SearchBar.jsx';
import Modal from '../../components/common/Modal.jsx';
import { supabase } from '../../lib/supabaseClient.js';
import { createAuthenticatedApiClient } from '../../../../../shared/auth/apiClient.js';

const apiFetch = createAuthenticatedApiClient(async () => {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token || null;
});

const TABS = [
  { key: 'rm', label: 'Relationship Manager', icon: UserCheck },
  { key: 'pm', label: 'Product Manager', icon: Briefcase },
];

const DELIVERED_COLUMNS = ['Username', 'Product', 'Price', 'Address'];

export default function UsersPage() {
  const [activeTab, setActiveTab] = useState('rm');
  const [q, setQ] = useState('');
  const [visiblePasswords, setVisiblePasswords] = useState({});
  const [rms, setRms] = useState([]);
  const [pms, setPms] = useState([]);
  const [staffError, setStaffError] = useState('');
  const [staffSuccess, setStaffSuccess] = useState('');
  const [creating, setCreating] = useState(false);

  const loadStaff = useCallback(async () => {
    try {
      let profiles = [];
      let roles = [];
      try {
        const res = await apiFetch('/api/admin/staff');
        profiles = res?.staff || [];
        roles = res?.roles || [];
      } catch (err) {
        if (supabase) {
          const [{ data: pData }, { data: rData }] = await Promise.all([
            supabase.from('profiles').select('id, full_name, email, employee_id, region, availability_status'),
            supabase.from('user_roles').select('user_id, role, is_active').in('role', ['rm', 'pm']),
          ]);
          profiles = pData || [];
          roles = rData || [];
        } else {
          throw err;
        }
      }
      const profileMap = new Map(profiles.map((p) => [p.id, p]));
      const nextRms = [];
      const nextPms = [];
      for (const r of roles) {
        if (!r.is_active) continue;
        const p = profileMap.get(r.user_id) || {};
        const row = {
          id: r.user_id,
          userId: p.employee_id || String(r.user_id).slice(0, 8).toUpperCase(),
          name: p.full_name || p.email || 'Staff Member',
          email: p.email || '',
          password: '••••••••',
          role: r.role === 'rm' ? 'Relationship Manager' : r.role === 'pm' ? 'Product Manager' : 'Admin',
          region: p.region || 'General',
          tasks: [],
          deliveredThisWeek: 0,
          deliveredThisMonth: 0,
          totalRevenue: '₹0',
          deliveredProducts: [],
        };
        if (r.role === 'rm') nextRms.push(row);
        if (r.role === 'pm') nextPms.push(row);
      }
      setRms(nextRms);
      setPms(nextPms);
      setStaffError('');
    } catch (err) {
      setStaffError(err?.message || 'Failed to load staff accounts.');
    }
  }, []);

  useEffect(() => {
    loadStaff();
  }, [loadStaff]);

  const [selectedPm, setSelectedPm] = useState(null);
  const [editMember, setEditMember] = useState(null);
  const [editPasswordVisible, setEditPasswordVisible] = useState(false);
  const [deletingId, setDeletingId] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({
    userId: '',
    name: '',
    email: '',
    password: '',
    role: 'Relationship Manager',
    region: '',
  });

  const togglePassword = (id) => {
    setVisiblePasswords((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const list = activeTab === 'rm' ? rms : pms;
  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return list;
    return list.filter(
      (m) =>
        m.name.toLowerCase().includes(query) ||
        (m.email || '').toLowerCase().includes(query) ||
        m.userId.toLowerCase().includes(query) ||
        m.role.toLowerCase().includes(query)
    );
  }, [list, q]);

  const openAddModal = () => {
    const prefix = activeTab === 'rm' ? 'RM' : 'PM';
    const nextNum = (activeTab === 'rm' ? 101 + rms.length : 201 + pms.length);
    setForm({
      userId: `${prefix}-${nextNum}`,
      name: '',
      email: '',
      password: '',
      role: activeTab === 'rm' ? 'Relationship Manager' : 'Product Manager',
      region: '',
    });
    setAddOpen(true);
  };

  const saveNewMember = async (e) => {
    e.preventDefault();
    if (creating || !form.name.trim() || !form.email.trim() || !form.password.trim()) return;
    try {
      setCreating(true);
      setStaffError('');
      setStaffSuccess('');
      const res = await apiFetch('/api/admin/staff', {
        method: 'POST',
        body: JSON.stringify({
          employeeId: form.userId.trim() || null,
          email: form.email.trim(),
          fullName: form.name.trim(),
          role: activeTab === 'rm' ? 'rm' : 'pm',
          region: form.region.trim() || null,
          password: form.password.trim(),
        }),
      });
      if (res?.staff?.id) {
        const created = {
          id: res.staff.id,
          userId: res.staff.employeeId || String(res.staff.id).slice(0, 8).toUpperCase(),
          name: res.staff.fullName || form.name.trim(),
          email: res.staff.email || form.email.trim(),
          role: activeTab === 'rm' ? 'Relationship Manager' : 'Product Manager',
          region: res.staff.region || 'General',
          status: 'Active',
          tasks: [],
          deliveredThisWeek: 0,
          deliveredThisMonth: 0,
          totalRevenue: '₹0',
          deliveredProducts: [],
        };
        if (activeTab === 'rm') {
          setRms((prev) => [created, ...prev.filter((m) => m.id !== created.id)]);
        } else {
          setPms((prev) => [created, ...prev.filter((m) => m.id !== created.id)]);
        }
      }
      loadStaff();
      setStaffSuccess(`Created ${activeTab.toUpperCase()} account for ${form.name.trim()} (${form.email.trim()}).`);
      setForm({
        userId: '',
        name: '',
        email: '',
        password: '',
        role: activeTab === 'rm' ? 'Relationship Manager' : 'Product Manager',
        region: '',
      });
      setAddOpen(false);
    } catch (err) {
      setStaffError(err?.message || 'Unable to provision staff account.');
    } finally {
      setCreating(false);
    }
  };

  const openEditModal = (member) => {
    setEditMember(member);
    setEditPasswordVisible(false);
    setStaffError('');
    setForm({
      userId: member.userId,
      name: member.name,
      email: member.email || '',
      password: '',
      role: member.role,
      region: member.region || '',
    });
  };

  const saveEditMember = async (e) => {
    e.preventDefault();
    if (!editMember || !form.name.trim() || !form.email.trim()) return;
    try {
      setSavingEdit(true);
      setStaffError('');
      await apiFetch(`/api/admin/staff/${editMember.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          fullName: form.name.trim(),
          email: form.email.trim(),
          ...(form.password.trim() ? { password: form.password.trim() } : {}),
          region: activeTab === 'rm' ? form.region.trim() || null : undefined,
        }),
      });
      await loadStaff();
      setStaffSuccess(`Updated ${form.name.trim()} (${editMember.userId}).`);
      setEditMember(null);
    } catch (err) {
      setStaffError(err?.message || 'Unable to update staff member.');
    } finally {
      setSavingEdit(false);
    }
  };

  const deleteMember = async (member) => {
    if (!member?.id) return;
    if (!window.confirm(`Delete ${member.name} (${member.userId}) completely?`)) return;
    try {
      setDeletingId(member.id);
      setStaffError('');
      setStaffSuccess('');
      await apiFetch(`/api/admin/staff/${member.id}`, { method: 'DELETE' });
      setRms((prev) => prev.filter((m) => m.id !== member.id));
      setPms((prev) => prev.filter((m) => m.id !== member.id));
      setStaffSuccess(`Deleted ${member.name} (${member.userId}) completely.`);
      loadStaff();
    } catch (err) {
      setStaffError(err?.message || 'Unable to delete staff account.');
    } finally {
      setDeletingId('');
    }
  };

  const exportPmProducts = (pm) => {
    if (!pm) return;
    const csv = toCsv(DELIVERED_COLUMNS, pm.deliveredProducts);
    downloadCsv(`${pm.userId.toLowerCase()}-delivered-products`, csv);
  };

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Team &amp; Roles</h1>
          <p className="mt-1 text-muted">Manage Relationship Managers and Product Managers.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl border border-cardBorder bg-beige p-1" role="tablist" aria-label="Team and Roles">
            {TABS.map(({ key, label, icon: Icon }) => {
              const active = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => { setActiveTab(key); setQ(''); }}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-1.5 text-sm font-medium transition-colors ${
                    active ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink'
                  }`}
                >
                  <Icon size={15} />
                  {label}
                </button>
              );
            })}
          </div>

          <button type="button" className="btn btn-primary" onClick={openAddModal}>
            <Plus size={16} />
            {activeTab === 'rm' ? 'Add New RM' : 'Add New PM'}
          </button>
        </div>
      </div>

      <div className="mb-5">
        {staffSuccess && (
          <div className="mb-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
            {staffSuccess}
          </div>
        )}
        <SearchBar
          className="max-w-md"
          value={q}
          onChange={setQ}
          placeholder={`Search ${activeTab === 'rm' ? 'relationship managers' : 'product managers'} by name, email or ID…`}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="card p-10 text-center text-muted">No team members match your search.</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((member) => {
            const isPwVisible = Boolean(visiblePasswords[member.id]);
            return (
              <div key={member.id} className="card flex flex-col justify-between p-5">
                <div>
                  <div className="mb-4 flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-medium text-muted">{member.userId}</span>
                      <h3 className="text-base font-semibold text-ink">{member.name}</h3>
                    </div>
                    <span className="rounded-full bg-activeNav px-2.5 py-0.5 text-xs font-medium text-ink">
                      {member.role}
                    </span>
                  </div>

                  <div className="space-y-2 rounded-xl bg-beige p-3.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-muted">User ID</span>
                      <span className="font-medium text-ink">{member.userId}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-muted">Name</span>
                      <span className="font-medium text-ink">{member.name}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-muted">Email ID</span>
                      <span className="truncate font-medium text-ink">{member.email || '—'}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-muted">Auth Status</span>
                      <span className="font-medium text-emerald-700">Active (Supabase Auth)</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-muted">Role</span>
                      <span className="font-medium text-ink">{member.role}</span>
                    </div>
                    {activeTab === 'rm' && member.region && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-muted">Region</span>
                        <span className="font-medium text-ink">{member.region}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-cardBorder/60 pt-3">
                  <button
                    type="button"
                    className={`btn btn-sm justify-center ${activeTab === 'rm' ? 'btn-primary flex-1' : 'flex-1'}`}
                    onClick={() => openEditModal(member)}
                  >
                    <Pencil size={14} />
                    Edit
                  </button>
                  {activeTab === 'pm' && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm flex-1 justify-center"
                      onClick={() => setSelectedPm(member)}
                    >
                      <TrendingUp size={14} />
                      Show Progress
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={deletingId === member.id}
                    onClick={() => deleteMember(member)}
                    title={`Delete ${member.name}`}
                    aria-label={`Delete ${member.name}`}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 transition-colors hover:bg-red-100 hover:text-red-700 disabled:opacity-50"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add New RM / PM Modal */}
      <Modal
        open={addOpen}
        title={activeTab === 'rm' ? 'Add New Relationship Manager' : 'Add New Product Manager'}
        onClose={() => setAddOpen(false)}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setAddOpen(false)} disabled={creating}>Cancel</button>
            <button type="submit" form="add-member-form" className="btn btn-primary" disabled={creating}>
              <Plus size={15} />
              {creating ? 'Creating...' : 'Create'}
            </button>
          </>
        }
      >
        <form id="add-member-form" onSubmit={saveNewMember} className="space-y-3">
          {staffError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {staffError}
            </div>
          )}
          <label className="block text-xs font-medium text-muted">
            User ID
            <input
              required
              className="input mt-1"
              value={form.userId}
              onChange={(e) => setForm({ ...form, userId: e.target.value })}
            />
          </label>
          <label className="block text-xs font-medium text-muted">
            Name
            <input
              required
              className="input mt-1"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Enter full name"
            />
          </label>
          <label className="block text-xs font-medium text-muted">
            Email ID
            <input
              required
              type="email"
              className="input mt-1"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="e.g. name@memories9.com"
            />
          </label>
          <label className="block text-xs font-medium text-muted">
            Password
            <input
              required
              minLength={6}
              type="text"
              className="input mt-1"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Minimum 6 characters"
            />
          </label>
          <label className="block text-xs font-medium text-muted">
            Role
            <input
              className="input mt-1"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            />
          </label>
          {activeTab === 'rm' && (
            <label className="block text-xs font-medium text-muted">
              Region
              <input
                className="input mt-1"
                value={form.region}
                onChange={(e) => setForm({ ...form, region: e.target.value })}
                placeholder="e.g. Chennai & South"
              />
            </label>
          )}
        </form>
      </Modal>

      {/* Edit RM / PM Modal (Password & Working Status) */}
      <Modal
        open={Boolean(editMember)}
        title={editMember ? `Edit ${editMember.name} (${editMember.userId})` : 'Edit Member'}
        onClose={() => setEditMember(null)}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setEditMember(null)} disabled={savingEdit}>Cancel</button>
            <button type="submit" form="edit-member-form" className="btn btn-primary" disabled={savingEdit}>
              {savingEdit ? 'Saving...' : 'Save Changes'}
            </button>
          </>
        }
      >
        {editMember && (
          <form id="edit-member-form" onSubmit={saveEditMember} className="space-y-3">
            {staffError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {staffError}
              </div>
            )}
            <label className="block text-xs font-medium text-muted">
              Name
              <input
                required
                className="input mt-1"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </label>
            <label className="block text-xs font-medium text-muted">
              Email ID
              <input
                required
                type="email"
                className="input mt-1"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </label>
            <label className="block text-xs font-medium text-muted">
              Password
              <div className="relative mt-1">
                <input
                  minLength={6}
                  type={editPasswordVisible ? 'text' : 'password'}
                  className="input pr-10"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Enter new password (leave blank to keep current)"
                />
                <button
                  type="button"
                  onClick={() => setEditPasswordVisible((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
                  aria-label={editPasswordVisible ? 'Hide password' : 'Show password'}
                >
                  {editPasswordVisible ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </label>
            <label className="block text-xs font-medium text-muted">
              Role
              <input
                className="input mt-1"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              />
            </label>
            {activeTab === 'rm' && (
              <label className="block text-xs font-medium text-muted">
                Region
                <input
                  className="input mt-1"
                  value={form.region}
                  onChange={(e) => setForm({ ...form, region: e.target.value })}
                />
              </label>
            )}
          </form>
        )}
      </Modal>

      {/* Product Manager: Progress, Revenue & Delivered Products Modal */}
      <Modal
        open={Boolean(selectedPm)}
        title={selectedPm ? `Delivery Progress — ${selectedPm.name} (${selectedPm.userId})` : 'Delivery Progress'}
        onClose={() => setSelectedPm(null)}
        maxWidth="max-w-3xl"
        footer={
          selectedPm && (
            <>
              <button className="btn" onClick={() => exportPmProducts(selectedPm)}>
                <Download size={15} />
                Export CSV
              </button>
              <button className="btn btn-primary" onClick={() => setSelectedPm(null)}>Close</button>
            </>
          )
        }
      >
        {selectedPm && (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-cardBorder bg-beige/60 p-3.5">
                <p className="text-xs text-muted">Delivered This Week</p>
                <p className="mt-1 text-xl font-semibold text-ink">{selectedPm.deliveredThisWeek}</p>
              </div>
              <div className="rounded-xl border border-cardBorder bg-beige/60 p-3.5">
                <p className="text-xs text-muted">Delivered This Month</p>
                <p className="mt-1 text-xl font-semibold text-ink">{selectedPm.deliveredThisMonth}</p>
              </div>
              <div className="rounded-xl border border-cardBorder bg-beige/60 p-3.5">
                <p className="text-xs text-muted">Total Revenue Earned</p>
                <p className="mt-1 text-xl font-semibold text-ink">{selectedPm.totalRevenue}</p>
              </div>
            </div>

            <div>
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-ink">
                  Products Delivered Till Now ({selectedPm.deliveredProducts.length})
                </h4>
              </div>
              <div className="overflow-x-auto rounded-xl border border-cardBorder">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-cardBorder bg-beige text-xs text-muted">
                    <tr>
                      {DELIVERED_COLUMNS.map((col) => (
                        <th key={col} className="px-4 py-2.5 font-medium">{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cardBorder/60">
                    {selectedPm.deliveredProducts.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-6 text-center text-muted">No products delivered yet.</td>
                      </tr>
                    ) : (
                      selectedPm.deliveredProducts.map((item, idx) => (
                        <tr key={idx} className="hover:bg-beige/40">
                          <td className="px-4 py-2.5 font-medium text-ink">{item.Username}</td>
                          <td className="px-4 py-2.5 text-ink">{item.Product}</td>
                          <td className="px-4 py-2.5 font-medium text-ink">{item.Price}</td>
                          <td className="px-4 py-2.5 text-muted">{item.Address}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
