import { loadSaved, saveValue } from './storageAndCache';

export interface DeviceBatteryInfo {
  supported: boolean;
  levelPercent: number | null;
  charging: boolean | null;
  powerSource: 'AC / Charging' | 'Battery' | 'Unavailable';
  chargingTimeSec: number | null;
  dischargingTimeSec: number | null;
  note: string;
}

export interface NetworkInfo {
  ip: string;
  isp: string;
  org: string;
  asn: string;
  city: string;
  region: string;
  country: string;
  effectiveType: string;
  connectionType: string;
  downlinkMbps: number | null;
  rttMs: number | null;
  saveData: boolean | null;
  lookupStatus: 'verified' | 'limited' | 'offline';
}

export interface LocationPin {
  lat: number;
  lng: number;
  accuracyMeters: number;
  capturedAt: string;
  label?: string;
  mapsUrl?: string;
}

export interface VisitorTelemetrySnapshot {
  visitId: string;
  visitedAt: string;
  path: string;
  referrer: string;
  deviceType: 'Mobile' | 'Tablet' | 'Desktop';
  os: string;
  browser: string;
  userAgent: string;
  screen: string;
  viewport: string;
  pixelRatio: number;
  touchPoints: number;
  language: string;
  timezone: string;
  cpuCores: number | null;
  memoryGb: number | null;
  macAddress: string;
  battery: DeviceBatteryInfo;
  network: NetworkInfo;
}

export interface SavedAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  email?: string;
  street: string;
  landmark?: string;
  city: string;
  state: string;
  pinCode: string;
  note?: string;
  locationPin?: LocationPin | null;
  updatedAt: string;
}

export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'packed'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export const ORDER_STATUS_STEPS: { id: OrderStatus; label: string; hint: string }[] = [
  { id: 'placed', label: 'Order Placed', hint: 'Request received' },
  { id: 'confirmed', label: 'Confirmed', hint: 'Order verified & scheduled' },
  { id: 'packed', label: 'Packed', hint: 'Freshly packed in Kerala' },
  { id: 'shipped', label: 'Shipped', hint: 'Dispatched via courier' },
  { id: 'out_for_delivery', label: 'Out for Delivery', hint: 'With local delivery partner' },
  { id: 'delivered', label: 'Delivered', hint: 'Handed over safely' },
];

export interface OrderItemSnapshot {
  id: string;
  name: string;
  variantLabel: string;
  priceInr: number;
  quantity: number;
  image: string;
}

export interface OrderStatusEvent {
  status: OrderStatus;
  at: string;
}

export interface OrderTrackingDetails {
  courierName?: string;
  trackingCode?: string;
  estimatedDelivery?: string;
  adminNote?: string;
}

export interface OrderRecord {
  orderId: string;
  createdAt: string;
  paymentMethod: 'cod' | 'upi_on_confirmation';
  subtotalInr: number;
  shippingInr: number;
  totalInr: number;
  status: OrderStatus;
  statusHistory: OrderStatusEvent[];
  courierName?: string;
  trackingCode?: string;
  estimatedDelivery?: string;
  adminNote?: string;
  items: OrderItemSnapshot[];
  address: SavedAddress;
  telemetry: VisitorTelemetrySnapshot | null;
}

interface BatteryManagerLike {
  level: number;
  charging: boolean;
  chargingTime: number;
  dischargingTime: number;
}

interface NavigatorConnectionLike {
  effectiveType?: string;
  type?: string;
  downlink?: number;
  rtt?: number;
  saveData?: boolean;
}

interface NavigatorExtended extends Navigator {
  getBattery?: () => Promise<BatteryManagerLike>;
  connection?: NavigatorConnectionLike;
  mozConnection?: NavigatorConnectionLike;
  webkitConnection?: NavigatorConnectionLike;
  deviceMemory?: number;
}

function detectDeviceType(ua: string, width: number, touchPoints: number): 'Mobile' | 'Tablet' | 'Desktop' {
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua) || (touchPoints > 1 && width >= 600 && width <= 1024)) {
    return 'Tablet';
  }
  if (/Mobi|Android|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua) || width < 640) {
    return 'Mobile';
  }
  return 'Desktop';
}

