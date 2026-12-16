import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PRODUCTS } from '../data/products';
import ProductCard from '../components/ProductCard';
import Icon from '../components/Icon';

const RECENT_SEARCHES = ['Walnut Frame', 'Wedding Album', 'Desk Calendar'];
const POPULAR_SEARCHES = ['Polaroids', 'Combo', 'Signature Album', 'Wooden Frame'];

export default function SearchPage() {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS.slice(0, 12);
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.desc.toLowerCase().includes(q) ||
        p.cat.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 md:py-12">
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 font-body-sm text-body-sm text-on-surface-variant">
        <Link className="hover:text-primary transition-colors duration-200" to="/">
          Home
        </Link>
        <Icon name="chevron_right" className="text-outline text-[16px]" />
        <span className="text-on-surface font-medium">Search</span>
      </nav>

      <section className="mb-10">
        <div className="max-w-3xl">
          <h1 className="font-headline-lg text-headline-lg text-on-surface mb-2">
            Search Our Keepsakes
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mb-6">
            Find handcrafted frames, linen albums, desk calendars, and archival photo prints tailored to your favorite memories.
          </p>

          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex items-center bg-surface-container-lowest border border-outline-variant rounded-lg px-4 py-3 focus-within:border-primary-container transition-colors duration-200 shadow-sm"
          >
            <Icon name="search" className="text-on-surface-variant mr-3" />
            <input
              autoComplete="off"
              className="w-full bg-transparent border-0 focus:ring-0 focus:outline-none p-0 font-body-lg text-body-lg text-on-surface placeholder:text-on-surface-variant/70"
              placeholder="Search for frames, albums, calendars and photo prints…"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </form>

          <div className="mt-5 flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase mr-1">
                Recent Searches:
              </span>
              {RECENT_SEARCHES.map((term) => (
                <button
                  key={term}
                  onClick={() => setQuery(term)}
                  className="px-3 py-1.5 rounded-full bg-surface-container-lowest border border-outline-variant font-body-sm text-body-sm text-on-surface-variant hover:border-primary-container hover:text-primary transition-colors duration-200"
                  type="button"
                >
                  {term}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase mr-1">
                Popular Searches:
              </span>
              {POPULAR_SEARCHES.map((term) => (
                <button
                  key={term}
                  onClick={() => setQuery(term)}
                  className="px-3 py-1.5 rounded-full bg-secondary-fixed/50 border border-outline-variant/60 font-body-sm text-body-sm text-on-surface hover:border-primary-container hover:text-primary transition-colors duration-200"
                  type="button"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-headline-sm text-headline-sm text-on-surface">
            {query.trim() ? `Results for "${query}" (${results.length})` : 'Featured Keepsakes'}
          </h2>
          <Link className="font-label-lg text-label-lg text-primary hover:underline" to="/shop">
            Browse All 48 Products →
          </Link>
        </div>

        <div className="m9-product-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {results.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </main>
  );
}
