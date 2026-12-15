import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../data/products';
import Icon from '../components/Icon';
import { getUserDashboardUrl } from '../utils/dashboardUrl';

function QuantityInput({ qty, onChange }) {
  const [draft, setDraft] = useState(String(qty));

  useEffect(() => {
    setDraft(String(qty));
  }, [qty]);

  const commitValue = (raw) => {
    const num = parseInt(String(raw).replace(/\D/g, ''), 10);
    if (!Number.isFinite(num) || num < 1) {
      setDraft(String(qty));
      return;
    }
    const clamped = Math.min(99, num);
    setDraft(String(clamped));
    onChange(clamped);
  };

  return (
    <input
      type="text"
      inputMode="numeric"
      aria-label="Item quantity"
      value={draft}
      onChange={(e) => {
        const digits = e.target.value.replace(/\D/g, '').slice(0, 2);
        setDraft(digits);
        if (digits) {
          const parsed = parseInt(digits, 10);
          if (Number.isFinite(parsed) && parsed >= 1) {
            onChange(parsed);
          }
        }
      }}
      onBlur={() => commitValue(draft)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.currentTarget.blur();
        }
      }}
      className="w-12 py-1 text-center font-title-md text-sm text-[#1E1712] bg-transparent border-x border-[#E8DAC7] focus:outline-none focus:bg-white tabular-nums"
    />
  );
}

