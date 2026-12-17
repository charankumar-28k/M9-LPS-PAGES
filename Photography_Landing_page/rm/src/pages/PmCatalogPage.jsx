import { useMemo, useRef, useState } from 'react';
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
    images: [],
    description: '',
  });
  const [urlInput, setUrlInput] = useState('');
  const [customCatMode, setCustomCatMode] = useState(false);
  const fileInputRef = useRef(null);
  const dragThumbIdxRef = useRef(null);
  const latestImagesRef = useRef([]);
  latestImagesRef.current = form.images || [];
  const categoryOptions = CATEGORY_OPTIONS[activeTab] || CATEGORY_OPTIONS.products;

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
      images: [],
      description: '',
    });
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
      if (uniqueAdditions.length === 0) {
        showToast('Selected image is already added');
        return;
      }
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
      showToast('This image is already added');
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

  const reorderFormImages = (fromIdx, toIdx) => {
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0) return;
    setForm((prev) => {
      const list = [...(prev.images || [])];
      if (fromIdx >= list.length || toIdx >= list.length) return prev;
      const [moved] = list.splice(fromIdx, 1);
      list.splice(toIdx, 0, moved);
      return { ...prev, images: list, image: list[0] || '' };
    });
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

  const saveForm = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    const pendingUrl = urlInput.trim();
    const rawList = [...(form.images || [])];
    if (pendingUrl && !rawList.includes(pendingUrl)) {
      rawList.push(pendingUrl);
    }
    const cleanImages = rawList.map((s) => String(s || '').trim()).filter(Boolean);
    const primaryImage = cleanImages[0] || form.image.trim();

    const payload = {
      [itemField]: form.name.trim(),
      Category: form.category.trim() || 'General',
      Price: form.price.trim() || '₹0',
      Status: form.status,
      image: primaryImage,
      images: cleanImages.length > 0 ? cleanImages : primaryImage ? [primaryImage] : [],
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
                    {getRowImages(row).length > 1 && (
                      <span className="absolute bottom-2.5 left-2.5 rounded-full bg-black/70 px-2.5 py-0.5 text-[11px] font-medium text-white">
                        {getRowImages(row).length} photos
                      </span>
                    )}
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
                <div className="mb-2 flex items-center justify-between">
                  <p className="font-label text-label-sm text-light-on-surface-variant">
                    Display Images ({(form.images || []).length})
                  </p>
                  {(form.images || []).length > 1 && (
                    <span className="text-[11px] text-light-on-surface-variant">
                      Drag to reorder · Click to set Cover
                    </span>
                  )}
                </div>
                {(form.images || []).length > 0 && (
                  <div>
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        dragThumbIdxRef.current = null;
                      }}
                      className="mb-2.5 h-32 w-full overflow-hidden rounded border border-light-outline bg-white"
                    >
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
                          draggable
                          onDragStart={(e) => {
                            dragThumbIdxRef.current = idx;
                            e.dataTransfer.effectAllowed = 'move';
                            e.dataTransfer.setData('text/m9-thumb-idx', String(idx));
                          }}
                          onDragOver={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            const fromIdx = dragThumbIdxRef.current;
                            dragThumbIdxRef.current = null;
                            if (fromIdx !== null && fromIdx !== idx) {
                              reorderFormImages(fromIdx, idx);
                            }
                          }}
                          onDragEnd={() => {
                            dragThumbIdxRef.current = null;
                          }}
                          className={`relative h-14 w-14 cursor-grab overflow-hidden rounded border-2 bg-white active:cursor-grabbing ${
                            idx === 0 ? 'border-champagne-gold' : 'border-light-outline'
                          }`}
                        >
                          <button
                            type="button"
                            draggable={false}
                            onClick={() => setCoverImage(idx)}
                            title={idx === 0 ? 'Cover image' : 'Set as cover image (or drag to reorder)'}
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
                            <span className="pointer-events-none absolute bottom-0 left-0 right-0 bg-champagne-gold/90 text-center text-[9px] font-semibold text-white">
                              Cover
                            </span>
                          )}
                          <button
                            type="button"
                            aria-label={`Remove image ${idx + 1}`}
                            onClick={() => removeFormImage(idx)}
                            className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-black/75 text-white hover:bg-danger"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <div className="space-y-2">
                  <div
                    onDragOver={(e) => {
                      if (
                        dragThumbIdxRef.current === null &&
                        !e.dataTransfer?.types?.includes('text/m9-thumb-idx') &&
                        e.dataTransfer?.types?.includes('Files')
                      ) {
                        e.preventDefault();
                      }
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (
                        dragThumbIdxRef.current !== null ||
                        e.dataTransfer?.types?.includes('text/m9-thumb-idx')
                      ) {
                        dragThumbIdxRef.current = null;
                        return;
                      }
                      if (e.dataTransfer?.files?.length) {
                        processFiles(e.dataTransfer.files);
                      }
                    }}
                    className="flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-light-outline bg-white/60 p-2"
                  >
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-2 rounded-full border border-light-outline bg-white px-3 py-1.5 text-label-sm font-medium text-light-on-surface hover:bg-champagne-gold-tint"
                    >
                      <ImagePlus className="w-4 h-4" />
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
                    <span className="text-[11px] text-light-on-surface-variant">
                      Select multiple files or drag &amp; drop here
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      className="flex-1 rounded-md border-light-outline text-body-sm"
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
                      className="px-3 py-1.5 rounded-full border border-light-outline bg-white text-label-sm font-medium hover:bg-champagne-gold-tint whitespace-nowrap"
                    >
                      Add URL
                    </button>
                  </div>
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
                  <select
                    required
                    className="mt-1 w-full rounded-md border border-light-outline bg-white px-3 py-2 text-body-sm text-light-on-surface"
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
                      className="mt-1.5 w-full rounded-md border-light-outline text-body-sm text-light-on-surface"
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      placeholder="Enter custom category"
                    />
                  )}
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
            {getRowImages(modal.row).length > 0 && (
              <div className="space-y-2">
                <div className="h-44 w-full overflow-hidden rounded-md border border-light-outline">
                  <img
                    src={getRowImages(modal.row)[0]}
                    alt={modal.row[itemField]}
                    className="h-full w-full object-cover"
                  />
                </div>
                {getRowImages(modal.row).length > 1 && (
                  <div className="flex flex-wrap gap-2">
                    {getRowImages(modal.row).map((src, idx) => (
                      <div key={idx} className="h-14 w-14 overflow-hidden rounded border border-light-outline">
                        <img
                          src={src}
                          alt={`${modal.row[itemField]} ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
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
