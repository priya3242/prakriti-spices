import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Battery,
  BatteryCharging,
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
  ShieldCheck,
  Smartphone,
  Trash2,
} from 'lucide-react';
import {
  ORDER_STATUS_STEPS,
  OrderRecord,
  OrderStatus,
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
}

interface AdminStatusResponse {
  mongoConfigured: boolean;
  mongoConnected: boolean;
  mongoError: string | null;
  dbName: string;
  encryptionActive?: boolean;
  encryptionAlgorithm?: string;
  persistentEncryptionKey?: boolean;
  usingEnvPasscode: boolean;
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

export const InsightsPage: React.FC<InsightsPageProps> = ({ onNavigate }) => {
  const [tab, setTab] = useState<'device' | 'orders' | 'visits' | 'security'>('device');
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
  const [visits, setVisits] = useState<VisitorTelemetrySnapshot[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [revealPii, setRevealPii] = useState(false);

  const fetchLiveDevice = useCallback(async () => {
    setRefreshingDevice(true);
    try {
      const snap = await collectDeviceTelemetry('/insights/');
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
      // Server status optional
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
          visits: VisitorTelemetrySnapshot[];
        };
        setStorageMode(data.storage);
        setOrders(data.orders || []);
        setVisits(data.visits || []);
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
    void fetchLiveDevice();
    void fetchAdminStatus();
    setOrders(loadOrders());
    setVisits(loadVisitLogs());
  }, [fetchLiveDevice, fetchAdminStatus]);

  useEffect(() => {
    if (adminToken) {
      void fetchOverview(adminToken);
    }
  }, [adminToken, fetchOverview]);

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
    if (adminToken) {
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
        return;
      }
    }
    setOrders(updateLocalOrderStatus(orderId, nextStatus));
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
    <main className="mx-auto max-w-[1120px] px-4 sm:px-6 lg:px-10 py-6 sm:py-10 min-h-[70vh]">
      <button
        type="button"
        onClick={() => onNavigate('/')}
        className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#6E4F33] hover:text-[#263A1B] mb-4 cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Store</span>
      </button>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#E2D5BE] pb-5">
        <div>
          <p className="font-numeric text-[10.5px] tracking-[0.16em] text-[#6E4F33] mb-1">
            Order Tracking &amp; Device Log
          </p>
          <h1 className="font-editorial text-[2rem] sm:text-[2.6rem] leading-[1.06] font-semibold text-[#263A1B]">
            Visitor &amp; Order Insights
          </h1>
        </div>

        <div className="flex items-center gap-2 text-[12px] text-[#454740]">
          <Database className="h-3.5 w-3.5 text-[#263A1B]" />
          <span>
            {adminStatus?.mongoConnected
              ? `MongoDB Atlas · ${adminStatus.dbName}`
              : adminStatus?.mongoConfigured
              ? 'MongoDB URI set (connection error)'
              : 'Temporary mode (set MONGODB_URI secret)'}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-5 sm:gap-8 border-b border-[#E2D5BE] mb-6 overflow-x-auto">
        {(
          [
            { id: 'device', label: 'This Device' },
            { id: 'orders', label: `Orders (${orders.length})` },
            { id: 'visits', label: `Visits (${visits.length})` },
            { id: 'security', label: 'Security Log' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`-mb-px min-h-[44px] py-3 text-[13.5px] font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              tab === t.id
                ? 'border-[#263A1B] text-[#263A1B]'
                : 'border-transparent text-[#6E685B] hover:text-[#263A1B]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Current Device Live Snapshot */}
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

      {/* Owner Auth Gate for Orders, Full Visit Log & Security Log */}
      {(tab === 'orders' || tab === 'visits' || tab === 'security') && !adminToken && (
        <div className="max-w-md border-l-2 border-[#C88A1E] pl-5 py-2 my-4">
          <div className="flex items-center gap-2 text-[#263A1B] mb-1.5">
            {adminStatus?.adminClaimed ? <Lock className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
            <h2 className="font-editorial text-[1.45rem] font-semibold">
              {adminStatus?.adminClaimed ? 'Owner Sign-In' : 'Set Up Owner Password'}
            </h2>
          </div>
          <p className="text-[13px] leading-[1.55] text-[#454740] mb-4">
            {adminStatus?.adminClaimed
              ? 'Sign in to decrypt orders, visitor logs, and security audit events. Sessions lock automatically after 30 minutes of inactivity.'
              : 'First-time setup: choose a strong owner password (min 10 chars). Before production launch, set MONGODB_URI, DATA_ENCRYPTION_KEY, ADMIN_PASSCODE, and ALLOW_ADMIN_CLAIM=false in Secrets.'}
          </p>
          <form onSubmit={handleAdminAuth} className="flex gap-2">
            <input
              type="password"
              required
              minLength={adminStatus?.adminClaimed ? 1 : 10}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={adminStatus?.adminClaimed ? 'Enter passcode' : 'Create password (min 10 chars)'}
              className="flex-1 min-h-[42px] rounded-lg border border-[#D8C9AE] bg-white px-3 text-[14px] text-[#232A1C] focus:border-[#263A1B] focus:outline-none"
            />
            <button
              type="submit"
              disabled={authLoading}
              className="min-h-[42px] rounded-full bg-[#263A1B] px-5 text-[13px] font-medium text-[#FBF7EE] hover:bg-[#324A24] cursor-pointer shrink-0"
            >
              {authLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : adminStatus?.adminClaimed ? 'Sign In' : 'Save & Enter'}
            </button>
          </form>
          {authError && <p className="mt-2 text-[12px] text-[#6A2C2E]">{authError}</p>}
        </div>
      )}

      {/* Authenticated Header Bar */}
      {(tab === 'orders' || tab === 'visits' || tab === 'security') && adminToken && (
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
            <button
              type="button"
              onClick={() => setRevealPii((v) => !v)}
              className="inline-flex items-center gap-1 text-[#263A1B] font-medium hover:underline cursor-pointer"
            >
              {revealPii ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {revealPii ? 'Mask PII' : 'Reveal PII'}
            </button>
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
      )}

      {/* Tab 2: Orders & Tracking Management */}
      {tab === 'orders' && adminToken && (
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
                return (
                  <article key={ord.orderId} className="py-5 space-y-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Package className="h-4 w-4 text-[#263A1B]" />
                        <span className="font-numeric text-[14px] font-semibold text-[#263A1B]">
                          {ord.orderId}
                        </span>
                        <span className="font-numeric text-[11.5px] text-[#6E685B]">
                          {formatShortTime(ord.createdAt)}
                        </span>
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

                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-[11px] font-numeric text-[#6E685B] mr-1">Update status:</span>
                      {ORDER_STATUS_STEPS.map((st) => {
                        const active = ord.status === st.id;
                        return (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => handleAdvanceStatus(ord.orderId, st.id)}
                            className={`min-h-[34px] rounded-full px-3 text-[11.5px] font-medium cursor-pointer transition-colors ${
                              active
                                ? 'bg-[#263A1B] text-[#FBF7EE]'
                                : 'border border-[#D8C9AE] bg-[#FBF7EE] text-[#263A1B] hover:bg-[#F3EAD7]'
                            }`}
                          >
                            {st.label}
                          </button>
                        );
                      })}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Visitor Telemetry History */}
      {tab === 'visits' && adminToken && (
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
      {/* Tab 4: Security Audit Log & Honest Control Status */}
      {tab === 'security' && adminToken && (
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
    </main>
  );
};
