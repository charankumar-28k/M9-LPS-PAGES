import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PRODUCTS, formatPrice } from '../data/products';
import { getUserDashboardUrl } from '../utils/dashboardUrl';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import Icon from '../components/Icon';

const SIZES = ['8 × 10 in', '12 × 16 in (+₹450)', '16 × 20 in (+₹850)'];
const MATERIALS = ['Solid Walnut', 'Honeyed Oak', 'Espresso Teak (+₹200)'];
const FINISHES = ['Satin Matte', 'Natural Oil (+₹100)'];

export default function ProductDetailsPage() {
  const navigate = useNavigate();
  const { selectedProduct, wishlistIds, toggleWishlist, addToCart } = useStore();
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [size, setSize] = useState(SIZES[0]);
  const [material, setMaterial] = useState(MATERIALS[0]);
  const [finish, setFinish] = useState(FINISHES[0]);
  const [engraving, setEngraving] = useState('');
  const [qty, setQty] = useState(1);
  const [addedNotice, setAddedNotice] = useState(false);

  const gallery = useMemo(
    () => [
      selectedProduct.img,
      './images/product-04-12-x-8-wooden-photo-frame.jpg',
      './images/hq-product-09-3-page-wall-calendar.jpg',
    ],
    [selectedProduct.img]
  );

  useEffect(() => {
    setActiveImageIdx(0);
    setQty(1);
    setAddedNotice(false);
  }, [selectedProduct.id]);

  const relatedProducts = useMemo(() => {
    const sameCat = PRODUCTS.filter(
      (p) => p.id !== selectedProduct.id && p.cat === selectedProduct.cat
    );
    const others = PRODUCTS.filter(
      (p) => p.id !== selectedProduct.id && p.cat !== selectedProduct.cat
    );
    return [...sameCat, ...others].slice(0, 4);
  }, [selectedProduct]);

  const isWishlisted = wishlistIds.includes(selectedProduct.id);
  const isFrame = selectedProduct.cat === 'Frames';

  const handleAddToCart = () => {
    addToCart(qty);
    setAddedNotice(true);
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
              {formatPrice(selectedProduct.price)}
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
                  onClick={() => setQty((q) => q + 1)}
                  className="px-3 py-1.5 text-[#3F2512] hover:bg-[#F3E6D3] rounded-r-lg"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#E8DAC7]">
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleAddToCart}
                className="flex-1 py-3 px-6 rounded-lg font-label-lg text-label-lg inline-flex items-center justify-center gap-2 transition-colors bg-[#B88846] text-white hover:bg-[#3F2512]"
              >
                <Icon name="shopping_cart" className="text-[20px]" />
                <span>{addedNotice ? 'Added to Cart!' : 'Add to Cart'}</span>
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(selectedProduct.id)}
                className="px-5 py-3 rounded-lg border font-label-lg text-label-lg inline-flex items-center justify-center gap-2 transition-colors border-[#B88846] bg-[#F3E6D3]/60 text-[#3F2512]"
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
                <span>Added {qty} item(s) to your cart.</span>
                <Link className="font-semibold underline text-primary" to="/cart">
                  View Cart →
                </Link>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => navigate('/product-customize')}
                className="py-2.5 px-4 rounded-lg border border-[#3F2512] text-[#3F2512] font-label-lg text-label-lg inline-flex items-center justify-center gap-2 hover:bg-[#3F2512] hover:text-white transition-colors"
              >
                <Icon name="edit_note" className="text-[18px]" />
                <span>Customize &amp; Upload Photos</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/product-preview')}
                className="py-2.5 px-4 rounded-lg border border-[#E8DAC7] bg-[#FBF8F3] text-[#3F2512] font-label-lg text-label-lg inline-flex items-center justify-center gap-2 hover:border-[#B88846] transition-colors"
              >
                <Icon name="visibility" className="text-[18px]" />
                <span>Live Product Preview</span>
              </button>
            </div>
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {relatedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </main>
  );
}
