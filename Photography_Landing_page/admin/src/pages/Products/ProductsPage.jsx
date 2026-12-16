import { useMemo, useState } from 'react';
import { Briefcase, Download, Eye, ImagePlus, Package, Pencil, Plus, Trash2 } from 'lucide-react';
import { MODULES, STATUS_FLIP } from '../../data/modules.js';
import useLocalStorage from '../../hooks/useLocalStorage.js';
import { downloadCsv, toCsv } from '../../utils/csv.js';
import SearchBar from '../../components/common/SearchBar.jsx';
import FilterDropdown from '../../components/common/FilterDropdown.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Modal from '../../components/common/Modal.jsx';

const TABS = [
  { key: 'services', label: 'Services', icon: Briefcase, itemField: 'Service', addLabel: 'Add Service' },
  { key: 'products', label: 'Products', icon: Package, itemField: 'Product', addLabel: 'Add Product' },
];

export default function ProductsPage() {
  const [activeTab, setActiveTab] = useState('services');
  const [services, setServices] = useLocalStorage(MODULES.services.storageKey, MODULES.services.rows);
  const [products, setProducts] = useLocalStorage(MODULES.products.storageKey, MODULES.products.rows);

  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modal, setModal] = useState(null); // { type: 'add' | 'edit' | 'view' | 'delete', row? }
  const [form, setForm] = useState({ name: '', category: '', price: '', status: 'Available', image: '', description: '' });

  const tabCfg = TABS.find((t) => t.key === activeTab);
  const rows = activeTab === 'services' ? services : products;
  const setRows = activeTab === 'services' ? setServices : setProducts;
  const itemField = tabCfg.itemField;

  const statuses = useMemo(() => ['All', ...new Set(rows.map((r) => r.Status))], [rows]);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return rows.filter((r) => {
      const matchesQuery =
        !query ||
        String(r[itemField] || '').toLowerCase().includes(query) ||
        String(r.Category || '').toLowerCase().includes(query) ||
        String(r.Price || '').toLowerCase().includes(query);
      const matchesStatus = statusFilter === 'All' || r.Status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [rows, q, statusFilter, itemField]);

  const close = () => setModal(null);

  const openAdd = () => {
    setForm({ name: '', category: '', price: '', status: 'Available', image: '', description: '' });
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
      if (typeof reader.result !== 'string') return;
      const rawDataUrl = reader.result;
      if (typeof Image === 'undefined' || rawDataUrl.length < 180000) {
        setForm((prev) => ({ ...prev, image: rawDataUrl }));
        return;
      }
      const img = new Image();
      img.onload = () => {
        try {
          const maxDim = 960;
          const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const optimized = canvas.toDataURL('image/jpeg', 0.82);
          setForm((prev) => ({
            ...prev,
            image: optimized.length < rawDataUrl.length ? optimized : rawDataUrl,
          }));
        } catch {
          setForm((prev) => ({ ...prev, image: rawDataUrl }));
        }
      };
      img.onerror = () => setForm((prev) => ({ ...prev, image: rawDataUrl }));
      img.src = rawDataUrl;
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
      setRows((prev) => prev.map((r) => (r.id === modal.row.id ? { ...r, ...payload } : r)));
    } else {
      setRows((prev) => [{ id: `${activeTab}-${Date.now()}`, ...payload }, ...prev]);
    }
    close();
  };

  const toggleStatus = (id) => {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, Status: STATUS_FLIP[r.Status] || r.Status } : r))
    );
  };

  const removeRow = (id) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
    close();
  };

  const exportCsv = () => {
    const cols = [itemField, 'Category', 'Price', 'Status'];
    downloadCsv(activeTab, toCsv(cols, filtered));
  };

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Add Services &amp; Product</h1>
          <p className="mt-1 text-muted">Manage services and products with images to display in the user dashboard.</p>
        </div>

        <div className="inline-flex rounded-xl border border-cardBorder bg-beige p-1" role="tablist" aria-label="Services and Products">
          {TABS.map(({ key, label, icon: Icon }) => {
            const active = activeTab === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => { setActiveTab(key); setQ(''); setStatusFilter('All'); }}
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
      </div>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap gap-3">
          <SearchBar
            className="min-w-[220px] flex-1"
            value={q}
            onChange={setQ}
            placeholder={`Search ${tabCfg.label.toLowerCase()}…`}
          />
          <FilterDropdown
            value={statusFilter === 'All' ? 'All statuses' : statusFilter}
            options={statuses}
            onChange={setStatusFilter}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn" onClick={exportCsv}>
            <Download size={15} />
            Export CSV
          </button>
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            <Plus size={16} />
            {tabCfg.addLabel}
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card p-10 text-center text-muted">
          No {tabCfg.label.toLowerCase()} match your search or filter.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((row) => (
            <div key={row.id} className="card flex flex-col justify-between overflow-hidden p-4">
              <div>
                <div className="relative mb-3.5 h-44 w-full overflow-hidden rounded-xl border border-cardBorder/60 bg-beige">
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
                      className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-muted transition-colors hover:bg-activeNav/40 hover:text-ink"
                    >
                      <ImagePlus size={24} />
                      <span className="text-xs font-medium">Add Image</span>
                    </button>
                  )}
                  <div className="absolute right-2.5 top-2.5">
                    <StatusBadge status={row.Status} />
                  </div>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-muted">{row.Category}</p>
                    <h3 className="truncate text-base font-semibold text-ink">{row[itemField]}</h3>
                  </div>
                  <span className="flex-none text-base font-semibold text-gold">{row.Price}</span>
                </div>

                {row.description && (
                  <p className="mt-1.5 line-clamp-2 text-xs text-muted">{row.description}</p>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-cardBorder/60 pt-3">
                <button type="button" className="btn btn-sm flex-1 justify-center" onClick={() => setModal({ type: 'view', row })}>
                  <Eye size={13} />
                  View
                </button>
                <button type="button" className="btn btn-sm flex-1 justify-center" onClick={() => openEdit(row)}>
                  <Pencil size={13} />
                  Edit
                </button>
                <button type="button" className="btn btn-sm" onClick={() => toggleStatus(row.id)}>
                  Toggle
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${row[itemField]}`}
                  className="btn btn-sm text-danger"
                  onClick={() => setModal({ type: 'delete', row })}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Service or Product Modal */}
      <Modal
        open={modal?.type === 'add' || modal?.type === 'edit'}
        title={modal?.type === 'edit' ? `Edit ${itemField}` : tabCfg.addLabel}
        onClose={close}
        footer={
          <>
            <button type="button" className="btn" onClick={close}>Cancel</button>
            <button type="submit" form="catalog-item-form" className="btn btn-primary">Save</button>
          </>
        }
      >
        <form id="catalog-item-form" onSubmit={saveForm} className="space-y-3">
          <div className="rounded-xl border border-cardBorder bg-beige/60 p-3">
            <p className="mb-2 text-xs font-medium text-muted">Display Image (for User Dashboard)</p>
            {form.image && (
              <div className="mb-2.5 h-36 w-full overflow-hidden rounded-lg border border-cardBorder bg-white">
                <img src={form.image} alt="Preview" className="h-full w-full object-cover" />
              </div>
            )}
            <div className="space-y-2">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageFile}
                className="block w-full text-xs text-muted file:mr-3 file:rounded-lg file:border file:border-cardBorder file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-ink hover:file:bg-beige"
              />
              <input
                type="url"
                className="input text-xs"
                value={form.image.startsWith('data:') ? '' : form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="Or paste an image URL…"
              />
            </div>
          </div>

          <label className="block text-xs font-medium text-muted">
            {itemField} Name
            <input
              required
              className="input mt-1"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder={`Enter ${itemField.toLowerCase()} name`}
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-medium text-muted">
              Category
              <input
                className="input mt-1"
                list="m9-catalog-categories"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder={activeTab === 'products' ? 'e.g. Frames, Albums' : 'e.g. Photography'}
              />
              <datalist id="m9-catalog-categories">
                <option value="Frames" />
                <option value="Albums" />
                <option value="Calendars" />
                <option value="Polaroids" />
                <option value="Combos" />
                <option value="Add-ons" />
              </datalist>
            </label>
            <label className="block text-xs font-medium text-muted">
              Price
              <input
                className="input mt-1"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="e.g. ₹25,000"
              />
            </label>
          </div>

          <label className="block text-xs font-medium text-muted">
            Status
            <select
              className="input mt-1"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="Available">Available</option>
              <option value="Unavailable">Unavailable</option>
            </select>
          </label>

          <label className="block text-xs font-medium text-muted">
            Description (optional)
            <textarea
              rows={2}
              className="input mt-1"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Short details shown to users…"
            />
          </label>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        open={modal?.type === 'view'}
        title={modal?.row ? modal.row[itemField] : 'Details'}
        onClose={close}
        footer={
          modal?.row && (
            <>
              <button type="button" className="btn" onClick={() => openEdit(modal.row)}>Edit</button>
              <button type="button" className="btn btn-primary" onClick={close}>Close</button>
            </>
          )
        }
      >
        {modal?.row && (
          <div className="space-y-3 text-sm">
            {modal.row.image && (
              <div className="h-48 w-full overflow-hidden rounded-xl border border-cardBorder">
                <img src={modal.row.image} alt={modal.row[itemField]} className="h-full w-full object-cover" />
              </div>
            )}
            {[
              [itemField, modal.row[itemField]],
              ['Category', modal.row.Category],
              ['Price', modal.row.Price],
              ['Status', modal.row.Status],
            ].map(([label, val]) => (
              <div key={label} className="flex justify-between border-b border-cardBorder/60 py-2 last:border-0">
                <span className="text-muted">{label}</span>
                <span className="font-medium text-ink">{val}</span>
              </div>
            ))}
            {modal.row.description && (
              <div className="rounded-xl bg-beige p-3 text-xs text-muted">
                <p className="mb-1 font-medium text-ink">Description</p>
                <p>{modal.row.description}</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Delete Modal */}
      <Modal
        open={modal?.type === 'delete'}
        title={`Delete ${itemField.toLowerCase()}?`}
        onClose={close}
        footer={
          <>
            <button type="button" className="btn" onClick={close}>Cancel</button>
            <button type="button" className="btn btn-danger" onClick={() => removeRow(modal.row.id)}>Delete</button>
          </>
        }
      >
        <p className="text-muted">
          Are you sure you want to remove <b>{modal?.row?.[itemField]}</b>? This cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