export default function CartPage() {
  const navigate = useNavigate();
  const { cartItems, cartCount, updateCartItemQty, removeCartItem, selectProduct } = useStore();

  const subtotal = cartItems.reduce(
    (sum, item) => sum + (Number(item.unitPrice) || 0) * Math.max(1, Number(item.qty) || 1),
    0
  );
  const taxes = subtotal > 0 ? Math.round(subtotal * 0.09) : 0;
  const totalPayable = subtotal + taxes;

  return (
    <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex items-center gap-2 font-body-sm text-body-sm text-on-surface-variant"
      >
        <Link className="hover:text-primary" to="/">
          Home
        </Link>
        <span>/</span>
        <span className="text-[#1E1712] font-medium">Shopping Cart</span>
      </nav>

      <nav
        aria-label="Checkout Progress"
        className="mb-8 bg-surface-container-low border border-[#E8DAC7] rounded-xl px-4 sm:px-6 py-4 sm:py-5 overflow-x-auto"
      >
        <ol className="flex items-center justify-between min-w-[540px] max-w-4xl mx-auto">
          <li aria-current="step" className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full flex items-center justify-center font-label-sm text-label-sm shrink-0 bg-primary-container text-on-primary ring-4 ring-primary-fixed">
                1
              </span>
              <span className="font-label-lg text-label-lg text-primary font-semibold">Cart</span>
            </div>
          </li>
          <li aria-hidden="true" className="flex-1 h-px mx-3 bg-[#E8DAC7]" />
          <li className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full flex items-center justify-center font-label-sm text-label-sm shrink-0 bg-white border border-[#E8DAC7] text-[#6B4B2E]">
                2
              </span>
              <span className="font-label-lg text-label-lg text-[#6B4B2E]">Address</span>
            </div>
          </li>
          <li aria-hidden="true" className="flex-1 h-px mx-3 bg-[#E8DAC7]" />
          <li className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full flex items-center justify-center font-label-sm text-label-sm shrink-0 bg-white border border-[#E8DAC7] text-[#6B4B2E]">
                3
              </span>
              <span className="font-label-lg text-label-lg text-[#6B4B2E]">Review</span>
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

      <div className="mb-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Open account navigation menu"
            aria-expanded="false"
            className="w-10 h-10 rounded-lg border border-[#E8DAC7] bg-[#F3E6D3]/65 text-[#3F2512] hover:bg-[#B88846] hover:text-white hover:border-[#B88846] inline-flex items-center justify-center transition-colors duration-200 shrink-0"
            onClick={() => window.location.assign(getUserDashboardUrl('overview'))}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-menu w-5 h-5"
              aria-hidden="true"
            >
              <path d="M4 12h16" />
              <path d="M4 18h16" />
              <path d="M4 6h16" />
            </svg>
          </button>
          <h1 className="font-headline-lg text-headline-lg text-[#1E1712]">Your Shopping Cart</h1>
        </div>
        <p className="font-body-md text-body-md text-[#6B4B2E] mt-1">
          Review your handcrafted photo products, adjust quantities, or edit customization before checkout.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-4">
          {cartItems.length === 0 ? (
            <div className="bg-white border border-[#E8DAC7] rounded-xl p-10 text-center space-y-4">
              <Icon name="shopping_cart" className="text-[40px] text-[#B88846] mx-auto" />
              <h2 className="font-headline-sm text-headline-sm text-[#1E1712]">Your shopping cart is empty</h2>
              <p className="font-body-md text-body-md text-[#6B4B2E] max-w-md mx-auto">
                Explore personalized frames, heirloom photo albums, calendars, and curated memory combos.
              </p>
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#B88846] text-white font-label-lg text-label-lg hover:bg-[#3F2512] transition-colors"
              >
                <span>Browse Products</span>
                <Icon name="arrow_forward" className="text-[18px]" />
              </Link>
            </div>
          ) : (
            cartItems.map((item) => {
              const qty = Math.max(1, Number(item.qty) || 1);
              const lineTotal = (Number(item.unitPrice) || 0) * qty;
              return (
                <article
                  key={item.key}
                  className="bg-white border border-[#E8DAC7] rounded-xl p-5 flex flex-col sm:flex-row gap-5"
                >
                  <Link
                    className="w-full sm:w-32 h-32 rounded-lg overflow-hidden border border-[#E8DAC7] shrink-0 bg-surface-container-low"
                    to="/product-details"
                    onClick={() => selectProduct(item.id)}
                  >
                    <img src={item.img} alt={item.name} className="w-full h-full object-cover" />
                  </Link>

                  <div className="flex-1 flex flex-col justify-between gap-3">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="font-label-sm text-label-sm text-[#B88846] uppercase">
                          {item.cat}
                        </span>
                        <Link to="/product-details" onClick={() => selectProduct(item.id)}>
                          <h2 className="font-headline-sm text-headline-sm text-[#1E1712] hover:text-primary transition-colors">
                            {item.name}
                          </h2>
                        </Link>
                        {item.specs && (
                          <p className="font-body-sm text-body-sm text-[#6B4B2E] mt-1">{item.specs}</p>
                        )}
                        {item.engraving && (
                          <p className="font-body-sm text-body-sm text-[#3F2512] mt-0.5">
                            Engraving: “{item.engraving}”
                          </p>
                        )}
                      </div>
                      <span className="font-title-md text-title-md text-[#1E1712] shrink-0 tabular-nums">
                        {formatPrice(lineTotal)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E8DAC7]/70">
                      <div className="inline-flex items-center border border-[#E8DAC7] rounded-lg bg-[#FBF8F3]">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.name}`}
                          disabled={qty <= 1}
                          onClick={() => updateCartItemQty(item.key, qty - 1)}
                          className="px-3 py-1 text-[#3F2512] hover:bg-[#F3E6D3] rounded-l-lg disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          −
                        </button>
                        <QuantityInput
                          qty={qty}
                          onChange={(val) => updateCartItemQty(item.key, val)}
                        />
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.name}`}
                          onClick={() => updateCartItemQty(item.key, qty + 1)}
                          className="px-3 py-1 text-[#3F2512] hover:bg-[#F3E6D3] rounded-r-lg"
                        >
                          +
                        </button>
                      </div>

                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 font-label-lg text-label-lg text-primary hover:underline"
                          onClick={() => {
                            selectProduct(item.id);
                            navigate('/product-customize');
                          }}
                        >
                          <Icon name="edit" className="text-[16px]" />
                          Edit Configuration
                        </button>
                        <button
                          type="button"
                          onClick={() => removeCartItem(item.key)}
                          className="inline-flex items-center gap-1 font-label-lg text-label-lg text-error hover:opacity-80 cursor-pointer"
                        >
                          <Icon name="delete" className="text-[16px]" />
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>

        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="bg-white border border-[#E8DAC7] rounded-xl p-6 space-y-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-[#E8DAC7]">
                <h2 className="font-headline-sm text-headline-sm text-[#1E1712]">Order Summary</h2>
                <span className="px-2.5 py-0.5 rounded-full bg-surface-container text-[#6B4B2E] font-label-sm text-label-sm">
                  {cartCount} {cartCount === 1 ? 'ITEM' : 'ITEMS'}
                </span>
              </div>
              <dl className="space-y-2.5 font-body-md text-body-md tabular-nums">
                <div className="flex items-center justify-between text-[#6B4B2E]">
                  <dt>Subtotal</dt>
                  <dd className="text-[#1E1712] font-medium">₹{subtotal.toLocaleString('en-IN')}</dd>
                </div>
                <div className="flex items-center justify-between text-[#6B4B2E]">
                  <dt>Delivery Charges</dt>
                  <dd className="text-primary font-medium">Complimentary</dd>
                </div>
                <div className="flex items-center justify-between text-[#6B4B2E]">
                  <dt>Applicable Taxes (Estimated)</dt>
                  <dd className="text-[#1E1712] font-medium">₹{taxes.toLocaleString('en-IN')}</dd>
                </div>
              </dl>
              <div className="pt-3 border-t border-[#E8DAC7] flex items-center justify-between">
                <span className="font-title-md text-title-md text-[#1E1712]">Final Payable Amount</span>
                <span className="font-primaryFont text-[22px] sm:text-[24px] font-bold tracking-[-0.02em] text-[#3F2512] tabular-nums">
                  ₹{totalPayable.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={cartItems.length === 0}
              className="w-full py-3.5 px-6 rounded-lg bg-[#B88846] text-white font-label-lg text-label-lg hover:bg-[#3F2512] transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={() => navigate('/checkout')}
            >
              <span>Proceed to Checkout</span>
              <Icon name="arrow_forward" className="text-[18px]" />
            </button>
            <Link
              className="w-full py-2.5 px-4 rounded-lg border border-[#E8DAC7] bg-[#FBF8F3] text-[#3F2512] font-label-lg text-label-lg hover:border-[#B88846] transition-colors inline-flex items-center justify-center"
              to="/shop"
            >
              Continue Shopping
            </Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