function detectOs(ua: string): string {
  const android = ua.match(/Android\s+([\d.]+)/i);
  if (android) return `Android ${android[1]}`;
  const ios = ua.match(/OS\s+(\d+)[._](\d+)/i);
  if (/iPhone|iPad|iPod/i.test(ua) && ios) return `iOS ${ios[1]}.${ios[2]}`;
  if (/Windows NT 10\.0/i.test(ua)) return 'Windows 10/11';
  if (/Windows NT 6\.3/i.test(ua)) return 'Windows 8.1';
  if (/Windows/i.test(ua)) return 'Windows';
  const mac = ua.match(/Mac OS X\s+(\d+)[._](\d+)/i);
  if (mac) return `macOS ${mac[1]}.${mac[2]}`;
  if (/CrOS/i.test(ua)) return 'ChromeOS';
  if (/Linux/i.test(ua)) return 'Linux';
  return 'Unknown OS';
}

function detectBrowser(ua: string): string {
  const edg = ua.match(/EdgA?\/([\d.]+)/i);
  if (edg) return `Edge ${edg[1].split('.')[0]}`;
  const opr = ua.match(/(?:OPR|Opera)\/([\d.]+)/i);
  if (opr) return `Opera ${opr[1].split('.')[0]}`;
  const samsung = ua.match(/SamsungBrowser\/([\d.]+)/i);
  if (samsung) return `Samsung Internet ${samsung[1].split('.')[0]}`;
  const fx = ua.match(/(?:Firefox|FxiOS)\/([\d.]+)/i);
  if (fx) return `Firefox ${fx[1].split('.')[0]}`;
  const chr = ua.match(/(?:Chrome|CriOS)\/([\d.]+)/i);
  if (chr) return `Chrome ${chr[1].split('.')[0]}`;
  const saf = ua.match(/Version\/([\d.]+).*Safari/i);
  if (saf) return `Safari ${saf[1].split('.')[0]}`;
  return 'Unknown Browser';
}

async function readBatteryInfo(): Promise<DeviceBatteryInfo> {
  const nav = navigator as NavigatorExtended;
  if (typeof nav.getBattery !== 'function') {
    return {
      supported: false,
      levelPercent: null,
      charging: null,
      powerSource: 'Unavailable',
      chargingTimeSec: null,
      dischargingTimeSec: null,
      note: 'Blocked by this browser (Safari/iOS & Firefox restrict battery access).',
    };
  }
  try {
    const b = await nav.getBattery();
    const levelPercent = Number.isFinite(b.level) ? Math.round(b.level * 100) : null;
    const charging = typeof b.charging === 'boolean' ? b.charging : null;
    return {
      supported: true,
      levelPercent,
      charging,
      powerSource: charging === true ? 'AC / Charging' : charging === false ? 'Battery' : 'Unavailable',
      chargingTimeSec: Number.isFinite(b.chargingTime) ? b.chargingTime : null,
      dischargingTimeSec: Number.isFinite(b.dischargingTime) ? b.dischargingTime : null,
      note: charging === true ? 'Device connected to power' : 'Running on battery power',
    };
  } catch {
    return {
      supported: false,
      levelPercent: null,
      charging: null,
      powerSource: 'Unavailable',
      chargingTimeSec: null,
      dischargingTimeSec: null,
      note: 'Battery permission unavailable.',
    };
  }
}

function readConnectionStats() {
  const nav = navigator as NavigatorExtended;
  const conn = nav.connection || nav.mozConnection || nav.webkitConnection;
  return {
    effectiveType: conn?.effectiveType ? String(conn.effectiveType).toUpperCase() : 'Unavailable',
    connectionType: conn?.type ? String(conn.type) : 'Unavailable',
    downlinkMbps: typeof conn?.downlink === 'number' && Number.isFinite(conn.downlink) ? conn.downlink : null,
    rttMs: typeof conn?.rtt === 'number' && Number.isFinite(conn.rtt) ? conn.rtt : null,
    saveData: typeof conn?.saveData === 'boolean' ? conn.saveData : null,
  };
}

interface ServerNetworkResponse {
  ip?: string;
  isp?: string;
  org?: string;
  asn?: string;
  city?: string;
  region?: string;
  country?: string;
  lookupStatus?: 'verified' | 'limited' | 'offline';
}

