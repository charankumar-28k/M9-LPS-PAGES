import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../data/products';
import Icon from '../components/Icon';
import { getUserDashboardUrl } from '../utils/dashboardUrl';

export default function OrderConfirmationPage() {
  const { lastOrderSummary } = useStore();

  if (!lastOrderSummary) {
    return (
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 text-center space-y-5">
        <Icon name="receipt_long" className="text-[44px] text-[#B88846] mx-auto" />
        <h1 className="font-headline-lg text-headline-lg text-on-surface">
          No Recent Order Found
        </h1>
        <p className="font-body-md text-body-md text-on-surface-variant max-w-md mx-auto">
          Complete a checkout order to view your confirmation details, or inspect previous orders in your User Dashboard.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#B88846] text-white font-label-lg text-label-lg hover:bg-[#3F2512]"
          >
            <span>Browse Products</span>
            <Icon name="arrow_forward" className="text-[18px]" />
          </Link>
          <a
            href={getUserDashboardUrl('orders')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-outline-variant bg-white text-on-surface font-label-lg text-label-lg hover:border-primary"
          >
            <span>View My Orders</span>
          </a>
        </div>
      </main>
    );
  }

  const orderId = lastOrderSummary.orderId;
  const items = Array.isArray(lastOrderSummary.items) ? lastOrderSummary.items : [];
  const distinctItemCount = lastOrderSummary.distinctItemCount ?? items.length;
  const totalUnitQuantity =
    lastOrderSummary.totalUnitQuantity ??
    items.reduce((sum, it) => sum + Math.max(1, Number(it.qty) || 1), 0);
  const amount = lastOrderSummary.amount || `₹${Number(lastOrderSummary.total || 0).toLocaleString('en-IN')}`;
  const photoCount = lastOrderSummary.photoCount ?? 0;
  const zipName = lastOrderSummary.zipFileName || `${orderId}-order-bundle.zip`;
  const estimatedDelivery = lastOrderSummary.estimatedDelivery || 'In 5–7 business days';
  const customerName = lastOrderSummary.customerName || 'Customer';
  const customerPhone = lastOrderSummary.customerPhone || '—';
  const deliveryAddress = lastOrderSummary.deliveryAddress || '—';
  const deliveryMethod = lastOrderSummary.deliveryMethod || 'Standard Delivery (Archival Packaging)';

  return (
    <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-8">
      <nav aria-label="Checkout Progress" className="mb-8 bg-surface-container-low border border-[#E8DAC7] rounded-xl px-4 sm:px-6 py-4 sm:py-5 overflow-x-auto">
        <ol className="flex items-center justify-between min-w-[540px] max-w-4xl mx-auto">
          <li className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full flex items-center justify-center font-label-sm text-label-sm shrink-0 bg-primary text-on-primary">
                <Icon name="check" className="text-[18px]" />
              </span>
              <span className="font-label-lg text-label-lg text-[#6B4B2E]">
                {lastOrderSummary.mode === 'buy-now' ? 'Product' : 'Cart'}
              </span>
            </div>
          </li>
          <li aria-hidden="true" className="flex-1 h-px mx-3 bg-primary-container" />
          <li className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full flex items-center justify-center font-label-sm text-label-sm shrink-0 bg-primary text-on-primary">
                <Icon name="check" className="text-[18px]" />
              </span>
              <span className="font-label-lg text-label-lg text-[#6B4B2E]">Address</span>
            </div>
          </li>
          <li aria-hidden="true" className="flex-1 h-px mx-3 bg-primary-container" />
          <li className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full flex items-center justify-center font-label-sm text-label-sm shrink-0 bg-primary text-on-primary">
                <Icon name="check" className="text-[18px]" />
              </span>
              <span className="font-label-lg text-label-lg text-[#6B4B2E]">Review</span>
            </div>
          </li>
          <li aria-hidden="true" className="flex-1 h-px mx-3 bg-primary-container" />
          <li className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full flex items-center justify-center font-label-sm text-label-sm shrink-0 bg-primary text-on-primary">
                <Icon name="check" className="text-[18px]" />
              </span>
              <span className="font-label-lg text-label-lg text-[#6B4B2E]">Payment</span>
            </div>
          </li>
          <li aria-hidden="true" className="flex-1 h-px mx-3 bg-primary-container" />
          <li aria-current="step" className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full flex items-center justify-center font-label-sm text-label-sm shrink-0 bg-primary-container text-on-primary ring-4 ring-primary-fixed">
                5
              </span>
              <span className="font-label-lg text-label-lg text-primary font-semibold">Confirmation</span>
            </div>
          </li>
        </ol>
      </nav>

      <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 sm:p-8 md:p-10 text-center">
        <div className="max-w-3xl mx-auto flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-primary-fixed flex items-center justify-center text-primary-container mb-5">
            <Icon name="check_circle" className="text-4xl material-symbols-filled" />
          </div>
          <h1 className="font-display-lg-mobile sm:font-display-lg text-display-lg-mobile sm:text-display-lg text-on-surface mb-3">
            Your Memories Journey Begins!
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant mb-8">
            Thank you for choosing Memories 9. Your order has been recorded, and we&apos;re excited to craft your keepsakes.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <div className="px-4 py-2 rounded-full bg-surface-container-low border border-outline-variant flex items-center gap-2">
              <span className="font-label-sm text-label-sm text-on-surface-variant">Order ID:</span>
              <span className="font-label-lg text-label-lg text-on-surface font-semibold">{orderId}</span>
            </div>
            <div className="px-4 py-2 rounded-full bg-surface-container-low border border-outline-variant flex items-center gap-2">
              <span className="font-label-sm text-label-sm text-on-surface-variant">ZIP Sent to PM:</span>
              <span className="font-label-lg text-label-lg text-on-surface font-semibold">{zipName}</span>
            </div>
            <div className="px-4 py-2 rounded-full bg-primary-fixed border border-primary-container flex items-center gap-2">
              <span className="font-label-sm text-label-sm text-on-primary-fixed-variant">Payment Status:</span>
              <span className="font-label-lg text-label-lg text-on-primary-fixed font-semibold">
                Successful ({lastOrderSummary.paymentMethod || 'Simulated'})
              </span>
            </div>
            <div className="px-4 py-2 rounded-full bg-surface-container-low border border-outline-variant flex items-center gap-2">
              <span className="font-label-sm text-label-sm text-on-surface-variant">Total Amount:</span>
              <span className="font-label-lg text-label-lg text-on-surface font-semibold">{amount}</span>
            </div>
            <div className="px-4 py-2 rounded-full bg-surface-container-low border border-outline-variant flex items-center gap-2">
              <span className="font-label-sm text-label-sm text-on-surface-variant">Est. Delivery:</span>
              <span className="font-label-lg text-label-lg text-on-surface font-semibold">{estimatedDelivery}</span>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-8">
          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 md:p-8">
            <div className="flex items-center justify-between border-b border-outline-variant pb-4 mb-6">
              <h2 className="font-headline-md text-headline-md text-on-surface">
                Confirmed Product Details
              </h2>
              <span className="px-3 py-1 rounded-full bg-surface-container-low border border-outline-variant font-label-sm text-label-sm text-secondary">
                {distinctItemCount} {distinctItemCount === 1 ? 'Item' : 'Items'} • {totalUnitQuantity}{' '}
                {totalUnitQuantity === 1 ? 'Unit' : 'Units'}
              </span>
            </div>

            <div className="space-y-5">
              {items.length > 0 ? (
                items.map((item) => {
                  const qty = Math.max(1, Number(item.qty) || 1);
                  const lineTotal = (Number(item.unitPrice) || 0) * qty;
                  return (
                    <div
                      key={item.key}
                      className="flex flex-col sm:flex-row gap-5 pb-5 border-b border-outline-variant last:border-b-0 last:pb-0"
                    >
                      <div className="w-full sm:w-32 h-32 shrink-0 rounded-lg overflow-hidden border border-outline-variant bg-surface-container-low">
                        <img
                          src={item.img || lastOrderSummary.previewImg || './images/thumb-album.jpg'}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 flex flex-col justify-between space-y-2">
                        <div>
                          <span className="font-label-sm text-label-sm text-primary uppercase tracking-wider">
                            {item.cat}
                          </span>
                          <h3 className="font-headline-sm text-headline-sm text-on-surface mt-0.5">
                            {item.name}
                          </h3>
                          {item.specs && (
                            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                              <span className="font-semibold text-on-surface">Customization:</span> {item.specs}
                            </p>
                          )}
                          {item.engraving && (
                            <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                              <span className="font-semibold text-on-surface">Engraving:</span> “{item.engraving}”
                            </p>
                          )}
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-outline-variant/60 text-body-sm">
                          <span className="text-on-surface-variant font-medium">
                            Quantity: <strong className="text-on-surface">{qty} Unit(s)</strong>
                          </span>
                          <span className="font-title-md text-title-md text-on-surface tabular-nums">
                            {formatPrice(lineTotal)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="flex flex-col sm:flex-row gap-6">
                  <div className="w-full sm:w-40 h-44 shrink-0 rounded-lg overflow-hidden border border-outline-variant bg-surface-container-low">
                    <img
                      src={lastOrderSummary.previewImg || './images/thumb-album.jpg'}
                      alt={lastOrderSummary.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <span className="font-label-sm text-label-sm text-primary uppercase tracking-wider">
                        {lastOrderSummary.category}
                      </span>
                      <h3 className="font-headline-sm text-headline-sm text-on-surface mt-1">
                        {lastOrderSummary.title}
                      </h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mt-2">
                        <span className="font-semibold text-on-surface">Customization:</span>{' '}
                        {lastOrderSummary.specs}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 mt-4 border-t border-outline-variant">
              <div>
                <span className="block font-label-sm text-label-sm text-on-surface-variant">
                  Total Quantity
                </span>
                <span className="font-body-md text-body-md text-on-surface font-semibold">
                  {distinctItemCount} {distinctItemCount === 1 ? 'Item' : 'Items'} ({totalUnitQuantity}{' '}
                  {totalUnitQuantity === 1 ? 'Unit' : 'Units'})
                </span>
              </div>
              <div>
                <span className="block font-label-sm text-label-sm text-on-surface-variant">
                  Uploaded Photo Status
                </span>
                <span className="inline-flex items-center gap-1 font-body-md text-body-md text-primary font-semibold">
                  <Icon name="cloud_done" className="text-base" />
                  {photoCount} Photo(s) Bundled in ZIP
                </span>
              </div>
            </div>

            <div className="space-y-1.5 pt-4 mt-4 border-t border-outline-variant text-body-sm tabular-nums">
              {typeof lastOrderSummary.subtotal === 'number' && (
                <div className="flex justify-between text-on-surface-variant">
                  <span>Subtotal</span>
                  <span>₹{lastOrderSummary.subtotal.toLocaleString('en-IN')}</span>
                </div>
              )}
              {typeof lastOrderSummary.deliveryCharge === 'number' && (
                <div className="flex justify-between text-on-surface-variant">
                  <span>Delivery Charges</span>
                  <span>
                    {lastOrderSummary.deliveryCharge === 0
                      ? 'Complimentary'
                      : `₹${lastOrderSummary.deliveryCharge.toLocaleString('en-IN')}`}
                  </span>
                </div>
              )}
              {typeof lastOrderSummary.taxes === 'number' && (
                <div className="flex justify-between text-on-surface-variant">
                  <span>Taxes</span>
                  <span>₹{lastOrderSummary.taxes.toLocaleString('en-IN')}</span>
                </div>
              )}
              {Number(lastOrderSummary.appliedPoints) > 0 && (
                <div className="flex justify-between text-primary">
                  <span>Loyalty Discount</span>
                  <span>−₹{Number(lastOrderSummary.appliedPoints).toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex items-center justify-between pt-2 border-t border-outline-variant">
                <span className="font-label-lg text-label-lg text-on-surface-variant">Total Order Amount</span>
                <span className="font-headline-sm text-headline-sm text-on-surface">{amount}</span>
              </div>
            </div>
          </section>

          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 md:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline-variant pb-4 mb-6">
              <div>
                <h2 className="font-headline-md text-headline-md text-on-surface">9-Stage Order Progress</h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                  Follow your keepsake from our studio to your doorstep
                </p>
              </div>
              <a
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors duration-200 shrink-0"
                href={getUserDashboardUrl('orders')}
              >
                <span>Track in User Dashboard</span>
                <Icon name="arrow_forward" className="text-lg" />
              </a>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-lg flex items-center gap-3 bg-primary-fixed border border-primary-container">
                <span className="w-6 h-6 rounded-full flex items-center justify-center font-label-sm text-label-sm shrink-0 bg-primary-container text-on-primary">
                  <Icon name="check" className="text-sm" />
                </span>
                <span className="font-label-sm text-label-sm text-on-primary-fixed font-semibold">
                  1. Order Confirmed
                </span>
              </div>
              <div className="p-3.5 rounded-lg flex items-center gap-3 bg-primary-fixed border border-primary-container">
                <span className="w-6 h-6 rounded-full flex items-center justify-center font-label-sm text-label-sm shrink-0 bg-primary-container text-on-primary">
                  <Icon name="check" className="text-sm" />
                </span>
                <span className="font-label-sm text-label-sm text-on-primary-fixed font-semibold">
                  2. Photo Upload Completed
                </span>
              </div>
              <div className="p-3.5 rounded-lg flex items-center gap-3 bg-surface-container-low border border-outline-variant opacity-75">
                <span className="w-6 h-6 rounded-full flex items-center justify-center font-label-sm text-label-sm shrink-0 bg-surface-container text-on-surface-variant">
                  3
                </span>
                <span className="font-label-sm text-label-sm text-on-surface-variant">3. Design &amp; Editing</span>
              </div>
              <div className="p-3.5 rounded-lg flex items-center gap-3 bg-surface-container-low border border-outline-variant opacity-75">
                <span className="w-6 h-6 rounded-full flex items-center justify-center font-label-sm text-label-sm shrink-0 bg-surface-container text-on-surface-variant">
                  4
                </span>
                <span className="font-label-sm text-label-sm text-on-surface-variant">4. Customer Approval</span>
              </div>
              <div className="p-3.5 rounded-lg flex items-center gap-3 bg-surface-container-low border border-outline-variant opacity-75">
                <span className="w-6 h-6 rounded-full flex items-center justify-center font-label-sm text-label-sm shrink-0 bg-surface-container text-on-surface-variant">
                  5
                </span>
                <span className="font-label-sm text-label-sm text-on-surface-variant">5. Printing &amp; Production</span>
              </div>
              <div className="p-3.5 rounded-lg flex items-center gap-3 bg-surface-container-low border border-outline-variant opacity-75">
                <span className="w-6 h-6 rounded-full flex items-center justify-center font-label-sm text-label-sm shrink-0 bg-surface-container text-on-surface-variant">
                  6
                </span>
                <span className="font-label-sm text-label-sm text-on-surface-variant">6. Quality Check</span>
              </div>
              <div className="p-3.5 rounded-lg flex items-center gap-3 bg-surface-container-low border border-outline-variant opacity-75">
                <span className="w-6 h-6 rounded-full flex items-center justify-center font-label-sm text-label-sm shrink-0 bg-surface-container text-on-surface-variant">
                  7
                </span>
                <span className="font-label-sm text-label-sm text-on-surface-variant">7. Packing</span>
              </div>
              <div className="p-3.5 rounded-lg flex items-center gap-3 bg-surface-container-low border border-outline-variant opacity-75">
                <span className="w-6 h-6 rounded-full flex items-center justify-center font-label-sm text-label-sm shrink-0 bg-surface-container text-on-surface-variant">
                  8
                </span>
                <span className="font-label-sm text-label-sm text-on-surface-variant">8. Dispatched</span>
              </div>
              <div className="p-3.5 rounded-lg flex items-center gap-3 bg-surface-container-low border border-outline-variant opacity-75">
                <span className="w-6 h-6 rounded-full flex items-center justify-center font-label-sm text-label-sm shrink-0 bg-surface-container text-on-surface-variant">
                  9
                </span>
                <span className="font-label-sm text-label-sm text-on-surface-variant">9. Delivered</span>
              </div>
            </div>
          </section>
        </div>

        <div className="lg:col-span-5 space-y-8">
          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 md:p-8">
            <div className="flex items-center gap-3 border-b border-outline-variant pb-4 mb-6">
              <span className="w-9 h-9 rounded-lg bg-surface-container-low border border-outline-variant flex items-center justify-center text-secondary">
                <Icon name="local_shipping" />
              </span>
              <h2 className="font-headline-md text-headline-md text-on-surface">Delivery Summary</h2>
            </div>
            <dl className="space-y-4">
              <div className="flex justify-between gap-4">
                <dt className="font-body-sm text-body-sm text-on-surface-variant">Customer Name</dt>
                <dd className="font-body-md text-body-md text-on-surface font-semibold text-right">
                  {customerName}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="font-body-sm text-body-sm text-on-surface-variant">Mobile Number</dt>
                <dd className="font-body-md text-body-md text-on-surface font-semibold text-right">
                  {customerPhone}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="font-body-sm text-body-sm text-on-surface-variant shrink-0">Delivery Address</dt>
                <dd className="font-body-md text-body-md text-on-surface text-right">
                  {deliveryAddress}
                </dd>
              </div>
              <div className="flex justify-between gap-4 pt-3 border-t border-outline-variant">
                <dt className="font-body-sm text-body-sm text-on-surface-variant">Delivery Preference</dt>
                <dd className="font-body-md text-body-md text-on-surface font-semibold text-right">
                  {deliveryMethod}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="font-body-sm text-body-sm text-on-surface-variant">Estimated Delivery</dt>
                <dd className="font-body-md text-body-md text-primary font-semibold text-right">
                  {estimatedDelivery}
                </dd>
              </div>
            </dl>
          </section>

          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 md:p-8">
            <h2 className="font-headline-md text-headline-md text-on-surface mb-5">Order Actions</h2>
            <div className="space-y-3">
              <a
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors duration-200"
                href={getUserDashboardUrl('orders')}
              >
                <Icon name="receipt_long" className="text-lg" />
                <span>View in User Dashboard</span>
              </a>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-surface-container-lowest border border-outline-variant text-on-surface font-label-lg text-label-lg hover:border-primary hover:text-primary transition-colors duration-200"
                  href={getUserDashboardUrl('orders')}
                >
                  <Icon name="my_location" className="text-lg" />
                  <span>Track My Order</span>
                </a>
                <button
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-surface-container-lowest border border-outline-variant text-on-surface font-label-lg text-label-lg hover:border-primary hover:text-primary transition-colors duration-200 cursor-pointer"
                  type="button"
                  onClick={() => window.print()}
                >
                  <Icon name="download" className="text-lg" />
                  <span>Download Invoice</span>
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-outline-variant">
                <Link
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-surface-container-low text-on-surface-variant font-label-lg text-label-lg hover:text-primary transition-colors duration-200"
                  to="/shop"
                >
                  <Icon name="shopping_bag" className="text-lg" />
                  <span>Continue Shopping</span>
                </Link>
                <a
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-surface-container-low text-on-surface-variant font-label-lg text-label-lg hover:text-primary transition-colors duration-200"
                  href={getUserDashboardUrl('overview')}
                >
                  <Icon name="home" className="text-lg" />
                  <span>User Dashboard</span>
                </a>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
