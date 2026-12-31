import React, { useEffect, useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  MapPin,
  Navigation,
  Copy,
  Check,
  Package,
  Search,
  Loader2,
  ExternalLink,
  ShoppingBag,
  ChevronDown,
  ChevronUp,
  Smartphone,
} from 'lucide-react';
import { PRODUCTS, ProductItem, ProductVariant } from '../../data/prakritiCatalog';
import {
  DEFAULT_STORE_SETTINGS,
  LocationPin,
  ORDER_STATUS_STEPS,
  OrderRecord,
  OrderStatus,
  OrderTrackingRef,
  PublicTrackedOrder,
  SavedAddress,
  StoreSettings,
  buildSafeMapsUrl,
  collectDeviceTelemetry,
  createOrderRecord,
  formatShortTime,
  loadOrderRefs,
  loadSavedAddresses,
  requestCheckoutLocation,
  saveAddresses,
  saveOrderRef,
  submitOrderToServer,
  syncCartToServer,
  trackOrderById,
} from '../../utils/deviceTelemetry';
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
  liveProducts?: ProductItem[];
  storeSettings?: StoreSettings;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
  onClearCart: () => void;
}
const INDIAN_STATES = [
  'Kerala',
  'Tamil Nadu',
  'Karnataka',
  'Andhra Pradesh',
  'Telangana',
  'Maharashtra',
  'Goa',
  'Gujarat',
  'Delhi',
  'West Bengal',
  'Rajasthan',
  'Uttar Pradesh',
  'Other',
];

