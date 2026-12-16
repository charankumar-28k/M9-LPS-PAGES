import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../data/products';
import Icon from '../components/Icon';

export default function OrderReviewPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    cartItems,
    buyNowItem,
    selectedProduct,
    uploadedPhotos,
    customization,
    selectedAddress,
    customerInfo,
    checkoutPrefs,
    updateCheckoutPrefs,
    checkoutTotals,
    computeTotals,
    selectProduct,
  } = useStore();

  const isBuyNow = searchParams.get('mode') === 'buy-now' && Boolean(buyNowItem);
  const checkoutItems = isBuyNow ? [buyNowItem] : cartItems;
  const checkoutCount = checkoutItems.reduce(
    (sum, item) => sum + Math.max(1, Number(item.qty) || 1),
    0
  );
  const activeTotals = isBuyNow ? computeTotals(checkoutItems) : checkoutTotals;

  const [pointsInput, setPointsInput] = useState(
    activeTotals.appliedPoints > 0 ? String(activeTotals.appliedPoints) : ''
  );
  const [agreedTerms, setAgreedTerms] = useState(true);
  const [termsError, setTermsError] = useState('');

  const handleApplyPoints = () => {
    const num = parseInt(String(pointsInput || '0'), 10);
    if (!Number.isFinite(num) || num <= 0) {
      updateCheckoutPrefs({ appliedPoints: 0 });
      setPointsInput('');
      return;
    }
    const maxAllowed = Math.min(activeTotals.availablePoints, Math.max(0, activeTotals.subtotal));
    const applied = Math.min(maxAllowed, num);
    updateCheckoutPrefs({ appliedPoints: applied });
    setPointsInput(String(applied));
  };

  const handleContinuePayment = () => {
    if (!agreedTerms) {
      setTermsError('Please accept the Terms & Conditions to continue.');
      return;
    }
    navigate(isBuyNow ? '/payment?mode=buy-now' : '/payment');
  };

  return (
    <main className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
      <nav
        aria-label="Checkout Progress"
        className="mb-8 bg-surface-container-low border border-[#E8DAC7] rounded-xl px-4 sm:px-6 py-4 sm:py-5 overflow-x-auto"
      >
        <ol className="flex items-center justify-between min-w-[540px] max-w-4xl mx-auto">
          <li className="flex items-center gap-2.5 shrink-0">
            <Link className="flex items-center gap-2.5 group" to="/cart">
              <span className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
                <Icon name="check" className="text-[18px]" />
              </span>
              <span className="font-label-lg text-label-lg text-[#1E1712] group-hover:text-primary transition-colors">
                Cart
              </span>
            </Link>
          </li>
          <li aria-hidden="true" className="flex-1 h-px mx-3 bg-primary-container" />
          <li className="flex items-center gap-2.5 shrink-0">
            <Link className="flex items-center gap-2.5 group" to={isBuyNow ? '/checkout?mode=buy-now' : '/checkout'}>
              <span className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
                <Icon name="check" className="text-[18px]" />
              </span>
              <span className="font-label-lg text-label-lg text-[#1E1712] group-hover:text-primary transition-colors">
                Address
              </span>
            </Link>
          </li>
          <li aria-hidden="true" className="flex-1 h-px mx-3 bg-primary-container" />
          <li aria-current="step" className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full flex items-center justify-center font-label-sm text-label-sm shrink-0 bg-primary-container text-on-primary ring-4 ring-primary-fixed">
                3
              </span>
              <span className="font-label-lg text-label-lg text-primary font-semibold">Review</span>
            </div>
          </li>
          <li aria-hidden="true" className="flex-1 h-px mx-3 bg-[#E8DAC7]" />
          <li className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full flex items-center justify-center font-label-sm text-label-sm shrink-0 bg-white border border-[#E8DAC7] text-[#6B4B2E]">
                4
              </span>
              <span className="font-label-lg text-label-lg text-[#6B4B2E]">Payment</span>
            </div>
          </li>
          <li aria-hidden="true" className="flex-1 h-px mx-3 bg-[#E8DAC7]" />
          <li className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full flex items-center justify-center font-label-sm text-label-sm shrink-0 bg-white border border-[#E8DAC7] text-[#6B4B2E]">
                5
              </span>
              <span className="font-label-lg text-label-lg text-[#6B4B2E]">Confirmation</span>
            </div>
          </li>
        </ol>
      </nav>

      <div className="mb-8 pb-6 border-b border-outline-variant">
        <h1 className="font-headline-lg text-headline-lg text-on-surface mb-2">Review Your Order</h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant">
          Verify your customized photo products, uploaded photographs, delivery address, and final price before payment.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-headline-md text-headline-md text-on-surface">
              Selected Products ({checkoutCount} {checkoutCount === 1 ? 'Item' : 'Items'})
            </h2>
            <span className="font-body-sm text-body-sm text-on-surface-variant">
              All customizations &amp; uploads
            </span>
          </div>

          {checkoutItems.map((item) => {
            const qty = Math.max(1, Number(item.qty) || 1);
            const lineTotal = (Number(item.unitPrice) || 0) * qty;
            return (
              <article
                key={item.key}
                className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 transition-shadow duration-200 hover:shadow-sm"
              >
                <div className="flex flex-col sm:flex-row gap-5">
                  <img
                    src={item.img}
                    alt={item.name}
                    className="w-full sm:w-28 h-28 object-cover rounded-lg border border-outline-variant shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label-sm text-label-sm mb-1.5">
                          {item.cat}
                        </span>
                        <h3 className="font-headline-sm text-headline-sm text-on-surface">
                          {item.name}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          selectProduct(item.id);
                          navigate('/product-customize');
                        }}
                        className="inline-flex items-center gap-1 font-label-lg text-label-lg text-primary hover:text-on-primary-fixed-variant transition-colors shrink-0 cursor-pointer"
                      >
                        <Icon name="edit" className="text-[16px]" />
                        Edit
                      </button>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-2">
                      {item.specs || 'Custom Keepsake'} • Qty: {qty}
                    </p>
                    <div className="mt-4 pt-3 border-t border-outline-variant flex items-center justify-between gap-2 flex-wrap">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm">
                        <Icon name="check_circle" className="text-[15px] material-symbols-filled" />
                        Ready for Production
                      </div>
                      <span className="font-title-md text-title-md text-on-surface tabular-nums">
                        {formatPrice(lineTotal)}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}

          {selectedAddress && (
            <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-headline-sm text-headline-sm text-on-surface">
                  Delivery Address ({selectedAddress.label})
                </h3>
                <Link className="font-label-lg text-label-lg text-primary hover:underline" to="/checkout">
                  Change
                </Link>
              </div>
              <p className="font-body-md text-body-md text-on-surface font-medium">
                {selectedAddress.name} • {selectedAddress.phone}
              </p>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                {selectedAddress.line1}
                {selectedAddress.line2 ? `, ${selectedAddress.line2}` : ''}, {selectedAddress.city}
                {selectedAddress.state ? `, ${selectedAddress.state}` : ''} — {selectedAddress.pincode},{' '}
                {selectedAddress.country || 'India'}
              </p>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                Contact: {customerInfo.email} •{' '}
                {checkoutPrefs.deliveryMethod === 'express'
                  ? 'Express Delivery (₹149)'
                  : 'Standard Delivery (Free)'}
              </p>
            </section>
          )}

          <section className="bg-surface-container-low border border-outline-variant rounded-xl p-6">
            <div className="flex items-start gap-3 mb-4">
              <Icon name="verified_user" className="text-[24px] text-primary mt-0.5" />
              <div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface">
                  Photo Upload Verification
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                  Every photograph is reviewed for print resolution and bundled as a ZIP for our Product Manager.
                </p>
              </div>
            </div>
            {uploadedPhotos.length > 0 && (
              <div className="mb-4 p-3 rounded-lg bg-surface-container-lowest border border-outline-variant">
                <p className="font-label-sm text-label-sm text-primary mb-2">
                  Customer Uploaded Photographs ({uploadedPhotos.length}) — {selectedProduct?.name}
                </p>
                <div className="flex flex-wrap gap-2">
                  {uploadedPhotos.map((p) => (
                    <img
                      key={p.id}
                      src={p.dataUrl}
                      alt={p.name}
                      title={p.name}
                      className="w-14 h-14 rounded-md object-cover border border-outline-variant"
                    />
                  ))}
                </div>
                {customization?.engraving && (
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-2">
                    Engraving: {customization.engraving}
                  </p>
                )}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-3">
                <div className="flex items-center gap-1.5 text-primary font-label-sm text-label-sm">
                  <Icon name="check_circle" className="text-[16px] material-symbols-filled" />
                  Upload Completed
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                  {uploadedPhotos.length > 0 ? `${uploadedPhotos.length} uploaded photo(s)` : 'Ready for ZIP'}
                </p>
              </div>
              <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-3">
                <div className="flex items-center gap-1.5 text-on-surface-variant font-label-sm text-label-sm">
                  <Icon name="pending" className="text-[16px]" />
                  Upload Incomplete
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">0 items</p>
              </div>
              <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-3">
                <div className="flex items-center gap-1.5 text-on-primary-fixed font-label-sm text-label-sm">
                  <Icon name="check_circle" className="text-[16px] text-primary-container material-symbols-filled" />
                  Ready for Production
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                  {checkoutItems.length} item(s) verified
                </p>
              </div>
            </div>
          </section>
        </div>

        <aside className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6">
            <h2 className="font-headline-md text-headline-md text-on-surface pb-4 border-b border-outline-variant">
              Final Price Summary
            </h2>
            <dl className="mt-4 space-y-3 font-body-md text-body-md tabular-nums">
              <div className="flex justify-between">
                <dt className="text-on-surface-variant">Product Item Price</dt>
                <dd className="text-on-surface font-medium">
                  ₹{activeTotals.subtotal.toLocaleString('en-IN')}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-on-surface-variant">Quantity</dt>
                <dd className="text-on-surface font-medium">
                  {checkoutCount} Item(s) ({uploadedPhotos.length} Photos)
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-on-surface-variant">Delivery Charges</dt>
                <dd className="text-primary font-medium">
                  {activeTotals.deliveryCharge === 0
                    ? 'Complimentary'
                    : `₹${activeTotals.deliveryCharge.toLocaleString('en-IN')}`}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-on-surface-variant">Applicable Taxes (Estimated)</dt>
                <dd className="text-on-surface font-medium">
                  ₹{activeTotals.taxes.toLocaleString('en-IN')}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-on-surface-variant">Loyalty Points Discount</dt>
                <dd className="text-primary font-medium">
                  −₹{activeTotals.appliedPoints.toLocaleString('en-IN')}
                </dd>
              </div>
            </dl>
            <div className="mt-5 pt-4 border-t border-outline-variant flex items-baseline justify-between">
              <span className="font-title-md text-title-md text-on-surface">Final Payable Amount</span>
              <span className="font-headline-lg text-headline-lg text-on-surface tabular-nums">
                ₹{activeTotals.total.toLocaleString('en-IN')}
              </span>
            </div>
          </section>

          <section className="bg-surface-container-low border border-outline-variant rounded-xl p-6">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Icon name="stars" className="text-[22px] text-primary-container material-symbols-filled" />
                <h2 className="font-headline-sm text-headline-sm text-on-surface">
                  MEMORIES 9 Loyalty Points
                </h2>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4 font-body-sm text-body-sm">
              <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-3">
                <span className="text-on-surface-variant block">Available Points</span>
                <span className="font-title-md text-title-md text-on-surface">
                  {activeTotals.availablePoints} pts
                </span>
              </div>
              <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-3">
                <span className="text-on-surface-variant block">Applied on Order</span>
                <span className="font-title-md text-title-md text-primary">
                  {activeTotals.appliedPoints} pts
                </span>
              </div>
            </div>
            <label className="block font-label-lg text-label-lg text-on-surface mb-1.5" htmlFor="points-input">
              Points to Apply
            </label>
            <div className="flex gap-2">
              <input
                id="points-input"
                type="number"
                min="0"
                max={activeTotals.availablePoints}
                value={pointsInput}
                onChange={(e) => setPointsInput(e.target.value)}
                placeholder="Enter points (max 450)"
                className="flex-1 rounded-lg border border-outline-variant bg-surface-container-lowest px-3.5 py-2 font-body-md text-body-md text-on-surface focus:border-primary-container focus:ring-1 focus:ring-primary-container outline-none"
              />
              <button
                type="button"
                onClick={handleApplyPoints}
                className="px-5 py-2 rounded-lg border border-on-secondary-fixed bg-surface-container-lowest text-on-secondary-fixed font-label-lg text-label-lg hover:bg-surface-container transition-colors cursor-pointer"
              >
                Apply
              </button>
            </div>
          </section>

          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 space-y-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={agreedTerms}
                onChange={(e) => {
                  setAgreedTerms(e.target.checked);
                  if (e.target.checked) setTermsError('');
                }}
                className="mt-1 h-4 w-4 rounded border-outline-variant text-primary-container focus:ring-primary-container"
              />
              <span className="font-body-sm text-body-sm text-on-surface-variant">
                I agree to the{' '}
                <Link className="text-primary underline hover:text-on-primary-fixed-variant" to="/policies#terms">
                  Terms &amp; Conditions
                </Link>{' '}
                and{' '}
                <Link className="text-primary underline hover:text-on-primary-fixed-variant" to="/policies#privacy">
                  Privacy Policy
                </Link>
                , and confirm that all customized product specifications, spelling, and uploaded photographs are accurate for production.
              </span>
            </label>
            {termsError && <p className="text-sm text-error font-medium">{termsError}</p>}
            <button
              type="button"
              onClick={handleContinuePayment}
              className="w-full py-3.5 px-6 rounded-lg bg-primary-container text-on-primary font-label-lg text-label-lg flex items-center justify-center gap-2 hover:bg-primary transition-colors duration-200 active:scale-[0.98] cursor-pointer"
            >
              <span>Continue to Payment</span>
              <Icon name="arrow_forward" className="text-[18px]" />
            </button>
          </section>
        </aside>
      </div>
    </main>
  );
}
