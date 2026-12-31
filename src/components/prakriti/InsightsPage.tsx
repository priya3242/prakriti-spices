import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Battery,
  BatteryCharging,
  Check,
  Database,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  Loader2,
  Lock,
  LogOut,
  MapPin,
  Package,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldCheck,
  ShoppingCart,
  SlidersHorizontal,
  Smartphone,
  Tag,
  Trash2,
  Truck,
} from 'lucide-react';
import type { ProductItem, ProductVariant } from '../../data/prakritiCatalog';
import {
  DEFAULT_STORE_SETTINGS,
  LiveCartRecord,
  ORDER_STATUS_STEPS,
  OrderRecord,
  OrderStatus,
  StoreSettings,
  VisitorTelemetrySnapshot,
  buildSafeMapsUrl,
  collectDeviceTelemetry,
  formatShortTime,
  loadOrders,
  loadVisitLogs,
  updateOrderStatus as updateLocalOrderStatus,
} from '../../utils/deviceTelemetry';

interface InsightsPageProps {
  onNavigate: (path: string) => void;
  onStorefrontUpdated?: (payload: { products?: ProductItem[]; settings?: StoreSettings }) => void;
}

interface AdminStatusResponse {
  mongoConfigured?: boolean;
  mongoConnected?: boolean;
  mongoError?: string | null;
  dbName?: string;
  encryptionActive?: boolean;
  encryptionAlgorithm?: string;
  persistentEncryptionKey?: boolean;
  usingEnvPasscode?: boolean;
  adminClaimed: boolean;
  securityControls?: {
    originVerification: boolean;
    strictFrameHeaders: boolean;
    claimDisabled: boolean;
    idleTimeoutMinutes: number;
    passkeysConfigured: boolean;
  };
}

interface AuditLogEntry {
  eventId: string;
  at: string;
  event: string;
  actorRole: string;
  ipHash: string;
  path: string;
  detail: string;
}

type AdminTab = 'orders' | 'products' | 'carts' | 'settings' | 'visits' | 'device' | 'security';

function maskIp(ip: string): string {
  if (!ip || ip === 'Unavailable') return 'Unavailable';
  if (ip.includes('.')) {
    const parts = ip.split('.');
    return parts.length === 4 ? `${parts[0]}.${parts[1]}.*.*` : 'Hidden';
  }
  return `${ip.slice(0, 8)}:***`;
}

function maskPhoneClient(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 4) return '******';
  return `${'*'.repeat(Math.max(4, digits.length - 4))}${digits.slice(-4)}`;
}

const ALL_STATUS_OPTIONS: { id: OrderStatus; label: string }[] = [
  ...ORDER_STATUS_STEPS.map((s) => ({ id: s.id, label: s.label })),
  { id: 'cancelled', label: 'Cancelled' },
];

const CART_STAGE_LABELS: Record<LiveCartRecord['stage'], { label: string; color: string }> = {
  browsing: { label: 'Browsing', color: 'text-[#6E685B] bg-[#EFE6D4]' },
  cart_active: { label: 'Active Cart', color: 'text-[#6E4F33] bg-[#F3E2C7]' },
  address_entered: { label: 'Checkout Started', color: 'text-[#263A1B] bg-[#DCE7D2]' },
  checked_out: { label: 'Order Placed', color: 'text-[#FBF7EE] bg-[#263A1B]' },
  cleared: { label: 'Cleared', color: 'text-[#6E685B] bg-[#EAE3D5]' },
};

