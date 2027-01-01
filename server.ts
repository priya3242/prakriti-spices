import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MongoClient, type Db, type Collection } from 'mongodb';
import { createServer as createViteServer } from 'vite';
import { PRODUCTS } from './src/data/prakritiCatalog.ts';
import {
  IS_PERSISTENT_ENC_KEY,
  type EncryptedEnvelope,
  createBlindHash,
  createRateLimiter,
  decryptJson,
  encryptJson,
  getRequestIpHash,
  isCloudflareOriginCheckEnabled,
  maskPhone,
  requireJsonContentType,
  safeEqualString,
  securityHeaders,
  verifyCloudflareOrigin,
  verifySameOriginOrAllowed,
} from './server-security.ts';
import {
  buildCatalogJson,
  buildImagesJson,
  buildLlmsFullTxt,
  buildLlmsTxt,
  buildResearchJson,
  buildRobotsTxt,
  buildServerJsonLd,
  buildServerNoscriptSummary,
  safeJsonForScript,
} from './server-ai-seo.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';
const DEFAULT_FREE_SHIPPING_THRESHOLD = 999;
const DEFAULT_FLAT_SHIPPING_INR = 75;
const ALLOWED_STATUSES = [
  'placed',
  'confirmed',
  'packed',
  'shipped',
  'out_for_delivery',
  'delivered',
  'cancelled',
] as const;
type OrderStatus = (typeof ALLOWED_STATUSES)[number];
type AdminRole = 'owner' | 'administrator' | 'editor' | 'research_reviewer';
const ALLOWED_CART_STAGES = [
  'browsing',
  'cart_active',
  'address_entered',
  'checked_out',
  'cleared',
] as const;
type CartStage = (typeof ALLOWED_CART_STAGES)[number];
const ORDER_ID_RE = /^PKT-\d{4}-\d{4}$/;
const CART_ID_RE = /^CRT-[A-Z0-9-]{8,32}$/;
const PIN_RE = /^\d{6}$/;

// Ephemeral HMAC key for Bearer sessions (never stored in browser localStorage)
const SESSION_KEY = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const SESSION_IDLE_MS = 30 * 60 * 1000;

interface VisitPlain {
  visitId: string;
  visitedAt: string;
  path: string;
  referrer: string;
  deviceType: string;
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
  battery: {
    supported: boolean;
    levelPercent: number | null;
    charging: boolean | null;
    powerSource: string;
    note: string;
  };
  network: {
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
    lookupStatus: string;
  };
}

/** Stored shape in MongoDB Atlas: sensitive IP, ISP, UA, location & device info are AES-256-GCM encrypted! */
interface StoredVisitDoc {
  visitId: string;
  visitedAt: string;
  path: string;
  ipHash: string;
  encryptedMeta: EncryptedEnvelope;
}

interface OrderAddress {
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
  locationPin?: {
    lat: number;
    lng: number;
    accuracyMeters: number;
    capturedAt: string;
    label?: string;
    mapsUrl?: string;
  } | null;
  updatedAt: string;
}

interface OrderPlain {
  orderId: string;
  createdAt: string;
  paymentMethod: 'cod' | 'upi_on_confirmation';
  subtotalInr: number;
  shippingInr: number;
  totalInr: number;
  status: OrderStatus;
  statusHistory: { status: OrderStatus; at: string }[];
  courierName?: string;
  trackingCode?: string;
  estimatedDelivery?: string;
  adminNote?: string;
  items: {
    id: string;
    name: string;
    variantLabel: string;
    priceInr: number;
    quantity: number;
    image: string;
  }[];
  address: OrderAddress;
  telemetry: VisitPlain | null;
}

/** Stored shape in MongoDB Atlas: full PII (name, phone, email, address, GPS pin, telemetry) is AES-256-GCM encrypted! */
interface StoredOrderDoc {
  orderId: string;
  createdAt: string;
  paymentMethod: 'cod' | 'upi_on_confirmation';
  subtotalInr: number;
  shippingInr: number;
  totalInr: number;
  status: OrderStatus;
  statusHistory: { status: OrderStatus; at: string }[];
  courierName?: string;
  trackingCode?: string;
  estimatedDelivery?: string;
  adminNote?: string;
  items: OrderPlain['items'];
  publicDestination: {
    city: string;
    state: string;
    pinPrefix: string;
  };
  phoneHash: string;
  encryptedCustomerData: EncryptedEnvelope;
}

interface ProductVariantOverride {
  label: string;
  weight: string;
  priceInr: number;
  mrpInr?: number | null;
}

interface ProductOverrideDoc {
  _id: string; // productId
  name?: string;
  tagline?: string;
  availabilityNote?: string;
  featured?: boolean;
  inStock?: boolean;
  stockQty?: number | null;
  variants?: ProductVariantOverride[];
  updatedAt: string;
}

interface StoreSettingsDoc {
  freeShippingThreshold: number;
  flatShippingInr: number;
  codEnabled: boolean;
  upiEnabled: boolean;
  announcementText: string;
  whatsappNumber: string;
  storePaused: boolean;
  updatedAt: string;
}

const DEFAULT_STORE_SETTINGS: StoreSettingsDoc = {
  freeShippingThreshold: DEFAULT_FREE_SHIPPING_THRESHOLD,
  flatShippingInr: DEFAULT_FLAT_SHIPPING_INR,
  codEnabled: true,
  upiEnabled: true,
  announcementText: '',
  whatsappNumber: '',
  storePaused: false,
  updatedAt: new Date(0).toISOString(),
};

interface StoredCartDoc {
  cartId: string;
  createdAt: string;
  updatedAt: string;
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
  ipHash: string;
}

interface SettingDoc {
  _id: string;
  salt?: string;
  hash?: string;
  sessionVersion?: number;
  storeConfig?: StoreSettingsDoc;
  updatedAt: string;
}

interface SessionDoc {
  sessionId: string;
  role: AdminRole;
  sessionVersion: number;
  createdAt: number;
  lastSeenAt: number;
  expiresAt: number;
  revoked: boolean;
  ipHash: string;
}

type AuditEventType =
  | 'admin_claimed'
  | 'admin_claim_blocked'
  | 'admin_login_success'
  | 'admin_login_failed'
  | 'admin_access_denied'
  | 'session_revoked'
  | 'all_sessions_revoked'
  | 'order_status_updated'
  | 'product_updated'
  | 'product_reset'
  | 'settings_updated'
  | 'carts_cleared'
  | 'visits_cleared'
  | 'origin_check_failed'
  | 'csrf_origin_blocked'
  | 'rate_limit_triggered';

interface AuditLogDoc {
  eventId: string;
  at: string;
  event: AuditEventType;
  actorRole: AdminRole | 'anonymous' | 'system';
  ipHash: string;
  path: string;
  detail: string;
}

// ---------------------------------------------------------------------------
// MongoDB Atlas connection (graceful lazy connect + indexes)
// ---------------------------------------------------------------------------
let mongoClient: MongoClient | null = null;
let mongoDb: Db | null = null;
let mongoConnectFailed = false;
let mongoConnecting: Promise<Db | null> | null = null;

// Temporary encrypted-in-memory fallback ONLY when MONGODB_URI is unset
const memVisits: StoredVisitDoc[] = [];
const memOrders: StoredOrderDoc[] = [];
const memCarts = new Map<string, StoredCartDoc>();
const memProductOverrides = new Map<string, ProductOverrideDoc>();
let memStoreSettings: StoreSettingsDoc = { ...DEFAULT_STORE_SETTINGS };
const memSessions = new Map<string, SessionDoc>();
const memAuditLogs: AuditLogDoc[] = [];
let memSessionVersion = 1;
let memAdminCred: { salt: string; hash: string } | null = null;

function isMongoConfigured(): boolean {
  const uri = (process.env.MONGODB_URI || '').trim();
  return uri.startsWith('mongodb://') || uri.startsWith('mongodb+srv://');
}

