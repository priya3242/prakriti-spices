import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';

// ---------------------------------------------------------------------------
// Authenticated Field-Level Encryption (AES-256-GCM)
// Keeps customer addresses, phone numbers, GPS pins, IPs, and device data
// unreadable inside MongoDB Atlas. Only the server can decrypt with the key.
// ---------------------------------------------------------------------------
const RAW_ENC_KEY = (process.env.DATA_ENCRYPTION_KEY || '').trim();
export const IS_PERSISTENT_ENC_KEY = RAW_ENC_KEY.length >= 16;

const EPHEMERAL_FALLBACK_KEY = crypto.randomBytes(32).toString('hex');
const KEY_MATERIAL = IS_PERSISTENT_ENC_KEY ? RAW_ENC_KEY : EPHEMERAL_FALLBACK_KEY;
const MASTER_KEY: Buffer = crypto.scryptSync(
  KEY_MATERIAL,
  'prakriti-spices-aes256gcm-v1',
  32
);
const BLIND_INDEX_KEY: Buffer = crypto.scryptSync(
  KEY_MATERIAL,
  'prakriti-spices-blind-index-v1',
  32
);

export interface EncryptedEnvelope {
  v: 1;
  alg: 'AES-256-GCM';
  iv: string;
  tag: string;
  ct: string;
}

export function encryptJson(payload: unknown): EncryptedEnvelope {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', MASTER_KEY, iv);
  const plaintext = Buffer.from(JSON.stringify(payload), 'utf8');
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    v: 1,
    alg: 'AES-256-GCM',
    iv: iv.toString('base64'),
    tag: tag.toString('base64'),
    ct: encrypted.toString('base64'),
  };
}

export function decryptJson<T>(env: EncryptedEnvelope | null | undefined): T | null {
  if (!env || env.v !== 1 || env.alg !== 'AES-256-GCM') return null;
  try {
    const iv = Buffer.from(env.iv, 'base64');
    const tag = Buffer.from(env.tag, 'base64');
    const ct = Buffer.from(env.ct, 'base64');
    if (iv.length !== 12 || tag.length !== 16) return null;
    const decipher = crypto.createDecipheriv('aes-256-gcm', MASTER_KEY, iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([decipher.update(ct), decipher.final()]);
    return JSON.parse(decrypted.toString('utf8')) as T;
  } catch {
    // Authentication tag mismatch or wrong key -> never leak partial/corrupted data
    return null;
  }
}

/** One-way keyed HMAC fingerprint for grouping/deduplicating without storing raw IPs */
export function createBlindHash(value: string): string {
  return crypto
    .createHmac('sha256', BLIND_INDEX_KEY)
    .update(value || 'unknown')
    .digest('hex')
    .slice(0, 24);
}

/** Constant-time UTF-8 string comparison */
export function safeEqualString(a: string, b: string): boolean {
  const ba = Buffer.from(a, 'utf8');
  const bb = Buffer.from(b, 'utf8');
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

/** Mask phone number for safe display (e.g. ******3210) */
export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 4) return '******';
  return `${'*'.repeat(Math.max(4, digits.length - 4))}${digits.slice(-4)}`;
}

/** Derive a privacy-preserving blind hash of the request client IP */
export function getRequestIpHash(req: Request): string {
  const cfIp = req.headers['cf-connecting-ip'];
  const forwarded = req.headers['x-forwarded-for'];
  const rawIp =
    typeof cfIp === 'string' && cfIp.trim()
      ? cfIp.trim()
      : typeof forwarded === 'string' && forwarded.trim()
      ? forwarded.split(',')[0].trim()
      : req.socket.remoteAddress || 'unknown';
  return createBlindHash(rawIp);
}

// ---------------------------------------------------------------------------
// Cloudflare Origin Verification (Zero-Trust origin lock when configured)
// Configure CLOUDFLARE_ORIGIN_SECRET in server env + Cloudflare Transform Rule
// setting header "x-origin-verify" to the same high-entropy value.
// ---------------------------------------------------------------------------
export function isCloudflareOriginCheckEnabled(): boolean {
  return (process.env.CLOUDFLARE_ORIGIN_SECRET || '').trim().length >= 16;
}

export function verifyCloudflareOrigin(req: Request): boolean {
  const expected = (process.env.CLOUDFLARE_ORIGIN_SECRET || '').trim();
  if (expected.length < 16) return true;
  const provided = req.headers['x-origin-verify'];
  if (typeof provided !== 'string' || !provided) return false;
  return safeEqualString(provided, expected);
}

