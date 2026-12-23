import React, { useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../data/products';
import { createOrderZipBundle } from '../utils/zipBuilder';
import Icon from '../components/Icon';
import { useSharedCustomerProfile } from '../../../customer/src/shared/customerProfileStore';

const PAYMENT_METHODS = [
  {
    id: 'UPI',
    label: 'UPI',
    subtitle: 'Google Pay, PhonePe, Paytm, BHIM & all UPI apps',
    icon: 'qr_code_2',
    badge: 'Instant',
  },
  {
    id: 'Credit Card',
    label: 'Credit Card',
    subtitle: 'Visa, Mastercard, RuPay & American Express',
    icon: 'credit_card',
  },
  {
    id: 'Net Banking',
    label: 'Net Banking',
    subtitle: 'HDFC, ICICI, SBI, Axis, Kotak & 50+ banks',
    icon: 'account_balance',
  },
];

export default function PaymentPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { profile } = useSharedCustomerProfile();
  const {
    resolveCheckoutContext,
    selectProduct,
    clearBuyNow,
    clearCart,
    addresses,
    selectedAddress,
    selectAddress,
    customerInfo,
    checkoutPrefs,
    updateCheckoutPrefs,
    computeTotals,
    setLastOrderSummary,
  } = useStore();

  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [upiId, setUpiId] = useState('');
  const [cardDraft, setCardDraft] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');

  const { isBuyNow, mode, items: checkoutItems } = resolveCheckoutContext(
    searchParams.get('mode')
  );
  const activeTotals = computeTotals(checkoutItems);

  const checkoutPhotos = checkoutItems.flatMap((it) =>
    Array.isArray(it.uploadedPhotos) ? it.uploadedPhotos : []
  );

  const resolvedCustomerName =
    selectedAddress?.name || profile?.fullName || customerInfo?.name || 'Ananya Sharma';
  const resolvedCustomerEmail =
    profile?.email || customerInfo?.email || 'ananya.sharma@memories9.com';
  const resolvedCustomerPhone =
    selectedAddress?.phone || profile?.phone || customerInfo?.phone || '+91 98450 11223';

  const productTitle =
    checkoutItems.length > 1
      ? `${checkoutItems[0].name} (+${checkoutItems.length - 1} more)`
      : checkoutItems[0]?.name || 'Personalized Keepsake';

  const formattedTotal = `₹${activeTotals.total.toLocaleString('en-IN')}`;
  const formattedAddress = selectedAddress
    ? [
        selectedAddress.line1,
        selectedAddress.line2,
        `${selectedAddress.city}${selectedAddress.state ? `, ${selectedAddress.state}` : ''} — ${selectedAddress.pincode}`,
        selectedAddress.country || 'India',
      ]
        .filter(Boolean)
        .join(', ')
    : 'No delivery address selected';

  const deliveryMethodLabel =
    checkoutPrefs?.deliveryMethod === 'express'
      ? 'Express Delivery (Priority Insured)'
      : 'Standard Delivery (Archival Packaging)';

  const estimatedDeliveryText =
    checkoutPrefs?.deliveryMethod === 'express'
      ? 'In 2–3 business days'
      : 'In 5–7 business days';

  const combinedSpecs = checkoutItems
    .map((it) => {
      const qty = Math.max(1, Number(it.qty) || 1);
      const parts = [
        `${it.name} × ${qty}`,
        it.specs || null,
        it.engraving ? `Engraving: ${it.engraving}` : null,
      ].filter(Boolean);
      return parts.join(' · ');
    })
    .join(' | ');

  async function handleCompletePayment() {
    if (submittingRef.current || submitting || checkoutItems.length === 0) return;
    submittingRef.current = true;
    setSubmitting(true);

    try {
      const orderId = `ORD-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const primaryItem = checkoutItems[0];
      const primaryImg =
        checkoutPhotos[0]?.dataUrl || primaryItem?.img || './images/thumb-album.jpg';

      const orderMeta = {
        orderId,
        title: productTitle,
        category: primaryItem?.cat || 'Photo Keepsakes',
        customerName: resolvedCustomerName,
        email: resolvedCustomerEmail,
        phone: resolvedCustomerPhone,
        city: selectedAddress?.city || profile?.city || 'Bengaluru',
        address: formattedAddress,
        amount: formattedTotal,
        specs: combinedSpecs || 'Custom Keepsake',
        customization: primaryItem?.customization || {},
      };

      const orderZip = createOrderZipBundle(orderMeta, checkoutPhotos);

      const newOrder = {
        id: orderId,
        title: productTitle,
        date: 'Ordered Today',
        specs: orderMeta.specs,
        status: 'Order placed',
        badgeClass: 'bg-accent-tint text-on-accent-tint',
        amount: formattedTotal,
        estimatedDelivery: estimatedDeliveryText,
        courier: 'BlueDart Express (Scheduled)',
        trackingId: 'Pending Dispatch',
        currentStageIndex: 1,
        img: primaryImg.startsWith('data:') ? primaryItem?.img || './images/thumb-album.jpg' : primaryImg,
        photoCount: checkoutPhotos.length,
        zipFileName: orderZip.fileName,
        syncedFrom: 'products',
      };

      try {
        const existing = JSON.parse(localStorage.getItem('m9_synced_orders') || '[]');
        localStorage.setItem('m9_synced_orders', JSON.stringify([newOrder, ...existing]));
      } catch {
        // Ignore storage errors
      }

      const compactOrderItems = checkoutItems.map((it) => ({
        key: it.key,
        id: it.id,
        cat: it.cat,
        name: it.name,
        specs: it.specs,
        engraving: it.engraving,
        unitPrice: Number(it.unitPrice) || 0,
        qty: Math.max(1, Number(it.qty) || 1),
        img: it.img,
        photoCount: Array.isArray(it.uploadedPhotos) ? it.uploadedPhotos.length : 0,
      }));

      setLastOrderSummary({
        orderId,
        mode,
        title: productTitle,
        category: orderMeta.category,
        items: compactOrderItems,
        distinctItemCount: activeTotals.distinctItemCount,
        totalUnitQuantity: activeTotals.totalUnitQuantity,
        subtotal: activeTotals.subtotal,
        deliveryCharge: activeTotals.deliveryCharge,
        taxes: activeTotals.taxes,
        appliedPoints: activeTotals.appliedPoints,
        total: activeTotals.total,
        amount: formattedTotal,
        specs: orderMeta.specs,
        customerName: resolvedCustomerName,
        customerEmail: resolvedCustomerEmail,
        customerPhone: resolvedCustomerPhone,
        deliveryAddress: formattedAddress,
        deliveryAddressLabel: selectedAddress?.label || 'DELIVERY',
        deliveryMethod: deliveryMethodLabel,
        estimatedDelivery: estimatedDeliveryText,
        paymentMethod,
        photoCount: checkoutPhotos.length,
        zipFileName: orderZip.fileName,
        zipSizeKb: Math.max(1, Math.round(orderZip.sizeBytes / 1024)),
        previewImg: primaryImg,
      });

      const adminBooking = {
        id: `ord-${orderId}`,
        orderId,
        customerName: orderMeta.customerName,
        email: orderMeta.email,
        phone: orderMeta.phone,
        city: orderMeta.city,
        eventType: productTitle,
        eventDate: newOrder.date,
        budget: formattedTotal,
        guests: activeTotals.totalUnitQuantity,
        venue: orderMeta.address,
        notes: `${orderMeta.specs}${
          checkoutPhotos.length
            ? ` · ${checkoutPhotos.length} uploaded photo(s) bundled in ${orderZip.fileName}`
            : ''
        }`,
        status: 'New',
        assignedRm: null,
        items: compactOrderItems,
        customization: primaryItem?.customization || {},
        uploadedPhotos: checkoutPhotos,
        orderZip,
        payment: {
          totalAmount: formattedTotal,
          advancePaid: formattedTotal,
          balanceDue: '₹0',
          balanceReceivedAmount: '₹0',
          balanceReceived: true,
          method: paymentMethod,
          transactionId: `TXN-${orderId}`,
          paymentStatus: 'Paid',
        },
        enquiryDetails: {
          source: 'Media to Products Store',
          enquiryDate: newOrder.date,
          packageType: orderMeta.category,
          selectedServices: compactOrderItems.map((it) => `${it.name} × ${it.qty} (${it.specs})`),
          specialRequests:
            checkoutPrefs?.deliveryInstructions ||
            primaryItem?.customization?.designerNotes ||
            deliveryMethodLabel,
        },
        syncedFrom: 'products',
      };

      const endpoints = ['/api/admin/bookings'];
      if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        endpoints.push('http://localhost:4101/api/admin/bookings');
      }
      for (const ep of endpoints) {
        try {
          const res = await fetch(ep, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ booking: adminBooking }),
          });
          if (res.ok) break;
        } catch {
          // Try next endpoint
        }
      }

      if (isBuyNow) {
        // Only clear the isolated Buy Now session — leave unrelated shopping cart items intact
        clearBuyNow();
      } else {
        clearCart();
        updateCheckoutPrefs({ appliedPoints: 0 });
      }
      navigate('/order-confirmation');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
      <nav aria-label="Checkout Progress" className="mb-8 bg-surface-container-low border border-[#E8DAC7] rounded-xl px-4 sm:px-6 py-4 sm:py-5 overflow-x-auto">
        <ol className="flex items-center justify-between min-w-[540px] max-w-4xl mx-auto">
          <li className="flex items-center gap-2.5 shrink-0">
            <Link
              className="flex items-center gap-2.5 group"
              to={isBuyNow ? '/product-details' : '/cart'}
              onClick={() => {
                if (isBuyNow && checkoutItems[0]?.id) {
                  selectProduct(checkoutItems[0].id);
                }
              }}
            >
              <span className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
                <Icon name="check" className="text-[18px]" />
              </span>
              <span className="font-label-lg text-label-lg text-[#1E1712] group-hover:text-primary transition-colors">
                {isBuyNow ? 'Product' : 'Cart'}
              </span>
            </Link>
          </li>
          <li aria-hidden="true" className="flex-1 h-px mx-3 bg-primary-container"></li>
          <li className="flex items-center gap-2.5 shrink-0"><Link className="flex items-center gap-2.5 group" to={`/checkout?mode=${mode}`}><span className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0"><Icon name="check" className="text-[18px]" /></span><span className="font-label-lg text-label-lg text-[#1E1712] group-hover:text-primary transition-colors">Address</span></Link></li>
          <li aria-hidden="true" className="flex-1 h-px mx-3 bg-primary-container"></li>
          <li className="flex items-center gap-2.5 shrink-0"><Link className="flex items-center gap-2.5 group" to={`/order-review?mode=${mode}`}><span className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0"><Icon name="check" className="text-[18px]" /></span><span className="font-label-lg text-label-lg text-[#1E1712] group-hover:text-primary transition-colors">Review</span></Link></li>
          <li aria-hidden="true" className="flex-1 h-px mx-3 bg-primary-container"></li>
          <li aria-current="step" className="flex items-center gap-2.5 shrink-0"><div className="flex items-center gap-2.5"><span className="w-8 h-8 rounded-full flex items-center justify-center font-label-sm text-label-sm shrink-0 bg-primary-container text-on-primary ring-4 ring-primary-fixed">4</span><span className="font-label-lg text-label-lg text-primary font-semibold">Payment</span></div></li>
          <li aria-hidden="true" className="flex-1 h-px mx-3 bg-[#E8DAC7]"></li>
          <li className="flex items-center gap-2.5 shrink-0"><div className="flex items-center gap-2.5"><span className="w-8 h-8 rounded-full flex items-center justify-center font-label-sm text-label-sm shrink-0 bg-white border border-[#E8DAC7] text-[#6B4B2E]">5</span><span className="font-label-lg text-label-lg text-[#6B4B2E]">Confirmation</span></div></li>
        </ol>
      </nav>

      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2.5 mb-1">
          <h1 className="font-headline-lg text-headline-lg text-on-surface">Complete Your Payment</h1>
          {isBuyNow && (
            <span className="px-2.5 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm">
              Buy Now Session
            </span>
          )}
        </div>
        <p className="font-body-lg text-body-lg text-on-surface-variant mt-1">
          Choose your preferred payment method. Your uploaded photos and order specifications will be sent in a ZIP package to our Product Manager.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <h2 className="font-headline-sm text-headline-sm text-on-surface">Select Payment Method</h2>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm">
                <Icon name="lock" className="text-sm text-primary" />Simulated Payment UI
              </span>
            </div>
            <div className="space-y-3">
              {PAYMENT_METHODS.map((m) => {
                const isActive = paymentMethod === m.id;
                return (
                  <div key={m.id}>
                    <label
                      className={`flex items-center justify-between p-4 rounded-lg cursor-pointer transition-all duration-200 ${
                        isActive
                          ? 'border-2 border-primary-container bg-primary-fixed/20 shadow-sm'
                          : 'border border-outline-variant bg-surface-container-lowest hover:border-primary-container/60'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <input
                          type="radio"
                          name="payment_method"
                          checked={isActive}
                          onChange={() => setPaymentMethod(m.id)}
                          className="w-4 h-4 text-primary-container border-outline-variant focus:ring-primary-container"
                        />
                        <div className="w-10 h-10 rounded-lg bg-surface-container-low border border-outline-variant flex items-center justify-center text-primary">
                          <Icon name={m.icon} />
                        </div>
                        <div>
                          <p className="font-title-md text-title-md text-on-surface">{m.label}</p>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">{m.subtitle}</p>
                        </div>
                      </div>
                      {m.badge && (
                        <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary font-label-sm text-label-sm">
                          {m.badge}
                        </span>
                      )}
                    </label>

                    {isActive && m.id === 'UPI' && (
                      <div className="mt-2 ml-2 sm:ml-6 p-4 rounded-lg border border-outline-variant bg-surface-container-low/60 space-y-2 transition-all duration-200">
                        <label className="block font-label-sm text-label-sm text-on-surface-variant uppercase">
                          UPI ID / VPA (Optional for simulated payment)
                        </label>
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="e.g., ananya@okhdfcbank"
                          className="w-full sm:max-w-sm rounded-lg border border-outline-variant bg-white px-3.5 py-2 text-sm text-on-surface"
                        />
                      </div>
                    )}

                    {isActive && m.id === 'Credit Card' && (
                      <div className="mt-2 ml-2 sm:ml-6 p-4 rounded-lg border border-outline-variant bg-surface-container-low/60 grid grid-cols-1 sm:grid-cols-2 gap-3 transition-all duration-200">
                        <div className="sm:col-span-2">
                          <label className="block font-label-sm text-label-sm text-on-surface-variant uppercase mb-1">
                            Card Number
                          </label>
                          <input
                            type="text"
                            value={cardDraft.number}
                            onChange={(e) => setCardDraft((p) => ({ ...p, number: e.target.value }))}
                            placeholder="4532 •••• •••• 8812"
                            className="w-full rounded-lg border border-outline-variant bg-white px-3.5 py-2 text-sm text-on-surface"
                          />
                        </div>
                        <div>
                          <label className="block font-label-sm text-label-sm text-on-surface-variant uppercase mb-1">
                            Expiry (MM/YY)
                          </label>
                          <input
                            type="text"
                            value={cardDraft.expiry}
                            onChange={(e) => setCardDraft((p) => ({ ...p, expiry: e.target.value }))}
                            placeholder="08/29"
                            className="w-full rounded-lg border border-outline-variant bg-white px-3.5 py-2 text-sm text-on-surface"
                          />
                        </div>
                        <div>
                          <label className="block font-label-sm text-label-sm text-on-surface-variant uppercase mb-1">
                            CVV
                          </label>
                          <input
                            type="password"
                            maxLength={4}
                            value={cardDraft.cvv}
                            onChange={(e) => setCardDraft((p) => ({ ...p, cvv: e.target.value }))}
                            placeholder="•••"
                            className="w-full rounded-lg border border-outline-variant bg-white px-3.5 py-2 text-sm text-on-surface"
                          />
                        </div>
                      </div>
                    )}

                    {isActive && m.id === 'Net Banking' && (
                      <div className="mt-2 ml-2 sm:ml-6 p-4 rounded-lg border border-outline-variant bg-surface-container-low/60 space-y-2 transition-all duration-200">
                        <label className="block font-label-sm text-label-sm text-on-surface-variant uppercase">
                          Select Bank
                        </label>
                        <select
                          value={selectedBank}
                          onChange={(e) => setSelectedBank(e.target.value)}
                          className="w-full sm:max-w-sm rounded-lg border border-outline-variant bg-white px-3.5 py-2 text-sm text-on-surface"
                        >
                          <option value="HDFC Bank">HDFC Bank</option>
                          <option value="ICICI Bank">ICICI Bank</option>
                          <option value="State Bank of India">State Bank of India</option>
                          <option value="Axis Bank">Axis Bank</option>
                          <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                        </select>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {checkoutPhotos.length > 0 && (
            <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-headline-sm text-headline-sm text-on-surface">
                  Uploaded Photos Ready for PM ZIP Bundle ({checkoutPhotos.length})
                </h2>
                <span className="px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm">
                  ZIP Auto-Pack Enabled
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {checkoutPhotos.map((p) => (
                  <img
                    key={p.id}
                    src={p.dataUrl}
                    alt={p.name}
                    title={p.name}
                    className="w-16 h-16 rounded-lg object-cover border border-outline-variant"
                  />
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant">
              <h2 className="font-headline-sm text-headline-sm text-on-surface">Order &amp; Delivery Summary</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label-sm text-label-sm">
                {activeTotals.distinctItemCount}{' '}
                {activeTotals.distinctItemCount === 1 ? 'ITEM' : 'ITEMS'}
              </span>
            </div>

            <div className="p-4 rounded-lg bg-surface-container-low border border-outline-variant space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">Delivering To</span>
                <Link className="font-label-sm text-label-sm text-primary hover:underline" to={`/checkout?mode=${mode}`}>
                  Manage / Edit
                </Link>
              </div>
              {addresses.length > 1 && (
                <select
                  aria-label="Switch delivery address"
                  value={selectedAddress?.id || ''}
                  onChange={(e) => selectAddress(e.target.value)}
                  className="w-full rounded-lg border border-outline-variant bg-white px-2.5 py-1.5 text-xs text-on-surface"
                >
                  {addresses.map((addr) => (
                    <option key={addr.id} value={addr.id}>
                      {addr.label}: {addr.name} — {addr.city} ({addr.pincode})
                    </option>
                  ))}
                </select>
              )}
              <p className="font-title-md text-title-md text-on-surface">
                {resolvedCustomerName}
              </p>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                {formattedAddress}
              </p>
            </div>

            <div className="space-y-2.5 border-t border-outline-variant pt-3">
              {checkoutItems.map((it) => {
                const qty = Math.max(1, Number(it.qty) || 1);
                return (
                  <div key={it.key} className="flex items-start justify-between gap-2 text-body-sm">
                    <div className="min-w-0">
                      <p className="font-medium text-on-surface truncate">{it.name}</p>
                      <p className="text-xs text-on-surface-variant truncate">
                        Qty: {qty}{it.specs ? ` • ${it.specs}` : ''}
                      </p>
                    </div>
                    <span className="font-medium text-on-surface shrink-0 tabular-nums">
                      {formatPrice((Number(it.unitPrice) || 0) * qty)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="space-y-2 pt-3 border-t border-outline-variant text-body-sm tabular-nums">
              <div className="flex items-center justify-between">
                <span className="text-on-surface-variant">Total Unit Quantity</span>
                <span className="font-medium text-on-surface">
                  {activeTotals.totalUnitQuantity} {activeTotals.totalUnitQuantity === 1 ? 'Unit' : 'Units'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-on-surface-variant">Subtotal</span>
                <span className="font-medium text-on-surface">
                  ₹{activeTotals.subtotal.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-on-surface-variant">Uploaded Photos</span>
                <span className="font-medium text-primary">{checkoutPhotos.length} File(s) → ZIP</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-on-surface-variant">Delivery Method</span>
                <span className="font-medium text-primary">
                  {checkoutPrefs?.deliveryMethod === 'express' ? 'Express (₹149)' : 'Standard (Free)'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-on-surface-variant">Estimated Taxes</span>
                <span className="font-medium text-on-surface">
                  ₹{activeTotals.taxes.toLocaleString('en-IN')}
                </span>
              </div>
              {activeTotals.appliedPoints > 0 && (
                <div className="flex items-center justify-between text-primary">
                  <span>Loyalty Discount</span>
                  <span className="font-medium">−₹{activeTotals.appliedPoints.toLocaleString('en-IN')}</span>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-outline-variant flex items-center justify-between">
              <span className="font-title-md text-title-md text-on-surface">Final Payable Amount</span>
              <span className="font-headline-md text-headline-md text-on-surface tabular-nums">{formattedTotal}</span>
            </div>

            <button
              className="w-full py-3.5 px-6 rounded-lg bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors duration-200 flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              type="button"
              disabled={submitting || checkoutItems.length === 0 || !selectedAddress}
              onClick={handleCompletePayment}
            >
              <Icon name="lock" className="text-lg" />
              <span>
                {submitting
                  ? 'Sending Order & ZIP to PM…'
                  : 'Complete Simulated Payment (Successful)'}
              </span>
            </button>
            <p className="font-body-sm text-body-sm text-on-surface-variant text-center">
              Selected method: <span className="font-semibold text-on-surface">{paymentMethod}</span>
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}