async function getDb(): Promise<Db | null> {
  if (!isMongoConfigured()) return null;
  if (mongoDb) return mongoDb;
  if (mongoConnecting) return mongoConnecting;

  mongoConnecting = (async () => {
    try {
      const uri = (process.env.MONGODB_URI || '').trim();
      const dbName = (process.env.MONGODB_DB_NAME || 'prakriti_spices').trim() || 'prakriti_spices';
      const client = new MongoClient(uri, {
        serverSelectionTimeoutMS: 5000,
        maxPoolSize: 10,
      });
      await client.connect();
      const db = client.db(dbName);
      await db.command({ ping: 1 });

      await Promise.all([
        db.collection<StoredVisitDoc>('visits').createIndex({ visitedAt: -1 }),
        db.collection<StoredVisitDoc>('visits').createIndex({ ipHash: 1 }),
        db.collection<StoredOrderDoc>('orders').createIndex({ orderId: 1 }, { unique: true }),
        db.collection<StoredOrderDoc>('orders').createIndex({ createdAt: -1 }),
        db.collection<StoredCartDoc>('carts').createIndex({ cartId: 1 }, { unique: true }),
        db.collection<StoredCartDoc>('carts').createIndex({ updatedAt: -1 }),
        db.collection<SessionDoc>('sessions').createIndex({ sessionId: 1 }, { unique: true }),
        db.collection<SessionDoc>('sessions').createIndex({ expiresAt: 1 }),
        db.collection<AuditLogDoc>('audit_logs').createIndex({ at: -1 }),
        db.collection<AuditLogDoc>('audit_logs').createIndex({ event: 1 }),
      ]);

      mongoClient = client;
      mongoDb = db;
      mongoConnectFailed = false;
      return db;
    } catch {
      mongoConnectFailed = true;
      mongoDb = null;
      return null;
    } finally {
      mongoConnecting = null;
    }
  })();

  return mongoConnecting;
}

function getCollections(db: Db): {
  visits: Collection<StoredVisitDoc>;
  orders: Collection<StoredOrderDoc>;
  carts: Collection<StoredCartDoc>;
  productOverrides: Collection<ProductOverrideDoc>;
  settings: Collection<SettingDoc>;
  sessions: Collection<SessionDoc>;
  auditLogs: Collection<AuditLogDoc>;
} {
  return {
    visits: db.collection<StoredVisitDoc>('visits'),
    orders: db.collection<StoredOrderDoc>('orders'),
    carts: db.collection<StoredCartDoc>('carts'),
    productOverrides: db.collection<ProductOverrideDoc>('catalog_overrides'),
    settings: db.collection<SettingDoc>('settings'),
    sessions: db.collection<SessionDoc>('sessions'),
    auditLogs: db.collection<AuditLogDoc>('audit_logs'),
  };
}

async function getMergedProducts() {
  const overrideMap = new Map<string, ProductOverrideDoc>();
  const db = await getDb();
  if (db) {
    const docs = await getCollections(db).productOverrides.find({}).toArray();
    for (const d of docs) overrideMap.set(d._id, d);
  } else {
    for (const [k, v] of memProductOverrides.entries()) overrideMap.set(k, v);
  }

  return PRODUCTS.map((base) => {
    const ov = overrideMap.get(base.id);
    if (!ov) {
      return {
        ...base,
        inStock: true,
        stockQty: null as number | null,
      };
    }
    return {
      ...base,
      name: ov.name || base.name,
      tagline: ov.tagline || base.tagline,
      availabilityNote: ov.availabilityNote ?? base.availabilityNote,
      featured: typeof ov.featured === 'boolean' ? ov.featured : Boolean(base.featured),
      inStock: typeof ov.inStock === 'boolean' ? ov.inStock : true,
      stockQty: typeof ov.stockQty === 'number' ? ov.stockQty : null,
      variants: ov.variants && ov.variants.length > 0 ? ov.variants : base.variants,
      updatedAt: ov.updatedAt,
    };
  });
}

async function getStoreSettings(): Promise<StoreSettingsDoc> {
  const db = await getDb();
  if (db) {
    const doc = await getCollections(db).settings.findOne({ _id: 'storefront_config' });
    if (doc?.storeConfig) {
      return { ...DEFAULT_STORE_SETTINGS, ...doc.storeConfig };
    }
    return { ...DEFAULT_STORE_SETTINGS };
  }
  return { ...DEFAULT_STORE_SETTINGS, ...memStoreSettings };
}

// ---------------------------------------------------------------------------
// Input sanitization & authentication helpers
// ---------------------------------------------------------------------------
function safeStr(val: unknown, maxLen: number, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  return val.trim().slice(0, maxLen);
}

function safeNumOrNull(val: unknown, min: number, max: number): number | null {
  if (typeof val !== 'number' || !Number.isFinite(val)) return null;
  if (val < min || val > max) return null;
  return val;
}

function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { salt: actualSalt, hash: derived };
}

function safeEqualHex(a: string, b: string): boolean {
  try {
    const ba = Buffer.from(a, 'hex');
    const bb = Buffer.from(b, 'hex');
    if (ba.length !== bb.length) return false;
    return crypto.timingSafeEqual(ba, bb);
  } catch {
    return false;
  }
}

const safeEqualText = safeEqualString;

interface AuthedRequest extends Request {
  adminSession?: {
    sessionId: string;
    role: AdminRole;
  };
}

async function recordAuditEvent(
  event: AuditEventType,
  req: Request,
  options: { actorRole?: AdminRole | 'anonymous' | 'system'; detail?: string } = {}
): Promise<void> {
  const doc: AuditLogDoc = {
    eventId: `AUD-${crypto.randomBytes(6).toString('hex').toUpperCase()}`,
    at: new Date().toISOString(),
    event,
    actorRole: options.actorRole ?? 'anonymous',
    ipHash: getRequestIpHash(req),
    path: safeStr(req.originalUrl || req.path, 120, '/api'),
    detail: safeStr(options.detail || '', 180),
  };
  // Never log secrets, passwords, tokens, raw IPs, or customer PII
  console.log(JSON.stringify({ type: 'security_audit', ...doc }));
  try {
    const db = await getDb();
    if (db) {
      await getCollections(db).auditLogs.insertOne(doc);
      return;
    }
  } catch {
    // Keep audit path non-fatal if DB write transiently fails
  }
  memAuditLogs.unshift(doc);
  if (memAuditLogs.length > 200) memAuditLogs.length = 200;
}

async function getCurrentSessionVersion(): Promise<number> {
  const db = await getDb();
  if (db) {
    const doc = await getCollections(db).settings.findOne({ _id: 'admin_session_state' });
    if (typeof doc?.sessionVersion === 'number' && doc.sessionVersion >= 1) {
      return doc.sessionVersion;
    }
    return 1;
  }
  return memSessionVersion;
}

async function createAdminSession(req: Request, role: AdminRole = 'owner'): Promise<string> {
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;
  const sessionId = crypto.randomBytes(18).toString('base64url');
  const sessionVersion = await getCurrentSessionVersion();
  const sessionDoc: SessionDoc = {
    sessionId,
    role,
    sessionVersion,
    createdAt: now,
    lastSeenAt: now,
    expiresAt,
    revoked: false,
    ipHash: getRequestIpHash(req),
  };

  const db = await getDb();
  if (db) {
    await getCollections(db).sessions.insertOne(sessionDoc);
  } else {
    memSessions.set(sessionId, sessionDoc);
  }

  const payload = Buffer.from(
    JSON.stringify({ sid: sessionId, role, sv: sessionVersion, exp: expiresAt })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_KEY).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

async function verifyAndTouchSession(
  token: string
): Promise<{ sessionId: string; role: AdminRole } | null> {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto.createHmac('sha256', SESSION_KEY).update(payload).digest('base64url');
  if (!safeEqualText(sig, expected)) return null;

  let parsed: { sid?: string; role?: AdminRole; sv?: number; exp?: number };
  try {
    parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as typeof parsed;
  } catch {
    return null;
  }

  const allowedRoles: AdminRole[] = ['owner', 'administrator', 'editor', 'research_reviewer'];
  if (
    !parsed.sid ||
    !parsed.role ||
    !allowedRoles.includes(parsed.role) ||
    typeof parsed.sv !== 'number' ||
    typeof parsed.exp !== 'number' ||
    parsed.exp <= Date.now()
  ) {
    return null;
  }

  const currentVersion = await getCurrentSessionVersion();
  if (parsed.sv !== currentVersion) return null;

  const now = Date.now();
  const db = await getDb();
  if (db) {
    const cols = getCollections(db);
    const session = await cols.sessions.findOne({ sessionId: parsed.sid });
    if (
      !session ||
      session.revoked ||
      session.sessionVersion !== currentVersion ||
      session.expiresAt <= now ||
      now - session.lastSeenAt > SESSION_IDLE_MS
    ) {
      return null;
    }
    await cols.sessions.updateOne({ sessionId: parsed.sid }, { $set: { lastSeenAt: now } });
    return { sessionId: session.sessionId, role: session.role };
  }

  const mem = memSessions.get(parsed.sid);
  if (
    !mem ||
    mem.revoked ||
    mem.sessionVersion !== currentVersion ||
    mem.expiresAt <= now ||
    now - mem.lastSeenAt > SESSION_IDLE_MS
  ) {
    return null;
  }
  mem.lastSeenAt = now;
  return { sessionId: mem.sessionId, role: mem.role };
}

function requireRole(...allowedRoles: AdminRole[]) {
  return async (req: AuthedRequest, res: Response, next: NextFunction): Promise<void> => {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      void recordAuditEvent('admin_access_denied', req, { detail: 'Missing bearer token' });
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    const token = authHeader.slice(7).trim();
    const session = await verifyAndTouchSession(token);
    if (!session) {
      void recordAuditEvent('admin_access_denied', req, { detail: 'Invalid, idle, or revoked session' });
      res.status(401).json({ error: 'Session expired or revoked. Please sign in again.' });
      return;
    }
    if (!allowedRoles.includes(session.role)) {
      void recordAuditEvent('admin_access_denied', req, {
        actorRole: session.role,
        detail: `Role ${session.role} denied`,
      });
      res.status(403).json({ error: 'Insufficient permissions.' });
      return;
    }
    req.adminSession = session;
    next();
  };
}

const requireAdmin = requireRole('owner', 'administrator', 'editor', 'research_reviewer');

async function getStoredAdminCred(): Promise<{ salt: string; hash: string } | null> {
  const db = await getDb();
  if (db) {
    const doc = await getCollections(db).settings.findOne({ _id: 'admin_auth' });
    if (doc?.salt && doc?.hash) return { salt: doc.salt, hash: doc.hash };
    return null;
  }
  return memAdminCred;
}

// ---------------------------------------------------------------------------
// IP & ISP lookup (strictly allowlisted ipwho.is, SSRF-safe)
// ---------------------------------------------------------------------------
function isPrivateOrLoopbackIp(ip: string): boolean {
  const normalized = ip.replace(/^::ffff:/i, '');
  if (net.isIPv4(normalized)) {
    const parts = normalized.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    return false;
  }
  if (net.isIPv6(normalized)) {
    const lower = normalized.toLowerCase();
    return (
      lower === '::1' ||
      lower.startsWith('fc') ||
      lower.startsWith('fd') ||
      lower.startsWith('fe80:')
    );
  }
  return true;
}

function extractClientIp(req: Request): string | null {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim().length > 0) {
    const first = forwarded.split(',')[0].trim();
    if (net.isIP(first) !== 0) return first;
  }
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && net.isIP(realIp.trim()) !== 0) {
    return realIp.trim();
  }
  const remote = req.socket.remoteAddress?.trim() || '';
  if (net.isIP(remote) !== 0) return remote;
  return null;
}