const EMPTY_FORM = {
  label: 'Home',
  fullName: '',
  phone: '',
  email: '',
  street: '',
  landmark: '',
  city: '',
  state: 'Kerala',
  pinCode: '',
  note: '',
};

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  entries,
  liveProducts = PRODUCTS,
  storeSettings = DEFAULT_STORE_SETTINGS,
  onClose,
  onUpdateQty,
  onRemove,
  onClearCart,
}) => {
  const freeShippingThreshold = storeSettings.freeShippingThreshold;
  const flatShippingInr = storeSettings.flatShippingInr;
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed' | 'track'>('bag');
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('new');
  const [form, setForm] = useState(EMPTY_FORM);
  const [locationPin, setLocationPin] = useState<LocationPin | null>(null);
  const [locLoading, setLocLoading] = useState(false);
  const [locError, setLocError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'upi_on_confirmation'>('cod');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [orderRefs, setOrderRefs] = useState<OrderTrackingRef[]>([]);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  const [trackInput, setTrackInput] = useState('');
  const [trackResult, setTrackResult] = useState<PublicTrackedOrder | null>(null);
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [showOrderDevice, setShowOrderDevice] = useState(false);

  useEffect(() => {
    if (!open) return;
    const loadedAddrs = loadSavedAddresses();
    setSavedAddresses(loadedAddrs);
    setOrderRefs(loadOrderRefs());
    if (loadedAddrs.length > 0 && selectedAddressId === 'new' && !form.fullName) {
      const first = loadedAddrs[0];
      setSelectedAddressId(first.id);
      applyAddressToForm(first);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!storeSettings.codEnabled && paymentMethod === 'cod' && storeSettings.upiEnabled) {
      setPaymentMethod('upi_on_confirmation');
    } else if (!storeSettings.upiEnabled && paymentMethod === 'upi_on_confirmation' && storeSettings.codEnabled) {
      setPaymentMethod('cod');
    }
  }, [storeSettings.codEnabled, storeSettings.upiEnabled, paymentMethod]);

  if (!open) return null;

  const subtotal = entries.reduce((sum, e) => sum + e.variant.priceInr * e.quantity, 0);
  const shipping =
    subtotal === 0 || subtotal >= freeShippingThreshold ? 0 : flatShippingInr;
  const total = subtotal + shipping;
  const remaining = Math.max(0, freeShippingThreshold - subtotal);
  const progressPct =
    freeShippingThreshold > 0
      ? Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100))
      : 100;
  const totalItems = entries.reduce((s, e) => s + e.quantity, 0);

  function applyAddressToForm(addr: SavedAddress) {
    setForm({
      label: addr.label || 'Home',
      fullName: addr.fullName,
      phone: addr.phone,
      email: addr.email || '',
      street: addr.street,
      landmark: addr.landmark || '',
      city: addr.city,
      state: addr.state || 'Kerala',
      pinCode: addr.pinCode,
      note: addr.note || '',
    });
    setLocationPin(addr.locationPin || null);
    setLocError(null);
  }

  const handleClose = () => {
    if (step === 'confirmed') setStep('bag');
    onClose();
  };

  const handleDetectLocation = async () => {
    setLocLoading(true);
    setLocError(null);
    try {
      const pin = await requestCheckoutLocation();
      setLocationPin(pin);
    } catch (err) {
      setLocError(err instanceof Error ? err.message : 'Unable to detect location.');
    } finally {
      setLocLoading(false);
    }
  };

  const handleDeleteAddress = (id: string) => {
    const next = savedAddresses.filter((a) => a.id !== id);
    setSavedAddresses(next);
    saveAddresses(next);
    if (selectedAddressId === id) {
      setSelectedAddressId('new');
      setForm(EMPTY_FORM);
      setLocationPin(null);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const phoneDigits = form.phone.replace(/\D/g, '').slice(-10);
    const pinClean = form.pinCode.replace(/\D/g, '');
    if (!form.fullName.trim()) {
      setSubmitError('Please enter your full name.');
      return;
    }
    if (phoneDigits.length !== 10) {
      setSubmitError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!form.street.trim() || !form.city.trim()) {
      setSubmitError('Please enter your house/street address and city.');
      return;
    }
    if (!/^\d{6}$/.test(pinClean)) {
      setSubmitError('Please enter a valid 6-digit PIN code.');
      return;
    }

    setSubmitting(true);
    const now = new Date().toISOString();
    const addrToSave: SavedAddress = {
      id: selectedAddressId === 'new' ? `ADDR-${Date.now().toString(36)}` : selectedAddressId,
      label: form.label.trim() || 'Home',
      fullName: form.fullName.trim(),
      phone: phoneDigits,
      email: form.email.trim() || undefined,
      street: form.street.trim(),
      landmark: form.landmark.trim() || undefined,
      city: form.city.trim(),
      state: form.state.trim() || 'Kerala',
      pinCode: pinClean,
      note: form.note.trim() || undefined,
      locationPin,
      updatedAt: now,
    };

    const existingIdx = savedAddresses.findIndex((a) => a.id === addrToSave.id);
    const nextAddrs =
      existingIdx >= 0
        ? savedAddresses.map((a) => (a.id === addrToSave.id ? addrToSave : a))
        : [addrToSave, ...savedAddresses];
    setSavedAddresses(nextAddrs);
    saveAddresses(nextAddrs);
    setSelectedAddressId(addrToSave.id);

    const itemSnapshots = entries.map((entry) => {
      const liveProduct = liveProducts.find((p) => p.id === entry.product.id) ?? entry.product;
      return {
        id: entry.product.id,
        name: liveProduct.name,
        variantLabel: entry.variant.label,
        priceInr: entry.variant.priceInr,
        quantity: entry.quantity,
        image: liveProduct.image,
      };
    });

    try {
      const telemetry = await collectDeviceTelemetry('/checkout/');
      const serverResp = await submitOrderToServer({
        items: itemSnapshots,
        address: addrToSave,
        paymentMethod,
        telemetry,
      });

      let finalOrder: OrderRecord;
      if (serverResp.ok && serverResp.order) {
        finalOrder = serverResp.order;
        setOrderRefs(
          saveOrderRef({
            orderId: finalOrder.orderId,
            createdAt: finalOrder.createdAt,
            status: finalOrder.status,
            totalInr: finalOrder.totalInr,
            itemCount: finalOrder.items.reduce((s, i) => s + i.quantity, 0),
            city: finalOrder.address.city,
          })
        );
      } else {
        finalOrder = createOrderRecord({
          items: itemSnapshots,
          address: addrToSave,
          paymentMethod,
          subtotalInr: subtotal,
          shippingInr: shipping,
          totalInr: total,
          telemetry,
        });
        setOrderRefs(loadOrderRefs());
      }

      setConfirmedOrder(finalOrder);
      setShowOrderDevice(false);
      setStep('confirmed');
      void syncCartToServer({
        stage: 'checked_out',
        items: itemSnapshots.map((i) => ({
          id: i.id,
          variantLabel: i.variantLabel,
          quantity: i.quantity,
        })),
        city: addrToSave.city,
        state: addrToSave.state,
        orderId: finalOrder.orderId,
      });
      onClearCart();
    } catch {
      setSubmitError('Could not complete your order request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookupOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackError(null);
    setTrackResult(null);
    const id = trackInput.trim().toUpperCase();
    if (!id) return;

    setTrackLoading(true);
    const res = await trackOrderById(id);
    setTrackLoading(false);
    if (res.ok && res.order) {
      setTrackResult(res.order);
      return;
    }

    setTrackError(res.error || 'No order found with that tracking ID.');
  };

  const copyTrackingId = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      setCopiedId(true);
      globalThis.setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // Clipboard optional
    }
  };

  const renderTimeline = (status: OrderStatus, history: { status: OrderStatus; at: string }[]) => {
    if (status === 'cancelled') {
      return (
        <div className="my-4 rounded-lg border border-[#6A2C2E]/30 bg-[#F4DFDF]/70 px-3.5 py-2.5 text-[12.5px] text-[#6A2C2E]">
          This order has been marked as <strong>Cancelled</strong>. Contact support if you need help.
        </div>
      );
    }
    const activeIdx = Math.max(0, ORDER_STATUS_STEPS.findIndex((s) => s.id === status));
    return (
      <ol className="space-y-3 my-4">
        {ORDER_STATUS_STEPS.map((st, idx) => {
          const done = idx <= activeIdx;
          const event = history.find((h) => h.status === st.id);
          return (
            <li key={st.id} className="flex items-start gap-3">
              <span
                className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-numeric font-medium ${
                  done ? 'bg-[#263A1B] text-[#FBF7EE]' : 'bg-[#EAE0C8] text-[#7D7667]'
                }`}
              >
                {done ? <Check className="h-3 w-3" /> : idx + 1}
              </span>
              <div className="min-w-0 flex-1 border-b border-[#E2D5BE]/70 pb-2.5 last:border-b-0">
                <div className="flex items-baseline justify-between gap-2">
                  <p className={`text-[13px] font-medium ${done ? 'text-[#263A1B]' : 'text-[#7D7667]'}`}>
                    {st.label}
                  </p>
                  {event && (
                    <span className="font-numeric text-[10.5px] text-[#6E685B] whitespace-nowrap">
                      {formatShortTime(event.at)}
                    </span>
                  )}
                </div>
                <p className="text-[11.5px] text-[#6E685B]">{st.hint}</p>
              </div>
            </li>
          );
        })}
      </ol>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1E2F15]/45"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag and order tracking"
      onClick={handleClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-[#FBF7EE] border-l border-[#E2D5BE] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="border-b border-[#E2D5BE] px-4 sm:px-6 pt-3.5 sm:pt-4">
          <div className="flex items-center justify-between pb-3">
            <div>
              <p className="font-editorial text-[1.4rem] leading-none font-semibold text-[#263A1B]">
                {step === 'checkout'
                  ? 'Delivery & Location'
                  : step === 'confirmed'
                  ? 'Order Confirmed'
                  : step === 'track'
                  ? 'Track Your Order'
                  : 'Your Pantry Bag'}
              </p>
              <p className="mt-1 font-numeric text-[11px] text-[#6E685B] tabular-nums">
                {step === 'track'
                  ? `${orderRefs.length} recent ${orderRefs.length === 1 ? 'order' : 'orders'}`
                  : `${totalItems} ${totalItems === 1 ? 'item' : 'items'}`}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close bag"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E2D5BE] bg-[#F3EAD7] text-[#263A1B] hover:bg-[#EAE0C8] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Bag / Track underline tabs */}
          {step !== 'checkout' && (
            <div className="flex items-center gap-6 -mb-px">
              <button
                type="button"
                onClick={() => setStep('bag')}
                className={`inline-flex items-center gap-1.5 pb-2.5 text-[13px] font-medium border-b-2 transition-colors cursor-pointer ${
                  step === 'bag' || step === 'confirmed'
                    ? 'border-[#263A1B] text-[#263A1B]'
                    : 'border-transparent text-[#6E685B] hover:text-[#263A1B]'
                }`}
              >
                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Bag ({totalItems})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOrderRefs(loadOrderRefs());
                  setStep('track');
                }}
                className={`inline-flex items-center gap-1.5 pb-2.5 text-[13px] font-medium border-b-2 transition-colors cursor-pointer ${
                  step === 'track'
                    ? 'border-[#263A1B] text-[#263A1B]'
                    : 'border-transparent text-[#6E685B] hover:text-[#263A1B]'
                }`}
              >
                <Package className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Track Orders ({orderRefs.length})</span>
              </button>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5">
          {step === 'confirmed' && confirmedOrder ? (
            <div className="py-3">
              <div className="text-center pb-5 border-b border-[#E2D5BE]">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#263A1B] mb-2.5" aria-hidden="true" />
                <p className="text-[12px] text-[#6E4F33] mb-1">Order placed successfully</p>
                <h3 className="font-editorial text-[1.7rem] leading-tight text-[#263A1B]">
                  Thank you, {confirmedOrder.address.fullName}
                </h3>
                <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#F3EAD7] px-4 py-1.5">
                  <span className="font-numeric text-[13px] font-medium text-[#263A1B]">
                    {confirmedOrder.orderId}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyTrackingId(confirmedOrder.orderId)}
                    aria-label="Copy tracking ID"
                    className="text-[#4E603B] hover:text-[#263A1B] cursor-pointer"
                  >
                    {copiedId ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
                <p className="mt-2.5 text-[12.5px] text-[#5B5B53]">
                  Save your tracking ID to follow every packing &amp; delivery step. No online charge was made.
                </p>
              </div>

              <div className="pt-4">
                <p className="font-numeric text-[10.5px] uppercase tracking-[0.14em] text-[#6E4F33]">
                  Order Progress
                </p>
                {renderTimeline(confirmedOrder.status, confirmedOrder.statusHistory)}
              </div>

              <div className="border-t border-[#E2D5BE] pt-4 text-[13px] space-y-1.5">
                <p className="font-numeric text-[10.5px] uppercase tracking-[0.14em] text-[#6E4F33]">
                  Delivery Address
                </p>
                <p className="font-medium text-[#263A1B]">
                  {confirmedOrder.address.fullName} · {confirmedOrder.address.phone}
                </p>
                <p className="text-[#454740]">
                  {confirmedOrder.address.street}
                  {confirmedOrder.address.landmark ? `, ${confirmedOrder.address.landmark}` : ''}
                  {`, ${confirmedOrder.address.city}, ${confirmedOrder.address.state} - ${confirmedOrder.address.pinCode}`}
                </p>
                {confirmedOrder.address.locationPin && (() => {
                  const safeUrl = buildSafeMapsUrl(
                    confirmedOrder.address.locationPin.lat,
                    confirmedOrder.address.locationPin.lng
                  );
                  return (
                    <p className="text-[12px] text-[#4E603B] flex items-center gap-1.5 pt-1">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        Pin saved ({confirmedOrder.address.locationPin.lat.toFixed(4)},{' '}
                        {confirmedOrder.address.locationPin.lng.toFixed(4)})
                      </span>
                      {safeUrl && (
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline inline-flex items-center gap-0.5 ml-1"
                        >
                          Map <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </p>
                  );
                })()}
                <p className="text-[12px] text-[#6E685B] pt-1">
                  Payment: {confirmedOrder.paymentMethod === 'cod' ? 'Cash on Delivery' : 'UPI on Confirmation'} · Total ₹{confirmedOrder.totalInr.toLocaleString('en-IN')}
                </p>
              </div>

              {confirmedOrder.telemetry && (
                <div className="mt-4 border-t border-[#E2D5BE] pt-3">
                  <button
                    type="button"
                    onClick={() => setShowOrderDevice((v) => !v)}
                    className="flex w-full items-center justify-between text-[12px] text-[#6E685B] hover:text-[#263A1B] py-1 cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Smartphone className="h-3.5 w-3.5" />
                      Recorded device &amp; network info
                    </span>
                    {showOrderDevice ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                  </button>
                  {showOrderDevice && (
                    <dl className="mt-2 space-y-1 text-[11.5px] text-[#454740] border-l-2 border-[#E2D5BE] pl-3">
                      <div><dt className="inline text-[#6E685B]">Device: </dt><dd className="inline">{confirmedOrder.telemetry.deviceType} · {confirmedOrder.telemetry.os} · {confirmedOrder.telemetry.browser}</dd></div>
                      <div><dt className="inline text-[#6E685B]">Battery: </dt><dd className="inline">{confirmedOrder.telemetry.battery.supported && confirmedOrder.telemetry.battery.levelPercent !== null ? `${confirmedOrder.telemetry.battery.levelPercent}% (${confirmedOrder.telemetry.battery.powerSource})` : confirmedOrder.telemetry.battery.powerSource}</dd></div>
                      <div><dt className="inline text-[#6E685B]">Operator / IP: </dt><dd className="inline">{confirmedOrder.telemetry.network.isp} · {confirmedOrder.telemetry.network.ip}</dd></div>
                    </dl>
                  )}
                </div>
              )}

              <div className="mt-6 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setStep('track')}
                  className="w-full min-h-[44px] rounded-full bg-[#263A1B] px-5 py-2.5 text-[13.5px] font-medium text-[#FBF7EE] hover:bg-[#324A24] cursor-pointer"
                >
                  View All Orders
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full min-h-[44px] rounded-full border border-[#D8C9AE] px-5 py-2.5 text-[13px] font-medium text-[#263A1B] hover:bg-[#F3EAD7] cursor-pointer"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          ) : step === 'track' ? (
            <div className="space-y-5">
              <form onSubmit={handleLookupOrder} className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={trackInput}
                    onChange={(e) => setTrackInput(e.target.value.toUpperCase())}
                    placeholder="PKT-2026-1234"
                    className="w-full min-h-[44px] rounded-full border border-[#D8C9AE] bg-white pl-4 pr-9 text-[13.5px] font-numeric text-[#232A1C] focus:border-[#263A1B] focus:outline-none"
                  />
                  <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E685B]" />
                </div>
                <button
                  type="submit"
                  disabled={trackLoading}
                  className="min-h-[44px] rounded-full bg-[#263A1B] px-5 text-[13px] font-medium text-[#FBF7EE] hover:bg-[#324A24] disabled:opacity-60 cursor-pointer shrink-0"
                >
                  {trackLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Track'}
                </button>
              </form>

              {trackError && (
                <p className="text-[12.5px] text-[#6A2C2E]">{trackError}</p>
              )}

              {trackResult && (
                <div className="border-y border-[#E2D5BE] py-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-numeric text-[13px] font-medium text-[#263A1B]">
                      {trackResult.orderId}
                    </p>
                    <p className="font-numeric text-[11px] text-[#6E685B]">
                      {formatShortTime(trackResult.createdAt)}
                    </p>
                  </div>
                  <p className="text-[12px] text-[#6E685B] mt-0.5">
                    Delivering to {trackResult.destination.city}, {trackResult.destination.state} - {trackResult.destination.pinCode}
                  </p>
                  {(trackResult.courierName || trackResult.trackingCode || trackResult.estimatedDelivery) && (
                    <div className="mt-2.5 rounded-lg bg-[#F3EAD7] px-3 py-2 text-[12px] text-[#263A1B] space-y-0.5">
                      {trackResult.courierName && (
                        <p><span className="text-[#6E685B]">Courier:</span> <strong>{trackResult.courierName}</strong></p>
                      )}
                      {trackResult.trackingCode && (
                        <p className="font-numeric"><span className="text-[#6E685B]">AWB / Tracking ID:</span> <strong>{trackResult.trackingCode}</strong></p>
                      )}
                      {trackResult.estimatedDelivery && (
                        <p><span className="text-[#6E685B]">Est. delivery:</span> <strong>{trackResult.estimatedDelivery}</strong></p>
                      )}
                    </div>
                  )}
                  {renderTimeline(trackResult.status, trackResult.statusHistory)}
                  <p className="text-[12.5px] text-[#263A1B] font-medium">
                    {trackResult.items.reduce((s, i) => s + i.quantity, 0)} items · ₹{trackResult.totalInr.toLocaleString('en-IN')}
                  </p>
                </div>
              )}

              <div>
                <div className="flex items-baseline justify-between mb-2">
                  <p className="font-numeric text-[10.5px] uppercase tracking-[0.14em] text-[#6E4F33]">
                    Recent Orders on This Device
                  </p>
                </div>

                {orderRefs.length === 0 ? (
                  <p className="text-[13px] text-[#6E685B] py-4">
                    No orders placed yet. Add spices to your bag to get a live tracking ID.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#E2D5BE]">
                    {orderRefs.map((ref) => {
                      const stepLabel = ORDER_STATUS_STEPS.find((s) => s.id === ref.status)?.label || ref.status;
                      return (
                        <li key={ref.orderId} className="py-3">
                          <div className="flex items-baseline justify-between gap-2">
                            <button
                              type="button"
                              onClick={async () => {
                                setTrackInput(ref.orderId);
                                setTrackLoading(true);
                                setTrackError(null);
                                const r = await trackOrderById(ref.orderId);
                                setTrackLoading(false);
                                if (r.ok && r.order) setTrackResult(r.order);
                                else setTrackError(r.error || 'Order not found.');
                              }}
                              className="font-numeric text-[13px] font-medium text-[#263A1B] hover:underline cursor-pointer"
                            >
                              {ref.orderId}
                            </button>
                            <span className="text-[11.5px] font-medium text-[#4E603B]">
                              {stepLabel}
                            </span>
                          </div>
                          <div className="mt-1 flex items-center justify-between text-[11.5px] text-[#6E685B]">
                            <span>{ref.itemCount} items · {ref.city}</span>
                            <span className="font-numeric font-medium text-[#263A1B]">
                              ₹{ref.totalInr.toLocaleString('en-IN')}
                            </span>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          ) : step === 'checkout' ? (
            <form id="prakriti-checkout-form" onSubmit={handleSubmitOrder} className="space-y-4">
              {/* Saved Addresses */}
              {savedAddresses.length > 0 && (
                <div className="border-b border-[#E2D5BE] pb-3.5">
                  <p className="font-numeric text-[10px] uppercase tracking-[0.14em] text-[#6E4F33] mb-2">
                    Saved Addresses
                  </p>
                  <div className="space-y-2">
                    {savedAddresses.map((addr) => {
                      const active = selectedAddressId === addr.id;
                      return (
                        <div
                          key={addr.id}
                          className={`flex items-start justify-between gap-2 py-2 border-l-2 pl-3 transition-colors ${
                            active ? 'border-[#263A1B]' : 'border-[#E2D5BE]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedAddressId(addr.id);
                              applyAddressToForm(addr);
                            }}
                            className="text-left min-w-0 flex-1 cursor-pointer"
                          >
                            <p className="text-[12.5px] font-semibold text-[#263A1B]">
                              {addr.label} · {addr.fullName}
                            </p>
                            <p className="text-[11.5px] text-[#5B5B53] truncate">
                              {addr.street}, {addr.city} - {addr.pinCode}
                            </p>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteAddress(addr.id)}
                            aria-label="Delete saved address"
                            className="p-1.5 text-[#7D7667] hover:text-[#6A2C2E] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedAddressId('new');
                        setForm(EMPTY_FORM);
                        setLocationPin(null);
                        setLocError(null);
                      }}
                      className="inline-flex items-center gap-1 text-[12px] font-medium text-[#263A1B] underline underline-offset-2 pt-1 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add a new address
                    </button>
                  </div>
                </div>
              )}

              {/* Optional Checkout-Only Location Pin */}
              <div className="border-b border-[#E2D5BE] pb-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-medium text-[#263A1B]">
                      Delivery Location Pin <span className="text-[#6E685B] font-normal">(optional)</span>
                    </p>
                    <p className="text-[11.5px] text-[#6E685B]">
                      Helps our courier find your doorstep faster.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleDetectLocation}
                    disabled={locLoading}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#263A1B]/40 bg-[#F3EAD7] px-3.5 text-[12px] font-medium text-[#263A1B] hover:bg-[#EAE0C8] disabled:opacity-60 cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    {locLoading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Navigation className="h-3.5 w-3.5" />
                    )}
                    <span>{locationPin ? 'Update pin' : 'Use location'}</span>
                  </button>
                </div>

                {locError && (
                  <p className="mt-2 text-[12px] text-[#6A2C2E]">{locError}</p>
                )}

                {locationPin && (() => {
                  const safeUrl = buildSafeMapsUrl(locationPin.lat, locationPin.lng);
                  return (
                    <div className="mt-2.5 flex items-start justify-between gap-2 text-[12px] text-[#263A1B] border-l-2 border-[#4E603B] pl-3 py-1">
                      <div className="min-w-0">
                        <p className="font-numeric text-[11.5px]">
                          {locationPin.lat.toFixed(5)}, {locationPin.lng.toFixed(5)} (±{locationPin.accuracyMeters}m)
                        </p>
                        {locationPin.label && (
                          <p className="text-[11.5px] text-[#5B5B53] line-clamp-2 mt-0.5">
                            {locationPin.label}
                          </p>
                        )}
                        {safeUrl && (
                          <a
                            href={safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-0.5 text-[#4E603B] underline mt-0.5"
                          >
                            Preview on map <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setLocationPin(null)}
                        aria-label="Clear location pin"
                        className="p-1 text-[#7D7667] hover:text-[#6A2C2E] cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })()}
              </div>

              {/* Address Fields */}
              <div className="space-y-3">
                <div className="flex gap-2">
                  {(['Home', 'Work', 'Other'] as const).map((lbl) => (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, label: lbl }))}
                      className={`min-h-[36px] rounded-full px-3.5 text-[12px] font-medium cursor-pointer transition-colors ${
                        form.label === lbl
                          ? 'bg-[#263A1B] text-[#FBF7EE]'
                          : 'bg-[#F3EAD7] text-[#263A1B]'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#263A1B] mb-1">
                    Full name *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.fullName}
                    onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                    placeholder="Ananya Menon"
                    className="w-full min-h-[42px] rounded-lg border border-[#D8C9AE] bg-white px-3 text-[14px] text-[#232A1C] focus:border-[#263A1B] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] font-medium text-[#263A1B] mb-1">
                      Mobile number *
                    </label>
                    <input
                      required
                      type="tel"
                      inputMode="tel"
                      value={form.phone}
                      onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                      placeholder="98470 00000"
                      className="w-full min-h-[42px] rounded-lg border border-[#D8C9AE] bg-white px-3 text-[14px] font-numeric text-[#232A1C] focus:border-[#263A1B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-[#263A1B] mb-1">
                      Email (optional)
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                      placeholder="you@example.com"
                      className="w-full min-h-[42px] rounded-lg border border-[#D8C9AE] bg-white px-3 text-[14px] text-[#232A1C] focus:border-[#263A1B] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#263A1B] mb-1">
                    House / Flat &amp; Street *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.street}
                    onChange={(e) => setForm((f) => ({ ...f, street: e.target.value }))}
                    placeholder="Rose Villa, MG Road"
                    className="w-full min-h-[42px] rounded-lg border border-[#D8C9AE] bg-white px-3 text-[14px] text-[#232A1C] focus:border-[#263A1B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#263A1B] mb-1">
                    Landmark (optional)
                  </label>
                  <input
                    type="text"
                    value={form.landmark}
                    onChange={(e) => setForm((f) => ({ ...f, landmark: e.target.value }))}
                    placeholder="Near town hall"
                    className="w-full min-h-[42px] rounded-lg border border-[#D8C9AE] bg-white px-3 text-[14px] text-[#232A1C] focus:border-[#263A1B] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] font-medium text-[#263A1B] mb-1">
                      City / Town *
                    </label>
                    <input
                      required
                      type="text"
                      value={form.city}
                      onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                      placeholder="Kochi"
                      className="w-full min-h-[42px] rounded-lg border border-[#D8C9AE] bg-white px-3 text-[14px] text-[#232A1C] focus:border-[#263A1B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-[#263A1B] mb-1">
                      PIN code *
                    </label>
                    <input
                      required
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={form.pinCode}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, pinCode: e.target.value.replace(/\D/g, '').slice(0, 6) }))
                      }
                      placeholder="682001"
                      className="w-full min-h-[42px] rounded-lg border border-[#D8C9AE] bg-white px-3 text-[14px] font-numeric text-[#232A1C] focus:border-[#263A1B] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#263A1B] mb-1">
                    State
                  </label>
                  <select
                    value={form.state}
                    onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))}
                    className="w-full min-h-[42px] rounded-lg border border-[#D8C9AE] bg-white px-3 text-[14px] text-[#232A1C] focus:border-[#263A1B] focus:outline-none"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#263A1B] mb-1">
                    Delivery note (optional)
                  </label>
                  <input
                    type="text"
                    value={form.note}
                    onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
                    placeholder="Call before arriving"
                    className="w-full min-h-[42px] rounded-lg border border-[#D8C9AE] bg-white px-3 text-[14px] text-[#232A1C] focus:border-[#263A1B] focus:outline-none"
                  />
                </div>
              </div>

              {/* Payment Preference */}
              <div className="border-t border-[#E2D5BE] pt-3.5">
                <p className="text-[12px] font-medium text-[#263A1B] mb-2">
                  Payment preference
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {storeSettings.codEnabled && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('cod')}
                      className={`min-h-[42px] rounded-lg border px-3 text-[12.5px] font-medium cursor-pointer transition-colors ${
                        paymentMethod === 'cod'
                          ? 'border-[#263A1B] bg-[#263A1B] text-[#FBF7EE]'
                          : 'border-[#D8C9AE] bg-white text-[#263A1B]'
                      }`}
                    >
                      Cash on Delivery
                    </button>
                  )}
                  {storeSettings.upiEnabled && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('upi_on_confirmation')}
                      className={`min-h-[42px] rounded-lg border px-3 text-[12.5px] font-medium cursor-pointer transition-colors ${
                        paymentMethod === 'upi_on_confirmation'
                          ? 'border-[#263A1B] bg-[#263A1B] text-[#FBF7EE]'
                          : 'border-[#D8C9AE] bg-white text-[#263A1B]'
                      }`}
                    >
                      UPI on Confirmation
                    </button>
                  )}
                </div>
                <p className="mt-2.5 text-[11px] leading-[1.45] text-[#6E685B]">
                  No online charge is made now. Basic device and network details are attached to your order request for support and delivery tracking.
                </p>
              </div>

              {submitError && (
                <p className="text-[12.5px] font-medium text-[#6A2C2E]">{submitError}</p>
              )}
            </form>
          ) : entries.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-editorial text-[1.5rem] text-[#263A1B] mb-1.5">
                Your bag is currently empty
              </p>
              <p className="text-[13.5px] text-[#6E685B] max-w-xs mx-auto">
                Explore Kerala turmeric, rare black turmeric, masalas, and herbal infusions.
              </p>
              {orderRefs.length > 0 && (
                <button
                  type="button"
                  onClick={() => setStep('track')}
                  className="mt-5 inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#263A1B]/40 px-5 text-[13px] font-medium text-[#263A1B] hover:bg-[#F3EAD7] cursor-pointer"
                >
                  <Package className="h-3.5 w-3.5" />
                  Track recent orders ({orderRefs.length})
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Free Delivery Progress Bar */}
              <div className="pb-3 border-b border-[#E2D5BE]">
                <p className="text-[12.5px] text-[#454740] mb-2">
                  {remaining > 0 ? (
                    <>
                      Add <strong className="font-numeric text-[#263A1B]">₹{remaining}</strong> more for free pan-India delivery.
                    </>
                  ) : (
                    <span className="text-[#263A1B] font-medium">
                      Free pan-India delivery unlocked.
                    </span>
                  )}
                </p>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5D8C0]">
                  <div
                    className="h-full rounded-full bg-[#263A1B] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              <ul className="divide-y divide-[#E2D5BE]">
                {entries.map((entry) => {
                  const liveProduct = liveProducts.find((p) => p.id === entry.product.id) ?? entry.product;
                  return (
                    <li key={entry.key} className="flex gap-3 py-3.5">
                      <div className="h-16 w-16 sm:h-20 sm:w-20 overflow-hidden rounded-lg shrink-0 bg-[#F3EAD7]">
                        <CachedImage
                          src={liveProduct.image}
                          alt={liveProduct.imageAlt}
                          sizes="80px"
                          className="h-full w-full object-cover object-center"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-numeric text-[10px] tracking-wider text-[#6E4F33]">
                          {entry.product.collectionLabel.replace('PRAKRITI ', '')}
                        </p>
                        <p className="font-editorial text-[1.12rem] leading-[1.2] font-semibold text-[#263A1B] truncate">
                          {entry.product.name}
                        </p>
                        <p className="text-[11.5px] text-[#6E685B]">{entry.variant.label}</p>

                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center rounded-full border border-[#D8C9AE] bg-[#F5EFE0]">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(entry.key, -1)}
                              aria-label="Decrease quantity"
                              className="inline-flex h-9 w-9 items-center justify-center text-[#232A1C] hover:bg-[#EAE0C8] rounded-l-full cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-6 text-center font-numeric text-[12.5px] tabular-nums">
                              {entry.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(entry.key, 1)}
                              aria-label="Increase quantity"
                              className="inline-flex h-9 w-9 items-center justify-center text-[#232A1C] hover:bg-[#EAE0C8] rounded-r-full cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <span className="font-numeric text-[13.5px] font-medium text-[#263A1B] tabular-nums">
                              ₹{(entry.variant.priceInr * entry.quantity).toLocaleString('en-IN')}
                            </span>
                            <button
                              type="button"
                              onClick={() => onRemove(entry.key)}
                              aria-label="Remove item"
                              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#6E685B] hover:text-[#6A2C2E] hover:bg-[#EAE0C8]/50 cursor-pointer"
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
        {(step === 'bag' || step === 'checkout') && entries.length > 0 && (
          <div className="border-t border-[#E2D5BE] bg-[#F3EAD7]/85 px-4 sm:px-6 py-4">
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
                <dt>Estimated Total</dt>
                <dd className="font-numeric tabular-nums">₹{total.toLocaleString('en-IN')}</dd>
              </div>
            </dl>

            {step === 'bag' ? (
              storeSettings.storePaused ? (
                <p className="rounded-lg bg-[#F4DFDF] px-3 py-2.5 text-center text-[12.5px] font-medium text-[#6A2C2E]">
                  Ordering is temporarily paused while stock is updated. Please check back soon.
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setStep('checkout');
                    void syncCartToServer({
                      stage: 'address_entered',
                      items: entries.map((e) => ({
                        id: e.product.id,
                        variantLabel: e.variant.label,
                        quantity: e.quantity,
                      })),
                      city: form.city.trim() || undefined,
                      state: form.state.trim() || undefined,
                    });
                  }}
                  className="w-full min-h-[46px] rounded-full bg-[#263A1B] px-6 py-3 text-[13.5px] font-medium text-[#FBF7EE] hover:bg-[#324A24] transition-colors cursor-pointer"
                >
                  Add Delivery Address &amp; Checkout
                </button>
              )
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="min-h-[46px] rounded-full border border-[#D8C9AE] bg-[#FBF7EE] px-4 py-3 text-[13px] text-[#232A1C] hover:bg-[#F3EAD7] cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="prakriti-checkout-form"
                  disabled={submitting || storeSettings.storePaused}
                  className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full bg-[#263A1B] px-5 py-3 text-[13.5px] font-medium text-[#FBF7EE] hover:bg-[#324A24] disabled:opacity-65 transition-colors cursor-pointer"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>Place Order Request</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
