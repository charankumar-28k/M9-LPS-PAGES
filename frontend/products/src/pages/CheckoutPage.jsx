import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../data/products';
import Icon from '../components/Icon';
import { getUserDashboardUrl } from '../utils/dashboardUrl';
import { useSharedCustomerProfile } from '../../../customer/src/shared/customerProfileStore';

const EMPTY_ADDRESS_FORM = {
  label: 'HOME',
  name: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  pincode: '',
  country: 'India',
};

export default function CheckoutPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { profile, updateProfile } = useSharedCustomerProfile();
  const {
    resolveCheckoutContext,
    selectProduct,
    addresses,
    selectedAddress,
    selectAddress,
    addAddress,
    updateAddress,
    deleteAddress,
    restoreDefaultAddresses,
    customerInfo,
    updateCustomerInfo,
    checkoutPrefs,
    updateCheckoutPrefs,
    computeTotals,
  } = useStore();

  const { isBuyNow, mode, items: checkoutItems } = resolveCheckoutContext(
    searchParams.get('mode')
  );
  const activeTotals = computeTotals(checkoutItems);

  const resolvedCustomer = {
    name: profile?.fullName || customerInfo?.name || 'Ananya Sharma',
    email: profile?.email || customerInfo?.email || 'ananya.sharma@memories9.com',
    phone: profile?.phone || customerInfo?.phone || '+91 98114 23890',
  };

  const [editingCustomer, setEditingCustomer] = useState(false);
  const [customerDraft, setCustomerDraft] = useState(resolvedCustomer);

  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [manageAllOpen, setManageAllOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [addressDraft, setAddressDraft] = useState(EMPTY_ADDRESS_FORM);
  const [addressError, setAddressError] = useState('');

  const [pointsInput, setPointsInput] = useState(
    activeTotals.appliedPoints > 0 ? String(activeTotals.appliedPoints) : ''
  );
  const [pointsNotice, setPointsNotice] = useState('');
  const [checkoutError, setCheckoutError] = useState('');

  useEffect(() => {
    setCustomerDraft({
      name: profile?.fullName || customerInfo?.name || 'Ananya Sharma',
      email: profile?.email || customerInfo?.email || 'ananya.sharma@memories9.com',
      phone: profile?.phone || customerInfo?.phone || '+91 98114 23890',
    });
  }, [customerInfo, profile]);

  useEffect(() => {
    setPointsInput(activeTotals.appliedPoints > 0 ? String(activeTotals.appliedPoints) : '');
  }, [activeTotals.appliedPoints]);

  useEffect(() => {
    if (selectedAddress && checkoutItems.length > 0) setCheckoutError('');
  }, [selectedAddress, checkoutItems.length]);

  const openAddAddressModal = () => {
    setEditingAddressId(null);
    setAddressDraft({
      ...EMPTY_ADDRESS_FORM,
      name: resolvedCustomer.name,
      phone: resolvedCustomer.phone,
    });
    setAddressError('');
    setAddressModalOpen(true);
  };

  const openEditAddressModal = (addr) => {
    setEditingAddressId(addr.id);
    setAddressDraft({
      label: addr.label || 'HOME',
      name: addr.name || '',
      phone: addr.phone || '',
      line1: addr.line1 || '',
      line2: addr.line2 || '',
      city: addr.city || '',
      state: addr.state || '',
      pincode: addr.pincode || '',
      country: addr.country || 'India',
    });
    setAddressError('');
    setAddressModalOpen(true);
  };

  const handleSaveAddress = (e) => {
    e.preventDefault();
    if (
      !addressDraft.name.trim() ||
      !addressDraft.phone.trim() ||
      !addressDraft.line1.trim() ||
      !addressDraft.city.trim() ||
      !addressDraft.pincode.trim()
    ) {
      setAddressError('Please fill in Full Name, Phone, Address Line 1, City, and PIN Code.');
      return;
    }
    const payload = {
      ...addressDraft,
      name: addressDraft.name.trim(),
      phone: addressDraft.phone.trim(),
      line1: addressDraft.line1.trim(),
      line2: addressDraft.line2.trim(),
      city: addressDraft.city.trim(),
      state: addressDraft.state.trim(),
      pincode: addressDraft.pincode.trim(),
      country: addressDraft.country.trim() || 'India',
    };
    if (editingAddressId) {
      updateAddress(editingAddressId, payload);
    } else {
      addAddress(payload);
    }
    setAddressModalOpen(false);
    setEditingAddressId(null);
  };

  const handleSaveCustomer = (e) => {
    e.preventDefault();
    const next = {
      name: customerDraft.name.trim() || resolvedCustomer.name,
      email: customerDraft.email.trim() || resolvedCustomer.email,
      phone: customerDraft.phone.trim() || resolvedCustomer.phone,
    };
    updateCustomerInfo(next);
    updateProfile({
      fullName: next.name,
      email: next.email,
      phone: next.phone,
    });
    setEditingCustomer(false);
  };

  const handleApplyPoints = () => {
    const num = parseInt(String(pointsInput || '0'), 10);
    if (!Number.isFinite(num) || num <= 0) {
      updateCheckoutPrefs({ appliedPoints: 0 });
      setPointsInput('');
      setPointsNotice('Cleared applied loyalty points.');
      return;
    }
    const maxAllowed = Math.min(activeTotals.availablePoints, Math.max(0, activeTotals.subtotal));
    const applied = Math.min(maxAllowed, num);
    updateCheckoutPrefs({ appliedPoints: applied });
    setPointsInput(String(applied));
    setPointsNotice(
      num > maxAllowed
        ? `Applied maximum eligible ${applied} pts (₹${applied} off).`
        : `Applied ${applied} pts (₹${applied} off).`
    );
  };

  const handleContinue = () => {
    if (checkoutItems.length === 0) {
      setCheckoutError(
        isBuyNow
          ? 'No active Buy Now product found. Please select a product first.'
          : 'Your shopping cart is empty. Please add a product before continuing.'
      );
      return;
    }
    if (!resolvedCustomer.name.trim() || !resolvedCustomer.email.trim() || !resolvedCustomer.phone.trim()) {
      setCheckoutError('Please complete your Customer Information before continuing.');
      setEditingCustomer(true);
      return;
    }
    if (!selectedAddress) {
      setCheckoutError('Please add and select a delivery address before continuing.');
      return;
    }
    navigate(`/order-review?mode=${mode}`);
  };

  return (
    <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2.5 mb-1">
          <div className="flex items-center gap-2 text-primary font-label-sm text-label-sm uppercase">
            <Icon name="lock" className="text-[16px]" />
            <span>Secure Checkout Flow</span>
          </div>
          {isBuyNow && (
            <span className="px-2.5 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm">
              Express Buy Now Session (Cart Unchanged)
            </span>
          )}
        </div>
        <h1 className="font-display-lg-mobile sm:font-display-lg text-display-lg-mobile sm:text-display-lg text-on-surface">
          Secure Checkout
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant mt-1">
          You&apos;re just a few steps away from preserving your favourite memories.
        </p>
      </div>

      <nav
        aria-label="Checkout Progress"
        className="mb-8 bg-surface-container-low border border-[#E8DAC7] rounded-xl px-4 sm:px-6 py-4 sm:py-5 overflow-x-auto"
      >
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
          <li aria-hidden="true" className="flex-1 h-px mx-3 bg-primary-container" />
          <li aria-current="step" className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full flex items-center justify-center font-label-sm text-label-sm shrink-0 bg-primary-container text-on-primary ring-4 ring-primary-fixed">
                2
              </span>
              <span className="font-label-lg text-label-lg text-primary font-semibold">Address</span>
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Customer Information */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-outline-variant">
              <div className="flex items-center gap-2.5">
                <Icon name="person" className="text-primary text-[22px]" />
                <h2 className="font-headline-sm text-headline-sm text-on-surface">
                  Customer Information
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingCustomer((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-label-lg text-label-lg hover:border-primary-container hover:text-primary transition-colors duration-200 cursor-pointer"
              >
                <Icon name="edit" className="text-[16px]" />
                <span>{editingCustomer ? 'Cancel' : 'Edit Information'}</span>
              </button>
            </div>

            {editingCustomer ? (
              <form onSubmit={handleSaveCustomer} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-label-sm text-label-sm text-on-surface-variant uppercase mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={customerDraft.name}
                      onChange={(e) => setCustomerDraft((p) => ({ ...p, name: e.target.value }))}
                      className="w-full rounded-lg border border-outline-variant bg-[#FBF8F3] px-3 py-2 text-sm text-on-surface"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-label-sm text-label-sm text-on-surface-variant uppercase mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={customerDraft.email}
                      onChange={(e) => setCustomerDraft((p) => ({ ...p, email: e.target.value }))}
                      className="w-full rounded-lg border border-outline-variant bg-[#FBF8F3] px-3 py-2 text-sm text-on-surface"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-label-sm text-label-sm text-on-surface-variant uppercase mb-1">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      value={customerDraft.phone}
                      onChange={(e) => setCustomerDraft((p) => ({ ...p, phone: e.target.value }))}
                      className="w-full rounded-lg border border-outline-variant bg-[#FBF8F3] px-3 py-2 text-sm text-on-surface"
                      required
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#B88846] text-white font-label-md text-label-md hover:bg-[#3F2512] transition-colors cursor-pointer"
                  >
                    Save Customer Info
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                    Full Name
                  </p>
                  <p className="font-body-md text-body-md text-on-surface font-medium mt-1">
                    {resolvedCustomer.name}
                  </p>
                </div>
                <div>
                  <p className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                    Email Address
                  </p>
                  <p className="font-body-md text-body-md text-on-surface font-medium mt-1 break-all">
                    {resolvedCustomer.email}
                  </p>
                </div>
                <div>
                  <p className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                    Mobile Number
                  </p>
                  <p className="font-body-md text-body-md text-on-surface font-medium mt-1">
                    {resolvedCustomer.phone}
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* Delivery Address */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-outline-variant">
              <div className="flex items-center gap-2.5">
                <Icon name="location_on" className="text-primary text-[22px]" />
                <h2 className="font-headline-sm text-headline-sm text-on-surface">
                  Delivery Address
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setManageAllOpen(true)}
                  className="font-label-sm text-label-sm text-primary hover:underline cursor-pointer"
                >
                  Manage All
                </button>
                <button
                  type="button"
                  onClick={openAddAddressModal}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-label-lg text-label-lg hover:border-primary-container hover:text-primary transition-colors duration-200 cursor-pointer"
                >
                  <Icon name="add" className="text-[16px]" />
                  <span>Add New Address</span>
                </button>
              </div>
            </div>

            {addresses.length === 0 ? (
              <div className="py-8 px-4 text-center rounded-xl border border-dashed border-[#B88846] bg-[#FBF8F3] space-y-3">
                <p className="font-body-md text-body-md text-[#6B4B2E]">
                  No delivery addresses saved yet. Add a new address to continue checkout.
                </p>
                <div className="flex flex-wrap justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={openAddAddressModal}
                    className="px-4 py-2 rounded-lg bg-[#B88846] text-white font-label-md text-label-md hover:bg-[#3F2512] transition-colors cursor-pointer"
                  >
                    + Add New Address
                  </button>
                  <button
                    type="button"
                    onClick={restoreDefaultAddresses}
                    className="px-4 py-2 rounded-lg border border-[#E8DAC7] bg-white text-[#3F2512] font-label-md text-label-md hover:border-[#B88846] transition-colors cursor-pointer"
                  >
                    Restore Sample Addresses
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {addresses.map((addr) => {
                  const isSelected = selectedAddress?.id === addr.id;
                  return (
                    <div
                      key={addr.id}
                      onClick={() => selectAddress(addr.id)}
                      className={`relative bg-surface-container-lowest rounded-xl p-4 transition-all duration-200 cursor-pointer ${
                        isSelected
                          ? 'border-2 border-primary-container shadow-sm'
                          : 'border border-outline-variant hover:border-primary-container'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        {isSelected ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary font-label-sm text-label-sm">
                            <Icon name="check_circle" className="text-[14px]" />
                            SELECTED
                          </span>
                        ) : (
                          <span />
                        )}
                        <span className="font-label-sm text-label-sm text-on-surface-variant">
                          {addr.label}
                        </span>
                      </div>
                      <p className="font-title-md text-title-md text-on-surface">{addr.name}</p>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                        {addr.phone}
                      </p>
                      <div className="font-body-md text-body-md text-on-surface-variant mt-2 space-y-0.5">
                        <p>{addr.line1}</p>
                        {addr.line2 && <p>{addr.line2}</p>}
                        <p>
                          {[addr.city, addr.state].filter(Boolean).join(', ')}
                          {addr.pincode ? ` — ${addr.pincode}` : ''}
                        </p>
                        <p>{addr.country || 'India'}</p>
                      </div>
                      <div
                        className="flex items-center justify-between mt-4 pt-3 border-t border-outline-variant"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => openEditAddressModal(addr)}
                            className="font-label-lg text-label-lg text-primary hover:underline cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteAddress(addr.id)}
                            className="font-label-lg text-label-lg text-on-surface-variant hover:text-error transition-colors cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                        {isSelected ? (
                          <button
                            disabled
                            type="button"
                            className="font-label-lg text-label-lg text-primary-container font-semibold"
                          >
                            Selected
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => selectAddress(addr.id)}
                            className="px-3 py-1 rounded-lg border border-outline-variant font-label-lg text-label-lg text-on-surface hover:border-primary-container hover:text-primary transition-colors cursor-pointer"
                          >
                            Select
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Billing Address */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-outline-variant">
              <Icon name="receipt_long" className="text-primary text-[22px]" />
              <h2 className="font-headline-sm text-headline-sm text-on-surface">Billing Address</h2>
            </div>
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={checkoutPrefs.billingSameAsDelivery}
                onChange={(e) =>
                  updateCheckoutPrefs({ billingSameAsDelivery: e.target.checked })
                }
                className="mt-1 h-4 w-4 rounded border-outline-variant text-primary-container focus:ring-primary-container"
              />
              <div>
                <span className="font-body-md text-body-md text-on-surface font-medium">
                  Billing address is the same as delivery address.
                </span>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                  Uncheck this option if you would like your invoice issued to a different billing address.
                </p>
              </div>
            </label>

            {!checkoutPrefs.billingSameAsDelivery && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-outline-variant">
                <div>
                  <label className="block font-label-sm text-label-sm text-on-surface-variant uppercase mb-1">
                    Billing Name / Company
                  </label>
                  <input
                    type="text"
                    value={checkoutPrefs.billingAddress?.name || ''}
                    onChange={(e) =>
                      updateCheckoutPrefs({
                        billingAddress: {
                          ...checkoutPrefs.billingAddress,
                          name: e.target.value,
                        },
                      })
                    }
                    placeholder="Full name or company name"
                    className="w-full rounded-lg border border-outline-variant bg-[#FBF8F3] px-3 py-2 text-sm text-on-surface"
                  />
                </div>
                <div>
                  <label className="block font-label-sm text-label-sm text-on-surface-variant uppercase mb-1">
                    Street Address
                  </label>
                  <input
                    type="text"
                    value={checkoutPrefs.billingAddress?.line1 || ''}
                    onChange={(e) =>
                      updateCheckoutPrefs({
                        billingAddress: {
                          ...checkoutPrefs.billingAddress,
                          line1: e.target.value,
                        },
                      })
                    }
                    placeholder="House / Office / Street"
                    className="w-full rounded-lg border border-outline-variant bg-[#FBF8F3] px-3 py-2 text-sm text-on-surface"
                  />
                </div>
                <div>
                  <label className="block font-label-sm text-label-sm text-on-surface-variant uppercase mb-1">
                    City &amp; State
                  </label>
                  <input
                    type="text"
                    value={checkoutPrefs.billingAddress?.city || ''}
                    onChange={(e) =>
                      updateCheckoutPrefs({
                        billingAddress: {
                          ...checkoutPrefs.billingAddress,
                          city: e.target.value,
                        },
                      })
                    }
                    placeholder="City, State"
                    className="w-full rounded-lg border border-outline-variant bg-[#FBF8F3] px-3 py-2 text-sm text-on-surface"
                  />
                </div>
                <div>
                  <label className="block font-label-sm text-label-sm text-on-surface-variant uppercase mb-1">
                    PIN Code &amp; Country
                  </label>
                  <input
                    type="text"
                    value={checkoutPrefs.billingAddress?.pincode || ''}
                    onChange={(e) =>
                      updateCheckoutPrefs({
                        billingAddress: {
                          ...checkoutPrefs.billingAddress,
                          pincode: e.target.value,
                        },
                      })
                    }
                    placeholder="560038, India"
                    className="w-full rounded-lg border border-outline-variant bg-[#FBF8F3] px-3 py-2 text-sm text-on-surface"
                  />
                </div>
              </div>
            )}
          </section>

          {/* Delivery Preferences */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6">
            <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-outline-variant">
              <Icon name="local_shipping" className="text-primary text-[22px]" />
              <h2 className="font-headline-sm text-headline-sm text-on-surface">
                Delivery Preferences
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <label
                className={`relative flex items-start gap-3 p-4 rounded-xl cursor-pointer transition-all bg-surface-container-lowest ${
                  checkoutPrefs.deliveryMethod === 'standard'
                    ? 'border-2 border-primary-container'
                    : 'border border-outline-variant hover:border-primary-container'
                }`}
              >
                <input
                  type="radio"
                  name="delivery_method"
                  checked={checkoutPrefs.deliveryMethod === 'standard'}
                  onChange={() => updateCheckoutPrefs({ deliveryMethod: 'standard' })}
                  className="mt-1 h-4 w-4 border-outline-variant text-primary-container focus:ring-primary-container"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-title-md text-title-md text-on-surface">
                      Standard Delivery
                    </span>
                    <span className="font-label-lg text-label-lg text-primary font-semibold">
                      Free
                    </span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                    Estimated 5–7 business days • Archival protective packaging
                  </p>
                </div>
              </label>

              <label
                className={`relative flex items-start gap-3 p-4 rounded-xl cursor-pointer transition-all bg-surface-container-lowest ${
                  checkoutPrefs.deliveryMethod === 'express'
                    ? 'border-2 border-primary-container'
                    : 'border border-outline-variant hover:border-primary-container'
                }`}
              >
                <input
                  type="radio"
                  name="delivery_method"
                  checked={checkoutPrefs.deliveryMethod === 'express'}
                  onChange={() => updateCheckoutPrefs({ deliveryMethod: 'express' })}
                  className="mt-1 h-4 w-4 border-outline-variant text-primary-container focus:ring-primary-container"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-title-md text-title-md text-on-surface">
                      Express Delivery
                    </span>
                    <span className="font-label-lg text-label-lg text-on-surface font-semibold">
                      ₹149
                    </span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                    Estimated 2–3 business days • Priority insured courier
                  </p>
                </div>
              </label>
            </div>
            <div>
              <label
                className="block font-label-sm text-label-sm text-on-surface-variant uppercase mb-1.5"
                htmlFor="delivery-instructions"
              >
                Delivery Instructions (Optional)
              </label>
              <textarea
                id="delivery-instructions"
                rows="3"
                value={checkoutPrefs.deliveryInstructions}
                onChange={(e) =>
                  updateCheckoutPrefs({ deliveryInstructions: e.target.value })
                }
                placeholder="Add gate code, preferred delivery window, or handling notes for your framed keepsakes..."
                className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3.5 py-2.5 font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary-container focus:ring-primary-container"
              />
            </div>
          </section>
        </div>

        {/* Order Summary Sidebar */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6">
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant mb-4">
              <h2 className="font-headline-sm text-headline-sm text-on-surface">Order Summary</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label-sm text-label-sm">
                {activeTotals.distinctItemCount}{' '}
                {activeTotals.distinctItemCount === 1 ? 'ITEM' : 'ITEMS'}
              </span>
            </div>

            <div className="space-y-3 mb-4 pb-4 border-b border-outline-variant">
              {checkoutItems.length === 0 ? (
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  {isBuyNow
                    ? 'No Buy Now product is currently selected.'
                    : 'Your cart is currently empty.'}{' '}
                  <Link to="/shop" className="text-primary underline">
                    Browse products
                  </Link>
                </p>
              ) : (
                checkoutItems.map((item) => {
                  const qty = Math.max(1, Number(item.qty) || 1);
                  const lineTotal = (Number(item.unitPrice) || 0) * qty;
                  return (
                    <div key={item.key} className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-body-md text-body-md text-on-surface font-medium truncate">
                          {item.name}
                        </p>
                        <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
                          Qty: {qty}
                          {item.specs ? ` • ${item.specs}` : ''}
                        </p>
                        {item.engraving && (
                          <p className="font-body-sm text-xs text-[#3F2512] truncate">
                            Engraving: “{item.engraving}”
                          </p>
                        )}
                      </div>
                      <span className="font-body-md text-body-md text-on-surface font-medium shrink-0 tabular-nums">
                        {formatPrice(lineTotal)}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            {/* Loyalty Points */}
            <div className="mb-4 pb-4 border-b border-outline-variant space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-label-sm text-label-sm text-[#3F2512] flex items-center gap-1">
                  <Icon name="stars" className="text-[16px] text-[#B88846]" />
                  Loyalty Points ({activeTotals.availablePoints} available)
                </span>
                {activeTotals.appliedPoints > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      updateCheckoutPrefs({ appliedPoints: 0 });
                      setPointsInput('');
                      setPointsNotice('');
                    }}
                    className="text-xs text-primary hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
              <div className="flex gap-2">
                <input
                  type="number"
                  min="0"
                  max={activeTotals.availablePoints}
                  value={pointsInput}
                  onChange={(e) => setPointsInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleApplyPoints();
                    }
                  }}
                  placeholder="Enter points"
                  className="flex-1 rounded-lg border border-outline-variant px-3 py-1.5 text-sm bg-white"
                />
                <button
                  type="button"
                  onClick={handleApplyPoints}
                  className="px-3.5 py-1.5 rounded-lg border border-[#3F2512] text-[#3F2512] text-sm font-medium hover:bg-[#3F2512] hover:text-white transition-colors cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {pointsNotice && (
                <p className="font-body-sm text-xs text-primary font-medium">{pointsNotice}</p>
              )}
              <p className="font-body-sm text-[11px] text-[#6B4B2E]">
                Redeem up to {activeTotals.availablePoints} points (1 pt = ₹1 discount).
              </p>
            </div>

            <div className="space-y-2.5 mb-5 tabular-nums">
              <div className="flex items-center justify-between font-body-md text-body-md text-on-surface-variant">
                <span>Total Unit Quantity</span>
                <span className="text-on-surface font-medium">
                  {activeTotals.totalUnitQuantity}{' '}
                  {activeTotals.totalUnitQuantity === 1 ? 'Unit' : 'Units'}
                </span>
              </div>
              <div className="flex items-center justify-between font-body-md text-body-md text-on-surface-variant">
                <span>Subtotal</span>
                <span className="text-on-surface font-medium">
                  ₹{activeTotals.subtotal.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex items-center justify-between font-body-md text-body-md text-on-surface-variant">
                <span>Delivery Charge</span>
                <span className="text-primary font-medium">
                  {activeTotals.deliveryCharge === 0
                    ? 'Free'
                    : `₹${activeTotals.deliveryCharge.toLocaleString('en-IN')}`}
                </span>
              </div>
              <div className="flex items-center justify-between font-body-md text-body-md text-on-surface-variant">
                <span>Estimated Taxes</span>
                <span className="text-on-surface font-medium">
                  ₹{activeTotals.taxes.toLocaleString('en-IN')}
                </span>
              </div>
              {activeTotals.appliedPoints > 0 && (
                <div className="flex items-center justify-between font-body-md text-body-md text-primary">
                  <span>Loyalty Discount ({activeTotals.appliedPoints} pts)</span>
                  <span className="font-medium">
                    −₹{activeTotals.appliedPoints.toLocaleString('en-IN')}
                  </span>
                </div>
              )}
              <div className="pt-2 border-t border-outline-variant flex items-center justify-between">
                <span className="font-title-md text-title-md text-on-surface">Estimated Total</span>
                <span className="font-headline-sm text-headline-sm text-on-surface">
                  ₹{activeTotals.total.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {checkoutError && (
              <p className="mb-3 text-sm text-error font-medium text-center">{checkoutError}</p>
            )}

            <button
              type="button"
              disabled={checkoutItems.length === 0}
              onClick={handleContinue}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>Continue to Order Review</span>
              <Icon name="arrow_forward" className="text-[18px]" />
            </button>
            <p className="font-body-sm text-body-sm text-on-surface-variant text-center mt-2.5">
              Taxes and loyalty points will be confirmed on the Review step.
            </p>
          </div>
        </aside>
      </div>

      {/* Add / Edit Address Modal */}
      {addressModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingAddressId ? 'Edit Delivery Address' : 'Add New Delivery Address'}
        >
          <div className="bg-white border border-[#E8DAC7] rounded-2xl w-full max-w-lg p-6 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8DAC7] mb-4">
              <h3 className="font-headline-sm text-headline-sm text-[#1E1712]">
                {editingAddressId ? 'Edit Delivery Address' : 'Add New Delivery Address'}
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setAddressModalOpen(false)}
                className="w-8 h-8 rounded-full border border-[#E8DAC7] flex items-center justify-center text-[#3F2512] hover:bg-[#F3E6D3] cursor-pointer"
              >
                <Icon name="close" className="text-[18px]" />
              </button>
            </div>

            <form onSubmit={handleSaveAddress} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-label-sm text-label-sm text-[#6B4B2E] uppercase mb-1">
                    Address Label
                  </label>
                  <select
                    value={addressDraft.label}
                    onChange={(e) => setAddressDraft((p) => ({ ...p, label: e.target.value }))}
                    className="w-full rounded-lg border border-[#E8DAC7] bg-[#FBF8F3] px-3 py-2 text-sm text-[#1E1712]"
                  >
                    <option value="HOME">HOME</option>
                    <option value="STUDIO">STUDIO</option>
                    <option value="OFFICE">OFFICE</option>
                    <option value="PARENTS' HOME">PARENTS&apos; HOME</option>
                    <option value="OTHER">OTHER</option>
                  </select>
                </div>
                <div>
                  <label className="block font-label-sm text-label-sm text-[#6B4B2E] uppercase mb-1">
                    Recipient Full Name *
                  </label>
                  <input
                    type="text"
                    value={addressDraft.name}
                    onChange={(e) => setAddressDraft((p) => ({ ...p, name: e.target.value }))}
                    placeholder="e.g., Ananya Sharma"
                    className="w-full rounded-lg border border-[#E8DAC7] bg-[#FBF8F3] px-3 py-2 text-sm text-[#1E1712]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-label-sm text-label-sm text-[#6B4B2E] uppercase mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    value={addressDraft.phone}
                    onChange={(e) => setAddressDraft((p) => ({ ...p, phone: e.target.value }))}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-lg border border-[#E8DAC7] bg-[#FBF8F3] px-3 py-2 text-sm text-[#1E1712]"
                    required
                  />
                </div>
                <div>
                  <label className="block font-label-sm text-label-sm text-[#6B4B2E] uppercase mb-1">
                    PIN Code *
                  </label>
                  <input
                    type="text"
                    value={addressDraft.pincode}
                    onChange={(e) => setAddressDraft((p) => ({ ...p, pincode: e.target.value }))}
                    placeholder="560038"
                    className="w-full rounded-lg border border-[#E8DAC7] bg-[#FBF8F3] px-3 py-2 text-sm text-[#1E1712]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-label-sm text-label-sm text-[#6B4B2E] uppercase mb-1">
                  Flat / House / Building *
                </label>
                <input
                  type="text"
                  value={addressDraft.line1}
                  onChange={(e) => setAddressDraft((p) => ({ ...p, line1: e.target.value }))}
                  placeholder="Flat 402, Rosewood Residency"
                  className="w-full rounded-lg border border-[#E8DAC7] bg-[#FBF8F3] px-3 py-2 text-sm text-[#1E1712]"
                  required
                />
              </div>

              <div>
                <label className="block font-label-sm text-label-sm text-[#6B4B2E] uppercase mb-1">
                  Street / Area / Landmark
                </label>
                <input
                  type="text"
                  value={addressDraft.line2}
                  onChange={(e) => setAddressDraft((p) => ({ ...p, line2: e.target.value }))}
                  placeholder="12th Main Road, Indiranagar"
                  className="w-full rounded-lg border border-[#E8DAC7] bg-[#FBF8F3] px-3 py-2 text-sm text-[#1E1712]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block font-label-sm text-label-sm text-[#6B4B2E] uppercase mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    value={addressDraft.city}
                    onChange={(e) => setAddressDraft((p) => ({ ...p, city: e.target.value }))}
                    placeholder="Bengaluru"
                    className="w-full rounded-lg border border-[#E8DAC7] bg-[#FBF8F3] px-3 py-2 text-sm text-[#1E1712]"
                    required
                  />
                </div>
                <div>
                  <label className="block font-label-sm text-label-sm text-[#6B4B2E] uppercase mb-1">
                    State
                  </label>
                  <input
                    type="text"
                    value={addressDraft.state}
                    onChange={(e) => setAddressDraft((p) => ({ ...p, state: e.target.value }))}
                    placeholder="Karnataka"
                    className="w-full rounded-lg border border-[#E8DAC7] bg-[#FBF8F3] px-3 py-2 text-sm text-[#1E1712]"
                  />
                </div>
                <div>
                  <label className="block font-label-sm text-label-sm text-[#6B4B2E] uppercase mb-1">
                    Country
                  </label>
                  <input
                    type="text"
                    value={addressDraft.country}
                    onChange={(e) => setAddressDraft((p) => ({ ...p, country: e.target.value }))}
                    placeholder="India"
                    className="w-full rounded-lg border border-[#E8DAC7] bg-[#FBF8F3] px-3 py-2 text-sm text-[#1E1712]"
                  />
                </div>
              </div>

              {addressError && <p className="text-sm text-error font-medium">{addressError}</p>}

              <div className="flex justify-end gap-3 pt-3 border-t border-[#E8DAC7]">
                <button
                  type="button"
                  onClick={() => setAddressModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#E8DAC7] text-[#3F2512] font-label-md text-label-md hover:bg-[#FBF8F3] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#B88846] text-white font-label-lg text-label-lg hover:bg-[#3F2512] transition-colors cursor-pointer"
                >
                  {editingAddressId ? 'Save Changes' : 'Save & Use Address'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manage All Addresses Modal */}
      {manageAllOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Manage All Delivery Addresses"
        >
          <div className="bg-white border border-[#E8DAC7] rounded-2xl w-full max-w-2xl p-6 shadow-xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8DAC7] mb-4">
              <div>
                <h3 className="font-headline-sm text-headline-sm text-[#1E1712]">
                  Manage Saved Addresses ({addresses.length})
                </h3>
                <p className="text-xs text-[#6B4B2E] mt-0.5">
                  Select, edit, add, or remove delivery addresses for your orders.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close manage addresses"
                onClick={() => setManageAllOpen(false)}
                className="w-8 h-8 rounded-full border border-[#E8DAC7] flex items-center justify-center text-[#3F2512] hover:bg-[#F3E6D3] cursor-pointer"
              >
                <Icon name="close" className="text-[18px]" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-3 pr-1 flex-1">
              {addresses.map((addr) => {
                const isSelected = selectedAddress?.id === addr.id;
                return (
                  <div
                    key={addr.id}
                    className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isSelected ? 'border-2 border-[#B88846] bg-[#FBF8F3]' : 'border-[#E8DAC7]'
                    }`}
                  >
                    <div className="text-sm text-[#3F2512]">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-[#1E1712]">{addr.name}</span>
                        <span className="px-2 py-0.5 rounded-full text-[11px] bg-[#F3E6D3] text-[#3F2512]">
                          {addr.label}
                        </span>
                        {isSelected && (
                          <span className="px-2 py-0.5 rounded-full text-[11px] bg-[#B88846] text-white">
                            Active
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#6B4B2E]">
                        {addr.line1}
                        {addr.line2 ? `, ${addr.line2}` : ''}, {addr.city}
                        {addr.state ? `, ${addr.state}` : ''} — {addr.pincode} • {addr.phone}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {!isSelected && (
                        <button
                          type="button"
                          onClick={() => {
                            selectAddress(addr.id);
                            setManageAllOpen(false);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#B88846] text-white text-xs font-medium hover:bg-[#3F2512] cursor-pointer"
                        >
                          Use This
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setManageAllOpen(false);
                          openEditAddressModal(addr);
                        }}
                        className="px-3 py-1.5 rounded-lg border border-[#E8DAC7] text-xs font-medium text-[#3F2512] hover:border-[#B88846] cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteAddress(addr.id)}
                        className="px-3 py-1.5 rounded-lg border border-[#E8DAC7] text-xs font-medium text-error hover:bg-red-50 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 mt-4 border-t border-[#E8DAC7]">
              <a
                href={getUserDashboardUrl('addresses')}
                className="text-sm text-primary hover:underline"
              >
                Open Full Address Book in Dashboard →
              </a>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setManageAllOpen(false);
                    openAddAddressModal();
                  }}
                  className="px-4 py-2 rounded-lg bg-[#B88846] text-white text-sm font-medium hover:bg-[#3F2512] cursor-pointer"
                >
                  + Add New Address
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