async function fetchNetworkMetadata(): Promise<ServerNetworkResponse> {
  try {
    const controller = new AbortController();
    const timer = globalThis.setTimeout(() => controller.abort(), 3500);
    const res = await fetch('/api/network-info', {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    globalThis.clearTimeout(timer);
    if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
      return (await res.json()) as ServerNetworkResponse;
    }
  } catch {
    // Fall through to offline/unavailable state
  }

  return {
    ip: 'Unavailable',
    isp: 'Unavailable',
    org: 'Unavailable',
    asn: 'Unavailable',
    city: 'Unavailable',
    region: 'Unavailable',
    country: 'Unavailable',
    lookupStatus: 'offline',
  };
}

export async function collectDeviceTelemetry(path: string): Promise<VisitorTelemetrySnapshot> {
  const ua = navigator.userAgent || '';
  const nav = navigator as NavigatorExtended;
  const touchPoints = typeof navigator.maxTouchPoints === 'number' ? navigator.maxTouchPoints : 0;
  const [battery, netMeta] = await Promise.all([readBatteryInfo(), fetchNetworkMetadata()]);
  const conn = readConnectionStats();

  const tz = (() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unavailable';
    } catch {
      return 'Unavailable';
    }
  })();

  return {
    visitId: `VIS-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
    visitedAt: new Date().toISOString(),
    path: path || '/',
    referrer: document.referrer || 'Direct',
    deviceType: detectDeviceType(ua, window.innerWidth, touchPoints),
    os: detectOs(ua),
    browser: detectBrowser(ua),
    userAgent: ua,
    screen: `${window.screen.width} × ${window.screen.height}`,
    viewport: `${window.innerWidth} × ${window.innerHeight}`,
    pixelRatio: Number((window.devicePixelRatio || 1).toFixed(2)),
    touchPoints,
    language: navigator.language || 'en-IN',
    timezone: tz,
    cpuCores: typeof navigator.hardwareConcurrency === 'number' ? navigator.hardwareConcurrency : null,
    memoryGb: typeof nav.deviceMemory === 'number' ? nav.deviceMemory : null,
    macAddress: 'Not accessible (blocked by all web browsers)',
    battery,
    network: {
      ip: netMeta.ip || 'Unavailable',
      isp: netMeta.isp || 'Unavailable',
      org: netMeta.org || 'Unavailable',
      asn: netMeta.asn || 'Unavailable',
      city: netMeta.city || 'Unavailable',
      region: netMeta.region || 'Unavailable',
      country: netMeta.country || 'Unavailable',
      effectiveType: conn.effectiveType,
      connectionType: conn.connectionType,
      downlinkMbps: conn.downlinkMbps,
      rttMs: conn.rttMs,
      saveData: conn.saveData,
      lookupStatus: netMeta.lookupStatus || 'offline',
    },
  };
}

const VISITS_KEY = 'visitor_logs_v1';
const ORDERS_KEY = 'orders_v1';
const ORDER_REFS_KEY = 'order_refs_v1';
const ADDRESSES_KEY = 'addresses_v1';

export interface OrderTrackingRef {
  orderId: string;
  createdAt: string;
  status: OrderStatus;
  totalInr: number;
  itemCount: number;
  city: string;
}

function loadSession<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.sessionStorage.getItem(`prakriti_sess_${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveSession<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(`prakriti_sess_${key}`, JSON.stringify(value));
  } catch {
    // Ignore storage restrictions
  }
}

/** Purge any legacy plaintext PII previously stored in localStorage */
export function purgeLegacyPlaintextStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(`prakriti_spices_v1_${VISITS_KEY}`);
    window.localStorage.removeItem(`prakriti_spices_v1_${ORDERS_KEY}`);
    window.localStorage.removeItem(`prakriti_spices_v1_${ADDRESSES_KEY}`);
  } catch {
    // Ignore
  }
}

export function loadVisitLogs(): VisitorTelemetrySnapshot[] {
  return [];
}

/** Intentionally does not persist plaintext IP/ISP/device logs in browser localStorage */
export function recordVisitLocally(_snapshot: VisitorTelemetrySnapshot): VisitorTelemetrySnapshot[] {
  purgeLegacyPlaintextStorage();
  return [];
}

export function clearVisitLogs(): void {
  purgeLegacyPlaintextStorage();
}

/** Kept strictly in tab sessionStorage (cleared automatically when tab closes) */
export function loadSavedAddresses(): SavedAddress[] {
  return loadSession<SavedAddress[]>(ADDRESSES_KEY, []);
}

