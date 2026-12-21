import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { computeConfiguredUnitPrice, useStore } from '../context/StoreContext';
import { formatPrice, isFrameRelatedProduct } from '../data/products';
import { isCustomerAuthenticated, redirectToLogin } from '../utils/dashboardUrl';
import Icon from '../components/Icon';

function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return 'Ready';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ProductCustomizePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editingCartItemKey = searchParams.get('cartItemKey') || '';
  const {
    selectedProduct,
    cartItems,
    addToCart,
    updateCartItemConfig,
    startBuyNow,
    uploadedPhotos,
    addUploadedPhotos,
    removeUploadedPhoto,
    clearUploadedPhotos,
    customization,
    updateCustomization,
  } = useStore();

  const editingCartItem = editingCartItemKey
    ? cartItems.find((it) => it.key === editingCartItemKey) || null
    : null;

  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (activePhotoIdx >= uploadedPhotos.length) {
      setActivePhotoIdx(Math.max(0, uploadedPhotos.length - 1));
    }
  }, [uploadedPhotos.length, activePhotoIdx]);

  const processSelectedFiles = async (files) => {
    if (!files || files.length === 0) return;
    const prevLength = uploadedPhotos.length;
    setIsUploading(true);
    try {
      const added = await addUploadedPhotos(files);
      if (added.length > 0) {
        setActivePhotoIdx(prevLength);
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const files = e.target.files;
    await processSelectedFiles(files);
    e.target.value = '';
  };

  useEffect(() => {
    const blockDragDrop = (e) => {
      e.preventDefault();
      if (e.dataTransfer) {
        e.dataTransfer.dropEffect = 'none';
      }
    };
    const blockDragStart = (e) => {
      if (e.target && e.target.tagName === 'IMG') {
        e.preventDefault();
      }
    };
    window.addEventListener('dragenter', blockDragDrop, true);
    window.addEventListener('dragover', blockDragDrop, true);
    window.addEventListener('drop', blockDragDrop, true);
    window.addEventListener('dragstart', blockDragStart, true);
    return () => {
      window.removeEventListener('dragenter', blockDragDrop, true);
      window.removeEventListener('dragover', blockDragDrop, true);
      window.removeEventListener('drop', blockDragDrop, true);
      window.removeEventListener('dragstart', blockDragStart, true);
    };
  }, []);

  const activePhoto = uploadedPhotos[activePhotoIdx] || uploadedPhotos[0] || null;
  const hasUploadedPhotos = uploadedPhotos.length > 0;
  const isFrameProduct = isFrameRelatedProduct(selectedProduct);
  const previewSrc =
    activePhoto?.dataUrl ||
    selectedProduct?.img ||
    './images/hq-product-03-12-x-18-wooden-photo-frame.jpg';
  const configuredUnitPrice = computeConfiguredUnitPrice(selectedProduct, customization);

  const buildCustomPayload = () => ({
    product: selectedProduct,
    customization,
    engraving: customization.engraving,
    uploadedPhotos,
    unitPrice: configuredUnitPrice,
  });

  return (
    <main
      onDragEnter={(e) => e.preventDefault()}
      onDragOver={(e) => {
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'none';
      }}
      onDrop={(e) => e.preventDefault()}
      className="max-w-[1440px] mx-auto w-full px-4 sm:px-6 lg:px-10 py-8"
    >
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-2 font-body-sm text-body-sm text-on-surface-variant"
      >
        <Link className="hover:text-primary" to="/">
          Home
        </Link>
        <span>/</span>
        <Link className="hover:text-primary" to="/product-details">
          {selectedProduct?.name || 'Personalized Photo Frame'}
        </Link>
        <span>/</span>
        <span className="text-[#1E1712] font-medium">Customize</span>
      </nav>

      <div className="mb-8 pb-6 border-b border-[#E8DAC7] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-label-sm text-label-sm uppercase text-[#B88846]">
            Keepsake Studio
          </span>
          <h1 className="font-headline-lg text-headline-lg text-[#1E1712] mt-1">
            Customize {selectedProduct?.name || 'Personalized Photo Frame'}
          </h1>
          <p className="font-body-md text-body-md text-[#6B4B2E] mt-1">
            {isFrameProduct
              ? 'Upload your photographs, choose materials and templates, and preview your bespoke frame.'
              : 'Upload your photographs and choose materials, finishes, and configuration details for your order.'}
          </p>
        </div>
        <Link
          className="inline-flex items-center gap-1.5 font-label-lg text-label-lg text-primary hover:underline"
          to={editingCartItem ? '/cart' : '/product-details'}
        >
          <Icon name="arrow_back" className="text-[18px]" />
          <span>{editingCartItem ? 'Back to Cart' : 'Back to Product'}</span>
        </Link>
      </div>

      <div className={isFrameProduct ? 'grid grid-cols-1 lg:grid-cols-12 gap-8 items-start' : 'w-full'}>
        {isFrameProduct && (
          <section className="lg:col-span-6 bg-white border border-[#E8DAC7] rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-headline-sm text-headline-sm text-[#1E1712]">
                Live Keepsake Proof
              </h2>
              <span className="px-3 py-1 rounded-full bg-[#F3E6D3] text-[#3F2512] font-label-sm text-label-sm">
                {customization.template}
              </span>
            </div>

            <div className="rounded-xl bg-[#F3E6D3]/50 border border-[#E8DAC7] p-6 sm:p-10 flex flex-col items-center justify-center">
              <div className="w-full max-w-md bg-white p-4 sm:p-6 rounded-lg border-4 border-[#3F2512]/80 shadow-md">
                <div className="aspect-[4/3] overflow-hidden rounded border border-[#E8DAC7] bg-surface-container-low">
                  <img
                    src={previewSrc}
                    alt={activePhoto?.name || selectedProduct?.name || 'Custom preview'}
                    draggable={false}
                    onDragStart={(e) => e.preventDefault()}
                    style={{ WebkitUserDrag: 'none', userSelect: 'none' }}
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="mt-2 text-center font-body-sm text-body-sm text-[#6B4B2E]">
                  {customization.size} • {customization.material} • {customization.finish}
                </p>
                {customization.engraving && (
                  <p className="mt-1 text-center font-body-sm text-body-sm text-[#3F2512] font-medium">
                    “{customization.engraving}”
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <p className="font-body-sm text-body-sm text-[#6B4B2E]">
                {uploadedPhotos.length > 0
                  ? `Showing ${activePhoto?.name || 'uploaded photo'} (${activePhotoIdx + 1} of ${uploadedPhotos.length})`
                  : 'No photo uploaded yet — default sample shown in frame.'}
              </p>
              <label className="cursor-pointer inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#B88846] text-white font-label-md text-label-md hover:bg-[#3F2512] transition-colors shrink-0">
                <Icon name="cloud_upload" className="text-[18px]" />
                <span>{isUploading ? 'Uploading…' : 'Upload Photos'}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            </div>
          </section>
        )}

        <section
          className={`${
            isFrameProduct ? 'lg:col-span-6' : 'w-full'
          } bg-white border border-[#E8DAC7] rounded-xl p-6 sm:p-8 space-y-5`}
        >
          <div className="flex items-center justify-between pb-4 border-b border-[#E8DAC7]">
            <h2 className="font-headline-sm text-headline-sm text-[#1E1712]">
              Configuration Details
            </h2>
            <span className="font-headline-md text-headline-md text-[#3F2512]">
              {selectedProduct?.price ? formatPrice(configuredUnitPrice) : '₹1,299'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-label-lg text-label-lg text-[#1E1712] mb-1.5">
                Size / Format
              </label>
              <select
                className="w-full rounded-lg border border-[#E8DAC7] bg-[#FBF8F3] px-3.5 py-2.5 font-body-md text-body-md"
                value={customization.size}
                onChange={(e) => updateCustomization({ size: e.target.value })}
              >
                <option value="8 × 10 in">8 × 10 in</option>
                <option value="12 × 16 in">12 × 16 in</option>
                <option value="16 × 20 in">16 × 20 in</option>
              </select>
            </div>
            <div>
              <label className="block font-label-lg text-label-lg text-[#1E1712] mb-1.5">
                Material
              </label>
              <select
                className="w-full rounded-lg border border-[#E8DAC7] bg-[#FBF8F3] px-3.5 py-2.5 font-body-md text-body-md"
                value={customization.material}
                onChange={(e) => updateCustomization({ material: e.target.value })}
              >
                <option value="Solid Walnut">Solid Walnut</option>
                <option value="Honeyed Oak">Honeyed Oak</option>
                <option value="Espresso Teak">Espresso Teak</option>
                <option value="Oatmeal Belgian Linen">Oatmeal Belgian Linen</option>
              </select>
            </div>
            <div>
              <label className="block font-label-lg text-label-lg text-[#1E1712] mb-1.5">
                Finish
              </label>
              <select
                className="w-full rounded-lg border border-[#E8DAC7] bg-[#FBF8F3] px-3.5 py-2.5 font-body-md text-body-md"
                value={customization.finish}
                onChange={(e) => updateCustomization({ finish: e.target.value })}
              >
                <option value="Satin Matte">Satin Matte</option>
                <option value="Natural Oil">Natural Oil</option>
                <option value="Gold Foil Monogram">Gold Foil Monogram</option>
              </select>
            </div>
            <div>
              <label className="block font-label-lg text-label-lg text-[#1E1712] mb-1.5">
                Design Template
              </label>
              <select
                className="w-full rounded-lg border border-[#E8DAC7] bg-[#FBF8F3] px-3.5 py-2.5 font-body-md text-body-md"
                value={customization.template}
                onChange={(e) => updateCustomization({ template: e.target.value })}
              >
                <option value="Timeless Editorial">Timeless Editorial</option>
                <option value="Classic Gallery Mat">Classic Gallery Mat</option>
                <option value="Minimalist Ivory Spread">Minimalist Ivory Spread</option>
                <option value="Gold Foil Heirloom">Gold Foil Heirloom</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-label-lg text-label-lg text-[#1E1712] mb-1.5">
              Custom Engraving / Cover Caption
            </label>
            <input
              type="text"
              placeholder="e.g., Forever & Always • Oct 2026"
              className="w-full rounded-lg border border-[#E8DAC7] bg-[#FBF8F3] px-4 py-2.5 font-body-md text-body-md"
              value={customization.engraving}
              onChange={(e) => updateCustomization({ engraving: e.target.value })}
            />
          </div>

          <div>
            <label className="block font-label-lg text-label-lg text-[#1E1712] mb-1.5">
              Designer Notes <span className="text-[#6B4B2E] font-normal">(Optional)</span>
            </label>
            <textarea
              rows="3"
              placeholder="Any specific cropping, sequencing, or warm tone preferences..."
              className="w-full rounded-lg border border-[#E8DAC7] bg-[#FBF8F3] px-4 py-2.5 font-body-md text-body-md"
              value={customization.designerNotes}
              onChange={(e) => updateCustomization({ designerNotes: e.target.value })}
            />
          </div>

          <div className="pt-4 border-t border-[#E8DAC7] space-y-3">
            {!hasUploadedPhotos && !editingCartItem && (
              <div
                role="alert"
                className="rounded-lg bg-error-container/50 border border-error/20 px-4 py-3 flex items-center gap-2.5 font-body-sm text-body-sm text-on-error-container"
              >
                <Icon name="warning" className="text-[18px] text-error shrink-0" />
                <span>
                  <strong className="font-semibold">No photos uploaded yet</strong> — Upload at least one photograph below to enable Buy Now.
                </span>
              </div>
            )}

            {editingCartItem ? (
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  className="flex-1 py-3 px-5 rounded-lg bg-[#B88846] text-white font-label-lg text-label-lg hover:bg-[#3F2512] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  onClick={() => {
                    updateCartItemConfig(editingCartItem.key, {
                      customization,
                      uploadedPhotos,
                      unitPrice: configuredUnitPrice,
                    });
                    navigate('/cart');
                  }}
                >
                  <Icon name="check_circle" className="text-[18px]" />
                  <span>Save Cart Item Configuration</span>
                </button>
                <button
                  type="button"
                  className="py-3 px-5 rounded-lg border border-[#E8DAC7] text-[#3F2512] font-label-lg text-label-lg hover:border-[#3F2512] transition-colors cursor-pointer"
                  onClick={() => navigate('/cart')}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  disabled={!hasUploadedPhotos}
                  aria-disabled={!hasUploadedPhotos}
                  className={`flex-1 py-3 px-5 rounded-lg border font-label-lg text-label-lg transition-colors inline-flex items-center justify-center gap-2 ${
                    hasUploadedPhotos
                      ? 'border-[#3F2512] text-[#3F2512] hover:bg-[#3F2512] hover:text-white cursor-pointer'
                      : 'border-[#E8DAC7] bg-surface-container text-on-surface-variant opacity-60 cursor-not-allowed'
                  }`}
                  onClick={() => {
                    if (!hasUploadedPhotos) return;
                    if (!isCustomerAuthenticated()) {
                      redirectToLogin('/product-customize');
                      return;
                    }
                    startBuyNow(1, buildCustomPayload());
                    navigate('/checkout?mode=buy-now');
                  }}
                >
                  <Icon name="shopping_bag" className="text-[18px]" />
                  <span>Buy Now</span>
                </button>
                <button
                  type="button"
                  className="flex-1 py-3 px-5 rounded-lg bg-[#B88846] text-white font-label-lg text-label-lg hover:bg-[#3F2512] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  onClick={() => {
                    if (!isCustomerAuthenticated()) {
                      redirectToLogin('/product-customize');
                      return;
                    }
                    addToCart(1, buildCustomPayload());
                    navigate('/cart');
                  }}
                >
                  <Icon name="shopping_cart" className="text-[18px]" />
                  <span>Add to Cart</span>
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      <section className="mt-8 rounded-xl border border-dashed border-[#B88846] bg-[#FBF8F3] p-5 sm:p-6 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="font-headline-sm text-headline-sm text-[#1E1712]">
              Uploaded Photographs ({uploadedPhotos.length})
            </h2>
            <p className="font-body-sm text-body-sm text-[#6B4B2E] mt-0.5">
              Upload JPG/PNG images from your device. Your uploaded photos are shown below and sent in a ZIP file with your order to the Product Manager.
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            {uploadedPhotos.length > 0 && (
              <button
                type="button"
                onClick={() => clearUploadedPhotos()}
                className="px-3.5 py-2.5 rounded-lg border border-[#E8DAC7] bg-white text-[#6B4B2E] font-label-md text-label-md hover:border-[#3F2512] hover:text-[#3F2512] transition-colors"
              >
                Clear All
              </button>
            )}
            <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#B88846] text-white font-label-lg text-label-lg hover:bg-[#3F2512] transition-colors">
              <Icon name="cloud_upload" className="text-[18px]" />
              <span>{isUploading ? 'Uploading…' : 'Upload Photos'}</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {uploadedPhotos.length === 0 ? (
          <p className="text-center py-8 rounded-xl bg-white border border-[#E8DAC7] font-body-sm text-body-sm text-[#6B4B2E]">
            No photos uploaded yet. Click &quot;Upload Photos&quot; above to select images from your device.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {uploadedPhotos.map((photo, idx) => {
              const isActive = idx === activePhotoIdx;
              return (
                <article
                  key={photo.id}
                  className={`group bg-[#FFFFFF] rounded-xl p-3.5 flex flex-col justify-between transition-all duration-200 border ${
                    isActive
                      ? 'border-[#B88846] ring-1 ring-[#B88846]/30 shadow-sm'
                      : 'border-[#E8DAC7] hover:border-[#B88846] hover:ambient-shadow'
                  }`}
                >
                  <div>
                    <div className="relative rounded-lg overflow-hidden bg-surface-container-low mb-3 aspect-[4/3]">
                      <button
                        type="button"
                        onClick={() => setActivePhotoIdx(idx)}
                        className="block w-full h-full"
                        title={`Preview ${photo.name}`}
                      >
                        <img
                          src={photo.dataUrl}
                          alt={photo.name}
                          draggable={false}
                          onDragStart={(e) => e.preventDefault()}
                          style={{ WebkitUserDrag: 'none', userSelect: 'none' }}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </button>
                      <span className="absolute top-2.5 right-2.5 bg-[#B88846] text-white font-label-sm text-label-sm px-2.5 py-0.5 rounded-full pointer-events-none">
                        {isActive ? 'ACTIVE' : `PHOTO #${idx + 1}`}
                      </span>
                      <button
                        type="button"
                        aria-label={`Remove ${photo.name}`}
                        onClick={() => removeUploadedPhoto(photo.id)}
                        className="absolute top-2.5 left-2.5 w-8 h-8 rounded-full bg-white/90 border border-[#E8DAC7]/60 flex items-center justify-center text-[#3F2512] hover:bg-red-50 hover:text-red-600 transition-colors"
                        title="Remove photo"
                      >
                        <Icon name="close" className="text-[17px]" />
                      </button>
                    </div>

                    <h3
                      className={`font-title-md text-title-md tracking-[-0.01em] leading-[1.35] mb-1 line-clamp-1 ${
                        isActive ? 'text-[#B88846]' : 'text-[#1E1712] group-hover:text-primary'
                      }`}
                    >
                      {photo.name}
                    </h3>
                    <p className="font-body-sm text-body-sm text-[#6B4B2E] line-clamp-2 mb-3">
                      {selectedProduct?.name || 'Keepsake Print'} · {customization.size}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2.5 border-t border-[#E8DAC7]/50">
                    <span className="font-primaryFont text-sm font-bold tracking-[-0.015em] text-[#3F2512] tabular-nums">
                      {formatFileSize(photo.size)}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
