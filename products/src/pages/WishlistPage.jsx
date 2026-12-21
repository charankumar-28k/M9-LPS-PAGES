import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../data/products';
import Icon from '../components/Icon';
import { getUserDashboardUrl } from '../utils/dashboardUrl';

export default function WishlistPage() {
  const navigate = useNavigate();
  const { products, wishlistIds, toggleWishlist, selectProduct, addToCart } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleRemove = (product) => {
    toggleWishlist(product.id);
    if (timerRef.current) clearTimeout(timerRef.current);
    setToast({ product });
    timerRef.current = setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const handleUndo = () => {
    if (!toast?.product) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    if (!wishlistIds.includes(toast.product.id)) {
      toggleWishlist(toast.product.id);
    }
    setToast(null);
  };

  const wishlistProducts = useMemo(() => {
    const idSet = new Set(wishlistIds);
    const q = searchQuery.trim().toLowerCase();
    let list = products.filter((p) => {
      if (!idSet.has(p.id)) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.cat.toLowerCase().includes(q) ||
        (p.desc || '').toLowerCase().includes(q)
      );
    });

    if (sortBy === 'name-asc') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => (a.price ?? 999999) - (b.price ?? 999999));
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    }
    return list;
  }, [products, wishlistIds, searchQuery, sortBy]);

  return (
    <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8">
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 font-body-sm text-body-sm text-on-surface-variant">
        <Link className="hover:text-primary transition-colors" to="/">
          Home
        </Link>
        <span>/</span>
        <a className="hover:text-primary transition-colors" href={getUserDashboardUrl('overview')}>
          User Dashboard
        </a>
        <span>/</span>
        <span className="text-on-surface font-medium">My Wishlist</span>
      </nav>

      <section className="flex flex-col gap-6">
        <div className="bg-surface-container-lowest rounded-xl p-6 border border-outline-variant">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-outline-variant">
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="font-headline-lg text-headline-lg text-on-surface">My Wishlist</h1>
                <span className="px-3 py-1 rounded-full bg-surface-container-low border border-outline-variant font-label-sm text-label-sm text-primary">
                  {wishlistIds.length} {wishlistIds.length === 1 ? 'Saved Item' : 'Saved Items'}
                </span>
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant mt-1.5">
                Keep the products you love close until you&apos;re ready to make them yours.
              </p>
            </div>
            <Link
              className="inline-flex items-center gap-2 font-label-lg text-label-lg text-primary hover:text-on-primary-fixed-variant transition-colors whitespace-nowrap"
              to="/shop"
            >
              <span>Continue Shopping</span>
              <Icon name="arrow_forward" className="text-[18px]" />
            </Link>
          </div>

          <div className="pt-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Icon
                name="search"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]"
              />
              <input
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-surface-container-lowest border border-outline-variant font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-colors"
                placeholder="Search saved products..."
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-3">
              <label
                className="font-label-lg text-label-lg text-on-surface-variant whitespace-nowrap"
                htmlFor="wishlist-sort"
              >
                Sort by:
              </label>
              <select
                className="rounded-lg bg-surface-container-lowest border border-outline-variant font-body-md text-body-md text-on-surface py-2.5 pl-3 pr-8 focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-colors"
                id="wishlist-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="recent">Recently Added</option>
                <option value="name-asc">Name (A–Z)</option>
                <option value="price-asc">Price (Low to High)</option>
                <option value="price-desc">Price (High to Low)</option>
              </select>
            </div>
          </div>
        </div>

        {wishlistProducts.length === 0 ? (
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-10 text-center space-y-4">
            <Icon name="favorite" className="text-[40px] text-[#B88846] mx-auto" />
            <h2 className="font-headline-sm text-headline-sm text-on-surface">
              {wishlistIds.length === 0 ? 'Your wishlist is empty' : 'No matching saved products'}
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-md mx-auto">
              Save your favorite handcrafted albums, wooden frames, and curated combos while browsing the shop.
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#B88846] text-white font-label-lg text-label-lg hover:bg-[#3F2512] transition-colors"
            >
              <span>Browse Shop</span>
              <Icon name="arrow_forward" className="text-[18px]" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {wishlistProducts.map((product) => (
              <article
                key={product.id}
                className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 flex flex-col justify-between transition-all duration-200 hover:shadow-sm"
              >
                <div>
                  <div className="relative rounded-lg overflow-hidden bg-surface-container-low aspect-[4/3] mb-4">
                    <Link to="/product-details" onClick={() => selectProduct(product.id)}>
                      <img src={product.img} alt={product.name} className="w-full h-full object-cover" />
                    </Link>
                    <button
                      aria-label={`Remove ${product.name} from wishlist`}
                      title="Remove from wishlist"
                      onClick={() => handleRemove(product)}
                      className="absolute top-3 right-3 w-9 h-9 rounded-full bg-surface-container-lowest/90 backdrop-blur-sm border border-outline-variant flex items-center justify-center text-primary hover:bg-surface-container-lowest transition-colors cursor-pointer"
                      type="button"
                    >
                      <Icon name="favorite" filled className="text-[20px] material-symbols-filled" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                      {product.cat}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full font-label-sm text-label-sm bg-secondary-fixed text-on-secondary-fixed">
                      Available
                    </span>
                  </div>
                  <Link to="/product-details" onClick={() => selectProduct(product.id)}>
                    <h2 className="font-headline-sm text-headline-sm text-on-surface mb-1 hover:text-primary transition-colors">
                      {product.name}
                    </h2>
                  </Link>
                  <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2 mb-4">
                    {product.desc}
                  </p>
                </div>
                <div className="pt-3 border-t border-outline-variant flex items-center justify-between gap-3">
                  <p className="font-title-md text-title-md text-on-surface">
                    {formatPrice(product.price)}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      className="px-3.5 py-2 rounded-lg font-label-lg text-label-lg transition-colors bg-primary-container text-on-primary hover:bg-primary cursor-pointer"
                      type="button"
                      onClick={() => {
                        selectProduct(product.id);
                        addToCart(1, { product });
                        navigate('/cart');
                      }}
                    >
                      Move to Cart
                    </button>
                    <button
                      className="px-3 py-2 rounded-lg bg-surface-container-lowest border border-primary-container text-primary font-label-lg text-label-lg hover:bg-primary-fixed transition-colors cursor-pointer"
                      type="button"
                      onClick={() => {
                        selectProduct(product.id);
                        navigate('/product-customize');
                      }}
                    >
                      Customize
                    </button>
                    <Link
                      aria-label={`View ${product.name}`}
                      className="w-9 h-9 rounded-full bg-primary-container text-on-primary flex items-center justify-center hover:bg-primary transition-colors shrink-0"
                      to="/product-details"
                      onClick={() => selectProduct(product.id)}
                    >
                      <Icon name="arrow_forward" className="text-[18px]" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {toast?.product && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 px-5 py-3 rounded-xl bg-[#3F2512] text-[#FBF8F3] shadow-lg border border-[#B88846]/40"
        >
          <span className="font-body-sm text-body-sm">
            <strong className="font-semibold">{toast.product.name}</strong> removed from wishlist
          </span>
          <button
            type="button"
            onClick={handleUndo}
            className="font-label-lg text-label-lg text-[#F4C430] hover:underline cursor-pointer shrink-0"
          >
            Undo
          </button>
        </div>
      )}
    </main>
  );
}
