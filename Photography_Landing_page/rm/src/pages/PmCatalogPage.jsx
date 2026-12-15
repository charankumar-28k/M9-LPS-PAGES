import { useMemo, useState } from 'react';
import {
  Briefcase,
  Download,
  Eye,
  ImagePlus,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const TABS = [
  { key: 'services', label: 'Services', icon: Briefcase, itemField: 'Service', addLabel: 'Add Service' },
  { key: 'products', label: 'Products', icon: Package, itemField: 'Product', addLabel: 'Add Product' },
];

export default function PmCatalogPage() {
  const { pmServices, setPmServices, pmProducts, setPmProducts, searchQuery, showToast } = useApp();
  const [activeTab, setActiveTab] = useState('services');
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modal, setModal] = useState(null); // { type: 'add' | 'edit' | 'view' | 'delete', row? }
  const [form, setForm] = useState({
    name: '',
    category: '',
    price: '',
    status: 'Available',
    image: '',
    description: '',
  });

  const tabCfg = TABS.find((t) => t.key === activeTab);
  const rows = activeTab === 'services' ? pmServices : pmProducts;
  const setRows = activeTab === 'services' ? setPmServices : setPmProducts;
  const itemField = tabCfg.itemField;

  const statuses = useMemo(
    () => ['All', ...new Set(rows.map((r) => r.Status).filter(Boolean))],
    [rows]
  );

  const filtered = useMemo(() => {
    const query = (q || searchQuery).trim().toLowerCase();
    return rows.filter((r) => {
      const matchesQuery =
        !query ||
        String(r[itemField] || '').toLowerCase().includes(query) ||
        String(r.Category || '').toLowerCase().includes(query) ||
        String(r.Price || '').toLowerCase().includes(query);
      const matchesStatus = statusFilter === 'All' || r.Status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [rows, q, searchQuery, statusFilter, itemField]);

  const close = () => setModal(null);

  const openAdd = () => {
    setForm({
      name: '',
      category: '',
      price: '',
      status: 'Available',
      image: '',
      description: '',
    });
    setModal({ type: 'add' });
  };

  const openEdit = (row) => {
    setForm({
      name: row[itemField] || '',
      category: row.Category || '',
      price: row.Price || '',
      status: row.Status || 'Available',
      image: row.image || '',
      description: row.description || '',
    });
    setModal({ type: 'edit', row });
  };

  const handleImageFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, image: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const saveForm = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    const payload = {
      [itemField]: form.name.trim(),
      Category: form.category.trim() || 'General',
      Price: form.price.trim() || '₹0',
      Status: form.status,
      image: form.image.trim(),
      description: form.description.trim(),
    };

    if (modal?.type === 'edit' && modal.row) {
      setRows((prev) =>
        prev.map((r) => (r.id === modal.row.id ? { ...r, ...payload } : r))
      );
      showToast(`${itemField} "${payload[itemField]}" updated & synced`);
    } else {
      setRows((prev) => [{ id: `${activeTab}-${Date.now()}`, ...payload }, ...prev]);
      showToast(`${itemField} "${payload[itemField]}" added & synced`);
    }
    close();
  };

  const toggleStatus = (id) => {
    setRows((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, Status: r.Status === 'Available' ? 'Unavailable' : 'Available' }
          : r
      )
    );
    showToast(`${itemField} availability updated`);
  };

  const removeRow = (id) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
    showToast(`${itemField} removed`);
    close();
  };

  const exportCsv = () => {
    const headers = [itemField, 'Category', 'Price', 'Status', 'Description'];
    const csvRows = [
      headers,
      ...filtered.map((r) => [
        r[itemField],
        r.Category,
        r.Price,
        r.Status,
        r.description || '',
      ]),
    ];
    const csv = csvRows
      .map((row) => row.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pm-${activeTab}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Header & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Add Services &amp; Product
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
            Manage studio services and handcrafted photo products synced with Admin Portal.
          </p>
        </div>

        <div
          className="inline-flex rounded-full border border-light-outline bg-light-surface-container-high p-1"
          role="tablist"
          aria-label="Services and Products"
        >
          {TABS.map(({ key, label, icon: Icon }) => {
            const active = activeTab === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveTab(key);
                  setQ('');
                  setStatusFilter('All');
                }}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-label text-label-md transition-colors ${
                  active
                    ? 'bg-champagne-gold text-light-on-primary font-semibold shadow-sm'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-light-surface-container rounded-lg border border-light-outline p-gutter-md flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={`Search ${tabCfg.label.toLowerCase()}…`}
              className="w-full pl-10 pr-4 py-2 rounded-full bg-light-surface-container-high border border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-full border-light-outline bg-light-surface-container-high text-body-sm py-2 px-4 focus:border-champagne-gold focus:ring-champagne-gold"
          >
            {statuses.map((st) => (
              <option key={st} value={st}>
                {st === 'All' ? 'All statuses' : st}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-champagne-gold-tint"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-champagne-gold text-light-on-primary font-label text-label-md font-semibold hover:bg-champagne-gold-hover"
          >
            <Plus className="w-4 h-4" />
            {tabCfg.addLabel}
          </button>
        </div>
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="bg-light-surface-container rounded-lg border border-light-outline p-gutter-xl text-center text-light-on-surface-variant">
          No {tabCfg.label.toLowerCase()} match your search or filter.
        </div>
      ) : (
        <div className="grid gap-gutter-md sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((row) => {
            const isAvailable = row.Status === 'Available';
            return (
              <article
                key={row.id}
                className="bg-light-surface-container rounded-lg border border-light-outline p-4 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="relative mb-3.5 h-44 w-full overflow-hidden rounded-md border border-light-outline bg-light-surface-container-high">
                    {row.image ? (
                      <img
                        src={row.image}
                        alt={row[itemField]}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => openEdit(row)}
                        className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-light-on-surface-variant hover:bg-champagne-gold-tint/40 hover:text-light-on-surface transition-colors"
                      >
                        <ImagePlus className="w-6 h-6" />
                        <span className="font-label text-label-sm">Add Image</span>
                      </button>
                    )}
                    <span
                      className={`absolute right-2.5 top-2.5 px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                        isAvailable
                          ? 'bg-[#DDF3E5] text-[#176B42]'
                          : 'bg-[#FCE4E4] text-[#C45151]'
                      }`}
                    >
                      {row.Status}
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-label text-label-sm text-light-on-surface-variant">
                        {row.Category}
                      </p>
                      <h3 className="truncate font-headline text-headline-sm text-light-on-surface">
                        {row[itemField]}
                      </h3>
                    </div>
                    <span className="flex-none font-title text-title-md text-champagne-gold-deep tabular-nums">
                      {row.Price}
                    </span>
                  </div>

                  {row.description && (
                    <p className="mt-1.5 line-clamp-2 font-body text-body-sm text-light-on-surface-variant">
                      {row.description}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-light-outline pt-3">
                  <button
                    type="button"
                    onClick={() => setModal({ type: 'view', row })}
                    className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-full border border-light-outline-variant text-label-sm text-light-on-surface hover:bg-champagne-gold-tint"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(row)}
                    className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-full border border-light-outline-variant text-label-sm text-light-on-surface hover:bg-champagne-gold-tint"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleStatus(row.id)}
                    className="px-3 py-1.5 rounded-full border border-light-outline-variant text-label-sm text-light-on-surface hover:bg-champagne-gold-tint"
                  >
                    Toggle
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${row[itemField]}`}
                    onClick={() => setModal({ type: 'delete', row })}
                    className="p-1.5 rounded-full border border-[#F5C2C2] text-[#C45151] hover:bg-[#FCE4E4]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      {(modal?.type === 'add' || modal?.type === 'edit') && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-dark-brown/45 p-4"
          onClick={close}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-light-surface-container rounded-lg border border-light-outline shadow-2xl p-gutter-lg"
          >
            <div className="flex items-center justify-between border-b border-light-outline pb-3 mb-4">
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                {modal.type === 'edit' ? `Edit ${itemField}` : tabCfg.addLabel}
              </h3>
              <button
                type="button"
                onClick={close}
                className="p-1 rounded-full hover:bg-champagne-gold-tint"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={saveForm} className="space-y-3">
              <div className="rounded-md border border-light-outline bg-light-surface-container-high p-3">
                <p className="mb-2 font-label text-label-sm text-light-on-surface-variant">
                  Display Image
                </p>
                {form.image && (
                  <div className="mb-2.5 h-36 w-full overflow-hidden rounded border border-light-outline bg-white">
                    <img
                      src={form.image}
                      alt="Preview"
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
                <div className="space-y-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFile}
                    className="block w-full text-body-sm text-light-on-surface-variant file:mr-3 file:rounded-full file:border file:border-light-outline file:bg-white file:px-3 file:py-1 file:text-label-sm file:font-medium"
                  />
                  <input
                    type="url"
                    className="w-full rounded-md border-light-outline text-body-sm"
                    value={form.image.startsWith('data:') ? '' : form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    placeholder="Or paste an image URL…"
                  />
                </div>
              </div>

              <label className="block font-label text-label-sm text-light-on-surface-variant">
                {itemField} Name
                <input
                  required
                  className="mt-1 w-full rounded-md border-light-outline text-body-sm text-light-on-surface"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder={`Enter ${itemField.toLowerCase()} name`}
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block font-label text-label-sm text-light-on-surface-variant">
                  Category
                  <input
                    className="mt-1 w-full rounded-md border-light-outline text-body-sm text-light-on-surface"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="e.g. Albums / Photography"
                  />
                </label>
                <label className="block font-label text-label-sm text-light-on-surface-variant">
                  Price
                  <input
                    className="mt-1 w-full rounded-md border-light-outline text-body-sm text-light-on-surface"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="e.g. ₹14,500"
                  />
                </label>
              </div>

              <label className="block font-label text-label-sm text-light-on-surface-variant">
                Status
                <select
                  className="mt-1 w-full rounded-md border-light-outline text-body-sm text-light-on-surface"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option value="Available">Available</option>
                  <option value="Unavailable">Unavailable</option>
                </select>
              </label>

              <label className="block font-label text-label-sm text-light-on-surface-variant">
                Description (optional)
                <textarea
                  rows={2}
                  className="mt-1 w-full rounded-md border-light-outline text-body-sm text-light-on-surface"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Short details shown across portals…"
                />
              </label>

              <div className="flex justify-end gap-2 pt-3 border-t border-light-outline">
                <button
                  type="button"
                  onClick={close}
                  className="px-4 py-2 rounded-full border border-light-outline text-label-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-champagne-gold text-light-on-primary font-label text-label-md font-semibold hover:bg-champagne-gold-hover"
                >
                  Save {itemField}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Modal */}
      {modal?.type === 'view' && modal.row && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-dark-brown/45 p-4"
          onClick={close}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-light-surface-container rounded-lg border border-light-outline shadow-2xl p-gutter-lg space-y-3"
          >
            <div className="flex items-center justify-between border-b border-light-outline pb-2">
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                {modal.row[itemField]}
              </h3>
              <button
                type="button"
                onClick={close}
                className="p-1 rounded-full hover:bg-champagne-gold-tint"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {modal.row.image && (
              <div className="h-44 w-full overflow-hidden rounded-md border border-light-outline">
                <img
                  src={modal.row.image}
                  alt={modal.row[itemField]}
                  className="h-full w-full object-cover"
                />
              </div>
            )}
            {[
              [itemField, modal.row[itemField]],
              ['Category', modal.row.Category],
              ['Price', modal.row.Price],
              ['Status', modal.row.Status],
            ].map(([label, val]) => (
              <div
                key={label}
                className="flex justify-between border-b border-light-outline py-2 text-body-sm last:border-0"
              >
                <span className="text-light-on-surface-variant">{label}</span>
                <span className="font-medium text-light-on-surface">{val}</span>
              </div>
            ))}
            {modal.row.description && (
              <div className="rounded-md bg-light-surface-container-high p-3 text-body-sm text-light-on-surface-variant">
                {modal.row.description}
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => openEdit(modal.row)}
                className="px-4 py-1.5 rounded-full border border-light-outline text-label-md"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={close}
                className="px-4 py-1.5 rounded-full bg-champagne-gold text-light-on-primary text-label-md font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {modal?.type === 'delete' && modal.row && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-dark-brown/45 p-4"
          onClick={close}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-light-surface-container rounded-lg border border-light-outline shadow-2xl p-gutter-lg space-y-4"
          >
            <h3 className="font-headline text-headline-sm text-light-on-surface">
              Delete {itemField.toLowerCase()}?
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Are you sure you want to remove <b>{modal.row[itemField]}</b>? This will also sync to Admin Portal.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={close}
                className="px-4 py-1.5 rounded-full border border-light-outline text-label-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => removeRow(modal.row.id)}
                className="px-4 py-1.5 rounded-full bg-danger text-white text-label-md font-semibold"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
