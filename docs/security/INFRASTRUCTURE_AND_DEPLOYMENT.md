# Infrastructure, Deployment, Rollback & Backup Runbook

> **Status**: All external platform steps below (Cloudflare, Vercel, GitHub, MongoDB Atlas) are **PENDING** owner execution outside this repository.

## 1. Required Production Environment Secrets

Configure these only in your host's encrypted secret manager (never commit `.env` files and never add `VITE_` prefixes):

| Variable | Requirement | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | Required | MongoDB Atlas SRV connection string for a dedicated least-privilege app user |
| `MONGODB_DB_NAME` | Required | Target database name (default: `prakriti_spices`) |
| `DATA_ENCRYPTION_KEY` | Required (32+ random bytes) | Persistent key for AES-256-GCM field-level encryption & blind indexes (**changing this makes previously encrypted records unreadable without re-encryption**) |
| `SESSION_SECRET` | Required (32+ random bytes) | HMAC key for admin Bearer tokens |
| `ADMIN_PASSCODE` | Required in production | High-entropy secret overriding first-time setup claim |
| `ALLOW_ADMIN_CLAIM` | Set `false` in production | Disables `/api/admin/claim` permanently |
| `CLOUDFLARE_ORIGIN_SECRET` | Recommended (32+ random bytes) | Verified on every `/api/*` request (except `/api/health`) via `x-origin-verify` |
| `ALLOWED_ORIGINS` | Recommended | Comma-separated exact origins allowed on state-changing API requests (e.g. `https://www.example.com,https://admin.example.com`) |
| `ENABLE_STRICT_FRAME_HEADERS` | Set `true` in production | Enables `X-Frame-Options: DENY`, `frame-ancestors 'none'`, and `HSTS` on the Express server |

## 2. Cloudflare Configuration (Edge & Zero Trust)

1. **DNS**:
   - Enable **DNSSEC** and restrict DNS edit permissions to the owner account with hardware MFA.
   - Proxy (`Orange Cloud`) public web records (`www.example.com`).
   - Enable DNS audit log notifications.
2. **TLS / HTTPS**:
   - Mode: **Full (strict)** with valid origin certificate.
   - Enable **Always Use HTTPS**, **Minimum TLS 1.2**, **HSTS** (start with short `max-age=300` before ramping to `63072000; includeSubDomains; preload`), and certificate expiration alerts.
3. **WAF & DDoS**:
   - Enable Cloudflare Managed Ruleset + OWASP Core Ruleset, Bot Fight Mode / Super Bot Fight Mode, Browser Integrity Check, and DDoS alerts.
   - Configure initial edge rate limits (tune from real traffic):
     - `/api/admin/login`: 5 requests / 15 min per IP
     - `/api/admin/*`: 60 requests / 1 min per IP/user
     - `/api/orders`: 15 requests / 15 min per IP
     - `/api/orders/track/*`: 30 requests / 15 min per IP
4. **Cloudflare Access for Private Administration**:
   - Route `/insights/*` and any future `admin.<domain>` hostname through **Cloudflare Access**.
   - Require identity verification (email allowlist + hardware security key / Passkey MFA) before requests reach the origin.
5. **Origin Verification Lock**:
   - Create a Cloudflare Transform Rule (**Modify Request Header**) adding `x-origin-verify` = `<CLOUDFLARE_ORIGIN_SECRET>` to all proxied requests heading to your backend.
   - Set the identical `CLOUDFLARE_ORIGIN_SECRET` in your Node/Vercel server environment.
   - Verify direct origin requests without `x-origin-verify` return `403 Forbidden` (except `/api/health`).

## 3. Vercel & Hosting Configuration

- Enable **Vercel Deployment Protection** on all Preview and alternate deployment URLs.
- Enable **Vercel Firewall** rules and Attack Challenge Mode if available on your plan.
- Separate Environment Variables strictly between `Production`, `Preview`, and `Development`.
- Enable deployment approvals and restrict direct commits to `main`.
- **Important Runtime Note**: `vercel.json` secures static frontend assets and SPA routes. Because `server.ts` is an Express server using `mongodb`, deploy the API on a persistent Node runtime behind Cloudflare (or convert `/api/*` endpoints to Vercel Serverless Functions) and test every route before cutting DNS over.

## 4. GitHub Repository Security

1. Make the repository **Private**.
2. Enable **Branch Protection** on `main`:
   - Require Pull Requests with 1+ review.
   - Require status check `Typecheck, Audit, Build & Secret Scan` (`.github/workflows/security.yml`).
   - Block force pushes and branch deletions.
3. Enable **Secret Scanning**, **Push Protection**, **Dependabot alerts/security updates**, and **CodeQL**.
4. Pin all third-party GitHub Actions to full 40-character commit SHAs (already done in `.github/workflows/security.yml`).

## 5. MongoDB Atlas Security & Backup / Recovery Runbook

- **Network & Access**:
  - Use a dedicated database user with `readWrite` on `prakriti_spices` **only** (never `atlasAdmin`).
  - Restrict **Network Access** IP allowlist strictly to production server egress IPs (remove `0.0.0.0/0` before production).
  - Enforce TLS encryption in transit (default on `mongodb+srv://`).
- **Backups**:
  - Enable automated daily snapshots + Point-in-Time Recovery (PITR) on MongoDB Atlas (M10+ tier) or scheduled encrypted `mongodump --archive --gzip` stored in a separate offline/cloud vault.
  - Store the `DATA_ENCRYPTION_KEY` backup separately from database backups — database snapshots alone cannot decrypt customer PII without it!
- **Quarterly Recovery Drill**:
  1. Restore latest snapshot into an isolated staging database.
  2. Point staging env with staging `DATA_ENCRYPTION_KEY` copy to restored DB.
  3. Verify `/api/health`, admin login, order decryption, and `audit_logs` integrity.
  4. Document recovery time objective (RTO) and delete staging copy after verification.

## 6. Rollback Procedure

If a security header, CSP rule, or origin verification change causes production errors:
1. **Header / CSP rollback**: Revert the last commit on `vercel.json` or temporarily switch CSP to `Content-Security-Policy-Report-Only` to inspect blocked resources in browser console.
2. **Origin check rollback**: If traffic drops due to header mismatch, verify Cloudflare Transform Rule sends `x-origin-verify` exactly matching `CLOUDFLARE_ORIGIN_SECRET`; only temporarily unset `CLOUDFLARE_ORIGIN_SECRET` while fixing the rule, then re-enable immediately.
3. **Strict frame header rollback**: Set `ENABLE_STRICT_FRAME_HEADERS=false` only if an approved embedding workflow is blocked.
4. **Application rollback**: Promote the previous verified deployment in Vercel / Node host and confirm `/api/health` returns `{ "ok": true }`.
5. **Credential incident rollback**: Rotate `ADMIN_PASSCODE`, `SESSION_SECRET`, and `CLOUDFLARE_ORIGIN_SECRET`, click **Revoke All** in the admin Security Log (or increment `settings.admin_session_state.sessionVersion`), and inspect `audit_logs` for unauthorized events.
