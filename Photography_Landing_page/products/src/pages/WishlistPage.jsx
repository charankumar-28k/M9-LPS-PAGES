import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';
import { useStore } from '../context/StoreContext';
import { getUserDashboardUrl } from '../utils/dashboardUrl';

const INITIAL_WISHLIST_ITEMS = [
  {
    id: 'wl-1',
    title: 'Personalized Photo Frame',
    category: 'Photo Frames',
    status: 'Available',
    statusClass: 'bg-secondary-fixed text-on-secondary-fixed',
    desc: 'Warm walnut-toned frame crafted for desk and wall displays.',
    price: '₹899',
    priceNum: 899,
    img: './images/thumb-frame.jpg',
    actionType: 'customize',
    inStock: true,
  },
  {
    id: 'wl-2',
    title: 'Custom Desk Calendar',
    category: 'Calendars',
    status: 'Available',
    statusClass: 'bg-secondary-fixed text-on-secondary-fixed',
    desc: '12-month matte archival desk calendar with your favourite moments.',
    price: '₹599',
    priceNum: 599,
    img: './images/thumb-calendar.jpg',
    actionType: 'cart',
    inStock: true,
  },
  {
    id: 'wl-3',
    title: 'Luxury Wedding Album',
    category: 'Premium Albums',
    status: 'Available',
    statusClass: 'bg-secondary-fixed text-on-secondary-fixed',
    desc: 'Lay-flat archival pages bound in Italian-style leatherette.',
    price: '₹4,999',
    priceNum: 4999,
    img: './images/thumb-album.jpg',
    actionType: 'customize',
    inStock: true,
  },
  {
    id: 'wl-4',
    title: 'Glossy Photo Prints',
    category: 'Photo Prints',
    status: 'Out of Stock',
    statusClass: 'bg-surface-container-high text-on-surface-variant',
    desc: 'Lustrous high-definition prints with vivid color.',
    price: '₹319',
    priceNum: 319,
    img: './images/thumb-prints.jpg',
    actionType: 'cart',
    inStock: false,
  },
];

