import React, { useEffect, useState } from 'react';
import { X, ShoppingBag, Heart } from 'lucide-react';
import { ProductItem, ProductVariant } from '../../data/prakritiCatalog';
import { CachedImage } from './CachedImage';

interface ProductDetailModalProps {
  product: ProductItem | null;
  isSaved: boolean;
  onToggleSave: (productId: string) => void;
  onClose: () => void;
  onAddToBag: (product: ProductItem, variant: ProductVariant) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isSaved,
  onToggleSave,
  onClose,
  onAddToBag,
}) => {
  const [selectedIdx, setSelectedIdx] = useState(0);

  useEffect(() => {
    setSelectedIdx(0);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;
  const variant = product.variants[selectedIdx] ?? product.variants[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1E2F15]/55 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`${product.name} details`}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border border-[#DDD6C7] bg-[#FBF7EE] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute right-3 top-3 sm:right-4 sm:top-4 z-10 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleSave(product.id)}
            aria-label={isSaved ? 'Remove from saved' : 'Save product'}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors cursor-pointer ${
              isSaved
                ? 'border-[#6A2C2E] bg-[#6A2C2E] text-[#FBF7EE]'
                : 'border-[#DDD6C7] bg-[#FBF7EE]/95 text-[#263A1B] hover:bg-[#F3EAD7]'
            }`}
          >
            <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DDD6C7] bg-[#FBF7EE]/95 text-[#263A1B] hover:bg-[#F3EAD7] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Image */}
          <div className="lg:col-span-5 bg-[#F3EAD7] flex flex-col">
            <div className="aspect-[16/11] sm:aspect-[4/3] lg:aspect-auto lg:flex-1 overflow-hidden">
              <CachedImage
                src={product.image}
                alt={product.imageAlt}
                className="h-full w-full object-cover object-center"
              />
            </div>
            <div className="border-t border-[#E2D5BE] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#6E685B]">
              <span className="font-numeric">{product.cultivationBasis}</span>
              <span className="italic font-editorial text-[13.5px] text-[#263A1B]">
                {product.botanicalName}
              </span>
            </div>
          </div>

          {/* Right Purchase & Spec Module */}
          <div className="lg:col-span-7 p-4 sm:p-7 lg:p-8">
            <p className="font-numeric text-[10.5px] tracking-[0.14em] text-[#6E4F33] mb-1 pr-20">
              {product.collectionLabel} · {product.availabilityNote}
            </p>
            <h2 className="font-editorial text-[1.7rem] sm:text-[2.1rem] leading-[1.12] font-semibold text-[#263A1B] pr-16">
              {product.name}
            </h2>
            <p className="mt-1 font-editorial italic text-[14.5px] text-[#6E685B]">
              {product.botanicalName}
            </p>
            <p className="mt-3 text-[13.5px] sm:text-[14.5px] leading-[1.55] text-[#3E4039]">
              {product.tagline}
            </p>

            {/* Variant Selector & Price */}
            <div className="mt-5 pt-4 border-t border-[#E2D5BE]">
              <div className="flex items-baseline justify-between gap-4 mb-2.5">
                <span className="font-numeric text-[11px] tracking-wider text-[#6E685B]">
                  Select net weight
                </span>
                <span className="font-numeric text-[1.35rem] font-medium text-[#263A1B] tabular-nums">
                  ₹{variant.priceInr.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {product.variants.map((v, idx) => {
                  const active = idx === selectedIdx;
                  return (
                    <button
                      key={v.label}
                      type="button"
                      onClick={() => setSelectedIdx(idx)}
                      className={`rounded-full px-4 py-2 text-[12.5px] font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'border-[#263A1B] bg-[#263A1B] text-[#FBF7EE]'
                          : 'border-[#D8C9AE] bg-[#F5EFE0] text-[#263A1B] hover:border-[#263A1B]'
                      }`}
                    >
                      {v.label} — ₹{v.priceInr}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  onAddToBag(product, variant);
                  onClose();
                }}
                className="mt-4 w-full rounded-full inline-flex items-center justify-center gap-2 bg-[#263A1B] px-6 py-3 text-[13.5px] font-medium text-[#FBF7EE] hover:bg-[#324A24] transition-colors cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span>Add to Bag · ₹{variant.priceInr.toLocaleString('en-IN')}</span>
              </button>
            </div>

            {/* Structured Product Details */}
            <dl className="mt-5 divide-y divide-[#E2D5BE] border-t border-b border-[#E2D5BE] text-[12.5px] sm:text-[13px]">
              <div className="py-2.5 grid grid-cols-12 gap-2.5">
                <dt className="col-span-4 font-medium text-[#263A1B]">Ingredients</dt>
                <dd className="col-span-8 text-[#454740] leading-[1.5]">
                  {product.ingredients.join(' · ')}
                </dd>
              </div>
              <div className="py-2.5 grid grid-cols-12 gap-2.5">
                <dt className="col-span-4 font-medium text-[#263A1B]">Origin</dt>
                <dd className="col-span-8 text-[#454740] leading-[1.5]">
                  {product.originAndSourcing}
                </dd>
              </div>
              <div className="py-2.5 grid grid-cols-12 gap-2.5">
                <dt className="col-span-4 font-medium text-[#263A1B]">Processing</dt>
                <dd className="col-span-8 text-[#454740] leading-[1.5]">
                  {product.processingDetails}
                </dd>
              </div>
              <div className="py-2.5 grid grid-cols-12 gap-2.5">
                <dt className="col-span-4 font-medium text-[#263A1B]">Usage</dt>
                <dd className="col-span-8 text-[#454740] leading-[1.5]">
                  {product.usage}
                </dd>
              </div>
              <div className="py-2.5 grid grid-cols-12 gap-2.5">
                <dt className="col-span-4 font-medium text-[#263A1B]">Storage</dt>
                <dd className="col-span-8 text-[#454740] leading-[1.5]">
                  {product.storage}
                </dd>
              </div>
              <div className="py-2.5 grid grid-cols-12 gap-2.5">
                <dt className="col-span-4 font-medium text-[#6A2C2E]">Notice</dt>
                <dd className="col-span-8 text-[#5B5B53] leading-[1.5]">
                  {product.regulatoryInfo}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
};