export function saveAddresses(list: SavedAddress[]): void {
  saveSession(ADDRESSES_KEY, list.slice(0, 5));
}

export function loadOrderRefs(): OrderTrackingRef[] {
  return loadSaved<OrderTrackingRef[]>(ORDER_REFS_KEY, []);
}

export function saveOrderRef(ref: OrderTrackingRef): OrderTrackingRef[] {
  const existing = loadOrderRefs().filter((r) => r.orderId !== ref.orderId);
  const next = [ref, ...existing].slice(0, 20);
  saveValue(ORDER_REFS_KEY, next);
  return next;
}

export function loadOrders(): OrderRecord[] {
  return [];
}

export function saveOrders(_list: OrderRecord[]): void {
  // Full order PII is stored encrypted on the server (MongoDB Atlas), never plaintext in localStorage.
}

export function createOrderRecord(params: {
  items: OrderItemSnapshot[];
  address: SavedAddress;
  paymentMethod: 'cod' | 'upi_on_confirmation';
  subtotalInr: number;
  shippingInr: number;
  totalInr: number;
  telemetry: VisitorTelemetrySnapshot | null;
}): OrderRecord {
  const year = new Date().getFullYear();
  const rand = String(1000 + Math.floor(Math.random() * 9000));
  const now = new Date().toISOString();
  const order: OrderRecord = {
    orderId: `PKT-${year}-${rand}`,
    createdAt: now,
    paymentMethod: params.paymentMethod,
    subtotalInr: params.subtotalInr,
    shippingInr: params.shippingInr,
    totalInr: params.totalInr,
    status: 'placed',
    statusHistory: [{ status: 'placed', at: now }],
    items: params.items,
    address: params.address,
    telemetry: params.telemetry,
  };
  saveOrderRef({
    orderId: order.orderId,
    createdAt: now,
    status: 'placed',
    totalInr: order.totalInr,
    itemCount: order.items.reduce((s, i) => s + i.quantity, 0),
    city: order.address.city,
  });
  return order;
}

export function updateOrderStatus(orderId: string, nextStatus: OrderStatus): OrderRecord[] {
  const refs = loadOrderRefs().map((r) =>
    r.orderId === orderId ? { ...r, status: nextStatus } : r
  );
  saveValue(ORDER_REFS_KEY, refs);
  return [];
}

export function buildSafeMapsUrl(lat: number, lng: number): string | undefined {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return undefined;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return undefined;
  return `https://www.google.com/maps?q=${lat.toFixed(6)},${lng.toFixed(6)}`;
}