interface IpWhoisResponse {
  success?: boolean;
  ip?: string;
  city?: string;
  region?: string;
  country?: string;
  timezone?: { id?: string };
  connection?: {
    asn?: number | string;
    org?: string;
    isp?: string;
  };
}

async function lookupNetworkInfo(req: Request) {
  const clientIp = extractClientIp(req);
  const hasPublicIp = Boolean(clientIp && !isPrivateOrLoopbackIp(clientIp));
  const cleanIp = hasPublicIp && clientIp ? clientIp.replace(/^::ffff:/i, '') : null;

  const lookupUrl = cleanIp
    ? `https://ipwho.is/${encodeURIComponent(cleanIp)}`
    : 'https://ipwho.is/';

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);
    const upstream = await fetch(lookupUrl, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    clearTimeout(timeoutId);

    if (!upstream.ok) {
      return {
        ip: cleanIp || 'Unavailable',
        isp: 'Unavailable',
        org: 'Unavailable',
        asn: 'Unavailable',
        city: 'Unavailable',
        region: 'Unavailable',
        country: 'Unavailable',
        timezone: 'Unavailable',
        lookupStatus: hasPublicIp ? 'limited' : 'offline',
      };
    }

    const data = (await upstream.json()) as IpWhoisResponse;
    if (!data || data.success === false) {
      return {
        ip: cleanIp || 'Unavailable',
        isp: 'Unavailable',
        org: 'Unavailable',
        asn: 'Unavailable',
        city: 'Unavailable',
        region: 'Unavailable',
        country: 'Unavailable',
        timezone: 'Unavailable',
        lookupStatus: 'limited',
      };
    }

    return {
      ip: safeStr(data.ip, 80, cleanIp || 'Unavailable'),
      isp: safeStr(data.connection?.isp, 120, 'Unavailable'),
      org: safeStr(data.connection?.org, 120, 'Unavailable'),
      asn: data.connection?.asn ? `AS${safeStr(String(data.connection.asn), 24)}` : 'Unavailable',
      city: safeStr(data.city, 80, 'Unavailable'),
      region: safeStr(data.region, 80, 'Unavailable'),
      country: safeStr(data.country, 80, 'Unavailable'),
      timezone: safeStr(data.timezone?.id, 80, 'Unavailable'),
      lookupStatus: hasPublicIp ? 'verified' : 'limited',
    };
  } catch {
    return {
      ip: cleanIp || 'Unavailable',
      isp: 'Unavailable',
      org: 'Unavailable',
      asn: 'Unavailable',
      city: 'Unavailable',
      region: 'Unavailable',
      country: 'Unavailable',
      timezone: 'Unavailable',
      lookupStatus: 'offline',
    };
  }
}

function sanitizeVisitPayload(raw: unknown, serverNet: Awaited<ReturnType<typeof lookupNetworkInfo>>): VisitPlain | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const bat = (r.battery && typeof r.battery === 'object' ? r.battery : {}) as Record<string, unknown>;
  const netInfo = (r.network && typeof r.network === 'object' ? r.network : {}) as Record<string, unknown>;

  return {
    visitId: safeStr(r.visitId, 64, `VIS-${crypto.randomBytes(6).toString('hex').toUpperCase()}`),
    visitedAt: safeStr(r.visitedAt, 40, new Date().toISOString()),
    path: safeStr(r.path, 200, '/'),
    referrer: safeStr(r.referrer, 300, 'Direct'),
    deviceType: ['Mobile', 'Tablet', 'Desktop'].includes(String(r.deviceType))
      ? String(r.deviceType)
      : 'Desktop',
    os: safeStr(r.os, 80, 'Unknown OS'),
    browser: safeStr(r.browser, 80, 'Unknown Browser'),
    userAgent: safeStr(r.userAgent, 400, ''),
    screen: safeStr(r.screen, 40, ''),
    viewport: safeStr(r.viewport, 40, ''),
    pixelRatio: safeNumOrNull(r.pixelRatio, 0.5, 10) ?? 1,
    touchPoints: safeNumOrNull(r.touchPoints, 0, 50) ?? 0,
    language: safeStr(r.language, 32, 'en-IN'),
    timezone: safeStr(r.timezone, 64, serverNet.timezone || 'Unavailable'),
    cpuCores: safeNumOrNull(r.cpuCores, 1, 256),
    memoryGb: safeNumOrNull(r.memoryGb, 0.25, 1024),
    macAddress: 'Not accessible (blocked by all web browsers)',
    battery: {
      supported: Boolean(bat.supported),
      levelPercent: safeNumOrNull(bat.levelPercent, 0, 100),
      charging: typeof bat.charging === 'boolean' ? bat.charging : null,
      powerSource: ['AC / Charging', 'Battery', 'Unavailable'].includes(String(bat.powerSource))
        ? String(bat.powerSource)
        : 'Unavailable',
      note: safeStr(bat.note, 160, 'Unavailable'),
    },
    network: {
      ip: serverNet.ip !== 'Unavailable' ? serverNet.ip : safeStr(netInfo.ip, 80, 'Unavailable'),
      isp: serverNet.isp !== 'Unavailable' ? serverNet.isp : safeStr(netInfo.isp, 120, 'Unavailable'),
      org: serverNet.org !== 'Unavailable' ? serverNet.org : safeStr(netInfo.org, 120, 'Unavailable'),
      asn: serverNet.asn !== 'Unavailable' ? serverNet.asn : safeStr(netInfo.asn, 32, 'Unavailable'),
      city: serverNet.city !== 'Unavailable' ? serverNet.city : safeStr(netInfo.city, 80, 'Unavailable'),
      region: serverNet.region !== 'Unavailable' ? serverNet.region : safeStr(netInfo.region, 80, 'Unavailable'),
      country: serverNet.country !== 'Unavailable' ? serverNet.country : safeStr(netInfo.country, 80, 'Unavailable'),
      effectiveType: safeStr(netInfo.effectiveType, 24, 'Unavailable'),
      connectionType: safeStr(netInfo.connectionType, 32, 'Unavailable'),
      downlinkMbps: safeNumOrNull(netInfo.downlinkMbps, 0, 10000),
      rttMs: safeNumOrNull(netInfo.rttMs, 0, 60000),
      saveData: typeof netInfo.saveData === 'boolean' ? netInfo.saveData : null,
      lookupStatus: serverNet.lookupStatus,
    },
  };
}

