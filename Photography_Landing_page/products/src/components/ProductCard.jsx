import React from 'react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../data/products';
import { useStore } from '../context/StoreContext';
import { isCustomerAuthenticated, redirectToLogin } from '../utils/dashboardUrl';
import Icon from './Icon';

export default function ProductCard({ product, mobileVariant = '' }) {
  const { selectProduct, wishlistIds, toggleWishlist } = useStore();
  const isWishlisted = isCustomerAuthenticated() && wishlistIds.includes(product.id);
  const variantClass = mobileVariant ? `m9-fk-card m9-fk-${mobileVariant}` : '';

  return (
    <article
      className={`product-card group bg-[#FFFFFF] border border-[#E8DAC7] rounded-xl p-3.5 flex flex-col justify-between transition-all duration-200 hover:border-[#B88846] hover:ambient-shadow ${variantClass}`}
      data-cat={product.cat}
    >
      <div>
        <div className="m9-pc-media relative rounded-lg overflow-hidden bg-surface-container-low mb-3 aspect-[4/3]">
          <Link
            to="/product-details"
            onClick={() => selectProduct(product.id)}
            className="block w-full h-full"
          >
            <img
              src={product.img}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          </Link>
          <span className="m9-pc-cat absolute top-2.5 right-2.5 bg-[#B88846] text-white font-label-sm text-label-sm px-2.5 py-0.5 rounded-full pointer-events-none">
            {product.cat.toUpperCase()}
          </span>
          <button
            type="button"
            aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (!isCustomerAuthenticated()) {
                redirectToLogin();
                return;
              }
              toggleWishlist(product.id);
            }}
            className={`m9-pc-wish absolute top-2.5 left-2.5 w-8 h-8 rounded-full bg-white/90 border border-[#E8DAC7]/60 flex items-center justify-center transition-colors ${
              isWishlisted ? 'text-error' : 'text-primary'
            }`}
          >
            <Icon name="favorite" filled={isWishlisted} className="text-[18px]" />
          </button>
        </div>

        <Link to="/product-details" onClick={() => selectProduct(product.id)}>
          {mobileVariant ? (
            <p className="m9-fk-caption font-body-sm text-[#6B4B2E] line-clamp-1 mb-0.5">
              <strong className="font-semibold text-[#1E1712]">{product.name}</strong>{' '}
              <span>{product.desc}</span>
            </p>
          ) : (
            <h3 className="m9-pc-title font-title-md text-title-md text-[#1E1712] tracking-[-0.01em] leading-[1.35] mb-1 line-clamp-1 group-hover:text-primary transition-colors">
              {product.name}
            </h3>
          )}
        </Link>
        {!mobileVariant && (
          <p className="m9-pc-desc font-body-sm text-body-sm text-[#6B4B2E] line-clamp-2 mb-3">
            {product.desc}
          </p>
        )}
      </div>

      <div className="m9-pc-footer flex items-center justify-between pt-2.5 border-t border-[#E8DAC7]/50">
        <span className="m9-pc-price font-primaryFont text-[length:var(--fs-price-card)] font-bold tracking-[-0.015em] text-[#3F2512] tabular-nums">
          {formatPrice(product.price)}
        </span>
        {!mobileVariant && (
          <div className="flex items-center gap-2">
            <Link
              aria-label={`View ${product.name}`}
              to="/product-details"
              onClick={() => selectProduct(product.id)}
              className="m9-pc-cta w-9 h-9 rounded-full bg-[#B88846] border border-[#B88846] text-white flex items-center justify-center hover:bg-[#3F2512] hover:border-[#3F2512] hover:scale-105 transition-all duration-200"
            >
              <Icon name="arrow_forward" className="text-[18px]" />
            </Link>
          </div>
        )}
      </div>
    </article>
  );
}