// ---------------------------------------------------------------------------
// Same-Origin / Allowed-Origins CSRF Guard for state-changing API requests
// ---------------------------------------------------------------------------
function parseAllowedOrigins(): string[] {
  return (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

export function verifySameOriginOrAllowed(req: Request): boolean {
  const originHeader = req.headers.origin;
  const refererHeader = req.headers.referer;
  const candidateRaw =
    typeof originHeader === 'string' && originHeader.trim()
      ? originHeader.trim()
      : typeof refererHeader === 'string' && refererHeader.trim()
      ? refererHeader.trim()
      : '';

  // Direct non-browser calls without Origin/Referer pass here (auth/rate-limit still enforced)
  if (!candidateRaw) return true;

  let candidateUrl: URL;
  try {
    candidateUrl = new URL(candidateRaw);
  } catch {
    return false;
  }

  const candidateOrigin = candidateUrl.origin.toLowerCase();
  const allowedList = parseAllowedOrigins();
  if (allowedList.includes(candidateOrigin)) return true;

  const forwardedHost = req.headers['x-forwarded-host'];
  const hostHeader =
    typeof forwardedHost === 'string' && forwardedHost.trim()
      ? forwardedHost.split(',')[0].trim()
      : req.headers.host || '';
  if (!hostHeader) return false;

  return candidateUrl.host.toLowerCase() === hostHeader.trim().toLowerCase();
}

/** Reject unexpected non-JSON content types on JSON mutation endpoints */
export function requireJsonContentType(req: Request, res: Response, next: NextFunction): void {
  const method = req.method.toUpperCase();
  if (method === 'POST' || method === 'PUT' || method === 'PATCH') {
    const contentLength = Number(req.headers['content-length'] || 0);
    const hasBody = contentLength > 0 || Boolean(req.headers['transfer-encoding']);
    if (hasBody && !req.is('application/json')) {
      res.status(415).json({ error: 'Content-Type must be application/json.' });
      return;
    }
  }
  next();
}

// ---------------------------------------------------------------------------
// Sliding-window Rate Limiter (brute-force & abuse protection)
// ---------------------------------------------------------------------------
interface Bucket {
  count: number;
  resetAt: number;
}

export function createRateLimiter(options: {
  windowMs: number;
  maxRequests: number;
  message: string;
  keyPrefix?: string;
  onLimitReached?: (req: Request, ipHash: string) => void;
}) {
  const buckets = new Map<string, Bucket>();

  // Periodic lightweight cleanup to keep memory bounded
  const cleanupInterval = setInterval(() => {
    const now = Date.now();
    for (const [k, b] of buckets.entries()) {
      if (b.resetAt <= now) buckets.delete(k);
    }
  }, Math.max(60_000, options.windowMs));
  cleanupInterval.unref?.();

  return (req: Request, res: Response, next: NextFunction): void => {
    const ipHash = getRequestIpHash(req);
    const key = options.keyPrefix ? `${options.keyPrefix}:${ipHash}` : ipHash;
    const now = Date.now();
    const existing = buckets.get(key);

    if (!existing || existing.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + options.windowMs });
      next();
      return;
    }

    if (existing.count >= options.maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      options.onLimitReached?.(req, ipHash);
      res.status(429).json({ error: options.message });
      return;
    }

    existing.count += 1;
    next();
  };
}

// ---------------------------------------------------------------------------
// Content Security Policy & Security Headers Middleware
// Note: frame-ancestors 'none', X-Frame-Options: DENY, and HSTS are enabled
// ONLY when ENABLE_STRICT_FRAME_HEADERS=true (production hosts outside preview
// iframes). Keep unset/false in AI Studio preview so the preview iframe loads.
// ---------------------------------------------------------------------------
export function buildContentSecurityPolicy(options: {
  isProduction: boolean;
  strictFrameHeaders: boolean;
}): string {
  const scriptSrc = options.isProduction
    ? "'self'"
    : "'self' 'unsafe-inline' 'unsafe-eval'";
  const connectSrc = options.isProduction
    ? "'self' https://ipwho.is https://nominatim.openstreetmap.org"
    : "'self' https://ipwho.is https://nominatim.openstreetmap.org ws: wss:";

  const directives = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "form-action 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob: https:",
    "worker-src 'self'",
    `connect-src ${connectSrc}`,
  ];

  if (options.strictFrameHeaders) {
    directives.push("frame-ancestors 'none'");
    directives.push('upgrade-insecure-requests');
  }

  return directives.join('; ');
}

export function securityHeaders(req: Request, res: Response, next: NextFunction): void {
  const isProduction = process.env.NODE_ENV === 'production';
  const strictFrameHeaders = process.env.ENABLE_STRICT_FRAME_HEADERS === 'true';

  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader(
    'Permissions-Policy',
    'camera=(), microphone=(), payment=(), usb=(), bluetooth=(), interest-cohort=(), geolocation=(self)'
  );
  res.setHeader(
    'Content-Security-Policy',
    buildContentSecurityPolicy({ isProduction, strictFrameHeaders })
  );

  if (strictFrameHeaders) {
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  }

  // Never cache authenticated or API responses
  if (req.path.startsWith('/api/')) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
  }

  next();
}
