import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formatPrice } from '../data/products';
import { getUserDashboardUrl, isCustomerAuthenticated, redirectToLogin } from '../utils/dashboardUrl';
import {
  computeConfiguredUnitPrice,
  parseOptionWithPrice,
  useStore,
} from '../context/StoreContext';
import ProductGrid from '../components/ProductGrid';
import Icon from '../components/Icon';

const SIZES = ['8 × 10 in', '12 × 16 in (+₹450)', '16 × 20 in (+₹850)'];
const MATERIALS = ['Solid Walnut', 'Honeyed Oak', 'Espresso Teak (+₹200)'];
const FINISHES = ['Satin Matte', 'Natural Oil (+₹100)'];

export default function ProductDetailsPage() {
  const navigate = useNavigate();
  const {
    products,
    selectedProduct,
    wishlistIds,
    toggleWishlist,
    addToCart,
    startBuyNow,
    uploadedPhotos,
    updateCustomization,
  } = useStore();
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [size, setSize] = useState(SIZES[0]);
  const [material, setMaterial] = useState(MATERIALS[0]);
  const [finish, setFinish] = useState(FINISHES[0]);
  const [engraving, setEngraving] = useState('');
  const [qty, setQty] = useState(1);
  const [addedNotice, setAddedNotice] = useState(false);

  const gallery = useMemo(() => {
    if (Array.isArray(selectedProduct.images) && selectedProduct.images.length > 0) {
      return selectedProduct.images;
    }
    return [
      selectedProduct.img,
      './images/product-04-12-x-8-wooden-photo-frame.jpg',
      './images/hq-product-09-3-page-wall-calendar.jpg',
    ];
  }, [selectedProduct.images, selectedProduct.img]);

  useEffect(() => {
    setActiveImageIdx(0);
    setSize(SIZES[0]);
    setMaterial(MATERIALS[0]);
    setFinish(FINISHES[0]);
    setEngraving('');
    setQty(1);
    setAddedNotice(false);
  }, [selectedProduct.id]);

  const relatedProducts = useMemo(() => {
    const sameCat = products.filter(
      (p) => p.id !== selectedProduct.id && p.cat === selectedProduct.cat
    );
    const others = products.filter(
      (p) => p.id !== selectedProduct.id && p.cat !== selectedProduct.cat
    );
    return [...sameCat, ...others].slice(0, 4);
  }, [products, selectedProduct]);

  const isWishlisted = isCustomerAuthenticated() && wishlistIds.includes(selectedProduct.id);
  const isFrame = selectedProduct.cat === 'Frames';
  const hasUploadedPhotos = uploadedPhotos.length > 0;

  const cleanSize = parseOptionWithPrice(size).label;
  const cleanMaterial = parseOptionWithPrice(material).label;
  const cleanFinish = parseOptionWithPrice(finish).label;

  const configuredUnitPrice = useMemo(() => {
    if (!isFrame) {
      return selectedProduct.price ? Number(selectedProduct.price) : null;
    }
    return computeConfiguredUnitPrice(selectedProduct, { size, material, finish });
  }, [isFrame, selectedProduct, size, material, finish]);

  const buildSelectedConfig = () => {
    const cust = {
      size: cleanSize,
      material: cleanMaterial,
      finish: cleanFinish,
      template: 'Timeless Editorial',
      engraving: engraving.trim(),
      designerNotes: '',
    };
    const specs = isFrame
      ? [cleanSize, cleanMaterial, cleanFinish].filter(Boolean).join(' • ')
      : selectedProduct.desc || [cleanSize, cleanMaterial, cleanFinish].filter(Boolean).join(' • ');
    return {
      product: selectedProduct,
      specs,
      customization: cust,
      engraving: cust.engraving,
      unitPrice: isFrame
        ? computeConfiguredUnitPrice(selectedProduct, { size, material, finish })
        : Number(selectedProduct.price) || 1299,
      uploadedPhotos,
    };
  };

  const handleAddToCart = () => {
    if (!isCustomerAuthenticated()) {
      redirectToLogin('/product-details');
      return;
    }
    addToCart(qty, buildSelectedConfig());
    setAddedNotice(true);
  };

  const handleBuyNow = () => {
    if (!isCustomerAuthenticated()) {
      redirectToLogin('/product-details');
      return;
    }
    startBuyNow(qty, buildSelectedConfig());
    navigate('/checkout?mode=buy-now');
  };

  return (
    <main className="max-w-[1440px] mx-auto w-full px-4 sm:px-6 lg:px-10 py-8">
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-2 font-body-sm text-body-sm text-on-surface-variant"
      >
        <Link className="hover:text-primary" to="/">
          Home
        </Link>
        <span>/</span>
        <Link className="hover:text-primary" to="/shop">
          Shop
        </Link>
        <span>/</span>
        <Link className="hover:text-primary" to="/shop">
          {selectedProduct.cat}
        </Link>
        <span>/</span>
        <span className="text-[#1E1712] font-medium">{selectedProduct.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start mb-16">
        <div className="lg:col-span-6 space-y-4">
          <div className="relative rounded-xl overflow-hidden border border-[#E8DAC7] bg-white aspect-[4/3]">
            <img
              src={gallery[activeImageIdx] || selectedProduct.img}
              alt={selectedProduct.name}
              className="w-full h-full object-cover"
            />
            <span className="absolute top-4 right-4 bg-[#B88846] text-white font-label-sm text-label-sm px-3 py-1 rounded-full">
              {selectedProduct.cat.toUpperCase()}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-3">
            {gallery.map((imgSrc, idx) => (
              <button
                key={`${imgSrc}-${idx}`}
                type="button"
                onClick={() => setActiveImageIdx(idx)}
                className={`rounded-lg overflow-hidden border-2 aspect-square bg-white transition-all ${
                  activeImageIdx === idx
                    ? 'border-[#B88846] shadow-sm'
                    : 'border-[#E8DAC7] opacity-80 hover:opacity-100'
                }`}
              >
                <img
                  src={imgSrc}
                  alt={`${selectedProduct.name} view ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 bg-white border border-[#E8DAC7] rounded-xl p-6 sm:p-8 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="font-label-sm text-label-sm uppercase text-[#B88846] tracking-[0.12em]">
                {selectedProduct.cat}
              </span>
              <div className="flex items-center gap-1 font-body-sm text-body-sm text-[#6B4B2E] tabular-nums">
                <Icon name="star" filled className="text-[18px] text-[#B88846]" />
                <span className="font-semibold text-[#1E1712]">4.9</span>
                <span>(142 reviews)</span>
              </div>
            </div>
            <h1 className="font-headline-lg text-headline-lg text-[#1E1712] mb-2">
              {selectedProduct.name}
            </h1>
            <p className="font-primaryFont text-[length:var(--fs-price-detail)] font-bold tracking-[-0.02em] text-[#3F2512] tabular-nums leading-tight">
              {formatPrice(configuredUnitPrice)}
            </p>
          </div>

          <p className="font-body-md text-body-md text-[#6B4B2E] leading-relaxed">
            {selectedProduct.desc}.
          </p>

          <div className="space-y-4 pt-2 border-t border-[#E8DAC7]">
            {isFrame && (
              <>
                <div>
                  <label className="block font-label-lg text-label-lg text-[#1E1712] mb-2">
                    Select Size / Format
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {SIZES.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSize(s)}
                        className={`px-3.5 py-2 rounded-lg border font-body-sm text-body-sm transition-colors ${
                          size === s
                            ? 'border-[#B88846] bg-[#F3E6D3]/60 text-[#3F2512] font-semibold'
                            : 'border-[#E8DAC7] bg-white text-[#6B4B2E] hover:border-[#B88846]'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block font-label-lg text-label-lg text-[#1E1712] mb-2">
                    Material
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {MATERIALS.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMaterial(m)}
                        className={`px-3.5 py-2 rounded-lg border font-body-sm text-body-sm transition-colors ${
                          material === m
                            ? 'border-[#B88846] bg-[#F3E6D3]/60 text-[#3F2512] font-semibold'
                            : 'border-[#E8DAC7] bg-white text-[#6B4B2E] hover:border-[#B88846]'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block font-label-lg text-label-lg text-[#1E1712] mb-2">
                    Finish
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {FINISHES.map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setFinish(f)}
                        className={`px-3.5 py-2 rounded-lg border font-body-sm text-body-sm transition-colors ${
                          finish === f
                            ? 'border-[#B88846] bg-[#F3E6D3]/60 text-[#3F2512] font-semibold'
                            : 'border-[#E8DAC7] bg-white text-[#6B4B2E] hover:border-[#B88846]'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div>
              <label
                htmlFor="engravingText"
                className="block font-label-lg text-label-lg text-[#1E1712] mb-1.5"
              >
                Personalized Title / Engraving{' '}
                <span className="text-[#6B4B2E] font-normal">(Optional)</span>
              </label>
              <input
                id="engravingText"
                type="text"
                value={engraving}
                onChange={(e) => setEngraving(e.target.value)}
                placeholder="e.g., Our Forever Story • 2026"
                className="w-full rounded-lg border border-[#E8DAC7] bg-[#FBF8F3] px-4 py-2.5 font-body-md text-body-md text-[#1E1712] focus:border-[#B88846] focus:ring-0"
              />
            </div>

            <div className="flex items-center gap-4 pt-1">
              <span className="font-label-lg text-label-lg text-[#1E1712]">Quantity:</span>
              <div className="inline-flex items-center border border-[#E8DAC7] rounded-lg bg-[#FBF8F3]">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-3 py-1.5 text-[#3F2512] hover:bg-[#F3E6D3] rounded-l-lg"
                >
                  −
                </button>
                <span className="px-4 py-1.5 font-title-md text-title-md text-[#1E1712]">{qty}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty((q) => Math.min(99, q + 1))}
                  className="px-3 py-1.5 text-[#3F2512] hover:bg-[#F3E6D3] rounded-r-lg"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#E8DAC7]">
            {!hasUploadedPhotos && (
              <div
                role="alert"
                className="rounded-lg bg-error-container/50 border border-error/20 px-4 py-3 flex items-center gap-2.5 font-body-sm text-body-sm text-on-error-container"
              >
                <Icon name="warning" className="text-[18px] text-error shrink-0" />
                <span>
                  <strong className="font-semibold">No photos uploaded yet</strong> — Upload photos in Customize &amp; Upload Photos to enable Buy Now.
                </span>
              </div>
            )}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                disabled={!hasUploadedPhotos}
                aria-disabled={!hasUploadedPhotos}
                onClick={() => {
                  if (!hasUploadedPhotos) return;
                  handleBuyNow();
                }}
                className={`flex-1 py-3 px-6 rounded-lg border font-label-lg text-label-lg inline-flex items-center justify-center gap-2 transition-colors ${
                  hasUploadedPhotos
                    ? 'border-[#3F2512] text-[#3F2512] hover:bg-[#3F2512] hover:text-white cursor-pointer'
                    : 'border-[#E8DAC7] bg-surface-container text-on-surface-variant opacity-60 cursor-not-allowed'
                }`}
              >
                <Icon name="shopping_bag" className="text-[20px]" />
                <span>Buy Now</span>
              </button>
              <button
                type="button"
                onClick={handleAddToCart}
                className="flex-1 py-3 px-6 rounded-lg font-label-lg text-label-lg inline-flex items-center justify-center gap-2 transition-colors bg-[#B88846] text-white hover:bg-[#3F2512] cursor-pointer"
              >
                <Icon name="shopping_cart" className="text-[20px]" />
                <span>{addedNotice ? 'Added to Cart!' : 'Add to Cart'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!isCustomerAuthenticated()) {
                    redirectToLogin('/product-details');
                    return;
                  }
                  toggleWishlist(selectedProduct.id);
                }}
                className="px-5 py-3 rounded-lg border font-label-lg text-label-lg inline-flex items-center justify-center gap-2 transition-colors border-[#B88846] bg-[#F3E6D3]/60 text-[#3F2512] cursor-pointer"
              >
                <Icon
                  name="favorite"
                  filled={isWishlisted}
                  className="text-[20px] text-[#B88846]"
                />
                <span>{isWishlisted ? 'Wishlisted' : 'Add to Wishlist'}</span>
              </button>
            </div>

            {addedNotice && (
              <div className="flex items-center justify-between bg-[#F3E6D3]/70 border border-[#B88846]/50 rounded-lg px-4 py-2.5 text-body-sm text-[#3F2512]">
                <span>Added {qty} unit(s) of {selectedProduct.name} to your cart.</span>
                <Link className="font-semibold underline text-primary" to="/cart">
                  View Cart →
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                updateCustomization(
                  {
                    size: cleanSize,
                    material: cleanMaterial,
                    finish: cleanFinish,
                    engraving: engraving.trim(),
                  },
                  selectedProduct.id
                );
                navigate('/product-customize');
              }}
              className="w-full py-2.5 px-4 rounded-lg border border-[#3F2512] text-[#3F2512] font-label-lg text-label-lg inline-flex items-center justify-center gap-2 hover:bg-[#3F2512] hover:text-white transition-colors cursor-pointer"
            >
              <Icon name="edit_note" className="text-[18px]" />
              <span>Customize &amp; Upload Photos</span>
            </button>
          </div>

          <div className="bg-[#F3E6D3]/45 border border-[#E8DAC7] rounded-lg p-4 flex items-start gap-3">
            <Icon name="stars" className="text-[#B88846] text-[20px] mt-0.5" />
            <p className="font-body-sm text-body-sm text-[#6B4B2E]">
              Eligible for Memories 9 Rewards under our proposed 1% of eligible order value earning rule.{' '}
              <a className="text-primary font-medium underline" href={getUserDashboardUrl('loyalty')}>
                Learn more
              </a>
            </p>
          </div>
        </div>
      </div>

      <section className="pt-8 border-t border-[#E8DAC7]">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-headline-md text-headline-md text-[#1E1712]">
            More from {selectedProduct.cat}
          </h2>
          <Link className="font-label-lg text-label-lg text-primary hover:underline" to="/shop">
            View All →
          </Link>
        </div>
        <ProductGrid
          products={relatedProducts}
          className="m9-product-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
        />
      </section>
    </main>
  );
}
