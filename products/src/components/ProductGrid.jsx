import React, { useEffect, useState } from 'react';
import ProductCard from './ProductCard';

const MOBILE_QUERY = '(max-width: 639px)';

export default function ProductGrid({ products, className = '' }) {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(MOBILE_QUERY).matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia(MOBILE_QUERY);
    const update = () => setIsMobile(mql.matches);
    update();
    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', update);
      return () => mql.removeEventListener('change', update);
    }
    mql.addListener(update);
    return () => mql.removeListener(update);
  }, []);

  if (isMobile) {
    const leftProducts = [];
    const rightProducts = [];
    products.forEach((product, idx) => {
      if (idx % 2 === 0) {
        leftProducts.push(product);
      } else {
        rightProducts.push(product);
      }
    });

    return (
      <div className="m9-fk-masonry">
        <div className="m9-fk-col">
          {leftProducts.map((product, colIdx) => (
            <ProductCard
              key={product.id}
              product={product}
              mobileVariant={colIdx % 2 === 0 ? 'tall' : 'medium'}
            />
          ))}
        </div>
        <div className="m9-fk-col">
          {rightProducts.map((product, colIdx) => (
            <ProductCard
              key={product.id}
              product={product}
              mobileVariant={colIdx % 2 === 0 ? 'compact' : 'tall'}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
