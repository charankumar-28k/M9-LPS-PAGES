import { useMemo, useState } from 'react';
import { Briefcase, Download, Eye, EyeOff, Pencil, Plus, TrendingUp, UserCheck } from 'lucide-react';
import { PRODUCT_MANAGERS, RELATIONSHIP_MANAGERS } from '../../data/team.js';
import useLocalStorage from '../../hooks/useLocalStorage.js';
import { downloadCsv, toCsv } from '../../utils/csv.js';
import SearchBar from '../../components/common/SearchBar.jsx';
import Modal from '../../components/common/Modal.jsx';

const TABS = [
  { key: 'rm', label: 'Relationship Manager', icon: UserCheck },
  { key: 'pm', label: 'Product Manager', icon: Briefcase },
];

const DELIVERED_COLUMNS = ['Username', 'Product', 'Price', 'Address'];

export default function UsersPage() {
  const [activeTab, setActiveTab] = useState('rm');
  const [q, setQ] = useState('');
  const [visiblePasswords, setVisiblePasswords] = useState({});
  const [rms, setRms] = useLocalStorage('m9_relationship_managers', RELATIONSHIP_MANAGERS);
  const [pms, setPms] = useLocalStorage('m9_product_managers', PRODUCT_MANAGERS);

  const [selectedPm, setSelectedPm] = useState(null);
  const [editMember, setEditMember] = useState(null);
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

  const saveNewMember = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.userId.trim() || !form.password.trim()) return;

    if (activeTab === 'rm') {
      const newRm = {
        id: `rm-${Date.now()}`,
        userId: form.userId.trim(),
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password.trim(),
        role: form.role.trim() || 'Relationship Manager',
        region: form.region.trim() || 'General',
        tasks: [],
      };
      setRms((prev) => [newRm, ...prev]);
    } else {
      const newPm = {
        id: `pm-${Date.now()}`,
        userId: form.userId.trim(),
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password.trim(),
        role: form.role.trim() || 'Product Manager',
        deliveredThisWeek: 0,
        deliveredThisMonth: 0,
        totalRevenue: '₹0',
        deliveredProducts: [],
      };
      setPms((prev) => [newPm, ...prev]);
    }
    setAddOpen(false);
  };

  const openEditModal = (member) => {
    setEditMember(member);
    setForm({
      userId: member.userId,
      name: member.name,
      email: member.email || '',
      password: member.password,
      role: member.role,
      region: member.region || '',
    });
  };

  const saveEditMember = (e) => {
    e.preventDefault();
    if (!editMember || !form.name.trim() || !form.email.trim() || !form.password.trim()) return;

    const updater = (prev) =>
      prev.map((m) =>
        m.id === editMember.id
          ? {
              ...m,
              name: form.name.trim(),
              email: form.email.trim(),
              password: form.password.trim(),
              role: form.role.trim() || m.role,
              region: activeTab === 'rm' ? form.region.trim() || m.region : m.region,
            }
          : m
      );

    if (activeTab === 'rm') {
      setRms(updater);
    } else {
      setPms(updater);
    }
    setEditMember(null);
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
                      <span className="text-muted">Password</span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-medium text-ink">
                          {isPwVisible ? member.password : '••••••••'}
                        </span>
                        <button
                          type="button"
                          onClick={() => togglePassword(member.id)}
                          aria-label={isPwVisible ? 'Hide password' : 'Show password'}
                          className="rounded p-0.5 text-muted hover:text-ink"
                        >
                          {isPwVisible ? <EyeOff size={13} /> : <Eye size={13} />}
                        </button>
                      </div>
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
            <button type="button" className="btn" onClick={() => setAddOpen(false)}>Cancel</button>
            <button type="submit" form="add-member-form" className="btn btn-primary">
              <Plus size={15} />
              Save
            </button>
          </>
        }
      >
        <form id="add-member-form" onSubmit={saveNewMember} className="space-y-3">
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
              type="text"
              className="input mt-1"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Set login password"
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
            <button type="button" className="btn" onClick={() => setEditMember(null)}>Cancel</button>
            <button type="submit" form="edit-member-form" className="btn btn-primary">Save Changes</button>
          </>
        }
      >
        {editMember && (
          <form id="edit-member-form" onSubmit={saveEditMember} className="space-y-3">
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
              <input
                required
                type="text"
                className="input mt-1"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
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