export const InsightsPage: React.FC<InsightsPageProps> = ({
  onNavigate,
  onStorefrontUpdated,
}) => {
  const [tab, setTab] = useState<AdminTab>('orders');
  const [liveDevice, setLiveDevice] = useState<VisitorTelemetrySnapshot | null>(null);
  const [refreshingDevice, setRefreshingDevice] = useState(false);

  // Admin bearer token held strictly in React memory (never localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminStatus, setAdminStatus] = useState<AdminStatusResponse | null>(null);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [storageMode, setStorageMode] = useState<'mongodb' | 'memory' | 'local'>('local');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [carts, setCarts] = useState<LiveCartRecord[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [visits, setVisits] = useState<VisitorTelemetrySnapshot[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [revealPii, setRevealPii] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Order inline tracking editor
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [orderDraft, setOrderDraft] = useState<{
    status: OrderStatus;
    courierName: string;
    trackingCode: string;
    estimatedDelivery: string;
    adminNote: string;
  } | null>(null);
  const [savingOrder, setSavingOrder] = useState(false);

  // Product price & stock editor
  const [productSearch, setProductSearch] = useState('');
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [productDraft, setProductDraft] = useState<{
    name: string;
    tagline: string;
    availabilityNote: string;
    featured: boolean;
    inStock: boolean;
    stockQty: string;
    variants: { label: string; weight: string; priceInr: string; mrpInr: string }[];
  } | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);

  // Cart filter
  const [cartFilter, setCartFilter] = useState<'all' | 'cart_active' | 'address_entered' | 'checked_out'>('all');

  // Settings form
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    if (!feedback) return;
    const t = globalThis.setTimeout(() => setFeedback(null), 3200);
    return () => globalThis.clearTimeout(t);
  }, [feedback]);

  const fetchLiveDevice = useCallback(async () => {
    setRefreshingDevice(true);
    try {
      const snap = await collectDeviceTelemetry('/');
      setLiveDevice(snap);
    } finally {
      setRefreshingDevice(false);
    }
  }, []);

  const fetchAdminStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/status');
      if (res.ok) {
        setAdminStatus((await res.json()) as AdminStatusResponse);
      }
    } catch {
      // Optional status check
    }
  }, []);

  const fetchOverview = useCallback(async (token: string) => {
    setLoadingOverview(true);
    try {
      const [overviewRes, auditRes] = await Promise.all([
        fetch('/api/admin/overview', {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch('/api/admin/audit-logs', {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);
      if (overviewRes.status === 401) {
        setAdminToken(null);
        return;
      }
      if (overviewRes.ok) {
        const data = (await overviewRes.json()) as {
          storage: 'mongodb' | 'memory';
          orders: OrderRecord[];
          products?: ProductItem[];
          carts?: LiveCartRecord[];
          settings?: StoreSettings;
          visits: VisitorTelemetrySnapshot[];
          meta?: AdminStatusResponse;
        };
        setStorageMode(data.storage);
        setOrders(data.orders || []);
        setVisits(data.visits || []);
        setCarts(data.carts || []);
        if (data.products) setProducts(data.products);
        if (data.settings) {
          setSettings(data.settings);
          setSettingsDraft(data.settings);
        }
        if (data.meta) setAdminStatus(data.meta);
      }
      if (auditRes.ok) {
        const auditData = (await auditRes.json()) as { logs: AuditLogEntry[] };
        setAuditLogs(auditData.logs || []);
      }
    } finally {
      setLoadingOverview(false);
    }
  }, []);

  useEffect(() => {
    void fetchAdminStatus();
  }, [fetchAdminStatus]);

  useEffect(() => {
    if (adminToken) {
      void fetchOverview(adminToken);
      void fetchLiveDevice();
      setOrders((prev) => (prev.length ? prev : loadOrders()));
      setVisits((prev) => (prev.length ? prev : loadVisitLogs()));
    }
  }, [adminToken, fetchOverview, fetchLiveDevice]);

  const summary = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== 'cancelled');
    const revenue = activeOrders.reduce((s, o) => s + o.totalInr, 0);
    const pendingOrders = orders.filter((o) =>
      ['placed', 'confirmed', 'packed'].includes(o.status)
    ).length;
    const activeCarts = carts.filter(
      (c) => c.stage === 'cart_active' || c.stage === 'address_entered'
    );
    const activeCartValue = activeCarts.reduce((s, c) => s + c.subtotalInr, 0);
    const outOfStockCount = products.filter((p) => p.inStock === false).length;
    return { revenue, pendingOrders, activeCartCount: activeCarts.length, activeCartValue, outOfStockCount };
  }, [orders, carts, products]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.collectionLabel.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
    );
  }, [products, productSearch]);

  const filteredCarts = useMemo(() => {
    if (cartFilter === 'all') return carts;
    return carts.filter((c) => c.stage === cartFilter);
  }, [carts, cartFilter]);

  const handleAdminAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const endpoint = adminStatus?.adminClaimed ? '/api/admin/login' : '/api/admin/claim';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setPassword('');
      setAdminToken(data.token);
      await fetchAdminStatus();
    } catch {
      setAuthError('Unable to reach server.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAdvanceStatus = async (orderId: string, nextStatus: OrderStatus) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      const data = (await res.json()) as { order: OrderRecord };
      setOrders((prev) => prev.map((o) => (o.orderId === orderId ? data.order : o)));
      updateLocalOrderStatus(orderId, nextStatus);
      setFeedback({ kind: 'ok', text: `${orderId} updated to ${nextStatus.replaceAll('_', ' ')}.` });
      return;
    }
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    setFeedback({ kind: 'err', text: err.error || 'Could not update order.' });
  };

  const startEditOrder = (ord: OrderRecord) => {
    setEditingOrderId(ord.orderId);
    setOrderDraft({
      status: ord.status,
      courierName: ord.courierName || '',
      trackingCode: ord.trackingCode || '',
      estimatedDelivery: ord.estimatedDelivery || '',
      adminNote: ord.adminNote || '',
    });
  };

  const handleSaveOrderDetails = async (orderId: string) => {
    if (!adminToken || !orderDraft) return;
    setSavingOrder(true);
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(orderDraft),
      });
      const data = (await res.json()) as { order?: OrderRecord; error?: string };
      if (!res.ok || !data.order) {
        setFeedback({ kind: 'err', text: data.error || 'Could not save tracking info.' });
        return;
      }
      setOrders((prev) => prev.map((o) => (o.orderId === orderId ? data.order! : o)));
      updateLocalOrderStatus(orderId, orderDraft.status);
      setEditingOrderId(null);
      setOrderDraft(null);
      setFeedback({ kind: 'ok', text: `Tracking saved for ${orderId}.` });
    } finally {
      setSavingOrder(false);
    }
  };

  const startEditProduct = (p: ProductItem) => {
    setEditingProductId(p.id);
    setProductDraft({
      name: p.name,
      tagline: p.tagline,
      availabilityNote: p.availabilityNote,
      featured: Boolean(p.featured),
      inStock: p.inStock !== false,
      stockQty: p.stockQty === null || p.stockQty === undefined ? '' : String(p.stockQty),
      variants: p.variants.map((v) => ({
        label: v.label,
        weight: v.weight,
        priceInr: String(v.priceInr),
        mrpInr: v.mrpInr ? String(v.mrpInr) : '',
      })),
    });
  };

  const handleSaveProduct = async (productId: string) => {
    if (!adminToken || !productDraft) return;
    const parsedVariants: ProductVariant[] = [];
    for (const v of productDraft.variants) {
      const priceNum = Number(v.priceInr);
      if (!v.label.trim() || !Number.isFinite(priceNum) || priceNum < 1) {
        setFeedback({ kind: 'err', text: 'Every pack option needs a label and price ≥ ₹1.' });
        return;
      }
      const mrpNum = v.mrpInr.trim() ? Number(v.mrpInr) : null;
      parsedVariants.push({
        label: v.label.trim(),
        weight: v.weight.trim() || v.label.trim(),
        priceInr: Math.round(priceNum),
        mrpInr: mrpNum && Number.isFinite(mrpNum) && mrpNum > 0 ? Math.round(mrpNum) : null,
      });
    }

    setSavingProduct(true);
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(productId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          name: productDraft.name.trim(),
          tagline: productDraft.tagline.trim(),
          availabilityNote: productDraft.availabilityNote.trim(),
          featured: productDraft.featured,
          inStock: productDraft.inStock,
          stockQty: productDraft.stockQty.trim() === '' ? null : Number(productDraft.stockQty),
          variants: parsedVariants,
        }),
      });
      const data = (await res.json()) as { product?: ProductItem; error?: string };
      if (!res.ok || !data.product) {
        setFeedback({ kind: 'err', text: data.error || 'Could not update product.' });
        return;
      }
      const nextProducts = products.map((p) => (p.id === productId ? data.product! : p));
      setProducts(nextProducts);
      onStorefrontUpdated?.({ products: nextProducts });
      setEditingProductId(null);
      setProductDraft(null);
      setFeedback({ kind: 'ok', text: `${data.product.name} updated live.` });
    } finally {
      setSavingProduct(false);
    }
  };

  const handleResetProduct = async (productId: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/products/${encodeURIComponent(productId)}/reset`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const data = (await res.json()) as { product?: ProductItem; error?: string };
    if (res.ok && data.product) {
      const nextProducts = products.map((p) => (p.id === productId ? data.product! : p));
      setProducts(nextProducts);
      onStorefrontUpdated?.({ products: nextProducts });
      setEditingProductId(null);
      setProductDraft(null);
      setFeedback({ kind: 'ok', text: `${data.product.name} reset to default.` });
    } else {
      setFeedback({ kind: 'err', text: data.error || 'Could not reset product.' });
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setSavingSettings(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(settingsDraft),
      });
      const data = (await res.json()) as { settings?: StoreSettings; error?: string };
      if (!res.ok || !data.settings) {
        setFeedback({ kind: 'err', text: data.error || 'Could not save settings.' });
        return;
      }
      setSettings(data.settings);
      setSettingsDraft(data.settings);
      onStorefrontUpdated?.({ settings: data.settings });
      setFeedback({ kind: 'ok', text: 'Storefront settings updated live.' });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleClearCarts = async () => {
    if (!adminToken) return;
    await fetch('/api/admin/carts', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    setCarts([]);
    setFeedback({ kind: 'ok', text: 'Cart tracking log cleared.' });
  };

  const handleClearVisits = async () => {
    if (!adminToken) return;
    await fetch('/api/admin/visits', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    setVisits([]);
    void fetchOverview(adminToken);
  };

  const handleLogout = async () => {
    const token = adminToken;
    setRevealPii(false);
    setAdminToken(null);
    setAuditLogs([]);
    if (token) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => undefined);
    }
  };

  const handleRevokeAll = async () => {
    if (!adminToken) return;
    const token = adminToken;
    await fetch('/api/admin/revoke-all', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => undefined);
    setRevealPii(false);
    setAdminToken(null);
    setAuditLogs([]);
  };

  return (
    <main className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-10 py-6 sm:py-10 min-h-[75vh]">
      <button
        type="button"
        onClick={() => onNavigate('/')}
        className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#6E4F33] hover:text-[#263A1B] mb-4 cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Close</span>
      </button>

      {!adminToken ? (
        <div className="max-w-sm py-8">
          <div className="flex items-center gap-2 text-[#263A1B] mb-2">
            <Lock className="h-4 w-4" />
            <h1 className="font-editorial text-[1.6rem] font-semibold">
              {adminStatus?.adminClaimed ? 'Sign In' : 'Initialize Access'}
            </h1>
          </div>
          <p className="text-[13px] leading-[1.5] text-[#5D5A4F] mb-4">
            {adminStatus?.adminClaimed
              ? 'Enter your passphrase to continue.'
              : 'Create a strong passphrase (min 10 characters).'}
          </p>
          <form onSubmit={handleAdminAuth} className="flex gap-2">
            <input
              type="password"
              required
              autoComplete="current-password"
              minLength={adminStatus?.adminClaimed ? 1 : 10}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={adminStatus?.adminClaimed ? 'Passphrase' : 'New passphrase'}
              className="flex-1 min-h-[42px] rounded-lg border border-[#D8C9AE] bg-white px-3 text-[14px] text-[#232A1C] focus:border-[#263A1B] focus:outline-none"
            />
            <button
              type="submit"
              disabled={authLoading}
              className="min-h-[42px] rounded-full bg-[#263A1B] px-5 text-[13px] font-medium text-[#FBF7EE] hover:bg-[#324A24] cursor-pointer shrink-0"
            >
              {authLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Continue'}
            </button>
          </form>
          {authError && <p className="mt-2 text-[12px] text-[#6A2C2E]">{authError}</p>}
        </div>
      ) : (
        <>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#E2D5BE] pb-5">
            <div>
              <p className="font-numeric text-[10.5px] tracking-[0.16em] text-[#6E4F33] mb-1">
                Private Workspace
              </p>
              <h1 className="font-editorial text-[2rem] sm:text-[2.5rem] leading-[1.06] font-semibold text-[#263A1B]">
                Store &amp; Tracking Console
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[12px] text-[#454740]">
              <span className="inline-flex items-center gap-1.5">
                <Database className="h-3.5 w-3.5 text-[#263A1B]" />
                {adminStatus?.mongoConnected
                  ? `MongoDB Atlas · ${adminStatus.dbName}`
                  : adminStatus?.mongoConfigured
                  ? 'Database unreachable'
                  : 'In-memory session'}
              </span>
              {settings.storePaused && (
                <span className="rounded-full bg-[#6A2C2E] px-2.5 py-0.5 text-[11px] font-medium text-[#FBF7EE]">
                  Checkout Paused
                </span>
              )}
            </div>
          </div>

          {/* Compact Live Metrics Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 py-4 border-b border-[#E2D5BE]">
            <div>
              <p className="text-[11px] font-numeric uppercase tracking-[0.12em] text-[#6E4F33]">
                Order Revenue
              </p>
              <p className="font-numeric text-[1.35rem] font-semibold text-[#263A1B] tabular-nums">
                ₹{summary.revenue.toLocaleString('en-IN')}
              </p>
              <p className="text-[11.5px] text-[#6E685B]">{summary.pendingOrders} awaiting dispatch</p>
            </div>
            <div>
              <p className="text-[11px] font-numeric uppercase tracking-[0.12em] text-[#6E4F33]">
                Active Carts
              </p>
              <p className="font-numeric text-[1.35rem] font-semibold text-[#263A1B] tabular-nums">
                {summary.activeCartCount}
              </p>
              <p className="text-[11.5px] text-[#6E685B]">
                ₹{summary.activeCartValue.toLocaleString('en-IN')} in open bags
              </p>
            </div>
            <div>
              <p className="text-[11px] font-numeric uppercase tracking-[0.12em] text-[#6E4F33]">
                Catalog Items
              </p>
              <p className="font-numeric text-[1.35rem] font-semibold text-[#263A1B] tabular-nums">
                {products.length}
              </p>
              <p className="text-[11.5px] text-[#6E685B]">
                {summary.outOfStockCount === 0 ? 'All in stock' : `${summary.outOfStockCount} out of stock`}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-numeric uppercase tracking-[0.12em] text-[#6E4F33]">
                Recorded Visits
              </p>
              <p className="font-numeric text-[1.35rem] font-semibold text-[#263A1B] tabular-nums">
                {visits.length}
              </p>
              <p className="text-[11.5px] text-[#6E685B]">
                Free ship ≥ ₹{settings.freeShippingThreshold}
              </p>
            </div>
          </div>

          {feedback && (
            <div
              role="status"
              className={`mt-4 flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-[12.5px] font-medium ${
                feedback.kind === 'ok'
                  ? 'bg-[#DCE7D2] text-[#263A1B]'
                  : 'bg-[#F4DFDF] text-[#6A2C2E]'
              }`}
            >
              {feedback.kind === 'ok' && <Check className="h-4 w-4 shrink-0" />}
              <span>{feedback.text}</span>
            </div>
          )}

          {/* Tabs */}
          <div className="flex items-center gap-5 sm:gap-7 border-b border-[#E2D5BE] mb-5 mt-2 overflow-x-auto">
            {(
              [
                { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
                { id: 'products', label: `Prices & Stock (${products.length})`, icon: Tag },
                { id: 'carts', label: `Live Carts (${carts.length})`, icon: ShoppingCart },
                { id: 'settings', label: 'Store Settings', icon: SlidersHorizontal },
                { id: 'visits', label: `Visits (${visits.length})`, icon: Globe },
                { id: 'device', label: 'This Device', icon: Smartphone },
                { id: 'security', label: 'Security', icon: ShieldCheck },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`-mb-px min-h-[44px] py-3 inline-flex items-center gap-1.5 text-[13px] font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                    tab === t.id
                      ? 'border-[#263A1B] text-[#263A1B]'
                      : 'border-transparent text-[#6E685B] hover:text-[#263A1B]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* Authenticated Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5 pb-3 border-b border-[#E2D5BE] text-[12px] text-[#454740]">
            <span className="inline-flex items-center gap-1.5 flex-wrap">
              <ShieldCheck className="h-3.5 w-3.5 text-[#263A1B]" />
              <span>
                <strong>AES-256-GCM encrypted</strong> in{' '}
                <strong>{storageMode === 'mongodb' ? 'MongoDB Atlas' : 'temporary server memory'}</strong>
                {adminStatus && !adminStatus.persistentEncryptionKey && ' (set DATA_ENCRYPTION_KEY)'}.
              </span>
              {loadingOverview && <span>Refreshing...</span>}
            </span>
            <div className="flex items-center gap-3 flex-wrap">
              {(tab === 'orders' || tab === 'visits') && (
                <button
                  type="button"
                  onClick={() => setRevealPii((v) => !v)}
                  className="inline-flex items-center gap-1 text-[#263A1B] font-medium hover:underline cursor-pointer"
                >
                  {revealPii ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {revealPii ? 'Mask PII' : 'Reveal PII'}
                </button>
              )}
              <button
                type="button"
                onClick={() => fetchOverview(adminToken)}
                className="inline-flex items-center gap-1 text-[#263A1B] hover:underline cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Refresh
              </button>
              {tab === 'visits' && visits.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearVisits}
                  className="inline-flex items-center gap-1 text-[#6A2C2E] hover:underline cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Clear Visits
                </button>
              )}
              {tab === 'carts' && carts.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearCarts}
                  className="inline-flex items-center gap-1 text-[#6A2C2E] hover:underline cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Clear Carts
                </button>
              )}
              <button
                type="button"
                onClick={handleRevokeAll}
                className="inline-flex items-center gap-1 text-[#6A2C2E] hover:underline cursor-pointer"
              >
                Revoke All
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 text-[#6E685B] hover:text-[#263A1B] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" /> Lock
              </button>
            </div>
          </div>

          {/* TAB 1: ORDERS & FULL TRACKING MANAGEMENT */}
          {tab === 'orders' && (
            <div>
              {orders.length === 0 ? (
                <p className="py-10 text-center text-[14px] text-[#6E685B]">
                  No orders recorded yet. Place an order from the shopping bag to track it here.
                </p>
              ) : (
                <div className="divide-y divide-[#E2D5BE]">
                  {orders.map((ord) => {
                    const safeMap = ord.address.locationPin
                      ? buildSafeMapsUrl(ord.address.locationPin.lat, ord.address.locationPin.lng)
                      : undefined;
                    const isEditing = editingOrderId === ord.orderId && orderDraft;
                    return (
                      <article key={ord.orderId} className="py-5 space-y-3">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Package className="h-4 w-4 text-[#263A1B]" />
                            <span className="font-numeric text-[14px] font-semibold text-[#263A1B]">
                              {ord.orderId}
                            </span>
                            <span className="font-numeric text-[11.5px] text-[#6E685B]">
                              {formatShortTime(ord.createdAt)}
                            </span>
                            {ord.trackingCode && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#DCE7D2] px-2.5 py-0.5 font-numeric text-[10.5px] font-medium text-[#263A1B]">
                                <Truck className="h-3 w-3" />
                                {ord.courierName ? `${ord.courierName}: ` : ''}
                                {ord.trackingCode}
                              </span>
                            )}
                          </div>
                          <span className="font-numeric text-[14px] font-semibold text-[#263A1B]">
                            ₹{ord.totalInr.toLocaleString('en-IN')}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-[13px]">
                          <div className="md:col-span-5">
                            <p className="text-[11px] font-numeric uppercase tracking-[0.12em] text-[#6E4F33] mb-1">
                              Customer &amp; Delivery
                            </p>
                            <p className="font-medium text-[#263A1B]">
                              {revealPii ? ord.address.fullName : `${ord.address.fullName.slice(0, 1)}***`} ·{' '}
                              {revealPii ? ord.address.phone : maskPhoneClient(ord.address.phone)}
                            </p>
                            <p className="text-[#454740]">
                              {revealPii ? (
                                <>
                                  {ord.address.street}
                                  {ord.address.landmark ? `, ${ord.address.landmark}` : ''}, {ord.address.city}, {ord.address.state} - {ord.address.pinCode}
                                </>
                              ) : (
                                <>
                                  [Street hidden] · {ord.address.city}, {ord.address.state} - {ord.address.pinCode.slice(0, 3)}***
                                </>
                              )}
                            </p>
                            {revealPii && safeMap && ord.address.locationPin && (
                              <a
                                href={safeMap}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[12px] text-[#4E603B] underline mt-1"
                              >
                                <MapPin className="h-3.5 w-3.5" />
                                GPS Pin ({ord.address.locationPin.lat.toFixed(4)}, {ord.address.locationPin.lng.toFixed(4)})
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>

                          <div className="md:col-span-4">
                            <p className="text-[11px] font-numeric uppercase tracking-[0.12em] text-[#6E4F33] mb-1">
                              Items ({ord.items.reduce((s, i) => s + i.quantity, 0)})
                            </p>
                            <ul className="space-y-0.5 text-[#454740]">
                              {ord.items.map((it, idx) => (
                                <li key={`${it.id}-${idx}`}>
                                  {it.quantity}× {it.name} ({it.variantLabel})
                                </li>
                              ))}
                            </ul>
                            <p className="text-[11.5px] text-[#6E685B] mt-1">
                              Payment: {ord.paymentMethod === 'cod' ? 'Cash on Delivery' : 'UPI on Confirmation'}
                            </p>
                          </div>

                          <div className="md:col-span-3">
                            <p className="text-[11px] font-numeric uppercase tracking-[0.12em] text-[#6E4F33] mb-1">
                              Device &amp; Network
                            </p>
                            {ord.telemetry ? (
                              <div className="text-[12px] text-[#454740] space-y-0.5">
                                <p>{ord.telemetry.deviceType} · {ord.telemetry.os} · {ord.telemetry.browser}</p>
                                <p>
                                  Battery:{' '}
                                  {ord.telemetry.battery.supported && ord.telemetry.battery.levelPercent !== null
                                    ? `${ord.telemetry.battery.levelPercent}% (${ord.telemetry.battery.powerSource})`
                                    : ord.telemetry.battery.powerSource}
                                </p>
                                <p>
                                  {ord.telemetry.network.isp} ·{' '}
                                  {revealPii ? ord.telemetry.network.ip : maskIp(ord.telemetry.network.ip)}
                                </p>
                              </div>
                            ) : (
                              <p className="text-[12px] text-[#6E685B]">Not recorded</p>
                            )}
                          </div>
                        </div>

                        {ord.adminNote && !isEditing && (
                          <p className="text-[12px] text-[#6E4F33] border-l-2 border-[#D8C9AE] pl-2.5">
                            Note: {ord.adminNote}
                          </p>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {ALL_STATUS_OPTIONS.map((st) => {
                              const active = ord.status === st.id;
                              return (
                                <button
                                  key={st.id}
                                  type="button"
                                  onClick={() => handleAdvanceStatus(ord.orderId, st.id)}
                                  className={`min-h-[32px] rounded-full px-3 text-[11.5px] font-medium cursor-pointer transition-colors ${
                                    active
                                      ? st.id === 'cancelled'
                                        ? 'bg-[#6A2C2E] text-[#FBF7EE]'
                                        : 'bg-[#263A1B] text-[#FBF7EE]'
                                      : 'border border-[#D8C9AE] bg-[#FBF7EE] text-[#263A1B] hover:bg-[#F3EAD7]'
                                  }`}
                                >
                                  {st.label}
                                </button>
                              );
                            })}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              isEditing ? setEditingOrderId(null) : startEditOrder(ord)
                            }
                            className="inline-flex min-h-[32px] items-center gap-1 rounded-full border border-[#263A1B]/40 px-3 text-[11.5px] font-medium text-[#263A1B] hover:bg-[#F3EAD7] cursor-pointer"
                          >
                            <Truck className="h-3.5 w-3.5" />
                            <span>{isEditing ? 'Cancel' : 'Edit Courier & Tracking'}</span>
                          </button>
                        </div>

                        {isEditing && orderDraft && (
                          <div className="mt-2 rounded-xl border border-[#D8C9AE] bg-[#F3EAD7]/70 p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-[12.5px]">
                            <div>
                              <label className="block text-[11px] text-[#6E4F33] mb-1">Courier Name</label>
                              <input
                                type="text"
                                value={orderDraft.courierName}
                                onChange={(e) =>
                                  setOrderDraft((d) => (d ? { ...d, courierName: e.target.value } : d))
                                }
                                placeholder="DTDC / India Post"
                                className="w-full min-h-[38px] rounded-lg border border-[#D8C9AE] bg-white px-2.5 text-[13px]"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] text-[#6E4F33] mb-1">Tracking Code / AWB</label>
                              <input
                                type="text"
                                value={orderDraft.trackingCode}
                                onChange={(e) =>
                                  setOrderDraft((d) => (d ? { ...d, trackingCode: e.target.value } : d))
                                }
                                placeholder="D849201938"
                                className="w-full min-h-[38px] rounded-lg border border-[#D8C9AE] bg-white px-2.5 text-[13px] font-numeric"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] text-[#6E4F33] mb-1">Est. Delivery</label>
                              <input
                                type="text"
                                value={orderDraft.estimatedDelivery}
                                onChange={(e) =>
                                  setOrderDraft((d) => (d ? { ...d, estimatedDelivery: e.target.value } : d))
                                }
                                placeholder="e.g. 5 Jan 2027"
                                className="w-full min-h-[38px] rounded-lg border border-[#D8C9AE] bg-white px-2.5 text-[13px]"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] text-[#6E4F33] mb-1">Private Admin Note</label>
                              <input
                                type="text"
                                value={orderDraft.adminNote}
                                onChange={(e) =>
                                  setOrderDraft((d) => (d ? { ...d, adminNote: e.target.value } : d))
                                }
                                placeholder="Confirmed by phone"
                                className="w-full min-h-[38px] rounded-lg border border-[#D8C9AE] bg-white px-2.5 text-[13px]"
                              />
                            </div>
                            <div className="sm:col-span-2 lg:col-span-4 flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingOrderId(null)}
                                className="min-h-[36px] rounded-full border border-[#D8C9AE] px-4 text-[12px] text-[#454740] cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                disabled={savingOrder}
                                onClick={() => handleSaveOrderDetails(ord.orderId)}
                                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[#263A1B] px-4 text-[12px] font-medium text-[#FBF7EE] hover:bg-[#324A24] cursor-pointer"
                              >
                                {savingOrder ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                                Save Tracking
                              </button>
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: PRODUCTS, PRICES & STOCK EDITOR */}
          {tab === 'products' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <input
                  type="search"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Search products to edit prices or stock..."
                  className="w-full sm:max-w-xs min-h-[40px] rounded-full border border-[#D8C9AE] bg-white px-4 text-[13px] text-[#232A1C] focus:border-[#263A1B] focus:outline-none"
                />
                <p className="text-[12px] text-[#6E685B]">
                  Saved prices update the storefront and checkout verification immediately.
                </p>
              </div>

              <div className="divide-y divide-[#E2D5BE]">
                {filteredProducts.map((p) => {
                  const isEditing = editingProductId === p.id && productDraft;
                  return (
                    <article key={p.id} className="py-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h2 className="font-editorial text-[1.2rem] font-semibold text-[#263A1B]">
                              {p.name}
                            </h2>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10.5px] font-medium ${
                                p.inStock === false
                                  ? 'bg-[#F4DFDF] text-[#6A2C2E]'
                                  : 'bg-[#DCE7D2] text-[#263A1B]'
                              }`}
                            >
                              {p.inStock === false ? 'Out of stock' : p.stockQty != null ? `In stock (${p.stockQty})` : 'In stock'}
                            </span>
                            {p.featured && (
                              <span className="rounded-full bg-[#F3E2C7] px-2 py-0.5 text-[10.5px] font-medium text-[#6E4F33]">
                                Featured
                              </span>
                            )}
                          </div>
                          <p className="text-[12px] text-[#6E685B]">
                            {p.collectionLabel} · {p.availabilityNote}
                          </p>
                          <div className="mt-1.5 flex flex-wrap gap-2">
                            {p.variants.map((v) => (
                              <span
                                key={v.label}
                                className="inline-flex items-baseline gap-1.5 rounded-lg border border-[#E2D5BE] bg-[#FBF7EE] px-2.5 py-1 font-numeric text-[12px] text-[#263A1B]"
                              >
                                <span className="text-[#6E685B]">{v.label}:</span>
                                <strong className="font-semibold">₹{v.priceInr}</strong>
                                {v.mrpInr && v.mrpInr > v.priceInr && (
                                  <span className="line-through text-[11px] text-[#8E8677]">
                                    ₹{v.mrpInr}
                                  </span>
                                )}
                              </span>
                            ))}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => (isEditing ? setEditingProductId(null) : startEditProduct(p))}
                          className="min-h-[38px] rounded-full border border-[#263A1B]/40 bg-[#FBF7EE] px-4 text-[12px] font-medium text-[#263A1B] hover:bg-[#F3EAD7] cursor-pointer shrink-0"
                        >
                          {isEditing ? 'Close' : 'Edit Price & Details'}
                        </button>
                      </div>

                      {isEditing && productDraft && (
                        <div className="mt-3 rounded-xl border border-[#D8C9AE] bg-[#F3EAD7]/70 p-4 space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-[12.5px]">
                            <div>
                              <label className="block text-[11px] text-[#6E4F33] mb-1">Product Name</label>
                              <input
                                type="text"
                                value={productDraft.name}
                                onChange={(e) =>
                                  setProductDraft((d) => (d ? { ...d, name: e.target.value } : d))
                                }
                                className="w-full min-h-[38px] rounded-lg border border-[#D8C9AE] bg-white px-2.5 text-[13px]"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] text-[#6E4F33] mb-1">Badge / Lot Note</label>
                              <input
                                type="text"
                                value={productDraft.availabilityNote}
                                onChange={(e) =>
                                  setProductDraft((d) =>
                                    d ? { ...d, availabilityNote: e.target.value } : d
                                  )
                                }
                                className="w-full min-h-[38px] rounded-lg border border-[#D8C9AE] bg-white px-2.5 text-[13px]"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] text-[#6E4F33] mb-1">Stock Qty (blank = unlimited)</label>
                              <input
                                type="number"
                                min={0}
                                value={productDraft.stockQty}
                                onChange={(e) =>
                                  setProductDraft((d) => (d ? { ...d, stockQty: e.target.value } : d))
                                }
                                className="w-full min-h-[38px] rounded-lg border border-[#D8C9AE] bg-white px-2.5 text-[13px] font-numeric"
                              />
                            </div>
                            <div className="sm:col-span-2 lg:col-span-3">
                              <label className="block text-[11px] text-[#6E4F33] mb-1">Short Description</label>
                              <input
                                type="text"
                                value={productDraft.tagline}
                                onChange={(e) =>
                                  setProductDraft((d) => (d ? { ...d, tagline: e.target.value } : d))
                                }
                                className="w-full min-h-[38px] rounded-lg border border-[#D8C9AE] bg-white px-2.5 text-[13px]"
                              />
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-5 text-[13px] text-[#263A1B]">
                            <label className="inline-flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={productDraft.inStock}
                                onChange={(e) =>
                                  setProductDraft((d) => (d ? { ...d, inStock: e.target.checked } : d))
                                }
                                className="h-4 w-4 accent-[#263A1B]"
                              />
                              <span>Available for purchase (In Stock)</span>
                            </label>
                            <label className="inline-flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={productDraft.featured}
                                onChange={(e) =>
                                  setProductDraft((d) => (d ? { ...d, featured: e.target.checked } : d))
                                }
                                className="h-4 w-4 accent-[#263A1B]"
                              />
                              <span>Featured on homepage</span>
                            </label>
                          </div>

                          <div className="space-y-2">
                            <p className="text-[11px] font-numeric uppercase tracking-[0.12em] text-[#6E4F33]">
                              Pack Sizes &amp; Prices (₹)
                            </p>
                            {productDraft.variants.map((v, idx) => (
                              <div
                                key={`${p.id}-v-${idx}`}
                                className="grid grid-cols-2 sm:grid-cols-12 gap-2 items-center"
                              >
                                <input
                                  type="text"
                                  value={v.label}
                                  placeholder="100 g jar"
                                  onChange={(e) =>
                                    setProductDraft((d) =>
                                      d
                                        ? {
                                            ...d,
                                            variants: d.variants.map((row, i) =>
                                              i === idx ? { ...row, label: e.target.value } : row
                                            ),
                                          }
                                        : d
                                    )
                                  }
                                  className="sm:col-span-4 min-h-[38px] rounded-lg border border-[#D8C9AE] bg-white px-2.5 text-[13px]"
                                />
                                <input
                                  type="text"
                                  value={v.weight}
                                  placeholder="100 g"
                                  onChange={(e) =>
                                    setProductDraft((d) =>
                                      d
                                        ? {
                                            ...d,
                                            variants: d.variants.map((row, i) =>
                                              i === idx ? { ...row, weight: e.target.value } : row
                                            ),
                                          }
                                        : d
                                    )
                                  }
                                  className="sm:col-span-3 min-h-[38px] rounded-lg border border-[#D8C9AE] bg-white px-2.5 text-[13px]"
                                />
                                <input
                                  type="number"
                                  min={1}
                                  value={v.priceInr}
                                  placeholder="Price ₹"
                                  onChange={(e) =>
                                    setProductDraft((d) =>
                                      d
                                        ? {
                                            ...d,
                                            variants: d.variants.map((row, i) =>
                                              i === idx ? { ...row, priceInr: e.target.value } : row
                                            ),
                                          }
                                        : d
                                    )
                                  }
                                  className="sm:col-span-2 min-h-[38px] rounded-lg border border-[#D8C9AE] bg-white px-2.5 text-[13px] font-numeric"
                                />
                                <input
                                  type="number"
                                  min={1}
                                  value={v.mrpInr}
                                  placeholder="MRP ₹"
                                  onChange={(e) =>
                                    setProductDraft((d) =>
                                      d
                                        ? {
                                            ...d,
                                            variants: d.variants.map((row, i) =>
                                              i === idx ? { ...row, mrpInr: e.target.value } : row
                                            ),
                                          }
                                        : d
                                    )
                                  }
                                  className="sm:col-span-2 min-h-[38px] rounded-lg border border-[#D8C9AE] bg-white px-2.5 text-[13px] font-numeric"
                                />
                                <button
                                  type="button"
                                  disabled={productDraft.variants.length <= 1}
                                  onClick={() =>
                                    setProductDraft((d) =>
                                      d
                                        ? { ...d, variants: d.variants.filter((_, i) => i !== idx) }
                                        : d
                                    )
                                  }
                                  aria-label="Remove pack size"
                                  className="sm:col-span-1 inline-flex h-9 w-9 items-center justify-center rounded-full text-[#6E685B] hover:text-[#6A2C2E] disabled:opacity-35 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ))}
                            {productDraft.variants.length < 8 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setProductDraft((d) =>
                                    d
                                      ? {
                                          ...d,
                                          variants: [
                                            ...d.variants,
                                            { label: '500 g pouch', weight: '500 g', priceInr: '', mrpInr: '' },
                                          ],
                                        }
                                      : d
                                  )
                                }
                                className="text-[12px] font-medium text-[#263A1B] underline underline-offset-2 cursor-pointer"
                              >
                                + Add pack size
                              </button>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#D8C9AE]">
                            <button
                              type="button"
                              onClick={() => handleResetProduct(p.id)}
                              className="inline-flex items-center gap-1 text-[12px] text-[#6E685B] hover:text-[#6A2C2E] cursor-pointer"
                            >
                              <RotateCcw className="h-3.5 w-3.5" /> Reset to default
                            </button>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingProductId(null)}
                                className="min-h-[38px] rounded-full border border-[#D8C9AE] px-4 text-[12px] text-[#454740] cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                disabled={savingProduct}
                                onClick={() => handleSaveProduct(p.id)}
                                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#263A1B] px-5 text-[12.5px] font-medium text-[#FBF7EE] hover:bg-[#324A24] cursor-pointer"
                              >
                                {savingProduct ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                                Save Live
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: LIVE SHOPPING CARTS & CHECKOUT FUNNEL */}
          {tab === 'carts' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'cart_active', label: 'Active Carts' },
                    { id: 'address_entered', label: 'Checkout Started' },
                    { id: 'checked_out', label: 'Converted to Order' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setCartFilter(f.id)}
                    className={`min-h-[34px] rounded-full px-3.5 text-[12px] font-medium cursor-pointer ${
                      cartFilter === f.id
                        ? 'bg-[#263A1B] text-[#FBF7EE]'
                        : 'border border-[#D8C9AE] bg-[#FBF7EE] text-[#263A1B]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {filteredCarts.length === 0 ? (
                <p className="py-10 text-center text-[14px] text-[#6E685B]">
                  No shopping carts recorded in this view yet.
                </p>
              ) : (
                <div className="divide-y divide-[#E2D5BE]">
                  {filteredCarts.map((c) => {
                    const badge = CART_STAGE_LABELS[c.stage] ?? CART_STAGE_LABELS.cart_active;
                    return (
                      <article key={c.cartId} className="py-4 space-y-2 text-[13px]">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-numeric text-[12.5px] font-semibold text-[#263A1B]">
                              {c.cartId}
                            </span>
                            <span className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-medium ${badge.color}`}>
                              {badge.label}
                            </span>
                            {c.orderId && (
                              <span className="font-numeric text-[11px] text-[#4E603B]">
                                → {c.orderId}
                              </span>
                            )}
                          </div>
                          <span className="font-numeric text-[14px] font-semibold text-[#263A1B]">
                            ₹{c.subtotalInr.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-[#6E685B]">
                          <span>Updated {formatShortTime(c.updatedAt)}</span>
                          <span>{c.itemCount} {c.itemCount === 1 ? 'item' : 'items'}</span>
                          {c.city && <span>{c.city}{c.state ? `, ${c.state}` : ''}</span>}
                          {c.deviceSummary && <span>{c.deviceSummary}</span>}
                        </div>
                        {c.items.length > 0 && (
                          <ul className="flex flex-wrap gap-2 pt-1">
                            {c.items.map((it, idx) => (
                              <li
                                key={`${c.cartId}-${idx}`}
                                className="rounded-lg bg-[#F3EAD7] px-2.5 py-1 text-[12px] text-[#263A1B]"
                              >
                                {it.quantity}× {it.name} ({it.variantLabel})
                              </li>
                            ))}
                          </ul>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: LIVE STORE SETTINGS */}
          {tab === 'settings' && (
            <form onSubmit={handleSaveSettings} className="max-w-2xl space-y-5 text-[13.5px]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-medium text-[#263A1B] mb-1">
                    Free Shipping Threshold (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100000}
                    value={settingsDraft.freeShippingThreshold}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({
                        ...s,
                        freeShippingThreshold: Number(e.target.value),
                      }))
                    }
                    className="w-full min-h-[42px] rounded-lg border border-[#D8C9AE] bg-white px-3 font-numeric"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#263A1B] mb-1">
                    Flat Delivery Charge (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={5000}
                    value={settingsDraft.flatShippingInr}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({
                        ...s,
                        flatShippingInr: Number(e.target.value),
                      }))
                    }
                    className="w-full min-h-[42px] rounded-lg border border-[#D8C9AE] bg-white px-3 font-numeric"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#263A1B] mb-1">
                  Storefront Announcement Banner (optional)
                </label>
                <input
                  type="text"
                  maxLength={180}
                  value={settingsDraft.announcementText}
                  onChange={(e) =>
                    setSettingsDraft((s) => ({ ...s, announcementText: e.target.value }))
                  }
                  placeholder="e.g. Fresh harvest batch now shipping across Kerala & India!"
                  className="w-full min-h-[42px] rounded-lg border border-[#D8C9AE] bg-white px-3"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#263A1B] mb-1">
                  WhatsApp Support Number (optional)
                </label>
                <input
                  type="tel"
                  value={settingsDraft.whatsappNumber}
                  onChange={(e) =>
                    setSettingsDraft((s) => ({ ...s, whatsappNumber: e.target.value }))
                  }
                  placeholder="+91 98470 00000"
                  className="w-full min-h-[42px] rounded-lg border border-[#D8C9AE] bg-white px-3 font-numeric"
                />
              </div>

              <div className="space-y-2.5 pt-2 border-t border-[#E2D5BE]">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settingsDraft.codEnabled}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({ ...s, codEnabled: e.target.checked }))
                    }
                    className="h-4 w-4 accent-[#263A1B]"
                  />
                  <span>Enable Cash on Delivery (COD)</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settingsDraft.upiEnabled}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({ ...s, upiEnabled: e.target.checked }))
                    }
                    className="h-4 w-4 accent-[#263A1B]"
                  />
                  <span>Enable UPI on Confirmation</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer text-[#6A2C2E]">
                  <input
                    type="checkbox"
                    checked={settingsDraft.storePaused}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({ ...s, storePaused: e.target.checked }))
                    }
                    className="h-4 w-4 accent-[#6A2C2E]"
                  />
                  <span>Pause new checkouts temporarily</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#263A1B] px-6 text-[13.5px] font-medium text-[#FBF7EE] hover:bg-[#324A24] cursor-pointer"
              >
                {savingSettings ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save Store Settings
              </button>
            </form>
          )}

          {/* TAB 5: VISITOR TELEMETRY HISTORY */}
          {tab === 'visits' && (
            <div>
              {visits.length === 0 ? (
                <p className="py-10 text-center text-[14px] text-[#6E685B]">
                  No visits recorded yet.
                </p>
              ) : (
                <div className="divide-y divide-[#E2D5BE]">
                  {visits.map((v) => (
                    <div key={v.visitId} className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2 text-[12.5px]">
                      <div className="sm:col-span-3">
                        <p className="font-medium text-[#263A1B]">{v.deviceType} · {v.os}</p>
                        <p className="text-[#6E685B]">{v.browser} · {formatShortTime(v.visitedAt)}</p>
                      </div>
                      <div className="sm:col-span-3">
                        <p className="text-[#263A1B]">
                          {v.battery.supported && v.battery.levelPercent !== null
                            ? `${v.battery.levelPercent}% · ${v.battery.powerSource}`
                            : `Battery: ${v.battery.powerSource}`}
                        </p>
                        <p className="text-[#6E685B] text-[11.5px]">{v.screen} · {v.network.effectiveType}</p>
                      </div>
                      <div className="sm:col-span-4">
                        <p className="font-medium text-[#263A1B]">{v.network.isp}</p>
                        <p className="font-numeric text-[11.5px] text-[#6E685B] break-all">
                          {revealPii ? v.network.ip : maskIp(v.network.ip)} · {v.network.city}, {v.network.region}
                        </p>
                      </div>
                      <div className="sm:col-span-2 sm:text-right">
                        <p className="font-numeric text-[11.5px] text-[#454740] truncate">{v.path}</p>
                        <p className="text-[11px] text-[#6E685B]">MAC blocked</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 6: THIS DEVICE SNAPSHOT */}
          {tab === 'device' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[13.5px] text-[#454740]">
                  Live snapshot read directly from your browser and our server network lookup.
                </p>
                <button
                  type="button"
                  onClick={fetchLiveDevice}
                  disabled={refreshingDevice}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#D8C9AE] bg-[#FBF7EE] px-4 text-[12.5px] font-medium text-[#263A1B] hover:bg-[#F3EAD7] cursor-pointer shrink-0"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${refreshingDevice ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              </div>

              {!liveDevice ? (
                <div className="py-10 text-center text-[#6E685B]">
                  <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2" />
                  Reading device &amp; network details...
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-x-10 gap-y-6">
                  <div>
                    <h2 className="inline-flex items-center gap-1.5 font-editorial text-[1.35rem] font-semibold text-[#263A1B] border-b border-[#E2D5BE] pb-2 mb-3 w-full">
                      <Smartphone className="h-4 w-4 text-[#6E4F33]" /> Device &amp; Browser
                    </h2>
                    <dl className="divide-y divide-[#E2D5BE]/70 text-[13px]">
                      <div className="py-2 flex justify-between gap-3"><dt className="text-[#6E685B]">Type</dt><dd className="font-medium text-[#263A1B]">{liveDevice.deviceType}</dd></div>
                      <div className="py-2 flex justify-between gap-3"><dt className="text-[#6E685B]">OS</dt><dd className="font-medium text-[#263A1B]">{liveDevice.os}</dd></div>
                      <div className="py-2 flex justify-between gap-3"><dt className="text-[#6E685B]">Browser</dt><dd className="font-medium text-[#263A1B]">{liveDevice.browser}</dd></div>
                      <div className="py-2 flex justify-between gap-3"><dt className="text-[#6E685B]">Screen</dt><dd className="font-numeric text-[#263A1B]">{liveDevice.screen} ({liveDevice.pixelRatio}×)</dd></div>
                      <div className="py-2 flex justify-between gap-3"><dt className="text-[#6E685B]">Viewport</dt><dd className="font-numeric text-[#263A1B]">{liveDevice.viewport}</dd></div>
                      <div className="py-2 flex justify-between gap-3"><dt className="text-[#6E685B]">CPU / RAM</dt><dd className="font-numeric text-[#263A1B]">{liveDevice.cpuCores ?? '—'} cores / {liveDevice.memoryGb ?? '—'} GB</dd></div>
                      <div className="py-2 flex justify-between gap-3"><dt className="text-[#6E685B]">Language</dt><dd className="text-[#263A1B]">{liveDevice.language}</dd></div>
                      <div className="py-2 flex justify-between gap-3"><dt className="text-[#6E685B]">Timezone</dt><dd className="text-[#263A1B] text-right">{liveDevice.timezone}</dd></div>
                    </dl>
                  </div>

                  <div>
                    <h2 className="inline-flex items-center gap-1.5 font-editorial text-[1.35rem] font-semibold text-[#263A1B] border-b border-[#E2D5BE] pb-2 mb-3 w-full">
                      {liveDevice.battery.charging ? (
                        <BatteryCharging className="h-4 w-4 text-[#4E603B]" />
                      ) : (
                        <Battery className="h-4 w-4 text-[#6E4F33]" />
                      )}
                      Battery &amp; Power
                    </h2>
                    <dl className="divide-y divide-[#E2D5BE]/70 text-[13px]">
                      <div className="py-2 flex justify-between gap-3">
                        <dt className="text-[#6E685B]">Charge level</dt>
                        <dd className="font-numeric font-medium text-[#263A1B]">
                          {liveDevice.battery.supported && liveDevice.battery.levelPercent !== null
                            ? `${liveDevice.battery.levelPercent}%`
                            : 'Unavailable'}
                        </dd>
                      </div>
                      <div className="py-2 flex justify-between gap-3">
                        <dt className="text-[#6E685B]">Power state</dt>
                        <dd className="font-medium text-[#263A1B]">{liveDevice.battery.powerSource}</dd>
                      </div>
                      <div className="py-2">
                        <dt className="text-[#6E685B] text-[12px] mb-0.5">Browser note</dt>
                        <dd className="text-[12.5px] text-[#454740]">{liveDevice.battery.note}</dd>
                      </div>
                      <div className="py-2">
                        <dt className="text-[#6E685B] text-[12px] mb-0.5">MAC address</dt>
                        <dd className="text-[12.5px] text-[#6A2C2E]">{liveDevice.macAddress}</dd>
                      </div>
                    </dl>
                  </div>

                  <div>
                    <h2 className="inline-flex items-center gap-1.5 font-editorial text-[1.35rem] font-semibold text-[#263A1B] border-b border-[#E2D5BE] pb-2 mb-3 w-full">
                      <Globe className="h-4 w-4 text-[#6E4F33]" /> Network &amp; Operator
                    </h2>
                    <dl className="divide-y divide-[#E2D5BE]/70 text-[13px]">
                      <div className="py-2 flex justify-between gap-3"><dt className="text-[#6E685B]">Public IP</dt><dd className="font-numeric text-[#263A1B] break-all text-right">{liveDevice.network.ip}</dd></div>
                      <div className="py-2 flex justify-between gap-3"><dt className="text-[#6E685B]">Operator / ISP</dt><dd className="font-medium text-[#263A1B] text-right">{liveDevice.network.isp}</dd></div>
                      <div className="py-2 flex justify-between gap-3"><dt className="text-[#6E685B]">Organization</dt><dd className="text-[#263A1B] text-right">{liveDevice.network.org}</dd></div>
                      <div className="py-2 flex justify-between gap-3"><dt className="text-[#6E685B]">ASN</dt><dd className="font-numeric text-[#263A1B]">{liveDevice.network.asn}</dd></div>
                      <div className="py-2 flex justify-between gap-3"><dt className="text-[#6E685B]">Approx. area</dt><dd className="text-[#263A1B] text-right">{liveDevice.network.city}, {liveDevice.network.region}</dd></div>
                      <div className="py-2 flex justify-between gap-3"><dt className="text-[#6E685B]">Connection</dt><dd className="font-numeric text-[#263A1B]">{liveDevice.network.effectiveType} {liveDevice.network.downlinkMbps !== null ? `(${liveDevice.network.downlinkMbps} Mbps)` : ''}</dd></div>
                      <div className="py-2 flex justify-between gap-3"><dt className="text-[#6E685B]">Latency (RTT)</dt><dd className="font-numeric text-[#263A1B]">{liveDevice.network.rttMs !== null ? `${liveDevice.network.rttMs} ms` : 'Unavailable'}</dd></div>
                    </dl>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 7: SECURITY AUDIT LOG */}
          {tab === 'security' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 border-b border-[#E2D5BE] pb-5 text-[12.5px]">
                <div>
                  <p className="text-[#6E685B] text-[11px] uppercase tracking-[0.12em]">Field Encryption</p>
                  <p className="font-medium text-[#263A1B] mt-0.5">
                    AES-256-GCM ({adminStatus?.persistentEncryptionKey ? 'persistent key' : 'temporary key'})
                  </p>
                </div>
                <div>
                  <p className="text-[#6E685B] text-[11px] uppercase tracking-[0.12em]">Origin Verification</p>
                  <p className="font-medium text-[#263A1B] mt-0.5">
                    {adminStatus?.securityControls?.originVerification ? 'Enabled' : 'Pending Cloudflare secret'}
                  </p>
                </div>
                <div>
                  <p className="text-[#6E685B] text-[11px] uppercase tracking-[0.12em]">Idle Session Timeout</p>
                  <p className="font-medium text-[#263A1B] mt-0.5">
                    {adminStatus?.securityControls?.idleTimeoutMinutes ?? 30} min (revocable)
                  </p>
                </div>
                <div>
                  <p className="text-[#6E685B] text-[11px] uppercase tracking-[0.12em]">Passkeys &amp; Edge MFA</p>
                  <p className="font-medium text-[#6A2C2E] mt-0.5">
                    Pending domain &amp; Cloudflare Access
                  </p>
                </div>
              </div>

              {auditLogs.length === 0 ? (
                <p className="py-8 text-center text-[14px] text-[#6E685B]">
                  No security events recorded yet.
                </p>
              ) : (
                <div className="divide-y divide-[#E2D5BE]">
                  {auditLogs.map((entry) => (
                    <div key={entry.eventId} className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-2 text-[12.5px]">
                      <div className="sm:col-span-3">
                        <p className="font-numeric font-medium text-[#263A1B]">{entry.event}</p>
                        <p className="font-numeric text-[11px] text-[#6E685B]">{formatShortTime(entry.at)}</p>
                      </div>
                      <div className="sm:col-span-2 text-[#454740]">{entry.actorRole}</div>
                      <div className="sm:col-span-4 text-[#454740]">{entry.detail || entry.path}</div>
                      <div className="sm:col-span-3 sm:text-right font-numeric text-[11px] text-[#6E685B] truncate">
                        {entry.path} · {entry.ipHash.slice(0, 8)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </main>
  );
};
