# Security Architecture & Threat Model (v1.0)

> **Scope & Honesty Notice**: This document describes the real architecture of the **Prakriti Spices — Turmeric Research Website** codebase and separates controls **implemented in this repository** from controls **pending external infrastructure configuration** (Cloudflare, Vercel, GitHub, MongoDB Atlas, FIDO2/Passkeys, and independent penetration testing). No software system can claim to be unhackable or guarantee complete protection.

## 1. Current Repository Stack vs. Target Production Flow

- **Implemented in repository**:
  - Frontend: React 19 + Vite 8 + Tailwind CSS v4 (`src/`), zero source maps in production builds (`vite.config.ts`).
  - Backend: Express (`server.ts`) + `server-security.ts` (API routes `/api/*`, Vite middleware in dev, static `dist/` in prod).
  - Database: MongoDB Atlas (`mongodb` v8) with lazy connection and encrypted-in-memory fallback when `MONGODB_URI` is unset.
  - Sensitive data storage: Field-level **AES-256-GCM** encryption (`encryptJson` / `decryptJson`) for customer delivery data, GPS pins, IPs, ISP details, and device telemetry, plus keyed HMAC-SHA256 blind indexes (`ipHash`, `phoneHash`).
- **Target production request flow (requires external setup)**:
  1. Public Internet -> Cloudflare DNS (DNSSEC) & Full (strict) TLS
  2. Cloudflare WAF / Managed OWASP Rules / Bot & DDoS Protection
  3. Cloudflare Access (required before reaching `admin.<domain>`)
  4. Origin verification header (`x-origin-verify`) checked server-side against `CLOUDFLARE_ORIGIN_SECRET`
  5. Vercel / Node production runtime serving public frontend & protected `/api/*`
  6. Private MongoDB Atlas cluster with least-privilege DB user, IP allowlist, TLS, and automated encrypted backups

## 2. Public vs. Private Data Separation

| Data Class | Location / Exposure | Protection |
| --- | --- | --- |
| Research articles, catalog, SEO images | Public static bundle (`src/`, `public/`) | Public read-only; no credentials or PII |
| Order tracking lookup (`/api/orders/track/:orderId`) | Public rate-limited endpoint | Strict `^PKT-\d{4}-\d{4}$` validation; returns zero PII (only city, state, 3-digit PIN prefix, items, totals, status timeline) |
| Visitor device/network logs | MongoDB `visits` collection | AES-256-GCM encrypted `encryptedMeta`; blind-hashed `ipHash`; decrypted only after server auth |
| Customer order address, phone, GPS pin | MongoDB `orders` collection | AES-256-GCM encrypted `encryptedCustomerData`; blind-hashed `phoneHash`; masked by default in admin UI |
| Admin credentials | Env (`ADMIN_PASSCODE`) or `settings.admin_auth` | `scrypt` salted hash; constant-time comparisons; never returned to client |
| Admin sessions | MongoDB `sessions` collection + HMAC token | Held only in React memory (never `localStorage`); 30-min idle timeout, 12-hour max TTL, single & mass revocation |
| Security audit events | MongoDB `audit_logs` + structured stdout | Records event type, role, `ipHash`, path, and safe detail; never logs secrets, passwords, tokens, raw IPs, or PII |

## 3. Threat Model Matrix (T001–T010)

| ID | Threat | Status in Repo | Implemented Safeguards | Pending External Controls |
| --- | --- | --- | --- | --- |
| T001 | DDoS / Traffic floods | Partial | Per-route sliding-window rate limits (`auth`: 5/15m, `orders`: 15/15m, `telemetry`/`track`: 30/15m), 100 KB JSON body limit | Cloudflare DDoS, WAF rate rules, bot protection, origin lock |
| T002 | Injection (SQL / NoSQL / Price tampering) | Implemented (app layer) | Strict type/length/regex sanitization on every route; zero dynamic query operators from input; server-side price & total recalculation from catalog; MongoDB driver parameterized filters | Least-privilege MongoDB Atlas DB user & IP allowlist |
| T003 | Cross-Site Scripting (XSS) | Implemented | React safe rendering (zero `dangerouslySetInnerHTML`, `innerHTML`, `eval`); strict `Content-Security-Policy`; safe `https://www.google.com/maps?q=` URL construction; `X-Content-Type-Options: nosniff` | External DAST verification (OWASP ZAP) |
| T004 | Administrator account takeover | Partial | `scrypt` salted hashing, constant-time compare, 5/15m auth rate limit, 10-char min claim password, `ALLOW_ADMIN_CLAIM=false` production lock, server-side revocation, RBAC (`owner`/`administrator`/`editor`/`research_reviewer`), audit logs | Separate `admin.<domain>`, Cloudflare Access, Passkeys / FIDO2 hardware keys, phishing-resistant MFA |
| T005 | Unauthorized data access | Implemented (app layer) | Field-level AES-256-GCM encryption at rest; Bearer auth + RBAC required for decryption, overview, audit logs, and mutations; zero PII on public tracking endpoint | Private object storage & short-lived signed URLs if private PDFs/files are added later |
| T006 | Supply chain compromise | Partial | `bun.lock` lockfile; `bun audit` verified (0 vulnerabilities on 273 packages); SHA-pinned `.github/workflows/security.yml` | Enable GitHub Dependabot, CodeQL, dependency review, and enforce CI checks on protected branches |
| T007 | Deployment compromise | Partial | `security.yml` read-only permissions (`contents: read`), `persist-credentials: false`, `vercel.json` production headers | Protected `main` branch, required PR reviews, Vercel deployment approvals, restricted tokens |
| T008 | Credential leakage | Implemented (repo hygiene) | Server-only `process.env` reads; empty `.env.example` placeholders; zero `VITE_` secret leaks; `.gitignore` ignores `.env*`; CI secret-pattern scan | GitHub secret scanning + push protection, secret rotation schedule, production vault |
| T009 | Session hijacking | Implemented (Bearer model) | Tokens held strictly in React memory (never `localStorage`/`sessionStorage`), HMAC-SHA256 signed, server-tracked with 30-min idle timeout, 12-hr max TTL, single logout & mass `revoke-all`, `Cache-Control: no-store` | Move to HttpOnly Secure cookies behind Cloudflare Access if multi-tab/subdomain SSO is added |
| T010 | Website defacement | Pending (ops) | Clean Git history, reproducible build, immutable dist assets | Protected production branch, immutable deployment alerts, independent off-site backups |

## 4. Known Repository Review Items

- `public/assets/aistudio/` currently holds uploaded reference screenshots/attachments used during development. Remove any unreferenced screenshots before public production deployment.
- `server.ts` stores API routes in Express. When deploying to Vercel, either host `server.ts` on a dedicated Node runtime behind Cloudflare (recommended for persistent WebSocket/pool reuse) or adapt `/api/*` into Vercel Serverless Functions before switching production DNS.
- Passkeys/WebAuthn are intentionally **not faked** in this sandbox because WebAuthn requires a real registered HTTPS Relying Party domain (`rpId`) and origin.
