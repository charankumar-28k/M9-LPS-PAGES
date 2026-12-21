import { useMemo, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  Download,
  Image as ImageIcon,
  MapPin,
  Package,
  Phone,
  Search,
  Truck,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PM_PRODUCT_STAGES } from '../data/pmData';
import { downloadOrderZipFile } from '../utils/zipBuilder';

const STAGE_FILTERS = [
  'All',
  'Order placed',
  'Payment confirmed',
  'Personalisation',
  'Production',
  'Quality check',
  'Shipped',
  'Delivered',
];

export default function PmOrdersPage() {
  const { pmOrders, searchQuery, updatePmOrderStage, updatePmOrderTracking } = useApp();
  const [stageFilter, setStageFilter] = useState('All');
  const [localQuery, setLocalQuery] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [courierInput, setCourierInput] = useState('');
  const [trackingInput, setTrackingInput] = useState('');

  const selectedOrder = useMemo(
    () => pmOrders.find((o) => o.id === selectedOrderId) || null,
    [pmOrders, selectedOrderId]
  );

  const filtered = useMemo(() => {
    const q = (localQuery || searchQuery).trim().toLowerCase();
    return pmOrders.filter((ord) => {
      const matchesFilter = stageFilter === 'All' || ord.status === stageFilter;
      const matchesQuery =
        !q ||
        (ord.orderId || '').toLowerCase().includes(q) ||
        (ord.customerName || '').toLowerCase().includes(q) ||
        (ord.title || '').toLowerCase().includes(q) ||
        (ord.city || '').toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [pmOrders, stageFilter, localQuery, searchQuery]);

  const openOrderModal = (ord) => {
    setSelectedOrderId(ord.id);
    setCourierInput(ord.courier || 'BlueDart Express');
    setTrackingInput(ord.trackingId || '');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Filters & Search */}
      <div className="bg-light-surface-container rounded-lg border border-light-outline p-gutter-md flex flex-col gap-gutter-md shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              placeholder="Search product order ID, customer, keepsake, city..."
              className="w-full pl-10 pr-4 py-2 rounded-full bg-light-surface-container-high border border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
            />
          </div>
          <span className="font-label text-label-md text-light-on-surface-variant">
            Showing {filtered.length} of {pmOrders.length} product orders
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {STAGE_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStageFilter(st)}
              className={`px-3.5 py-1.5 rounded-full font-label text-label-sm border transition-colors ${
                stageFilter === st
                  ? 'bg-champagne-gold text-light-on-primary border-champagne-gold font-semibold'
                  : 'bg-light-surface-container-high text-light-on-surface border-light-outline hover:bg-champagne-gold-tint'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Product Orders Grid */}
      {filtered.length === 0 ? (
        <div className="bg-light-surface-container rounded-lg border border-light-outline p-gutter-xl text-center text-light-on-surface-variant">
          No product orders match your current search or stage filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-md">
          {filtered.map((ord) => {
            const stageIdx = ord.currentStageIndex ?? 1;
            const nextStageIdx = Math.min(PM_PRODUCT_STAGES.length - 1, stageIdx + 1);
            const isDelivered = stageIdx >= PM_PRODUCT_STAGES.length - 1;

            return (
              <article
                key={ord.id}
                className="bg-light-surface-container rounded-lg border border-light-outline p-gutter-lg shadow-sm flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-label text-label-sm text-champagne-gold-deep">
                        {ord.orderId}
                      </span>
                      <h3 className="font-headline text-headline-sm text-light-on-surface mt-0.5">
                        {ord.title}
                      </h3>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-champagne-gold-tint text-champagne-gold-deep font-label text-label-sm shrink-0">
                      {ord.status}
                    </span>
                  </div>

                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {ord.specs}
                  </p>

                  <div className="pt-2 border-t border-light-outline flex flex-col gap-1.5 text-body-sm text-light-on-surface-variant">
                    <div className="flex items-center gap-2">
                      <Package className="w-3.5 h-3.5 text-champagne-gold-deep shrink-0" />
                      <span className="font-medium text-light-on-surface">{ord.customerName}</span>
                      <span className="ml-auto font-semibold text-light-on-surface tabular-nums">
                        {ord.amount}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-champagne-gold-deep shrink-0" />
                      <span className="truncate">{ord.address || ord.city}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Truck className="w-3.5 h-3.5 text-champagne-gold-deep shrink-0" />
                      <span className="truncate">
                        {ord.courier} · {ord.trackingId || 'Pending'}
                      </span>
                    </div>
                  </div>

                  {((Array.isArray(ord.uploadedPhotos) && ord.uploadedPhotos.length > 0) || ord.orderZip) && (
                    <div className="mt-2 p-2.5 rounded-md bg-light-surface-container-high border border-light-outline flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="flex -space-x-1.5 shrink-0">
                          {(ord.uploadedPhotos || []).slice(0, 3).map((ph, i) => (
                            <img
                              key={ph.id || i}
                              src={ph.dataUrl}
                              alt={ph.name || `Photo ${i + 1}`}
                              className="w-7 h-7 rounded object-cover border border-white"
                            />
                          ))}
                        </div>
                        <span className="font-label text-label-sm text-light-on-surface truncate">
                          {(ord.uploadedPhotos || []).length} photo(s) · ZIP ready
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => downloadOrderZipFile(ord)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F3E5D0] text-[#3F2512] font-label text-label-sm font-semibold hover:bg-champagne-gold hover:text-white transition-colors shrink-0"
                        title="Download Order Details & Photos ZIP"
                      >
                        <Download className="w-3.5 h-3.5" />
                        ZIP
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-light-outline">
                  <button
                    type="button"
                    onClick={() => openOrderModal(ord)}
                    className="flex-1 px-3 py-2 rounded-full border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-champagne-gold-tint"
                  >
                    Manage Stages
                  </button>
                  {!isDelivered && (
                    <button
                      type="button"
                      onClick={() => updatePmOrderStage(ord.id, nextStageIdx)}
                      className="flex-1 px-3 py-2 rounded-full bg-champagne-gold text-light-on-primary font-label text-label-sm font-semibold hover:bg-champagne-gold-hover"
                    >
                      → {PM_PRODUCT_STAGES[nextStageIdx]}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Order Fulfillment Detail Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-dark-brown/45 p-4"
          onClick={() => setSelectedOrderId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-light-surface-container rounded-lg border border-light-outline shadow-2xl p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex items-start justify-between gap-3 border-b border-light-outline pb-gutter-sm">
              <div>
                <span className="font-label text-label-sm text-champagne-gold-deep">
                  {selectedOrder.orderId}
                </span>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {selectedOrder.title}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {selectedOrder.customerName} · {selectedOrder.phone} · {selectedOrder.city}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                className="p-1.5 rounded-full hover:bg-champagne-gold-tint"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-body-sm bg-light-surface-container-high p-4 rounded-md border border-light-outline">
              <div>
                <span className="text-light-on-surface-variant block">Specifications</span>
                <span className="font-medium text-light-on-surface">{selectedOrder.specs}</span>
              </div>
              <div>
                <span className="text-light-on-surface-variant block">Delivery Address</span>
                <span className="font-medium text-light-on-surface">
                  {selectedOrder.address || selectedOrder.city}
                </span>
              </div>
              <div>
                <span className="text-light-on-surface-variant block">Order Date</span>
                <span className="font-medium text-light-on-surface">{selectedOrder.orderDate}</span>
              </div>
              <div>
                <span className="text-light-on-surface-variant block">Total Payable</span>
                <span className="font-semibold text-light-on-surface tabular-nums">
                  {selectedOrder.amount}
                </span>
              </div>
              {selectedOrder.customization?.engraving && (
                <div>
                  <span className="text-light-on-surface-variant block">Engraving / Caption</span>
                  <span className="font-medium text-light-on-surface">
                    {selectedOrder.customization.engraving}
                  </span>
                </div>
              )}
              {selectedOrder.customization?.designerNotes && (
                <div>
                  <span className="text-light-on-surface-variant block">Designer Notes</span>
                  <span className="font-medium text-light-on-surface">
                    {selectedOrder.customization.designerNotes}
                  </span>
                </div>
              )}
            </div>

            {/* Uploaded Photos & Order ZIP Bundle */}
            <div className="p-4 rounded-md bg-light-surface-container-high border border-light-outline flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-champagne-gold-deep" />
                  <h3 className="font-title text-title-md text-light-on-surface">
                    Customer Uploaded Photographs ({(selectedOrder.uploadedPhotos || []).length})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => downloadOrderZipFile(selectedOrder)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-champagne-gold text-light-on-primary font-label text-label-sm font-semibold hover:bg-champagne-gold-hover"
                >
                  <Archive className="w-4 h-4" />
                  <span>
                    Download Order ZIP ({selectedOrder.orderZip?.fileName || `${selectedOrder.orderId}-order-bundle.zip`})
                  </span>
                </button>
              </div>

              {(selectedOrder.uploadedPhotos || []).length > 0 ? (
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                  {selectedOrder.uploadedPhotos.map((photo, idx) => (
                    <a
                      key={photo.id || idx}
                      href={photo.dataUrl}
                      download={photo.name || `photo-${idx + 1}.jpg`}
                      title={`Click to save ${photo.name || `photo-${idx + 1}`}`}
                      className="group relative aspect-square rounded-md overflow-hidden border border-light-outline bg-white"
                    >
                      <img
                        src={photo.dataUrl}
                        alt={photo.name || `Uploaded ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute inset-x-0 bottom-0 bg-black/60 text-white text-[10px] px-1.5 py-0.5 truncate">
                        {photo.name || `Photo ${idx + 1}`}
                      </span>
                    </a>
                  ))}
                </div>
              ) : (
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  No photo files were attached to this demo order. Click &quot;Download Order ZIP&quot; above to export order specifications.
                </p>
              )}
            </div>

            {/* 10-Stage Selector */}
            <div>
              <h3 className="font-title text-title-md text-light-on-surface mb-2">
                10-Stage Fulfillment Pipeline
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {PM_PRODUCT_STAGES.map((stageName, idx) => {
                  const current = selectedOrder.currentStageIndex ?? 1;
                  const active = idx === current;
                  const done = idx < current;
                  return (
                    <button
                      key={stageName}
                      type="button"
                      onClick={() => updatePmOrderStage(selectedOrder.id, idx)}
                      className={`p-2 rounded-md border text-left text-label-sm transition-colors ${
                        active
                          ? 'bg-champagne-gold text-light-on-primary border-champagne-gold font-semibold'
                          : done
                          ? 'bg-[#DDF3E5] text-[#176B42] border-[#B7E4C7]'
                          : 'bg-light-surface-container-high text-light-on-surface-variant border-light-outline hover:border-champagne-gold'
                      }`}
                    >
                      <span className="flex items-center gap-1">
                        {done && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                        <span className="truncate">
                          {idx + 1}. {stageName}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Courier & Tracking Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updatePmOrderTracking(selectedOrder.id, {
                  courier: courierInput.trim() || 'BlueDart Express',
                  trackingId: trackingInput.trim() || 'Pending Dispatch',
                });
              }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end pt-3 border-t border-light-outline"
            >
              <div>
                <label className="block font-label text-label-sm mb-1">Courier Partner</label>
                <input
                  type="text"
                  value={courierInput}
                  onChange={(e) => setCourierInput(e.target.value)}
                  className="w-full rounded-md border-light-outline text-body-sm"
                />
              </div>
              <div>
                <label className="block font-label text-label-sm mb-1">Tracking ID</label>
                <input
                  type="text"
                  value={trackingInput}
                  onChange={(e) => setTrackingInput(e.target.value)}
                  placeholder="e.g. BD-884920144IN"
                  className="w-full rounded-md border-light-outline text-body-sm"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-full bg-champagne-gold text-light-on-primary font-label text-label-md font-semibold hover:bg-champagne-gold-hover"
              >
                Save Tracking
              </button>
            </form>

            <div className="flex items-center justify-between pt-2 border-t border-light-outline text-body-sm">
              <a
                href={`tel:${(selectedOrder.phone || '').replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5 text-champagne-gold-deep hover:underline"
              >
                <Phone className="w-4 h-4" />
                Call {selectedOrder.customerName}
              </a>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                className="px-4 py-1.5 rounded-full border border-light-outline text-light-on-surface"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