/** ONLY invoke when the customer explicitly taps "Use my current location" during checkout! */
export function requestCheckoutLocation(): Promise<LocationPin> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Location is not supported by this browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const accuracyMeters = Math.round(pos.coords.accuracy || 0);
        const mapsUrl = buildSafeMapsUrl(lat, lng);
        const pin: LocationPin = {
          lat,
          lng,
          accuracyMeters,
          capturedAt: new Date().toISOString(),
          mapsUrl,
        };

        try {
          const controller = new AbortController();
          const timer = globalThis.setTimeout(() => controller.abort(), 3500);
          const geoRes = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
              lat.toFixed(6)
            )}&lon=${encodeURIComponent(lng.toFixed(6))}`,
            { signal: controller.signal, headers: { Accept: 'application/json' } }
          );
          globalThis.clearTimeout(timer);
          if (geoRes.ok) {
            const geoData = (await geoRes.json()) as { display_name?: string };
            if (typeof geoData.display_name === 'string' && geoData.display_name.trim()) {
              pin.label = geoData.display_name.trim();
            }
          }
        } catch {
          // Reverse geocoding is optional; coordinates still succeed cleanly
        }

        resolve(pin);
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          reject(new Error('Location permission was denied. You can still type your address below.'));
        } else if (err.code === err.TIMEOUT) {
          reject(new Error('Location timed out. Please try again or enter your address manually.'));
        } else {
          reject(new Error('Unable to read your current location right now.'));
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  });
}

export function formatShortTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export async function sendVisitToServer(
  snapshot: VisitorTelemetrySnapshot
): Promise<{ ok: boolean; storage?: string; network?: NetworkInfo }> {
  try {
    const res = await fetch('/api/telemetry/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(snapshot),
    });
    if (!res.ok) return { ok: false };
    return (await res.json()) as { ok: boolean; storage?: string; network?: NetworkInfo };
  } catch {
    return { ok: false };
  }
}

export async function submitOrderToServer(params: {
  items: OrderItemSnapshot[];
  address: SavedAddress;
  paymentMethod: 'cod' | 'upi_on_confirmation';
  telemetry: VisitorTelemetrySnapshot | null;
}): Promise<{ ok: boolean; storage?: 'mongodb' | 'memory'; order?: OrderRecord; error?: string }> {
  try {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      storage?: 'mongodb' | 'memory';
      order?: OrderRecord;
      error?: string;
    };
    if (!res.ok || !data.order) {
      return { ok: false, error: data.error || 'Could not place order right now.' };
    }
    return { ok: true, storage: data.storage, order: data.order };
  } catch {
    return { ok: false, error: 'Network error while sending order. Saved locally as fallback.' };
  }
}

export interface PublicTrackedOrder {
  orderId: string;
  createdAt: string;
  status: OrderStatus;
  statusHistory: OrderStatusEvent[];
  paymentMethod: 'cod' | 'upi_on_confirmation';
  subtotalInr: number;
  shippingInr: number;
  totalInr: number;
  courierName?: string;
  trackingCode?: string;
  estimatedDelivery?: string;
  items: OrderItemSnapshot[];
  destination: {
    city: string;
    state: string;
    pinCode: string;
  };
}

export interface StoreSettings {
  freeShippingThreshold: number;
  flatShippingInr: number;
  codEnabled: boolean;
  upiEnabled: boolean;
  announcementText: string;
  whatsappNumber: string;
  storePaused: boolean;
  updatedAt?: string;
}

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  freeShippingThreshold: 999,
  flatShippingInr: 75,
  codEnabled: true,
  upiEnabled: true,
  announcementText: '',
  whatsappNumber: '',
  storePaused: false,
};

export type CartStage = 'browsing' | 'cart_active' | 'address_entered' | 'checked_out' | 'cleared';

export interface LiveCartRecord {
  cartId: string;
  updatedAt: string;
  createdAt: string;
  stage: CartStage;
  itemCount: number;
  subtotalInr: number;
  items: {
    id: string;
    name: string;
    variantLabel: string;
    priceInr: number;
    quantity: number;
  }[];
  city?: string;
  state?: string;
  orderId?: string;
  deviceSummary?: string;
  isp?: string;
}

const CART_ID_STORAGE_KEY = 'prakriti_cart_id_v1';

export function getOrCreateCartId(): string {
  if (typeof window === 'undefined') return 'CART-SSR';
  try {
    const existing = window.localStorage.getItem(CART_ID_STORAGE_KEY);
    if (existing && /^CRT-[A-Z0-9-]{8,32}$/.test(existing)) return existing;
    const next = `CRT-${Date.now().toString(36).toUpperCase()}-${Math.random()
      .toString(36)
      .slice(2, 8)
      .toUpperCase()}`;
    window.localStorage.setItem(CART_ID_STORAGE_KEY, next);
    return next;
  } catch {
    return `CRT-${Date.now().toString(36).toUpperCase()}-TMP`;
  }
}

export async function syncCartToServer(payload: {
  stage: CartStage;
  items: { id: string; variantLabel: string; quantity: number }[];
  city?: string;
  state?: string;
  orderId?: string;
  deviceSummary?: string;
}): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    await fetch('/api/carts/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cartId: getOrCreateCartId(),
        ...payload,
      }),
    });
  } catch {
    // Non-blocking background sync
  }
}

export async function trackOrderById(
  orderId: string
): Promise<{ ok: boolean; order?: PublicTrackedOrder; error?: string }> {
  const clean = orderId.trim().toUpperCase();
  if (!/^PKT-\d{4}-\d{4}$/.test(clean)) {
    return { ok: false, error: 'Enter a valid tracking ID (example: PKT-2026-1234).' };
  }
  try {
    const res = await fetch(`/api/orders/track/${encodeURIComponent(clean)}`, {
      headers: { Accept: 'application/json' },
    });
    const data = (await res.json()) as PublicTrackedOrder & { error?: string };
    if (!res.ok) return { ok: false, error: data.error || 'Order not found.' };
    return { ok: true, order: data };
  } catch {
    return { ok: false, error: 'Unable to reach tracking service right now.' };
  }
}

