import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Briefcase, Download, Eye, ImagePlus, Package, Pencil, Plus, Trash2, X } from 'lucide-react';
import { MODULES, STATUS_FLIP } from '../../data/modules.js';
import useLocalStorage from '../../hooks/useLocalStorage.js';
import { downloadCsv, toCsv } from '../../utils/csv.js';
import SearchBar from '../../components/common/SearchBar.jsx';
import FilterDropdown from '../../components/common/FilterDropdown.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Modal from '../../components/common/Modal.jsx';
import { supabase } from '../../lib/supabaseClient.js';
import { createAuthenticatedApiClient } from '../../../../../shared/auth/apiClient.js';

const apiFetch = createAuthenticatedApiClient(async () => {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token || null;
});

const TABS = [
  { key: 'services', label: 'Services', icon: Briefcase, itemField: 'Service', addLabel: 'Add Service' },
  { key: 'products', label: 'Products', icon: Package, itemField: 'Product', addLabel: 'Add Product' },
];

const CATEGORY_OPTIONS = {
  products: ['Frames', 'Albums', 'Calendars', 'Polaroids', 'Combos', 'Add-ons', 'General'],
  services: ['Photography', 'Videography', 'Album Design', 'Decor', 'Printing', 'Beauty', 'Food', 'General'],
};

const PRODUCT_CAT_ALIASES = {
  frame: 'Frames',
  frames: 'Frames',
  album: 'Albums',
  albums: 'Albums',
  calendar: 'Calendars',
  calendars: 'Calendars',
  polaroid: 'Polaroids',
  polaroids: 'Polaroids',
  combo: 'Combos',
  combos: 'Combos',
  'add-on': 'Add-ons',
  'add-ons': 'Add-ons',
  addon: 'Add-ons',
  addons: 'Add-ons',
};

function normalizeCategoryForSelect(raw, tab) {
  const cleaned = String(raw || '').trim();
  if (!cleaned) return '';
  const options = CATEGORY_OPTIONS[tab] || CATEGORY_OPTIONS.products;
  if (tab === 'products' && PRODUCT_CAT_ALIASES[cleaned.toLowerCase()]) {
    return PRODUCT_CAT_ALIASES[cleaned.toLowerCase()];
  }
  const exact = options.find((opt) => opt.toLowerCase() === cleaned.toLowerCase());
  return exact || cleaned;
}

function getRowImages(row) {
  if (!row || typeof row !== 'object') return [];
  const list = Array.isArray(row.images)
    ? row.images.map((src) => String(src || '').trim()).filter(Boolean)
    : [];
  const primary = String(row.image || '').trim();
  if (primary && !list.includes(primary)) {
    return [primary, ...list];
  }
  return list.length > 0 ? list : primary ? [primary] : [];
}

function computeImageSignature(src) {
  return new Promise((resolve) => {
    if (!src || typeof Image === 'undefined') {
      resolve(String(src || ''));
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 16;
        canvas.height = 16;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, 16, 16);
        const pixels = ctx.getImageData(0, 0, 16, 16).data;
        let sig = '';
        for (let i = 0; i < pixels.length; i += 4) {
          sig += String.fromCharCode(
            65 + (pixels[i] >> 4),
            65 + (pixels[i + 1] >> 4),
            65 + (pixels[i + 2] >> 4)
          );
        }
        resolve(sig);
      } catch {
        resolve(src);
      }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });
}

