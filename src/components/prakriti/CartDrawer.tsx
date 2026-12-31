import React, { useState } from 'react';
import { X, Plus, Minus, Trash2, CheckCircle2 } from 'lucide-react';
import { PRODUCTS, ProductItem, ProductVariant } from '../../data/prakritiCatalog';
import { usePersistentState } from '../../utils/storageAndCache';
import { CachedImage } from './CachedImage';

export interface CartEntry {
  key: string;
  product: ProductItem;
  variant: ProductVariant;
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  entries: CartEntry[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
  onClearCart: () => void;
}

const FREE_SHIPPING_THRESHOLD = 999;

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  entries,
  onClose,
  onUpdateQty,
  onRemove,
  onClearCart,
}) => {
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [customerName, setCustomerName] = usePersistentState('draft_name', '');
  const [phone, setPhone] = usePersistentState('draft_phone', '');
  const [address, setAddress] = usePersistentState('draft_address', '');
  const [orderRef, setOrderRef] = useState('');

  if (!open) return null;

  const subtotal = entries.reduce((sum, e) => sum + e.variant.priceInr * e.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 75;
  const total = subtotal + shipping;
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const handleClose = () => {
    if (step === 'confirmed') {
      setStep('bag');
    }
    onClose();
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `PS-${new Date().getFullYear()}-${String(1040 + Math.floor(Math.random() * 890))}`;
    setOrderRef(id);
    setStep('confirmed');
    onClearCart();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1E2F15]/45"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      onClick={handleClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-[#FBF7EE] border-l border-[#E2D5BE] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E2D5BE] px-4 sm:px-6 py-3.5 sm:py-4">
          <div>
            <p className="font-editorial text-[1.35rem] leading-none font-semibold text-[#263A1B]">
              {step === 'bag'
                ? 'Your Pantry Bag'
                : step === 'checkout'
                ? 'Delivery Details'
                : 'Order Preview Confirmed'}
            </p>
            <p className="mt-1 font-numeric text-[11px] text-[#6E685B] tabular-nums">
              {entries.reduce((s, e) => s + e.quantity, 0)} items · Saved locally
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close bag"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E2D5BE] bg-[#F3EAD7] text-[#263A1B] hover:bg-[#EAE0C8] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5">
          {step === 'confirmed' ? (
            <div className="py-10 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-[#263A1B] mb-3" aria-hidden="true" />
              <p className="font-numeric text-[11px] tracking-widest text-[#6E4F33] mb-1.5">
                {orderRef}
              </p>
              <h3 className="font-editorial text-[1.7rem] text-[#263A1B] mb-2.5">
                Thank you, {customerName || 'Guest'}
              </h3>
              <p className="text-[14px] leading-[1.6] text-[#454740] max-w-xs mx-auto mb-6">
                Your Prakriti Spices storefront preview request has been saved locally. No payment was processed.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="rounded-full bg-[#263A1B] px-6 py-2.5 text-[13.5px] font-medium text-[#FBF7EE] hover:bg-[#324A24] cursor-pointer"
              >
                Continue Exploring
              </button>
            </div>
          ) : step === 'checkout' ? (
            <form id="prakriti-checkout-form" onSubmit={handleConfirm} className="space-y-3.5">
              <p className="text-[13px] leading-[1.5] text-[#5B5B53] border-b border-[#E2D5BE] pb-3">
                Preview checkout — your details stay saved on this device. No real charge occurs.
              </p>
              <div>
                <label className="block text-[12px] font-medium text-[#263A1B] mb-1">
                  Full name
                </label>
                <input
                  required
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ananya Menon"
                  className="w-full rounded-xl border border-[#D8C9AE] bg-white px-3.5 py-2.5 text-[14px] text-[#232A1C] focus:border-[#263A1B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#263A1B] mb-1">
                  Phone number
                </label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98470 00000"
                  className="w-full rounded-xl border border-[#D8C9AE] bg-white px-3.5 py-2.5 text-[14px] font-numeric text-[#232A1C] focus:border-[#263A1B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#263A1B] mb-1">
                  Delivery address &amp; PIN code
                </label>
                <textarea
                  required
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House / Street, City, Kerala, PIN"
                  className="w-full rounded-xl border border-[#D8C9AE] bg-white px-3.5 py-2.5 text-[14px] text-[#232A1C] focus:border-[#263A1B] focus:outline-none"
                />
              </div>
            </form>
          ) : entries.length === 0 ? (
            <div className="py-14 text-center">
              <p className="font-editorial text-[1.45rem] text-[#263A1B] mb-1.5">
                Your bag is currently empty
              </p>
              <p className="text-[13.5px] text-[#6E685B]">
                Explore Kerala turmeric, rare black turmeric, masalas, and herbal infusions.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#E2D5BE] bg-[#F3EAD7]/70 px-3.5 py-2.5 text-[12.5px] text-[#454740]">
                {remaining > 0 ? (
                  <span>
                    Add <strong className="font-numeric text-[#263A1B]">₹{remaining}</strong> more for free pan-India delivery.
                  </span>
                ) : (
                  <span className="text-[#263A1B] font-medium">
                    Free delivery unlocked for this order.
                  </span>
                )}
              </div>

              <ul className="divide-y divide-[#E2D5BE]">
                {entries.map((entry) => {
                  const liveProduct = PRODUCTS.find((p) => p.id === entry.product.id) ?? entry.product;
                  return (
                  <li key={entry.key} className="flex gap-3 py-3.5">
                    <div className="h-16 w-16 sm:h-20 sm:w-20 overflow-hidden rounded-xl border border-[#E2D5BE] shrink-0 bg-[#F3EAD7]">
                      <CachedImage
                        src={liveProduct.image}
                        alt={liveProduct.imageAlt}
                        sizes="80px"
                        className="h-full w-full object-cover object-center"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-numeric text-[10px] tracking-wider text-[#6E4F33]">
                        {entry.product.collectionLabel}
                      </p>
                      <p className="font-editorial text-[1.08rem] leading-[1.2] font-semibold text-[#263A1B] truncate">
                        {entry.product.name}
                      </p>
                      <p className="text-[11.5px] text-[#6E685B]">{entry.variant.label}</p>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center rounded-full border border-[#D8C9AE] bg-[#F5EFE0]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(entry.key, -1)}
                            aria-label="Decrease quantity"
                            className="p-1.5 px-2 text-[#232A1C] hover:bg-[#EAE0C8] rounded-l-full cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-6 text-center font-numeric text-[12px] tabular-nums">
                            {entry.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(entry.key, 1)}
                            aria-label="Increase quantity"
                            className="p-1.5 px-2 text-[#232A1C] hover:bg-[#EAE0C8] rounded-r-full cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <span className="font-numeric text-[13.5px] font-medium text-[#263A1B] tabular-nums">
                            ₹{(entry.variant.priceInr * entry.quantity).toLocaleString('en-IN')}
                          </span>
                          <button
                            type="button"
                            onClick={() => onRemove(entry.key)}
                            aria-label="Remove item"
                            className="p-1 text-[#6E685B] hover:text-[#6A2C2E] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        {/* Footer Totals */}
        {step !== 'confirmed' && entries.length > 0 && (
          <div className="border-t border-[#E2D5BE] bg-[#F3EAD7]/75 px-4 sm:px-6 py-4">
            <dl className="space-y-1 text-[13px] mb-3.5">
              <div className="flex justify-between text-[#5B5B53]">
                <dt>Subtotal</dt>
                <dd className="font-numeric tabular-nums">₹{subtotal.toLocaleString('en-IN')}</dd>
              </div>
              <div className="flex justify-between text-[#5B5B53]">
                <dt>Delivery</dt>
                <dd className="font-numeric tabular-nums">{shipping === 0 ? 'Free' : `₹${shipping}`}</dd>
              </div>
              <div className="flex justify-between border-t border-[#D8C9AE] pt-2 text-[14.5px] font-semibold text-[#263A1B]">
                <dt>Total (preview)</dt>
                <dd className="font-numeric tabular-nums">₹{total.toLocaleString('en-IN')}</dd>
              </div>
            </dl>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full rounded-full bg-[#263A1B] px-6 py-3 text-[13.5px] font-medium text-[#FBF7EE] hover:bg-[#324A24] transition-colors cursor-pointer"
              >
                Proceed to Preview Checkout
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="rounded-full border border-[#D8C9AE] bg-[#FBF7EE] px-4 py-3 text-[13px] text-[#232A1C] hover:bg-[#F3EAD7] cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="prakriti-checkout-form"
                  className="flex-1 rounded-full bg-[#263A1B] px-5 py-3 text-[13.5px] font-medium text-[#FBF7EE] hover:bg-[#324A24] transition-colors cursor-pointer"
                >
                  Confirm Preview
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
