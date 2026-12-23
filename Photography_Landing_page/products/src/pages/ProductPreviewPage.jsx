import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { computeConfiguredUnitPrice, useStore } from '../context/StoreContext';
import { formatPrice, isFrameRelatedProduct } from '../data/products';
import { isCustomerAuthenticated, redirectToLogin } from '../utils/dashboardUrl';
import Icon from '../components/Icon';

export default function ProductPreviewPage() {
  const navigate = useNavigate();
  const { selectedProduct, addToCart, uploadedPhotos, customization } = useStore();
  const isFrameProduct = isFrameRelatedProduct(selectedProduct);
  const primaryPhoto =
    uploadedPhotos[0]?.dataUrl ||
    selectedProduct?.img ||
    './images/hq-product-03-12-x-18-wooden-photo-frame.jpg';
  const configuredUnitPrice = computeConfiguredUnitPrice(selectedProduct, customization);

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
        <Link className="hover:text-primary" to="/product-details">
          {selectedProduct?.name || 'Personalized Photo Frame'}
        </Link>
        <span>/</span>
        <span className="text-[#1E1712] font-medium">Product Preview</span>
      </nav>

      <div className="bg-white border border-[#E8DAC7] rounded-xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 bg-[#F3E6D3]/50 border border-[#E8DAC7] rounded-xl p-6 sm:p-10 flex flex-col items-center">
          <div
            className={`w-full max-w-lg bg-white rounded-lg ambient-shadow ${
              isFrameProduct
                ? 'p-5 sm:p-8 border-4 border-[#3F2512]'
                : 'p-4 border border-[#E8DAC7]'
            }`}
          >
            <div className="aspect-[4/3] overflow-hidden rounded border border-[#E8DAC7]">
              <img
                src={primaryPhoto}
                alt={selectedProduct?.name || 'Custom Product Proof'}
                className="w-full h-full object-cover"
              />
            </div>
            {customization.engraving && (
              <p className="mt-3 text-center font-body-md text-body-md text-[#3F2512] font-medium">
                “{customization.engraving}”
              </p>
            )}
          </div>
          {uploadedPhotos.length > 0 && (
            <div className="grid grid-cols-5 gap-2 mt-4 w-full max-w-lg">
              {uploadedPhotos.map((p) => (
                <div key={p.id} className="aspect-square rounded border border-[#E8DAC7] overflow-hidden bg-white">
                  <img src={p.dataUrl} alt={p.name} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          )}
          <span className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E8DAC7] font-label-sm text-label-sm text-[#3F2512]">
            <Icon name="verified" className="text-[16px] text-[#B88846] material-symbols-filled" />
            Digital Proof Preview • {uploadedPhotos.length > 0 ? `${uploadedPhotos.length} Uploaded Photo(s) Verified` : 'Print Resolution Verified'}
          </span>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div>
            <span className="font-label-sm text-label-sm uppercase text-[#B88846]">
              Digital Proof Summary
            </span>
            <h1 className="font-headline-lg text-headline-lg text-[#1E1712] mt-1">
              {selectedProduct?.name || 'Personalized Photo Frame'}
            </h1>
            <p className="font-headline-md text-headline-md text-[#3F2512] mt-2">
              {selectedProduct?.price ? formatPrice(configuredUnitPrice) : '₹1,299'}
            </p>
          </div>

          <dl className="space-y-3 bg-[#FBF8F3] border border-[#E8DAC7] rounded-xl p-5 font-body-sm text-body-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-[#6B4B2E]">Size / Format</dt>
              <dd className="text-[#1E1712] font-medium text-right">{customization.size}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#6B4B2E]">Material</dt>
              <dd className="text-[#1E1712] font-medium text-right">{customization.material}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#6B4B2E]">Finish</dt>
              <dd className="text-[#1E1712] font-medium text-right">{customization.finish}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#6B4B2E]">Design Template</dt>
              <dd className="text-[#1E1712] font-medium text-right">{customization.template}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#6B4B2E]">Uploaded Files</dt>
              <dd className="text-[#1E1712] font-medium text-right">
                {uploadedPhotos.length} Photo(s) Ready for ZIP
              </dd>
            </div>
          </dl>

          <div className="space-y-3">
            <button
              type="button"
              className="w-full py-3.5 px-6 rounded-lg bg-[#B88846] text-white font-label-lg text-label-lg hover:bg-[#3F2512] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              onClick={() => {
                if (!isCustomerAuthenticated()) {
                  redirectToLogin('/product-preview');
                  return;
                }
                addToCart(1, {
                  product: selectedProduct,
                  customization,
                  engraving: customization.engraving,
                  uploadedPhotos,
                  unitPrice: configuredUnitPrice,
                });
                navigate('/cart');
              }}
            >
              <Icon name="check_circle" className="text-[20px]" />
              <span>Approve Preview &amp; Add to Cart</span>
            </button>
            <Link
              className="w-full py-3 px-6 rounded-lg border border-[#E8DAC7] bg-white text-[#1E1712] font-label-lg text-label-lg hover:border-[#B88846] transition-colors inline-flex items-center justify-center gap-2"
              to="/product-customize"
            >
              <Icon name="edit" className="text-[18px]" />
              <span>Edit Customization</span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