function hydrateOrderForAdmin(doc: StoredOrderDoc): OrderPlain {
  const secret = decryptJson<{ address: OrderAddress; telemetry: VisitPlain | null }>(
    doc.encryptedCustomerData
  );
  return {
    orderId: doc.orderId,
    createdAt: doc.createdAt,
    paymentMethod: doc.paymentMethod,
    subtotalInr: doc.subtotalInr,
    shippingInr: doc.shippingInr,
    totalInr: doc.totalInr,
    status: doc.status,
    statusHistory: doc.statusHistory,
    courierName: doc.courierName,
    trackingCode: doc.trackingCode,
    estimatedDelivery: doc.estimatedDelivery,
    adminNote: doc.adminNote,
    items: doc.items,
    address: secret?.address ?? {
      id: 'encrypted',
      label: 'Encrypted',
      fullName: 'Unable to decrypt (check DATA_ENCRYPTION_KEY)',
      phone: '******',
      street: '[Encrypted]',
      city: doc.publicDestination.city,
      state: doc.publicDestination.state,
      pinCode: `${doc.publicDestination.pinPrefix}***`,
      updatedAt: doc.createdAt,
    },
    telemetry: secret?.telemetry ?? null,
  };
}

function hydrateVisitForAdmin(doc: StoredVisitDoc): VisitPlain | null {
  return decryptJson<VisitPlain>(doc.encryptedMeta);
}

