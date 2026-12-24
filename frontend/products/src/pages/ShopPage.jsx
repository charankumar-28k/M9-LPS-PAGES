import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { OCCASION_FILTERS } from '../data/products';
import { useStore } from '../context/StoreContext';
import ProductGrid from '../components/ProductGrid';
import Icon from '../components/Icon';

function resolveCategoryParams(rawCat, categories) {
  if (!rawCat) return [];
  const validCats = (categories || []).filter((c) => c !== 'All');
  const tokens = String(rawCat)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const resolved = [];
  for (const token of tokens) {
    if (token.toLowerCase() === 'all') return [];
    const match = validCats.find((cat) => cat.toLowerCase() === token.toLowerCase());
    if (match && !resolved.includes(match)) {
      resolved.push(match);
    }
  }
  return resolved;
}

function resolveOccasionParam(rawOccasion) {
  if (!rawOccasion) return '';
  const key = String(rawOccasion).trim().toLowerCase();
  return OCCASION_FILTERS[key] ? key : '';
}

export default function ShopPage() {
  const { products, categories } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedCats, setSelectedCats] = useState(() =>
    resolveCategoryParams(searchParams.get('cat'), categories)
  );
  const [activeOccasion, setActiveOccasion] = useState(() =>
    resolveOccasionParam(searchParams.get('occasion'))
  );
  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const priceCeil = useMemo(() => {
    const maxP = Math.max(5500, ...products.map((p) => Number(p.price) || 0));
    return Math.ceil(maxP / 500) * 500;
  }, [products]);
  const [customMaxPrice, setCustomMaxPrice] = useState(null);
  const effectiveMaxPrice = customMaxPrice == null ? priceCeil : Math.min(customMaxPrice, priceCeil);
  const [sortBy, setSortBy] = useState('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const searchString = searchParams.toString();
  useEffect(() => {
    const params = new URLSearchParams(searchString);
    setSelectedCats(resolveCategoryParams(params.get('cat'), categories));
    setActiveOccasion(resolveOccasionParam(params.get('occasion')));
    setQuery(params.get('q') || '');
  }, [searchString, categories]);

  const syncUrlParams = (nextCats, nextQuery, nextOccasion) => {
    const next = new URLSearchParams();
    if (Array.isArray(nextCats) && nextCats.length > 0) {
      next.set('cat', nextCats.join(','));
    }
    if (nextQuery && nextQuery.trim()) next.set('q', nextQuery.trim());
    if (nextOccasion && OCCASION_FILTERS[nextOccasion]) next.set('occasion', nextOccasion);
    setSearchParams(next, { replace: true });
  };

  const handleToggleCategory = (cat) => {
    let nextCats;
    if (cat === 'All') {
      nextCats = [];
    } else {
      nextCats = selectedCats.includes(cat)
        ? selectedCats.filter((c) => c !== cat)
        : [...selectedCats, cat];
    }
    setSelectedCats(nextCats);
    syncUrlParams(nextCats, query, activeOccasion);
  };

  const handleQueryChange = (val) => {
    setQuery(val);
    syncUrlParams(selectedCats, val, activeOccasion);
  };

  const handleClearOccasion = () => {
    setActiveOccasion('');
    syncUrlParams(selectedCats, query, '');
  };

  const occasionConfig = activeOccasion ? OCCASION_FILTERS[activeOccasion] : null;

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const occasionIds = occasionConfig ? new Set(occasionConfig.ids) : null;
    let list = products.filter((p) => {
      if (
        occasionIds &&
        !occasionIds.has(p.id) &&
        !(p.sku && occasionIds.has(p.sku)) &&
        !(Array.isArray(p.occasionTags) && p.occasionTags.includes(activeOccasion))
      ) {
        return false;
      }
      if (selectedCats.length > 0 && !selectedCats.includes(p.cat)) return false;
      if (p.price != null && p.price > effectiveMaxPrice) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.desc.toLowerCase().includes(q) && !p.cat.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => (a.price ?? 999999) - (b.price ?? 999999));
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    } else if (sortBy === 'newest') {
      list = [...list].reverse();
    }
    return list;
  }, [products, selectedCats, occasionConfig, query, effectiveMaxPrice, sortBy]);

  const clearAll = () => {
    setSelectedCats([]);
    setActiveOccasion('');
    setQuery('');
    setCustomMaxPrice(null);
    setSortBy('featured');
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilter = selectedCats.length > 0 || effectiveMaxPrice < priceCeil || Boolean(occasionConfig);

  return (
    <main className="m9-shop-main max-w-[1440px] mx-auto w-full px-4 sm:px-6 lg:px-10 pt-6 pb-16">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-body-sm text-body-sm text-on-surface-variant mb-4 sm:mb-6">
        <Link className="hover:text-primary transition-colors duration-200" to="/">
          Home
        </Link>
        <span className="text-outline">/</span>
        <span className="text-on-surface font-medium">Shop</span>
      </nav>

      <section className="m9-shop-hero mb-4 sm:mb-8 md:mb-10">
        <h1 className="font-headline-lg text-headline-lg text-on-surface mb-1 sm:mb-2">
          Explore Our Complete Collection
        </h1>
        <p className="font-body-sm sm:font-body-lg text-body-sm sm:text-body-lg text-on-surface-variant max-w-2xl">
          Discover beautifully crafted photography products designed to preserve your favourite memories.
        </p>
      </section>

      <div className="sm:hidden mb-3 space-y-2">
        <div className="relative">
          <Icon
            name="search"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px]"
          />
          <input
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-outline-variant bg-white font-body-sm text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary-container focus:ring-primary-container"
            placeholder="Search albums, frames, calendars..."
            type="text"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
          />
        </div>

        <div className="m9-fk-bar">
          <label className="m9-fk-bar-btn" aria-label="Sort products mobile">
            <Icon name="swap_vert" className="text-[18px] text-[#3F2512]" />
            <select
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="m9-fk-select"
            >
              <option value="featured">Sort: Popular</option>
              <option value="newest">Sort: Newest</option>
              <option value="price-asc">Price: Low–High</option>
              <option value="price-desc">Price: High–Low</option>
            </select>
          </label>
          <button
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="m9-fk-bar-btn m9-fk-bar-divider"
            type="button"
            aria-expanded={mobileFiltersOpen}
          >
            <Icon name="tune" className="text-[18px] text-[#3F2512]" />
            <span>Filters</span>
            {hasActiveFilter && <span className="m9-fk-dot" aria-hidden="true" />}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
          <span className="font-body-sm text-[12px] text-on-surface-variant">
            {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'}
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {selectedCats.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleToggleCategory(cat)}
                className="inline-flex items-center gap-1 bg-[#F3E6D3] border border-[#B88846]/50 text-[#3F2512] font-label-sm text-[11px] px-2 py-0.5 rounded-full"
              >
                <span>{cat}</span>
                <span aria-hidden="true">×</span>
              </button>
            ))}
            {occasionConfig && (
              <button
                type="button"
                onClick={handleClearOccasion}
                className="inline-flex items-center gap-1 bg-[#F3E6D3] border border-[#B88846]/50 text-[#3F2512] font-label-sm text-[11px] px-2 py-0.5 rounded-full"
              >
                <span>{occasionConfig.label}</span>
                <span aria-hidden="true">×</span>
              </button>
            )}
            {query.trim() && (
              <button
                type="button"
                onClick={() => handleQueryChange('')}
                className="inline-flex items-center gap-1 bg-[#F3E6D3] border border-[#B88846]/50 text-[#3F2512] font-label-sm text-[11px] px-2 py-0.5 rounded-full"
              >
                <span>"{query.trim()}"</span>
                <span aria-hidden="true">×</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="hidden sm:flex lg:hidden mb-4 items-center justify-between">
        <button
          onClick={() => setMobileFiltersOpen((v) => !v)}
          className="inline-flex items-center gap-2 bg-surface-container-lowest border border-outline-variant text-on-surface font-label-lg text-label-lg px-4 py-2.5 rounded-lg"
          type="button"
        >
          <Icon name="tune" className="text-[20px]" />
          Filters
        </button>
        <span className="font-body-sm text-body-sm text-on-surface-variant">
          Showing {filteredProducts.length} products
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside
          className={`${
            mobileFiltersOpen ? 'block mb-4' : 'hidden'
          } lg:block lg:col-span-3 bg-surface-container-lowest border border-outline-variant rounded-xl p-5 lg:sticky lg:top-[84px] lg:self-start lg:max-h-[calc(100vh-104px)] lg:overflow-y-auto overscroll-contain`}
        >
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-outline-variant">
            <h2 className="font-headline-sm text-headline-sm text-on-surface">Filters</h2>
            <button
              onClick={clearAll}
              className="font-label-sm text-label-sm text-primary hover:underline"
              type="button"
            >
              Clear All
            </button>
          </div>

          <div className="space-y-5">
            <div className="border-b border-outline-variant pb-4">
              <div className="w-full flex items-center justify-between font-title-md text-title-md text-on-surface mb-3">
                <span>Categories</span>
                <Icon name="expand_less" className="text-[20px] text-on-surface-variant" />
              </div>
              <div className="space-y-2.5">
                {categories.map((cat) => {
                  const checked = cat === 'All' ? selectedCats.length === 0 : selectedCats.includes(cat);
                  return (
                    <label key={cat} className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        className="rounded border-outline-variant text-primary-container focus:ring-primary-container"
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleToggleCategory(cat)}
                      />
                      <span
                        className={`font-body-md text-body-md ${
                          checked ? 'text-on-surface font-medium' : 'text-on-surface-variant'
                        }`}
                      >
                        {cat === 'All' ? 'All Products' : cat}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="border-b border-outline-variant pb-4">
              <div className="w-full flex items-center justify-between font-title-md text-title-md text-on-surface mb-3">
                <span>Price Range</span>
                <Icon name="expand_less" className="text-[20px] text-on-surface-variant" />
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between font-body-sm text-body-sm text-on-surface-variant">
                  <span>Up to</span>
                  <span className="font-semibold text-[#3F2512]">₹{effectiveMaxPrice.toLocaleString('en-IN')}</span>
                </div>
                <input
                  className="w-full h-1.5 bg-surface-container-high rounded-full appearance-none cursor-pointer"
                  max={priceCeil}
                  min={200}
                  step={50}
                  type="range"
                  value={effectiveMaxPrice}
                  onChange={(e) => setCustomMaxPrice(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="pb-2">
              <p className="font-body-sm text-[11px] text-on-surface-variant/80">
                {products.length} handcrafted albums, frames, calendars, Polaroids, and curated combos.
              </p>
            </div>
          </div>
        </aside>

        <section className="lg:col-span-9">
          <div className="hidden sm:block bg-surface-container-lowest border border-outline-variant rounded-xl p-4 mb-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Icon
                  name="search"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]"
                />
                <input
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-outline-variant bg-background font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary-container focus:ring-primary-container"
                  placeholder="Search within products..."
                  type="text"
                  value={query}
                  onChange={(e) => handleQueryChange(e.target.value)}
                />
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  Showing {filteredProducts.length} products
                </span>
                <select
                  aria-label="Sort products"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="rounded-lg border border-outline-variant bg-background font-body-sm text-body-sm text-on-surface py-2 pl-3 pr-8 focus:border-primary-container focus:ring-primary-container"
                >
                  <option value="featured">Sort by: Popularity</option>
                  <option value="newest">Newest First</option>
                  <option value="price-asc">Price – Low to High</option>
                  <option value="price-desc">Price – High to Low</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-outline-variant">
              <span className="font-body-sm text-body-sm text-on-surface-variant mr-1">Active:</span>
              {selectedCats.length === 0 ? (
                <span className="inline-flex items-center gap-1.5 bg-surface-container-low border border-outline-variant text-on-surface font-label-sm text-label-sm px-2.5 py-1 rounded-full">
                  All Products
                </span>
              ) : (
                selectedCats.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleToggleCategory(cat)}
                    className="inline-flex items-center gap-1.5 bg-[#F3E6D3] border border-[#B88846]/50 text-[#3F2512] font-label-sm text-label-sm px-2.5 py-1 rounded-full hover:bg-[#B88846] hover:text-white transition-colors"
                  >
                    <span>{cat}</span>
                    <span aria-hidden="true">×</span>
                  </button>
                ))
              )}
              {effectiveMaxPrice < priceCeil && (
                <button
                  type="button"
                  onClick={() => setCustomMaxPrice(null)}
                  className="inline-flex items-center gap-1.5 bg-[#F3E6D3] border border-[#B88846]/50 text-[#3F2512] font-label-sm text-label-sm px-2.5 py-1 rounded-full hover:bg-[#B88846] hover:text-white transition-colors"
                >
                  <span>Up to ₹{effectiveMaxPrice.toLocaleString('en-IN')}</span>
                  <span aria-hidden="true">×</span>
                </button>
              )}
              {occasionConfig && (
                <button
                  type="button"
                  onClick={handleClearOccasion}
                  className="inline-flex items-center gap-1.5 bg-[#F3E6D3] border border-[#B88846]/50 text-[#3F2512] font-label-sm text-label-sm px-2.5 py-1 rounded-full hover:bg-[#B88846] hover:text-white transition-colors"
                >
                  <span>Occasion: {occasionConfig.label}</span>
                  <span aria-hidden="true">×</span>
                </button>
              )}
              {query.trim() && (
                <button
                  type="button"
                  onClick={() => handleQueryChange('')}
                  className="inline-flex items-center gap-1.5 bg-[#F3E6D3] border border-[#B88846]/50 text-[#3F2512] font-label-sm text-label-sm px-2.5 py-1 rounded-full hover:bg-[#B88846] hover:text-white transition-colors"
                >
                  <span>Search: {query.trim()}</span>
                  <span aria-hidden="true">×</span>
                </button>
              )}
            </div>
          </div>

          <div className="m9-chips">
            {categories.map((cat) => {
              const isSelected = cat === 'All' ? selectedCats.length === 0 : selectedCats.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  className={isSelected ? 'on' : ''}
                  onClick={() => handleToggleCategory(cat)}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <ProductGrid
            products={filteredProducts}
            className="m9-product-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
          />

          {filteredProducts.length === 0 && (
            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-10 text-center mt-4">
              <p className="font-title-md text-title-md text-on-surface mb-2">
                No matching products found
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="px-5 py-2.5 rounded-lg bg-[#B88846] text-white font-label-lg text-label-lg"
              >
                Reset Filters
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