export default function WishlistPage() {
  const navigate = useNavigate();
  const { addToCart } = useStore();
  const [items, setItems] = useState(INITIAL_WISHLIST_ITEMS);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleRemove = (item, index) => {
    setItems((prev) => prev.filter((x) => x.id !== item.id));
    if (timerRef.current) clearTimeout(timerRef.current);
    setToast({ item, index });
    timerRef.current = setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const handleUndo = () => {
    if (!toast) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    const { item, index } = toast;
    setItems((prev) => {
      if (prev.some((x) => x.id === item.id)) return prev;
      const next = [...prev];
      next.splice(Math.min(index, next.length), 0, item);
      return next;
    });
    setToast(null);
  };

  const visibleItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = q
      ? items.filter(
          (it) =>
            it.title.toLowerCase().includes(q) ||
            it.category.toLowerCase().includes(q),
        )
      : [...items];

    if (sortBy === 'name-asc') {
      filtered.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'price-asc') {
      filtered.sort((a, b) => a.priceNum - b.priceNum);
    } else if (sortBy === 'price-desc') {
      filtered.sort((a, b) => b.priceNum - a.priceNum);
    }
    return filtered;
  }, [items, search, sortBy]);

  return (
    <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8">
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 font-body-sm text-body-sm text-on-surface-variant">
        <Link className="hover:text-primary transition-colors" to="/">Home</Link>
        <span>/</span>
        <a className="hover:text-primary transition-colors" href={getUserDashboardUrl('overview')}>User Dashboard</a>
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
                  {items.length} Saved {items.length === 1 ? 'Item' : 'Items'}
                </span>
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant mt-1.5">
                Keep the products you love close until you&apos;re ready to make them yours.
              </p>
            </div>
            <Link className="inline-flex items-center gap-2 font-label-lg text-label-lg text-primary hover:text-on-primary-fixed-variant transition-colors whitespace-nowrap" to="/shop">
              <span>Continue Shopping</span>
              <Icon name="arrow_forward" className="text-[18px]" />
            </Link>
          </div>

          <div className="pt-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]" />
              <input
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-surface-container-lowest border border-outline-variant font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-colors"
                placeholder="Search saved products..."
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="font-label-lg text-label-lg text-on-surface-variant whitespace-nowrap" htmlFor="wishlist-sort">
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

        {visibleItems.length === 0 ? (
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-10 text-center flex flex-col items-center gap-3">
            <Icon name="favorite_border" className="text-[36px] text-on-surface-variant" />
            <p className="font-headline-sm text-headline-sm text-on-surface">Your wishlist is empty</p>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Explore our photo frames, albums, and keepsakes to save your favourites.
            </p>
            <Link
              to="/shop"
              className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors"
            >
              Browse Shop
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {visibleItems.map((item) => {
              const originalIndex = items.findIndex((x) => x.id === item.id);
              return (
                <article
                  key={item.id}
                  className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 flex flex-col justify-between transition-all duration-200 hover:shadow-sm"
                >
                  <div>
                    <div className="relative rounded-lg overflow-hidden bg-surface-container-low aspect-[4/3] mb-4">
                      <Link to="/product-details">
                        <img
                          src={item.img}
                          alt={item.title}
                          className={`w-full h-full object-cover ${item.inStock ? '' : 'opacity-75'}`}
                        />
                      </Link>
                      <button
                        aria-label={`Remove ${item.title} from wishlist`}
                        title="Remove from wishlist"
                        onClick={() => handleRemove(item, originalIndex)}
                        className="absolute top-3 right-3 w-9 h-9 rounded-full bg-surface-container-lowest/90 backdrop-blur-sm border border-outline-variant flex items-center justify-center text-primary hover:bg-surface-container-lowest transition-colors cursor-pointer"
                        type="button"
                      >
                        <Icon name="favorite" className="text-[20px] material-symbols-filled" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                        {item.category}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full font-label-sm text-label-sm ${item.statusClass}`}>
                        {item.status}
                      </span>
                    </div>
                    <Link to="/product-details">
                      <h2 className="font-headline-sm text-headline-sm text-on-surface mb-1 hover:text-primary transition-colors">
                        {item.title}
                      </h2>
                    </Link>
                    <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2 mb-4">
                      {item.desc}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-outline-variant flex items-center justify-between gap-3">
                    <p className="font-title-md text-title-md text-on-surface">{item.price}</p>
                    <div className="flex items-center gap-2">
                      {item.actionType === 'customize' ? (
                        <button
                          className="px-3 py-2 rounded-lg bg-surface-container-lowest border border-primary-container text-primary font-label-lg text-label-lg hover:bg-primary-fixed transition-colors cursor-pointer"
                          type="button"
                          onClick={() => navigate('/product-customize')}
                        >
                          Customize &amp; Add
                        </button>
                      ) : (
                        <button
                          disabled={!item.inStock}
                          className={`px-3.5 py-2 rounded-lg font-label-lg text-label-lg transition-colors ${
                            item.inStock
                              ? 'bg-primary-container text-on-primary hover:bg-primary cursor-pointer'
                              : 'bg-surface-container-high text-on-surface-variant cursor-not-allowed opacity-70'
                          }`}
                          type="button"
                          onClick={() => {
                            addToCart(1);
                            navigate('/cart');
                          }}
                        >
                          Move to Cart
                        </button>
                      )}
                      <Link
                        aria-label={`View ${item.title}`}
                        className="w-9 h-9 rounded-full bg-primary-container text-on-primary flex items-center justify-center hover:bg-primary transition-colors shrink-0"
                        to="/product-details"
                      >
                        <Icon name="arrow_forward" className="text-[18px]" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 px-5 py-3 rounded-xl bg-[#3F2512] text-[#FBF8F3] shadow-lg border border-[#B88846]/40"
        >
          <span className="font-body-sm text-body-sm">
            <strong className="font-semibold">{toast.item.title}</strong> removed from wishlist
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