function readOptimizedImageFile(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => resolve('');
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        resolve('');
        return;
      }
      const rawDataUrl = reader.result;
      if (typeof Image === 'undefined' || rawDataUrl.length < 120000) {
        resolve(rawDataUrl);
        return;
      }
      const img = new Image();
      img.onload = () => {
        try {
          const maxDim = 880;
          const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const optimized = canvas.toDataURL('image/jpeg', 0.78);
          resolve(optimized.length < rawDataUrl.length ? optimized : rawDataUrl);
        } catch {
          resolve(rawDataUrl);
        }
      };
      img.onerror = () => resolve(rawDataUrl);
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export default function ProductsPage() {
  const [activeTab, setActiveTab] = useState('services');
  const [services, setServices] = useState([]);
  const [products, setProducts] = useState([]);

  const loadCatalog = useCallback(() => {
    apiFetch('/api/admin/products')
      .then((res) => {
        const mapped = (res?.products || []).map((p) => ({
          id: p.id,
          sku: p.sku,
          Product: p.name,
          Category: p.category?.name || 'General',
          Price: p.base_price !== null && p.base_price !== undefined ? `₹${Number(p.base_price).toLocaleString('en-IN')}` : 'Contact for Price',
          rawPrice: p.base_price,
          Status: p.status || 'Available',
          image: p.image_url || '',
          images: p.image_url ? [p.image_url] : [],
          description: p.description || '',
        }));
        setProducts(mapped);
      })
      .catch(() => {});

    apiFetch('/api/admin/event-categories')
      .then((res) => {
        if (Array.isArray(res?.categories)) {
          setServices(
            res.categories.map((c) => ({
              id: c.id,
              Service: c.name,
              Category: 'Photography',
              Price: 'Custom Quote',
              Status: c.is_active ? 'Available' : 'Unavailable',
              image: c.image_url || '',
              images: c.image_url ? [c.image_url] : [],
              description: c.description || '',
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modal, setModal] = useState(null); // { type: 'add' | 'edit' | 'view' | 'delete', row? }
  const [form, setForm] = useState({ name: '', category: '', price: '', status: 'Available', image: '', images: [], description: '' });
  const [urlInput, setUrlInput] = useState('');
  const [customCatMode, setCustomCatMode] = useState(false);
  const fileInputRef = useRef(null);
  const latestImagesRef = useRef([]);
  latestImagesRef.current = form.images || [];
  const categoryOptions = CATEGORY_OPTIONS[activeTab] || CATEGORY_OPTIONS.products;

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
    setForm({ name: '', category: '', price: '', status: 'Available', image: '', images: [], description: '' });
    setCustomCatMode(false);
    setUrlInput('');
    setModal({ type: 'add' });
  };

  const openEdit = (row) => {
    const initialImages = getRowImages(row);
    const normalizedCat = normalizeCategoryForSelect(row.Category, activeTab);
    const isStandard = !normalizedCat || categoryOptions.includes(normalizedCat);
    setForm({
      name: row[itemField] || '',
      category: normalizedCat,
      price: row.Price || '',
      status: row.Status || 'Available',
      image: initialImages[0] || '',
      images: initialImages,
      description: row.description || '',
    });
    setCustomCatMode(!isStandard);
    setUrlInput('');
    setModal({ type: 'edit', row });
  };

  const processFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) => f && f.type?.startsWith('image/'));
    if (files.length === 0) return;
    try {
      const processed = (await Promise.all(files.map(readOptimizedImageFile))).filter(Boolean);
      if (processed.length === 0) return;
      const currentImages = latestImagesRef.current || [];
      const existingSigs = new Set(await Promise.all(currentImages.map(computeImageSignature)));
      const incomingWithSigs = await Promise.all(
        processed.map(async (src) => ({ src, sig: await computeImageSignature(src) }))
      );
      const uniqueAdditions = [];
      for (const item of incomingWithSigs) {
        if (currentImages.includes(item.src) || existingSigs.has(item.sig)) continue;
        existingSigs.add(item.sig);
        uniqueAdditions.push(item.src);
      }
      if (uniqueAdditions.length === 0) return;
      setForm((prev) => {
        const merged = [...(prev.images || [])];
        for (const src of uniqueAdditions) {
          if (!merged.includes(src)) merged.push(src);
        }
        return { ...prev, images: merged, image: merged[0] || '' };
      });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleImageFile = async (e) => {
    await processFiles(e.target.files);
  };

  const addImageUrl = async () => {
    const cleaned = urlInput.trim();
    if (!cleaned) return;
    const currentImages = latestImagesRef.current || [];
    if (currentImages.includes(cleaned)) {
      setUrlInput('');
      return;
    }
    const [sig, existingSigs] = await Promise.all([
      computeImageSignature(cleaned),
      Promise.all(currentImages.map(computeImageSignature)),
    ]);
    if (existingSigs.includes(sig)) {
      setUrlInput('');
      return;
    }
    setForm((prev) => {
      const merged = [...(prev.images || [])];
      if (!merged.includes(cleaned)) merged.push(cleaned);
      return { ...prev, images: merged, image: merged[0] || '' };
    });
    setUrlInput('');
  };

  const removeFormImage = (idx) => {
    setForm((prev) => {
      const nextImages = (prev.images || []).filter((_, i) => i !== idx);
      return { ...prev, images: nextImages, image: nextImages[0] || '' };
    });
  };

  const setCoverImage = (idx) => {
    setForm((prev) => {
      const current = prev.images || [];
      if (idx <= 0 || idx >= current.length) return prev;
      const target = current[idx];
      const nextImages = [target, ...current.filter((_, i) => i !== idx)];
      return { ...prev, images: nextImages, image: nextImages[0] || '' };
    });
  };

  const saveForm = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    const pendingUrl = urlInput.trim();
    const rawList = [...(form.images || [])];
    if (pendingUrl && !rawList.includes(pendingUrl)) {
      rawList.push(pendingUrl);
    }
    const cleanImages = rawList.map((s) => String(s || '').trim()).filter(Boolean);
    const primaryImage = cleanImages[0] || form.image.trim();
    const numericPrice = Number(String(form.price || '').replace(/[^0-9.]/g, ''));

    if (activeTab === 'products') {
      try {
        const body = {
          name: form.name.trim(),
          categoryName: form.category.trim() || 'Frames',
          basePrice: Number.isFinite(numericPrice) && numericPrice > 0 ? numericPrice : null,
          status: form.status || 'Available',
          imageUrl: primaryImage || null,
          description: form.description.trim() || null,
        };
        if (modal?.type === 'edit' && modal.row) {
          await apiFetch(`/api/admin/products/${modal.row.id}`, { method: 'PATCH', body });
        } else {
          await apiFetch('/api/admin/products', { method: 'POST', body });
        }
        await loadCatalog();
        close();
        return;
      } catch {
        // Keep modal open if validation fails
        return;
      }
    }

    try {
      const body = {
        name: form.name.trim(),
        description: form.description.trim() || null,
        imageUrl: primaryImage || null,
        isActive: form.status !== 'Unavailable',
      };
      if (modal?.type === 'edit' && modal.row) {
        await apiFetch(`/api/admin/event-categories/${modal.row.id}`, { method: 'PATCH', body });
      } else {
        await apiFetch('/api/admin/event-categories', { method: 'POST', body });
      }
      await loadCatalog();
      close();
    } catch {
      // Keep modal open on validation error
    }
  };

  const toggleStatus = async (id) => {
    if (activeTab === 'products') {
      const target = products.find((p) => p.id === id);
      const nextStatus = STATUS_FLIP[target?.Status] || 'Available';
      await apiFetch(`/api/admin/products/${id}`, { method: 'PATCH', body: { status: nextStatus } }).catch(() => {});
      await loadCatalog();
      return;
    }
    const target = services.find((s) => s.id === id);
    const nextActive = target?.Status === 'Unavailable';
    await apiFetch(`/api/admin/event-categories/${id}`, { method: 'PATCH', body: { isActive: nextActive } }).catch(() => {});
    await loadCatalog();
  };

  const removeRow = async (id) => {
    if (activeTab === 'products') {
      await apiFetch(`/api/admin/products/${id}`, { method: 'PATCH', body: { status: 'Archived' } }).catch(() => {});
      await loadCatalog();
      close();
      return;
    }
    await apiFetch(`/api/admin/event-categories/${id}`, { method: 'PATCH', body: { isActive: false } }).catch(() => {});
    await loadCatalog();
    close();
  };

  const exportCsv = () => {
    const cols = [itemField, 'Category', 'Price', 'Status'];
    downloadCsv(activeTab, toCsv(cols, filtered));
  };

  useEffect(() => {
    const blockDragDrop = (e) => {
      e.preventDefault();
      if (e.dataTransfer) {
        e.dataTransfer.dropEffect = 'none';
      }
    };
    const blockDragStart = (e) => {
      if (e.target && e.target.tagName === 'IMG') {
        e.preventDefault();
      }
    };
    window.addEventListener('dragenter', blockDragDrop, true);
    window.addEventListener('dragover', blockDragDrop, true);
    window.addEventListener('drop', blockDragDrop, true);
    window.addEventListener('dragstart', blockDragStart, true);
    return () => {
      window.removeEventListener('dragenter', blockDragDrop, true);
      window.removeEventListener('dragover', blockDragDrop, true);
      window.removeEventListener('drop', blockDragDrop, true);
      window.removeEventListener('dragstart', blockDragStart, true);
    };
  }, []);

  return (
    <div
      onDragStart={(e) => e.preventDefault()}
      onDragEnter={(e) => {
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'none';
      }}
      onDragOver={(e) => {
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'none';
      }}
      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
    >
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
                  {getRowImages(row).length > 1 && (
                    <span className="absolute bottom-2.5 left-2.5 rounded-full bg-black/70 px-2.5 py-0.5 text-[11px] font-medium text-white">
                      {getRowImages(row).length} photos
                    </span>
                  )}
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
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-medium text-muted">
                Display Images ({(form.images || []).length})
              </p>
              {(form.images || []).length > 1 && (
                <span className="text-[11px] text-muted">Click any thumbnail to set Cover</span>
              )}
            </div>
            {(form.images || []).length > 0 && (
              <div>
                <div className="mb-2.5 h-32 w-full overflow-hidden rounded-lg border border-cardBorder bg-white">
                  <img
                    src={form.images[0]}
                    alt="Cover preview"
                    draggable={false}
                    onDragStart={(e) => e.preventDefault()}
                    className="h-full w-full pointer-events-none select-none object-cover"
                  />
                </div>
                <div className="mb-2.5 flex flex-wrap gap-2">
                  {form.images.map((src, idx) => (
                    <div
                      key={`${src.slice(0, 32)}-${idx}`}
                      className={`group relative h-14 w-14 overflow-hidden rounded-lg border-2 bg-white ${
                        idx === 0 ? 'border-gold' : 'border-cardBorder'
                      }`}
                    >
                      <button
                        type="button"
                        draggable={false}
                        onClick={() => setCoverImage(idx)}
                        title={idx === 0 ? 'Cover image' : 'Set as cover image'}
                        className="h-full w-full"
                      >
                        <img
                          src={src}
                          alt={`Product ${idx + 1}`}
                          draggable={false}
                          className="h-full w-full pointer-events-none select-none object-cover"
                        />
                      </button>
                      {idx === 0 && (
                        <span className="pointer-events-none absolute bottom-0 left-0 right-0 bg-gold/90 text-center text-[9px] font-semibold text-white">
                          Cover
                        </span>
                      )}
                      <button
                        type="button"
                        aria-label={`Remove image ${idx + 1}`}
                        onClick={() => removeFormImage(idx)}
                        className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-black/75 text-white hover:bg-danger"
                      >
                        <X size={10} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-lg border border-cardBorder bg-white px-3 py-1.5 text-xs font-medium text-ink hover:bg-beige"
                >
                  <ImagePlus size={14} />
                  <span>{(form.images || []).length > 0 ? 'Add More Images' : 'Choose Multiple Images'}</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageFile}
                  className="hidden"
                />
                <span className="text-[11px] text-muted">
                  Select multiple images from your device
                </span>
              </div>
              <div className="flex gap-2">
                <input
                  type="url"
                  className="input flex-1 text-xs"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addImageUrl();
                    }
                  }}
                  placeholder="Or paste an image URL…"
                />
                <button
                  type="button"
                  onClick={addImageUrl}
                  className="btn btn-sm whitespace-nowrap"
                >
                  Add URL
                </button>
              </div>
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
              <select
                required
                className="input mt-1"
                value={customCatMode ? '__custom__' : form.category}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '__custom__') {
                    setCustomCatMode(true);
                    setForm((prev) => ({ ...prev, category: '' }));
                  } else {
                    setCustomCatMode(false);
                    setForm((prev) => ({ ...prev, category: val }));
                  }
                }}
              >
                <option value="">Select category…</option>
                {categoryOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
                <option value="__custom__">+ Custom Category…</option>
              </select>
              {customCatMode && (
                <input
                  className="input mt-1.5"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  placeholder="Enter custom category"
                />
              )}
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
            {getRowImages(modal.row).length > 0 && (
              <div className="space-y-2">
                <div className="h-48 w-full overflow-hidden rounded-xl border border-cardBorder">
                  <img src={getRowImages(modal.row)[0]} alt={modal.row[itemField]} className="h-full w-full object-cover" />
                </div>
                {getRowImages(modal.row).length > 1 && (
                  <div className="flex flex-wrap gap-2">
                    {getRowImages(modal.row).map((src, idx) => (
                      <div key={idx} className="h-14 w-14 overflow-hidden rounded-lg border border-cardBorder">
                        <img src={src} alt={`${modal.row[itemField]} ${idx + 1}`} className="h-full w-full object-cover" />
                      </div>
                    ))}
                  </div>
                )}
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