// ---------------------------------------------------------------------------
// Express App with Security Headers & Rate Limiters
// ---------------------------------------------------------------------------
async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.disable('x-powered-by');
  app.use(securityHeaders);
  app.use(express.json({ limit: '100kb' }));

  const authLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    maxRequests: 5,
    keyPrefix: 'auth',
    message: 'Too many sign-in attempts. Please wait 15 minutes and try again.',
    onLimitReached: (req) => void recordAuditEvent('rate_limit_triggered', req, { detail: 'auth' }),
  });
  const orderLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    maxRequests: 15,
    keyPrefix: 'order',
    message: 'Too many order submissions. Please wait a moment and try again.',
    onLimitReached: (req) => void recordAuditEvent('rate_limit_triggered', req, { detail: 'orders' }),
  });
  const telemetryLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    maxRequests: 30,
    keyPrefix: 'telemetry',
    message: 'Rate limit reached.',
    onLimitReached: (req) => void recordAuditEvent('rate_limit_triggered', req, { detail: 'telemetry' }),
  });
  const trackLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    maxRequests: 30,
    keyPrefix: 'track',
    message: 'Too many tracking lookups. Please wait a moment.',
    onLimitReached: (req) => void recordAuditEvent('rate_limit_triggered', req, { detail: 'track' }),
  });
  const cartLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    maxRequests: 90,
    keyPrefix: 'cart',
    message: 'Too many cart updates.',
    onLimitReached: (req) => void recordAuditEvent('rate_limit_triggered', req, { detail: 'cart' }),
  });

  // Minimal health check (zero internal metadata or secrets)
  app.get('/api/health', (_req: Request, res: Response) => {
    res.status(200).json({ ok: true });
  });

  // Safe canonical origin helper for public AI crawler feeds & sitemaps
  const resolvePublicOrigin = (req: Request): string => {
    const forwardedProto = req.headers['x-forwarded-proto'];
    const proto =
      typeof forwardedProto === 'string' && forwardedProto.split(',')[0].trim() === 'http'
        ? 'http'
        : 'https';
    const rawHost = String(req.headers['x-forwarded-host'] || req.headers.host || '')
      .split(',')[0]
      .trim();
    const safeHost = /^[a-z0-9.-]+(:\d{1,5})?$/i.test(rawHost) ? rawHost : 'prakritispices.in';
    return `${proto}://${safeHost}`;
  };

  // Headers for strictly public, read-only, AI-scrapable feeds (no PII, no auth, no secrets)
  const applyPublicFeedHeaders = (res: Response, contentType: string): void => {
    res.setHeader('Content-Type', contentType);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Accept');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=600');
    res.removeHeader('Pragma');
    res.setHeader('X-Robots-Tag', 'index, follow');
  };

  const publicFeedLimiter = createRateLimiter({
    windowMs: 60 * 1000,
    maxRequests: 120,
    keyPrefix: 'public_feed',
    message: 'Too many feed requests. Please retry shortly.',
  });

  // CORS preflight for public read-only JSON feeds
  app.options(/^\/api\/public\/(catalog|research|images)\.json$/, (_req: Request, res: Response) => {
    applyPublicFeedHeaders(res, 'application/json; charset=utf-8');
    res.status(204).end();
  });

  // Public AI & Search Discovery: /robots.txt (dynamic host-aware Sitemap URL)
  app.get('/robots.txt', (req: Request, res: Response) => {
    const origin = resolvePublicOrigin(req);
    applyPublicFeedHeaders(res, 'text/plain; charset=utf-8');
    res.status(200).send(buildRobotsTxt(origin));
  });

  // Public XML Sitemap with dynamic origin rewrite (includes v6.0 research photos)
  const sitemapPathCandidates = [
    path.resolve(__dirname, 'dist', 'sitemap.xml'),
    path.resolve(__dirname, 'public', 'sitemap.xml'),
  ];
  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const origin = resolvePublicOrigin(req);
    const sitemapFile = sitemapPathCandidates.find((p) => fs.existsSync(p));
    if (!sitemapFile) {
      res.status(404).type('text/plain').send('Sitemap not found.');
      return;
    }
    const xml = fs.readFileSync(sitemapFile, 'utf8').replaceAll('https://prakritispices.in', origin);
    applyPublicFeedHeaders(res, 'application/xml; charset=utf-8');
    res.status(200).send(xml);
  });

  // Public AI Crawler Directory: /llms.txt (live prices & v6.0 research summary)
  app.get('/llms.txt', publicFeedLimiter, async (req: Request, res: Response) => {
    try {
      const origin = resolvePublicOrigin(req);
      const products = await getMergedProducts();
      applyPublicFeedHeaders(res, 'text/plain; charset=utf-8');
      res.status(200).send(buildLlmsTxt(origin, products));
    } catch {
      res.status(500).type('text/plain').send('Unable to generate llms.txt');
    }
  });

  // Public Full AI Knowledge Base: /llms-full.txt (complete catalog + v6.0 research report)
  app.get('/llms-full.txt', publicFeedLimiter, async (req: Request, res: Response) => {
    try {
      const origin = resolvePublicOrigin(req);
      const products = await getMergedProducts();
      applyPublicFeedHeaders(res, 'text/plain; charset=utf-8');
      res.status(200).send(buildLlmsFullTxt(origin, products));
    } catch {
      res.status(500).type('text/plain').send('Unable to generate llms-full.txt');
    }
  });

  // Public Machine-Readable Feeds for AI SEO, shopping aggregators & research tools
  app.get('/api/public/catalog.json', publicFeedLimiter, async (req: Request, res: Response) => {
    try {
      const origin = resolvePublicOrigin(req);
      const [products, settings] = await Promise.all([getMergedProducts(), getStoreSettings()]);
      applyPublicFeedHeaders(res, 'application/json; charset=utf-8');
      res.status(200).send(
        JSON.stringify(
          buildCatalogJson(origin, products, {
            freeShippingThresholdInr: settings.freeShippingThreshold,
            flatShippingInr: settings.flatShippingInr,
          }),
          null,
          2
        )
      );
    } catch {
      res.status(500).json({ error: 'Unable to load public catalog feed.' });
    }
  });

  app.get('/api/public/research.json', publicFeedLimiter, (req: Request, res: Response) => {
    try {
      const origin = resolvePublicOrigin(req);
      applyPublicFeedHeaders(res, 'application/json; charset=utf-8');
      res.status(200).send(JSON.stringify(buildResearchJson(origin), null, 2));
    } catch {
      res.status(500).json({ error: 'Unable to load public research feed.' });
    }
  });

  app.get('/api/public/images.json', publicFeedLimiter, (req: Request, res: Response) => {
    try {
      const origin = resolvePublicOrigin(req);
      applyPublicFeedHeaders(res, 'application/json; charset=utf-8');
      res.status(200).send(JSON.stringify(buildImagesJson(origin), null, 2));
    } catch {
      res.status(500).json({ error: 'Unable to load public images feed.' });
    }
  });

  // API zero-trust middleware: no-store, origin lock, CSRF Origin check, JSON content-type
  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    if (req.path === '/health' || req.path.startsWith('/public/')) {
      next();
      return;
    }
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    if (!verifyCloudflareOrigin(req)) {
      void recordAuditEvent('origin_check_failed', req, { detail: 'Missing or invalid x-origin-verify' });
      res.status(403).json({ error: 'Forbidden.' });
      return;
    }
    const method = req.method.toUpperCase();
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) && !verifySameOriginOrAllowed(req)) {
      void recordAuditEvent('csrf_origin_blocked', req, { detail: `Blocked origin on ${method}` });
      res.status(403).json({ error: 'Cross-origin request rejected.' });
      return;
    }
    next();
  });
  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith('/public/')) {
      next();
      return;
    }
    requireJsonContentType(req, res, next);
  });

  // 1. Live network / IP / ISP endpoint
  app.get('/api/network-info', telemetryLimiter, async (req: Request, res: Response) => {
    const info = await lookupNetworkInfo(req);
    res.status(200).json(info);
  });

  // 1b. Live storefront catalog & settings (reflects admin price/stock/shipping changes instantly)
  app.get('/api/storefront', async (_req: Request, res: Response) => {
    try {
      const [products, settings] = await Promise.all([getMergedProducts(), getStoreSettings()]);
      res.status(200).json({ products, settings });
    } catch {
      res.status(500).json({ error: 'Unable to load storefront catalog.' });
    }
  });

  // 1c. Sync active shopping cart snapshot for live cart/checkout funnel tracking (no PII required)
  app.post('/api/carts/sync', cartLimiter, async (req: Request, res: Response) => {
    try {
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
      const cartId = safeStr(body.cartId, 40).toUpperCase();
      if (!CART_ID_RE.test(cartId)) {
        res.status(400).json({ error: 'Invalid cart identifier.' });
        return;
      }
      const rawStage = safeStr(body.stage, 24) as CartStage;
      const stage: CartStage = ALLOWED_CART_STAGES.includes(rawStage) ? rawStage : 'cart_active';
      const rawItems = Array.isArray(body.items) ? body.items.slice(0, 40) : [];
      const liveProducts = await getMergedProducts();

      const items: StoredCartDoc['items'] = [];
      for (const raw of rawItems) {
        if (!raw || typeof raw !== 'object') continue;
        const item = raw as Record<string, unknown>;
        const id = safeStr(item.id, 80);
        const variantLabel = safeStr(item.variantLabel, 80);
        const qty = Math.floor(safeNumOrNull(item.quantity, 1, 99) ?? 0);
        const product = liveProducts.find((p) => p.id === id);
        if (!product || qty < 1) continue;
        const variant = product.variants.find((v) => v.label === variantLabel) ?? product.variants[0];
        if (!variant) continue;
        items.push({
          id: product.id,
          name: product.name,
          variantLabel: variant.label,
          priceInr: variant.priceInr,
          quantity: qty,
        });
      }

      const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
      const subtotalInr = items.reduce((sum, i) => sum + i.priceInr * i.quantity, 0);
      const now = new Date().toISOString();
      const city = safeStr(body.city, 80) || undefined;
      const state = safeStr(body.state, 80) || undefined;
      const orderIdRaw = safeStr(body.orderId, 20).toUpperCase();
      const orderId = ORDER_ID_RE.test(orderIdRaw) ? orderIdRaw : undefined;
      const deviceSummary = safeStr(body.deviceSummary, 100) || undefined;
      const ipHash = getRequestIpHash(req);

      const finalStage: CartStage =
        stage === 'checked_out'
          ? 'checked_out'
          : itemCount === 0
          ? 'cleared'
          : stage;

      const db = await getDb();
      if (db) {
        const cols = getCollections(db);
        await cols.carts.updateOne(
          { cartId },
          {
            $set: {
              updatedAt: now,
              stage: finalStage,
              itemCount,
              subtotalInr,
              items,
              ipHash,
              ...(city ? { city } : {}),
              ...(state ? { state } : {}),
              ...(orderId ? { orderId } : {}),
              ...(deviceSummary ? { deviceSummary } : {}),
            },
            $setOnInsert: { createdAt: now },
          },
          { upsert: true }
        );
      } else {
        const prev = memCarts.get(cartId);
        memCarts.set(cartId, {
          cartId,
          createdAt: prev?.createdAt ?? now,
          updatedAt: now,
          stage: finalStage,
          itemCount,
          subtotalInr,
          items,
          city: city ?? prev?.city,
          state: state ?? prev?.state,
          orderId: orderId ?? prev?.orderId,
          deviceSummary: deviceSummary ?? prev?.deviceSummary,
          isp: prev?.isp,
          ipHash,
        });
        if (memCarts.size > 200) {
          const oldestKey = memCarts.keys().next().value;
          if (oldestKey) memCarts.delete(oldestKey);
        }
      }

      res.status(200).json({ ok: true, itemCount, subtotalInr });
    } catch {
      res.status(500).json({ error: 'Unable to sync cart.' });
    }
  });

  // 2. Store visitor telemetry ENCRYPTED (AES-256-GCM) at rest
  app.post('/api/telemetry/visit', telemetryLimiter, async (req: Request, res: Response) => {
    try {
      const serverNet = await lookupNetworkInfo(req);
      const visit = sanitizeVisitPayload(req.body, serverNet);
      if (!visit) {
        res.status(400).json({ error: 'Invalid request.' });
        return;
      }

      const storedDoc: StoredVisitDoc = {
        visitId: visit.visitId,
        visitedAt: visit.visitedAt,
        path: visit.path,
        ipHash: createBlindHash(visit.network.ip),
        encryptedMeta: encryptJson(visit),
      };

      const db = await getDb();
      if (db) {
        await getCollections(db).visits.insertOne(storedDoc);
        res.status(201).json({ ok: true, encrypted: true, storage: 'mongodb' });
        return;
      }

      memVisits.unshift(storedDoc);
      if (memVisits.length > 100) memVisits.length = 100;
      res.status(201).json({ ok: true, encrypted: true, storage: 'memory' });
    } catch {
      res.status(500).json({ error: 'Could not record session.' });
    }
  });

  // 3. Create order (server-side total calculation + AES-256-GCM encrypted PII at rest)
  app.post('/api/orders', orderLimiter, async (req: Request, res: Response) => {
    try {
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
      const rawItems = Array.isArray(body.items) ? body.items : [];
      if (rawItems.length === 0 || rawItems.length > 50) {
        res.status(400).json({ error: 'Order must contain between 1 and 50 items.' });
        return;
      }

      const [liveProducts, storeSettings] = await Promise.all([
        getMergedProducts(),
        getStoreSettings(),
      ]);

      if (storeSettings.storePaused) {
        res.status(409).json({
          error: 'Ordering is temporarily paused while we update stock. Please check back shortly.',
        });
        return;
      }

      const verifiedItems: OrderPlain['items'] = [];
      for (const raw of rawItems) {
        if (!raw || typeof raw !== 'object') continue;
        const item = raw as Record<string, unknown>;
        const id = safeStr(item.id, 80);
        const variantLabel = safeStr(item.variantLabel, 80);
        const qty = Math.floor(safeNumOrNull(item.quantity, 1, 99) ?? 0);
        const product = liveProducts.find((p) => p.id === id);
        if (!product) {
          res.status(400).json({ error: 'One or more products in the bag are invalid.' });
          return;
        }
        if (product.inStock === false) {
          res.status(409).json({ error: `${product.name} is currently out of stock.` });
          return;
        }
        const variant = product.variants.find((v) => v.label === variantLabel) ?? product.variants[0];
        if (!variant || qty < 1) {
          res.status(400).json({ error: 'One or more products in the bag are invalid.' });
          return;
        }
        verifiedItems.push({
          id: product.id,
          name: product.name,
          variantLabel: variant.label,
          priceInr: variant.priceInr,
          quantity: qty,
          image: product.image,
        });
      }

      const rawAddr = (body.address && typeof body.address === 'object' ? body.address : {}) as Record<string, unknown>;
      const fullName = safeStr(rawAddr.fullName, 120);
      const phoneDigits = safeStr(rawAddr.phone, 24).replace(/\D/g, '').slice(-10);
      const street = safeStr(rawAddr.street, 240);
      const city = safeStr(rawAddr.city, 80);
      const state = safeStr(rawAddr.state, 80, 'Kerala');
      const pinCode = safeStr(rawAddr.pinCode, 10).replace(/\D/g, '');

      if (!fullName || phoneDigits.length !== 10 || !street || !city || !PIN_RE.test(pinCode)) {
        res.status(400).json({
          error: 'Please provide a valid name, 10-digit mobile number, street, city, and 6-digit PIN code.',
        });
        return;
      }

      let locationPin: OrderAddress['locationPin'] = null;
      if (rawAddr.locationPin && typeof rawAddr.locationPin === 'object') {
        const lp = rawAddr.locationPin as Record<string, unknown>;
        const lat = safeNumOrNull(lp.lat, -90, 90);
        const lng = safeNumOrNull(lp.lng, -180, 180);
        if (lat !== null && lng !== null) {
          locationPin = {
            lat,
            lng,
            accuracyMeters: Math.round(safeNumOrNull(lp.accuracyMeters, 0, 50000) ?? 0),
            capturedAt: safeStr(lp.capturedAt, 40, new Date().toISOString()),
            label: safeStr(lp.label, 240) || undefined,
            mapsUrl: `https://www.google.com/maps?q=${lat.toFixed(6)},${lng.toFixed(6)}`,
          };
        }
      }

      const requestedPayment = body.paymentMethod === 'upi_on_confirmation' ? 'upi_on_confirmation' : 'cod';
      if (requestedPayment === 'cod' && !storeSettings.codEnabled) {
        res.status(400).json({ error: 'Cash on Delivery is currently disabled.' });
        return;
      }
      if (requestedPayment === 'upi_on_confirmation' && !storeSettings.upiEnabled) {
        res.status(400).json({ error: 'UPI on Confirmation is currently disabled.' });
        return;
      }
      const paymentMethod = requestedPayment;
      const subtotalInr = verifiedItems.reduce((sum, i) => sum + i.priceInr * i.quantity, 0);
      const shippingInr =
        subtotalInr >= storeSettings.freeShippingThreshold ? 0 : storeSettings.flatShippingInr;
      const totalInr = subtotalInr + shippingInr;

      const serverNet = await lookupNetworkInfo(req);
      const telemetry = sanitizeVisitPayload(body.telemetry, serverNet);

      const year = new Date().getFullYear();
      const orderId = `PKT-${year}-${crypto.randomInt(1000, 9999)}`;
      const now = new Date().toISOString();

      const address: OrderAddress = {
        id: safeStr(rawAddr.id, 64, `ADDR-${crypto.randomBytes(4).toString('hex')}`),
        label: safeStr(rawAddr.label, 40, 'Home'),
        fullName,
        phone: phoneDigits,
        email: safeStr(rawAddr.email, 140) || undefined,
        street,
        landmark: safeStr(rawAddr.landmark, 120) || undefined,
        city,
        state,
        pinCode,
        note: safeStr(rawAddr.note, 280) || undefined,
        locationPin,
        updatedAt: now,
      };

      const storedOrder: StoredOrderDoc = {
        orderId,
        createdAt: now,
        paymentMethod,
        subtotalInr,
        shippingInr,
        totalInr,
        status: 'placed',
        statusHistory: [{ status: 'placed', at: now }],
        items: verifiedItems,
        publicDestination: {
          city,
          state,
          pinPrefix: pinCode.slice(0, 3),
        },
        phoneHash: createBlindHash(phoneDigits),
        encryptedCustomerData: encryptJson({ address, telemetry }),
      };

      const db = await getDb();
      if (db) {
        await getCollections(db).orders.insertOne(storedOrder);
      } else {
        memOrders.unshift(storedOrder);
        if (memOrders.length > 100) memOrders.length = 100;
      }

      // Return receipt to the buyer who just placed the order (masked phone, no raw IP echoed)
      res.status(201).json({
        ok: true,
        encrypted: true,
        storage: db ? 'mongodb' : 'memory',
        order: {
          orderId,
          createdAt: now,
          paymentMethod,
          subtotalInr,
          shippingInr,
          totalInr,
          status: 'placed',
          statusHistory: storedOrder.statusHistory,
          items: verifiedItems,
          address: {
            ...address,
            phone: maskPhone(phoneDigits),
          },
          telemetry: null,
        },
      });
    } catch {
      res.status(500).json({ error: 'Unable to submit order right now.' });
    }
  });

  // 4. Public safe order tracking lookup (exposes zero PII — only city/state/PIN prefix & status!)
  app.get('/api/orders/track/:orderId', trackLimiter, async (req: Request, res: Response) => {
    const orderId = safeStr(req.params.orderId, 20).toUpperCase();
    if (!ORDER_ID_RE.test(orderId)) {
      res.status(400).json({ error: 'Invalid tracking ID format (expected PKT-YYYY-XXXX).' });
      return;
    }

    const db = await getDb();
    const order = db
      ? await getCollections(db).orders.findOne({ orderId })
      : memOrders.find((o) => o.orderId === orderId) || null;

    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    res.status(200).json({
      orderId: order.orderId,
      createdAt: order.createdAt,
      status: order.status,
      statusHistory: order.statusHistory,
      paymentMethod: order.paymentMethod,
      subtotalInr: order.subtotalInr,
      shippingInr: order.shippingInr,
      totalInr: order.totalInr,
      courierName: order.courierName,
      trackingCode: order.trackingCode,
      estimatedDelivery: order.estimatedDelivery,
      items: order.items,
      destination: {
        city: order.publicDestination.city,
        state: order.publicDestination.state,
        pinCode: `${order.publicDestination.pinPrefix}***`,
      },
    });
  });

  // 5. Admin status & authentication (rate-limited, scrypt salted hash, revocable sessions)
  // Exposes only adminClaimed unauthenticated — zero database/encryption/config info leaked!
  app.get('/api/admin/status', async (_req: Request, res: Response) => {
    const usingEnvPasscode = Boolean((process.env.ADMIN_PASSCODE || '').trim());
    const storedCred = usingEnvPasscode ? null : await getStoredAdminCred();
    res.status(200).json({
      adminClaimed: usingEnvPasscode || Boolean(storedCred),
    });
  });

  app.post('/api/admin/claim', authLimiter, async (req: Request, res: Response) => {
    if (process.env.ALLOW_ADMIN_CLAIM === 'false') {
      void recordAuditEvent('admin_claim_blocked', req, { detail: 'ALLOW_ADMIN_CLAIM=false' });
      res.status(403).json({ error: 'Admin setup registration is disabled.' });
      return;
    }
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode) {
      void recordAuditEvent('admin_claim_blocked', req, { detail: 'Managed by ADMIN_PASSCODE env' });
      res.status(403).json({ error: 'Admin passcode is managed via environment settings.' });
      return;
    }
    const existing = await getStoredAdminCred();
    if (existing) {
      void recordAuditEvent('admin_claim_blocked', req, { detail: 'Already claimed' });
      res.status(409).json({ error: 'Admin password has already been claimed. Please sign in.' });
      return;
    }
    const password = safeStr((req.body as Record<string, unknown>)?.password, 128);
    if (password.length < 10) {
      res.status(400).json({ error: 'Choose a strong password with at least 10 characters.' });
      return;
    }

    const hashed = hashPassword(password);
    const db = await getDb();
    if (db) {
      await getCollections(db).settings.updateOne(
        { _id: 'admin_auth' },
        { $set: { salt: hashed.salt, hash: hashed.hash, updatedAt: new Date().toISOString() } },
        { upsert: true }
      );
    } else {
      memAdminCred = hashed;
    }

    const token = await createAdminSession(req, 'owner');
    await recordAuditEvent('admin_claimed', req, { actorRole: 'owner', detail: 'Initial owner password set' });
    res.status(200).json({ ok: true, role: 'owner', token });
  });

  app.post('/api/admin/login', authLimiter, async (req: Request, res: Response) => {
    const password = safeStr((req.body as Record<string, unknown>)?.password, 128);
    if (!password) {
      res.status(400).json({ error: 'Password is required.' });
      return;
    }

    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode) {
      if (!safeEqualText(password, envPasscode)) {
        await recordAuditEvent('admin_login_failed', req, { detail: 'Invalid env passcode' });
        res.status(401).json({ error: 'Incorrect credentials.' });
        return;
      }
      const token = await createAdminSession(req, 'owner');
      await recordAuditEvent('admin_login_success', req, { actorRole: 'owner', detail: 'Env passcode sign-in' });
      res.status(200).json({ ok: true, role: 'owner', token });
      return;
    }

    const stored = await getStoredAdminCred();
    if (!stored) {
      res.status(409).json({ error: 'Admin password not set yet. Complete first-time setup.' });
      return;
    }
    const candidate = hashPassword(password, stored.salt);
    if (!safeEqualHex(candidate.hash, stored.hash)) {
      await recordAuditEvent('admin_login_failed', req, { detail: 'Invalid password' });
      res.status(401).json({ error: 'Incorrect credentials.' });
      return;
    }

    const token = await createAdminSession(req, 'owner');
    await recordAuditEvent('admin_login_success', req, { actorRole: 'owner', detail: 'Owner sign-in' });
    res.status(200).json({ ok: true, role: 'owner', token });
  });

  app.post('/api/admin/logout', requireAdmin, async (req: AuthedRequest, res: Response) => {
    const sid = req.adminSession?.sessionId;
    if (sid) {
      const db = await getDb();
      if (db) {
        await getCollections(db).sessions.updateOne({ sessionId: sid }, { $set: { revoked: true } });
      } else {
        const mem = memSessions.get(sid);
        if (mem) mem.revoked = true;
      }
    }
    await recordAuditEvent('session_revoked', req, {
      actorRole: req.adminSession?.role ?? 'owner',
      detail: 'Single session signed out',
    });
    res.status(200).json({ ok: true });
  });

  app.post(
    '/api/admin/revoke-all',
    requireRole('owner', 'administrator'),
    async (req: AuthedRequest, res: Response) => {
      const db = await getDb();
      if (db) {
        const cols = getCollections(db);
        await cols.settings.updateOne(
          { _id: 'admin_session_state' },
          {
            $inc: { sessionVersion: 1 },
            $set: { updatedAt: new Date().toISOString() },
          },
          { upsert: true }
        );
        await cols.sessions.updateMany({}, { $set: { revoked: true } });
      } else {
        memSessionVersion += 1;
        for (const s of memSessions.values()) s.revoked = true;
      }
      await recordAuditEvent('all_sessions_revoked', req, {
        actorRole: req.adminSession?.role ?? 'owner',
        detail: 'All active admin sessions invalidated',
      });
      res.status(200).json({ ok: true });
    }
  );

  app.get(
    '/api/admin/audit-logs',
    requireRole('owner', 'administrator'),
    async (_req: Request, res: Response) => {
      const db = await getDb();
      if (db) {
        const logs = await getCollections(db)
          .auditLogs.find({}, { projection: { _id: 0 } })
          .sort({ at: -1 })
          .limit(100)
          .toArray();
        res.status(200).json({ logs });
        return;
      }
      res.status(200).json({ logs: memAuditLogs.slice(0, 100) });
    }
  );

  // 6. Protected Admin Overview (decrypts AES-256-GCM envelopes strictly after Bearer verification!)
  app.get('/api/admin/overview', requireAdmin, async (_req: Request, res: Response) => {
    try {
      const configured = isMongoConfigured();
      const usingEnvPasscode = Boolean((process.env.ADMIN_PASSCODE || '').trim());
      const claimAllowed = process.env.ALLOW_ADMIN_CLAIM !== 'false';
      const db = await getDb();
      const meta = {
        mongoConfigured: configured,
        mongoConnected: Boolean(db),
        mongoError: configured && mongoConnectFailed ? 'Connection failed' : null,
        dbName: (process.env.MONGODB_DB_NAME || 'prakriti_spices').trim() || 'prakriti_spices',
        encryptionActive: true,
        encryptionAlgorithm: 'AES-256-GCM',
        persistentEncryptionKey: IS_PERSISTENT_ENC_KEY,
        usingEnvPasscode,
        adminClaimed: true,
        securityControls: {
          originVerification: isCloudflareOriginCheckEnabled(),
          strictFrameHeaders: process.env.ENABLE_STRICT_FRAME_HEADERS === 'true',
          claimDisabled: !claimAllowed,
          idleTimeoutMinutes: Math.round(SESSION_IDLE_MS / 60_000),
          passkeysConfigured: false,
        },
      };
      const [products, settings] = await Promise.all([getMergedProducts(), getStoreSettings()]);
      if (db) {
        const cols = getCollections(db);
        const [rawVisits, rawOrders, rawCarts, visitCount, orderCount, cartCount] = await Promise.all([
          cols.visits.find({}, { projection: { _id: 0 } }).sort({ visitedAt: -1 }).limit(100).toArray(),
          cols.orders.find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).limit(100).toArray(),
          cols.carts.find({}, { projection: { _id: 0 } }).sort({ updatedAt: -1 }).limit(100).toArray(),
          cols.visits.countDocuments(),
          cols.orders.countDocuments(),
          cols.carts.countDocuments(),
        ]);
        res.status(200).json({
          storage: 'mongodb',
          encryptedAtRest: true,
          meta,
          visitCount,
          orderCount,
          cartCount,
          products,
          settings,
          carts: rawCarts,
          visits: rawVisits.map(hydrateVisitForAdmin).filter(Boolean),
          orders: rawOrders.map(hydrateOrderForAdmin),
        });
        return;
      }

      const memCartList = Array.from(memCarts.values()).sort((a, b) =>
        b.updatedAt.localeCompare(a.updatedAt)
      );
      res.status(200).json({
        storage: 'memory',
        encryptedAtRest: true,
        meta,
        visitCount: memVisits.length,
        orderCount: memOrders.length,
        cartCount: memCartList.length,
        products,
        settings,
        carts: memCartList.slice(0, 100),
        visits: memVisits.slice(0, 100).map(hydrateVisitForAdmin).filter(Boolean),
        orders: memOrders.slice(0, 100).map(hydrateOrderForAdmin),
      });
    } catch {
      res.status(500).json({ error: 'Unable to load records.' });
    }
  });

  // Update order status & optional courier / tracking / ETA / private note
  app.patch(
    '/api/admin/orders/:orderId/status',
    requireRole('owner', 'administrator', 'editor'),
    async (req: AuthedRequest, res: Response) => {
      const orderId = safeStr(req.params.orderId, 20).toUpperCase();
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
      const nextStatus = safeStr(body.status, 32) as OrderStatus;
      if (!ORDER_ID_RE.test(orderId) || !ALLOWED_STATUSES.includes(nextStatus)) {
        res.status(400).json({ error: 'Invalid order ID or status.' });
        return;
      }
      const hasCourier = typeof body.courierName === 'string';
      const hasTracking = typeof body.trackingCode === 'string';
      const hasEta = typeof body.estimatedDelivery === 'string';
      const hasNote = typeof body.adminNote === 'string';
      const courierName = hasCourier ? safeStr(body.courierName, 80) : undefined;
      const trackingCode = hasTracking ? safeStr(body.trackingCode, 80) : undefined;
      const estimatedDelivery = hasEta ? safeStr(body.estimatedDelivery, 40) : undefined;
      const adminNote = hasNote ? safeStr(body.adminNote, 300) : undefined;

      const now = new Date().toISOString();
      const db = await getDb();
      if (db) {
        const $set: Record<string, unknown> = { status: nextStatus };
        if (hasCourier) $set.courierName = courierName;
        if (hasTracking) $set.trackingCode = trackingCode;
        if (hasEta) $set.estimatedDelivery = estimatedDelivery;
        if (hasNote) $set.adminNote = adminNote;

        const updated = await getCollections(db).orders.findOneAndUpdate(
          { orderId },
          {
            $set,
            $push: { statusHistory: { status: nextStatus, at: now } },
          },
          { returnDocument: 'after', projection: { _id: 0 } }
        );
        if (!updated) {
          res.status(404).json({ error: 'Order not found.' });
          return;
        }
        await recordAuditEvent('order_status_updated', req, {
          actorRole: req.adminSession?.role ?? 'owner',
          detail: `${orderId} -> ${nextStatus}`,
        });
        res.status(200).json({ ok: true, order: hydrateOrderForAdmin(updated) });
        return;
      }

      const order = memOrders.find((o) => o.orderId === orderId);
      if (!order) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }
      order.status = nextStatus;
      if (hasCourier) order.courierName = courierName;
      if (hasTracking) order.trackingCode = trackingCode;
      if (hasEta) order.estimatedDelivery = estimatedDelivery;
      if (hasNote) order.adminNote = adminNote;
      order.statusHistory.push({ status: nextStatus, at: now });
      await recordAuditEvent('order_status_updated', req, {
        actorRole: req.adminSession?.role ?? 'owner',
        detail: `${orderId} -> ${nextStatus}`,
      });
      res.status(200).json({ ok: true, order: hydrateOrderForAdmin(order) });
    }
  );

  // Edit product prices, MRP, stock status, badge, title, tagline & featured flag
  app.patch(
    '/api/admin/products/:productId',
    requireRole('owner', 'administrator', 'editor'),
    async (req: AuthedRequest, res: Response) => {
      const productId = safeStr(req.params.productId, 80);
      const base = PRODUCTS.find((p) => p.id === productId);
      if (!base) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
      const now = new Date().toISOString();

      const variants: ProductVariantOverride[] = [];
      if (Array.isArray(body.variants) && body.variants.length > 0 && body.variants.length <= 8) {
        for (const rv of body.variants) {
          if (!rv || typeof rv !== 'object') continue;
          const v = rv as Record<string, unknown>;
          const label = safeStr(v.label, 60);
          const weight = safeStr(v.weight, 40) || label;
          const priceInr = Math.round(safeNumOrNull(v.priceInr, 1, 500000) ?? 0);
          const mrpRaw = safeNumOrNull(v.mrpInr, 1, 500000);
          const mrpInr = mrpRaw !== null ? Math.round(mrpRaw) : null;
          if (!label || priceInr < 1) {
            res.status(400).json({ error: 'Each variant needs a label and valid price (₹1–₹5,00,000).' });
            return;
          }
          variants.push({ label, weight, priceInr, mrpInr });
        }
      }
      if (variants.length === 0) {
        variants.push(...base.variants.map((v) => ({ ...v })));
      }

      const overrideDoc: ProductOverrideDoc = {
        _id: productId,
        name: safeStr(body.name, 100) || base.name,
        tagline: safeStr(body.tagline, 240) || base.tagline,
        availabilityNote: safeStr(body.availabilityNote, 60) || base.availabilityNote,
        featured: typeof body.featured === 'boolean' ? body.featured : Boolean(base.featured),
        inStock: typeof body.inStock === 'boolean' ? body.inStock : true,
        stockQty:
          body.stockQty === null || body.stockQty === ''
            ? null
            : Math.max(0, Math.floor(safeNumOrNull(Number(body.stockQty), 0, 1000000) ?? 0)),
        variants,
        updatedAt: now,
      };

      const db = await getDb();
      if (db) {
        await getCollections(db).productOverrides.updateOne(
          { _id: productId },
          { $set: overrideDoc },
          { upsert: true }
        );
      } else {
        memProductOverrides.set(productId, overrideDoc);
      }

      await recordAuditEvent('product_updated', req, {
        actorRole: req.adminSession?.role ?? 'owner',
        detail: `${productId} (${variants.map((v) => `₹${v.priceInr}`).join('/')})`,
      });
      const merged = await getMergedProducts();
      res.status(200).json({
        ok: true,
        product: merged.find((p) => p.id === productId),
      });
    }
  );

  // Reset product back to catalog defaults
  app.post(
    '/api/admin/products/:productId/reset',
    requireRole('owner', 'administrator'),
    async (req: AuthedRequest, res: Response) => {
      const productId = safeStr(req.params.productId, 80);
      if (!PRODUCTS.some((p) => p.id === productId)) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }
      const db = await getDb();
      if (db) {
        await getCollections(db).productOverrides.deleteOne({ _id: productId });
      } else {
        memProductOverrides.delete(productId);
      }
      await recordAuditEvent('product_reset', req, {
        actorRole: req.adminSession?.role ?? 'owner',
        detail: productId,
      });
      const merged = await getMergedProducts();
      res.status(200).json({
        ok: true,
        product: merged.find((p) => p.id === productId),
      });
    }
  );

  // Update live storefront settings (shipping thresholds, payment toggles, banner, pause switch)
  app.put(
    '/api/admin/settings',
    requireRole('owner', 'administrator'),
    async (req: AuthedRequest, res: Response) => {
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
      const freeShippingThreshold = Math.round(
        safeNumOrNull(Number(body.freeShippingThreshold), 0, 100000) ?? DEFAULT_FREE_SHIPPING_THRESHOLD
      );
      const flatShippingInr = Math.round(
        safeNumOrNull(Number(body.flatShippingInr), 0, 5000) ?? DEFAULT_FLAT_SHIPPING_INR
      );
      const codEnabled = typeof body.codEnabled === 'boolean' ? body.codEnabled : true;
      const upiEnabled = typeof body.upiEnabled === 'boolean' ? body.upiEnabled : true;
      if (!codEnabled && !upiEnabled) {
        res.status(400).json({ error: 'At least one payment method must remain enabled.' });
        return;
      }
      const config: StoreSettingsDoc = {
        freeShippingThreshold,
        flatShippingInr,
        codEnabled,
        upiEnabled,
        announcementText: safeStr(body.announcementText, 180),
        whatsappNumber: safeStr(body.whatsappNumber, 20).replace(/[^\d+]/g, ''),
        storePaused: Boolean(body.storePaused),
        updatedAt: new Date().toISOString(),
      };

      const db = await getDb();
      if (db) {
        await getCollections(db).settings.updateOne(
          { _id: 'storefront_config' },
          { $set: { storeConfig: config, updatedAt: config.updatedAt } },
          { upsert: true }
        );
      } else {
        memStoreSettings = config;
      }

      await recordAuditEvent('settings_updated', req, {
        actorRole: req.adminSession?.role ?? 'owner',
        detail: `free>=${freeShippingThreshold}, ship=${flatShippingInr}, paused=${config.storePaused}`,
      });
      res.status(200).json({ ok: true, settings: config });
    }
  );

  // Clear stale cart logs
  app.delete(
    '/api/admin/carts',
    requireRole('owner', 'administrator'),
    async (req: AuthedRequest, res: Response) => {
      const db = await getDb();
      if (db) {
        await getCollections(db).carts.deleteMany({});
      } else {
        memCarts.clear();
      }
      await recordAuditEvent('carts_cleared', req, {
        actorRole: req.adminSession?.role ?? 'owner',
        detail: 'Live cart log cleared',
      });
      res.status(200).json({ ok: true });
    }
  );

  app.delete(
    '/api/admin/visits',
    requireRole('owner', 'administrator'),
    async (req: AuthedRequest, res: Response) => {
      const db = await getDb();
      if (db) {
        await getCollections(db).visits.deleteMany({});
      } else {
        memVisits.length = 0;
      }
      await recordAuditEvent('visits_cleared', req, {
        actorRole: req.adminSession?.role ?? 'owner',
        detail: 'Visitor log cleared',
      });
      res.status(200).json({ ok: true });
    }
  );

  // Unknown API routes return clean JSON 404 (never HTML stack traces)
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'Not found.' });
  });

  // Safe JSON parse & unexpected error handler (never expose stack traces)
  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && 'body' in err) {
      res.status(400).json({ error: 'Invalid JSON payload.' });
      return;
    }
    if (req.path.startsWith('/api/')) {
      res.status(500).json({ error: 'Internal server error.' });
      return;
    }
    next(err);
  });

  // Frontend middleware
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      '/src/assets/images',
      express.static(path.join(distDir, 'src/assets/images'), {
        maxAge: '365d',
        immutable: true,
        etag: true,
      })
    );
    app.use(
      '/assets',
      express.static(path.join(distDir, 'assets'), {
        maxAge: '365d',
        immutable: true,
        etag: true,
      })
    );
    app.use(
      express.static(distDir, {
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('sw-images.js') || filePath.endsWith('index.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    const indexHtmlPath = path.join(distDir, 'index.html');
    const cachedIndexHtml = fs.existsSync(indexHtmlPath)
      ? fs.readFileSync(indexHtmlPath, 'utf8')
      : '';
    app.use(async (req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      if (!cachedIndexHtml) {
        res.sendFile(indexHtmlPath);
        return;
      }
      const origin = resolvePublicOrigin(req);
      let rendered = cachedIndexHtml.replaceAll('https://prakritispices.in', origin);
      try {
        const products = await getMergedProducts();
        const ldScript = `<script id="prakriti-seo-jsonld" type="application/ld+json">${safeJsonForScript(
          buildServerJsonLd(origin, products)
        )}</script>`;
        const noscriptBlock = buildServerNoscriptSummary(origin, products);
        const staticLdPattern = /<script id="prakriti-seo-jsonld" type="application\/ld\+json">[\s\S]*?<\/script>/;
        if (staticLdPattern.test(rendered)) {
          rendered = rendered.replace(staticLdPattern, ldScript);
        } else {
          rendered = rendered.replace('</head>', `${ldScript}</head>`);
        }
        rendered = rendered.replace('<body>', `<body>${noscriptBlock}`);
      } catch {
        // Fallback cleanly to baseline HTML with static JSON-LD
      }
      res.type('html').send(rendered);
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Prakriti Spices server running on http://0.0.0.0:${PORT}`);
    console.log(
      IS_PERSISTENT_ENC_KEY
        ? 'AES-256-GCM encryption active (persistent DATA_ENCRYPTION_KEY).'
        : 'AES-256-GCM encryption active (temporary key — set DATA_ENCRYPTION_KEY in Secrets for production).'
    );
    if (isMongoConfigured()) {
      void getDb().then((db) => {
        console.log(db ? 'MongoDB Atlas connected.' : 'MongoDB Atlas connection failed.');
      });
    } else {
      console.log('MONGODB_URI not set — using encrypted in-memory storage.');
    }
  });

  process.on('SIGTERM', () => {
    server.close();
    if (mongoClient) void mongoClient.close();
  });
}

void startServer();
