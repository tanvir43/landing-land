# Custom domain multi-tenant — detailed implementation plan

Low-level, production-oriented guide for custom domain mapping on Maslama/Sniporder.

**See also:** [custom-domains-overview.md](./custom-domains-overview.md) (high-level summary) · [multi-tenant-rollout.md](./multi-tenant-rollout.md) (admin/tenant rollout)

**Important:** The platform product is **Sniporder** (`sniporder.com`). **Maslama** is a tenant (slug `maslama`), not the platform. Tenant hostnames like `maslama.com` belong in the database (`Tenant.customDomain`), not in platform env vars.

---

## Table of contents

1. [Architecture plan](#1-architecture-plan)
2. [Folder structure](#2-recommended-folder-structure)
3. [Middleware (tenant detection)](#3-middleware-implementation)
4. [Domain mapping flow](#4-domain-mapping-flow)
5. [Database schema](#5-database-schema)
6. [Next.js App Router solution](#6-nextjs-app-router-solution)
7. [Prisma schema examples](#7-prisma-schema-examples)
8. [Middleware host detection](#8-middleware-host-detection)
9. [Subdomains and custom domains](#9-subdomains-and-custom-domains)
10. [Nginx reverse proxy](#10-nginx-reverse-proxy)
11. [Cloudflare DNS + SSL](#11-cloudflare-dns--ssl)
12. [Production deployment](#12-production-deployment-strategy)
13. [Security](#13-security-considerations)
14. [Tenant isolation](#14-tenant-isolation-strategy)
15. [Caching](#15-caching-strategy)
16. [Environment variables](#16-environment-variables)
17. [Example API routes](#17-example-api-routes)
18. [Theme rendering architecture](#18-multi-tenant-theme-rendering)
19. [Dynamic theme loading](#19-dynamic-theme-loading-strategy)
20. [SEO](#20-seo-considerations)
21. [Best practices](#21-best-practices)
22. [Shopify/Webflow model](#22-how-shopifywebflow-routing-works)
23. [Implementation roadmap](#23-implementation-roadmap)

---

## 1. Architecture plan

### Core idea

One Next.js deployment, one PostgreSQL database, many hostnames. Every HTTP request carries a `Host` header (or `X-Forwarded-Host` behind a proxy). Map `Host` → `tenantId` → scoped Prisma queries and theme rendering.

```
                    ┌─────────────────────────────────────┐
  Browser           │  Cloudflare (DNS + CDN + SSL)       │
  kidsworldbd.com ──┤  Tenant DNS: CNAME/A to you         │
  kidsworld.sniporder.com
                    └──────────────┬──────────────────────┘
                                   │ HTTPS (Host preserved)
                    ┌──────────────▼──────────────────────┐
                    │  Nginx (optional, on VPS)            │
                    │  proxy_set_header Host $host         │
                    │  X-Forwarded-* to Next.js            │
                    └──────────────┬──────────────────────┘
                                   │
                    ┌──────────────▼──────────────────────┐
                    │  Next.js (App Router)              │
                    │  middleware.ts → host classify     │
                    │  RSC/API → resolveTenantId()       │
                    │  Prisma → tenant-scoped data       │
                    └──────────────┬──────────────────────┘
                                   │
                    ┌──────────────▼──────────────────────┐
                    │  PostgreSQL (single DB)             │
                    │  Tenant, TenantDomain, LandingPage… │
                    └─────────────────────────────────────┘
```

### Already implemented in this repo

| Piece | Location |
|-------|----------|
| `Tenant.customDomain` | `prisma/schema.prisma` |
| Host → tenant resolution | `src/lib/tenant.ts` — `resolveTenantId`, `findTenantIdByCustomDomainHost` |
| Canonical hostname parsing | `src/lib/custom-domain.ts` |
| Short URL on custom domain only | `src/app/[slug]/page.tsx` |
| Long URL + showcase `?tenant=` | `src/app/landing/[slug]/page.tsx` |
| Admin domain editor | `src/components/admin/TenantsManager.tsx`, `PATCH /api/tenants/[id]` |
| Admin auth middleware (admin only) | `src/middleware.ts` — matcher `/admin/:path*` |

### What to add

- Platform vs tenant host classification (no silent default tenant on `sniporder.com`)
- Middleware host hints + optional host→tenant cache
- Self-serve domain connect + DNS verification (`TenantDomain`)
- Per-tenant SEO (canonical, sitemap)
- Ops runbook (Nginx, Cloudflare)

---

## 2. Recommended folder structure

```
src/
├── middleware.ts                 # Host classify + admin auth + tenant headers
├── lib/
│   ├── tenant/
│   │   ├── resolve.ts            # resolveTenantId (split from tenant.ts)
│   │   ├── host.ts               # extractHost, slugFromHost, isPlatformHost
│   │   ├── context.ts            # getTenantContext() for RSC/API
│   │   └── cache.ts              # host → tenantId (Redis/memory)
│   ├── custom-domain.ts          # (existing) parse + canonical
│   ├── tenant-scope.ts           # whereTenant(tenantId), assertTenantResource
│   └── published-landing-load.ts # (existing) theme view-model loader
├── app/
│   ├── page.tsx                  # Platform: Sniporder showcase (existing)
│   ├── admin/...                 # Platform admin (existing)
│   ├── landing/[slug]/page.tsx   # Storefront (existing)
│   ├── [slug]/page.tsx           # Custom-domain short URL (existing)
│   └── api/
│       ├── tenants/[id]/domains/ # connect / verify / disconnect (planned)
│       └── internal/
│           └── resolve-host/     # optional cache refresh for middleware
prisma/
  schema.prisma
docs/
  custom-domains-overview.md
  custom-domains-implementation.md  # this file
```

Route groups `(platform)` / `(storefront)` are optional; the flat `app/` tree works today.

---

## 3. Middleware implementation

Today `src/middleware.ts` only guards `/admin` with NextAuth. Extend to classify hosts on all matched routes without making middleware the sole source of truth for `tenantId` (DB resolution stays in RSC/API).

### Responsibilities

1. Classify host: `platform` | `subdomain` | `custom` | `unknown`
2. Set request headers for downstream logging and fast paths
3. Optional: `www.` → apex redirect for tenant domains
4. Optional: read cached `tenantId` from Redis (invalidate on domain change)
5. Keep existing `withAuth` for `/admin/*`

### Example (TypeScript)

```typescript
// src/middleware.ts — illustrative; merge with existing withAuth
import { NextRequest, NextResponse } from "next/server";
import { canonicalPublicHostname } from "@/lib/custom-domain";

const ROOT = (process.env.SNIPORDER_ROOT_DOMAIN ?? process.env.MASLAMA_ROOT_DOMAIN ?? "").toLowerCase();
const PLATFORM_HOSTS = new Set(
  (process.env.SNIPORDER_PLATFORM_HOSTS ?? "localhost,127.0.0.1")
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean),
);

function isPlatformHost(hostname: string): boolean {
  if (PLATFORM_HOSTS.has(hostname)) return true;
  if (ROOT && (hostname === ROOT || hostname === `www.${ROOT}`)) return true;
  return false;
}

function isTenantSubdomain(hostname: string): boolean {
  if (!ROOT || !hostname.endsWith(`.${ROOT}`)) return false;
  const sub = hostname.slice(0, -1 - ROOT.length);
  return Boolean(sub && sub !== "www");
}

function isLikelyCustomDomain(hostname: string): boolean {
  if (isPlatformHost(hostname)) return false;
  if (hostname === "localhost" || /^\d+(\.\d+)*$/.test(hostname)) return false;
  if (isTenantSubdomain(hostname)) return false;
  return hostname.includes(".");
}

export function attachHostHeaders(req: NextRequest): NextResponse {
  const rawHost = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "";
  const hostname = canonicalPublicHostname(rawHost);

  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-maslama-host", hostname);

  if (isLikelyCustomDomain(hostname)) {
    requestHeaders.set("x-maslama-host-kind", "custom");
  } else if (isTenantSubdomain(hostname)) {
    const slug = hostname.slice(0, -1 - ROOT.length);
    requestHeaders.set("x-maslama-host-kind", "subdomain");
    requestHeaders.set("x-maslama-tenant-slug", slug);
  } else if (isPlatformHost(hostname)) {
    requestHeaders.set("x-maslama-host-kind", "platform");
  } else {
    requestHeaders.set("x-maslama-host-kind", "unknown");
  }

  // Optional: tenantId from Edge cache
  // if (tenantId) requestHeaders.set("x-maslama-tenant-id", tenantId);

  return NextResponse.next({ request: { headers: requestHeaders } });
}
```

**Rule:** Middleware hints only. Public writes and sensitive reads must call `resolveTenantId(request)` again in the route handler.

### Matcher

```typescript
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
```

---

## 4. Domain mapping flow

```mermaid
sequenceDiagram
  participant T as Tenant admin
  participant P as Platform API
  participant DB as PostgreSQL
  participant DNS as Tenant DNS
  participant CF as Cloudflare
  participant App as Next.js

  T->>P: POST /api/tenants/:id/domains { hostname }
  P->>DB: INSERT TenantDomain status=pending
  P-->>T: CNAME kidsworldbd.com → shops.sniporder.com
  T->>DNS: Configure CNAME
  T->>P: POST verify
  P->>DNS: Check CNAME or TXT
  P->>DB: status=active, Tenant.customDomain updated
  App->>DB: Host kidsworldbd.com → tenantId
  App-->>T: Storefront live
```

### MVP (current)

Super admin sets `Tenant.customDomain` in Tenants UI → tenant points DNS manually → no automated verification.

### Production

Self-serve UI → `pending` → DNS/TXT verify → `active` → optional cache invalidation.

---

## 5. Database schema

### Current (`Tenant.customDomain`)

Single apex hostname per tenant, unique across all tenants. See `prisma/schema.prisma`.

### Recommended v2 (`TenantDomain`)

Multiple domains, verification state, primary flag.

```prisma
model TenantDomain {
  id                 String    @id @default(cuid())
  tenantId           String
  tenant             Tenant    @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  hostname           String    @unique  // canonical, no www
  isPrimary          Boolean   @default(false)
  status             String    @default("pending") // pending | active | failed | removed
  verificationMethod String    @default("cname")
  verificationToken  String?
  verifiedAt         DateTime?
  sslStatus          String    @default("pending")
  createdAt          DateTime  @default(now())
  updatedAt          DateTime  @updatedAt

  @@index([tenantId])
  @@index([status])
}
```

Migration: copy `Tenant.customDomain` → `TenantDomain` rows; keep column until stable.

---

## 6. Next.js App Router solution

### Route matrix

| URL | Host | Behavior |
|-----|------|----------|
| `/` | `sniporder.com` | Platform showcase (`src/app/page.tsx`) |
| `/admin/*` | platform | Admin dashboard (session-scoped tenant) |
| `/landing/[slug]` | any | Published landing; `resolveTenantId` + optional `?tenant=` |
| `/[slug]` | tenant `customDomain` only | Short public URL (`src/app/[slug]/page.tsx`) |
| `/api/orders` POST | tenant-resolved host | Create order for resolved `tenantId` |

### Server Component pattern

```typescript
// src/app/landing/[slug]/page.tsx (existing pattern)
import { resolveTenantId } from "@/lib/tenant";
import { loadPublishedLandingViewModel } from "@/lib/published-landing-load";

export default async function Page({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const tenantId = await resolveTenantId(undefined, sp.tenant);
  const model = await loadPublishedLandingViewModel(slug, tenantId);
  if (!model) notFound();
  return <PublishedLandingPageView model={model} ... />;
}
```

### Platform host fix (planned)

In `resolveTenantId`, after host lookup:

- If `isPlatformHost(host)` → return `null` (do not fall back to `maslama` slug).
- If localhost → optional `SNIPORDER_DEV_DEFAULT_TENANT_SLUG` or require `?tenant=`.

**Current behavior to change:** step 5 in `resolveTenantId` always uses `MASLAMA_DEFAULT_TENANT_SLUG` (`maslama`), which incorrectly ties the platform apex to one tenant on public APIs.

---

## 7. Prisma schema examples

See [§5](#5-database-schema). Existing `Tenant` model:

```prisma
model Tenant {
  id           String   @id @default(cuid())
  slug         String   @unique
  customDomain String?  @unique
  isActive     Boolean  @default(true)
  branding     Json     @default("{}")
  // ...
}
```

---

## 8. Middleware host detection

### Header priority

| Header | When |
|--------|------|
| `X-Forwarded-Host` | Behind Nginx / Cloudflare / Vercel — **prefer** |
| `Host` | Direct to origin |
| `X-Forwarded-Proto` | Build `https://` canonical URLs |

### Resolution priority (`resolveTenantId`)

1. `searchParams.tenant` (App Router pages)
2. `?tenant=` on request URL or `x-maslama-tenant` header (dev)
3. `Tenant.customDomain` match (`findTenantIdByCustomDomainHost`)
4. Subdomain of `SNIPORDER_ROOT_DOMAIN` / `MASLAMA_ROOT_DOMAIN` → `Tenant.slug`
5. ~~Default tenant slug on platform host~~ → **should be `null` on platform host**
6. Dev localhost only → `SNIPORDER_DEV_DEFAULT_TENANT_SLUG`

### Existing host extraction

```typescript
// src/lib/tenant.ts
function extractHost(request?: Request): string | null {
  const forwarded = h.get("x-forwarded-host");
  const host = h.get("host");
  return (forwarded ?? host ?? "").toLowerCase() || null;
}
```

### Canonical hostname

```typescript
// src/lib/custom-domain.ts
export function canonicalPublicHostname(hostHeader: string): string {
  const host = hostHeader.split(":")[0].trim().toLowerCase();
  return host.startsWith("www.") ? host.slice(4) : host;
}
```

---

## 9. Subdomains and custom domains

| Type | Example | DNS | DB lookup |
|------|---------|-----|-----------|
| Platform | `sniporder.com` | A/CF to origin | No tenant from host |
| Subdomain | `kidsworld.sniporder.com` | `*.sniporder.com` | `Tenant.slug = kidsworld` |
| Custom apex | `kidsworldbd.com` | CNAME → `shops.sniporder.com` | `Tenant.customDomain` |
| Custom www | `www.kidsworldbd.com` | CNAME or redirect | Redirect to apex |

### Localhost development

```bash
# /etc/hosts
127.0.0.1 kidsworldbd.local
127.0.0.1 kidsworld.lvh.me
```

```env
SNIPORDER_ROOT_DOMAIN=lvh.me
# or
http://localhost:3001/landing/foo?tenant=kidsworld
```

**Do not** add `maslama.com` to `SNIPORDER_PLATFORM_HOSTS`. Set it on the tenant row:

```sql
UPDATE "Tenant" SET "customDomain" = 'maslama.com' WHERE slug = 'maslama';
```

---

## 10. Nginx reverse proxy

Single VPS (Bangladesh-friendly). Preserve `Host` and forwarded headers.

```nginx
upstream nextjs {
  server 127.0.0.1:3001;
  keepalive 64;
}

# Platform + wildcard subdomains
server {
  listen 443 ssl http2;
  server_name sniporder.com www.sniporder.com *.sniporder.com;

  ssl_certificate     /etc/letsencrypt/live/sniporder.com/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/sniporder.com/privkey.pem;

  location / {
    proxy_pass http://nextjs;
    proxy_http_version 1.1;
    proxy_set_header Host              $host;
    proxy_set_header X-Real-IP         $remote_addr;
    proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-Host  $host;
    proxy_set_header Connection        "";
  }
}

# Catch-all for custom domains (use Cloudflare origin cert)
server {
  listen 443 ssl http2 default_server;
  server_name _;

  ssl_certificate     /etc/ssl/cloudflare-origin.pem;
  ssl_certificate_key /etc/ssl/cloudflare-origin-key.pem;

  location / {
    proxy_pass http://nextjs;
    proxy_set_header Host              $host;
    proxy_set_header X-Forwarded-Host  $host;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

With Cloudflare: SSL mode **Full (strict)** + origin certificate on Nginx.

---

## 11. Cloudflare DNS + SSL

### Platform (`sniporder.com`)

1. DNS: `A` or `CNAME` to origin; proxy ON (orange cloud).
2. SSL/TLS: Full (strict).
3. Wildcard: `*.sniporder.com` → same target.

### Tenant custom domain (MVP)

1. Tenant: **CNAME** `@` or apex → `shops.sniporder.com` (your stable target in your zone).
2. You already control `shops.sniporder.com` in Cloudflare.
3. Apex on non-CF registrars: A record to your IP or registrar CNAME flattening.

### Advanced

**Cloudflare for SaaS** (Custom Hostnames): automatic per-tenant TLS; paid, Shopify-scale.

### `www`

Redirect `www.tenant.com` → `tenant.com` in middleware or Cloudflare Page Rule.

---

## 12. Production deployment strategy

| Phase | Stack | Approx. cost |
|-------|--------|----------------|
| MVP | 1 VPS (2–4 GB) + PM2 + Nginx + Postgres local or Neon free | $5–15/mo + CF free |
| Growth | App VPS + managed Postgres + Upstash Redis (host cache) | $20–40/mo |
| Scale | Second app instance, read replica, CF cache rules | later |

### Deploy checklist

1. `npm run build` (optional `output: 'standalone'` for Docker).
2. `npx prisma migrate deploy`.
3. Nginx → Node on `:3001`.
4. Set `SNIPORDER_ROOT_DOMAIN`, `DATABASE_URL`, `NEXTAUTH_*`.
5. Cloudflare: cache static; bypass `/admin`, `/api` mutations.

No Kubernetes or microservices required for MVP.

---

## 13. Security considerations

- **Scope all public queries** by `tenantId` from resolved host — never trust body `tenantId` alone.
- **Admin only on platform host** — do not serve `/admin` on arbitrary custom domains (or block in middleware).
- **Domain takeover prevention:** unique `hostname`; verify DNS/TXT before `active`.
- **Host header injection:** only trust `X-Forwarded-Host` from your proxy; strip at edge if exposed directly.
- **Cookies:** admin session on platform domain; storefront cookies scoped per tenant domain if needed.
- **Rate limit** domain connect/verify APIs.
- **Cross-tenant access:** `loadPublishedLandingViewModel(slug, tenantId)` must filter by both slug and `tenantId`.

---

## 14. Tenant isolation strategy

### Logical isolation (MVP)

Single database; every tenant-owned row has `tenantId`; every query includes it.

```typescript
// src/lib/tenant-scope.ts (planned)
export function tenantWhere(tenantId: string) {
  return { tenantId };
}

export function assertTenantResource(
  resource: { tenantId: string | null } | null,
  tenantId: string,
) {
  if (!resource || resource.tenantId !== tenantId) {
    throw new Error("not_found");
  }
}
```

### Admin vs storefront

| Context | Tenant source |
|---------|----------------|
| Storefront / public API | `resolveTenantId(request)` from `Host` |
| Admin API / pages | `resolveTenantScope(session)` + active-tenant cookie for super_admin |

### Future

Postgres Row Level Security with `current_setting('app.tenant_id')` for defense in depth.

---

## 15. Caching strategy

| Layer | What | TTL / notes |
|-------|------|-------------|
| Cloudflare | `/_next/static`, images | Long |
| Redis / Upstash | `hostname → { tenantId, slug }` | 60–300s; invalidate on domain PATCH |
| `unstable_cache` | `resolveTenantByHost` | Tag per tenant |
| CDN HTML | Public landing pages | Short; `Vary: Host` if shared cache |

**Do not cache:** `/admin`, POST checkout/orders, authenticated API.

Invalidate when: domain activated/removed, tenant deactivated, landing page published.

---

## 16. Environment variables

### Platform (Sniporder) — not tenant brands

```env
DATABASE_URL=
NEXTAUTH_URL=https://sniporder.com
NEXTAUTH_SECRET=

# Platform apex — subdomains map to Tenant.slug
SNIPORDER_ROOT_DOMAIN=sniporder.com

# Hostnames that are the platform (never auto-resolve to a tenant)
SNIPORDER_PLATFORM_HOSTS=sniporder.com,www.sniporder.com,localhost,127.0.0.1

# DNS target shown to tenants for CNAME
SNIPORDER_STOREFRONT_CNAME_TARGET=shops.sniporder.com

# Optional: dedicated admin hostname later
# SNIPORDER_ADMIN_HOST=sniporder.com

# Dev only — localhost fallback when ?tenant= omitted
# SNIPORDER_DEV_DEFAULT_TENANT_SLUG=maslama

# Optional host cache
# UPSTASH_REDIS_REST_URL=
# UPSTASH_REDIS_REST_TOKEN=

SNIPORDER_PUBLIC_PROTOCOL=https
```

### Legacy names (still in code)

- `MASLAMA_ROOT_DOMAIN` → same as `SNIPORDER_ROOT_DOMAIN`
- `MASLAMA_DEFAULT_TENANT_SLUG` → prefer dev-only `SNIPORDER_DEV_DEFAULT_TENANT_SLUG`

### Not in env

Tenant domains: `maslama.com`, `kidsworldbd.com` → `Tenant.customDomain` in DB.

---

## 17. Example API routes

### Connect domain

```typescript
// POST /api/tenants/[id]/domains
import { NextResponse } from "next/server";
import { parseCustomDomainInput } from "@/lib/custom-domain";
import { prisma } from "@/lib/prisma";
import { randomBytes } from "crypto";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  // await requireSuperAdmin() or tenant-scoped admin
  const { id: tenantId } = await params;
  const body = await request.json();
  const hostname = parseCustomDomainInput(body.hostname);
  if (!hostname) return NextResponse.json({ error: "invalid_domain" }, { status: 400 });

  const token = randomBytes(16).toString("hex");
  const domain = await prisma.tenantDomain.create({
    data: { tenantId, hostname, status: "pending", verificationToken: token },
  });

  const target = process.env.SNIPORDER_STOREFRONT_CNAME_TARGET ?? "shops.sniporder.com";
  return NextResponse.json({
    domain,
    instructions: { type: "CNAME", value: target, txt: `_maslama-verify.${hostname} TXT ${token}` },
  });
}
```

### Verify domain

```typescript
// POST /api/tenants/[id]/domains/[domainId]/verify
import dns from "node:dns/promises";

// Resolve CNAME → SNIPORDER_STOREFRONT_CNAME_TARGET, then:
// prisma.tenantDomain.update({ status: "active" })
// prisma.tenant.update({ customDomain: hostname })
```

### Public API (existing pattern)

```typescript
// src/app/api/orders/route.ts
const tenantId = await resolveTenantId(request);
if (!tenantId) return NextResponse.json({ error: "tenant_not_found" }, { status: 404 });
```

### Patch custom domain (existing)

`PATCH /api/tenants/[id]` with `{ "customDomain": "kidsworldbd.com" }` — see `src/app/api/tenants/[id]/route.ts`.

---

## 18. Multi-tenant theme rendering

### Flow

1. Resolve `tenantId` from host (or `?tenant=`).
2. Load `LandingPage` where `{ tenantId, slug, isPublished: true }`.
3. Build view model from `theme`, `blocks`, `product`, `tenant.branding`.
4. Render via `PublishedLandingPageView` (existing).

```typescript
// Conceptual — see src/lib/published-landing-load.ts
export async function loadPublishedLandingViewModel(slug: string, tenantId: string | null) {
  if (!tenantId) return null;
  return prisma.landingPage.findFirst({
    where: { slug, tenantId, isPublished: true },
    include: { product: true, tenant: { select: { branding: true, trackingSettings: true } } },
  });
}
```

### URL shapes

- Custom domain: `https://kidsworldbd.com/shutki` → `src/app/[slug]/page.tsx`
- Platform demo: `https://sniporder.com/landing/shutki?tenant=kidsworld`

---

## 19. Dynamic theme loading strategy

### Template registry

```typescript
// src/lib/landing-templates/registry.ts
import type { ComponentType } from "react";

const templates: Record<string, ComponentType<{ block: unknown }>> = {
  "hero-v1": HeroV1,
  "product-grid-v1": ProductGridV1,
};

export function resolveBlockComponent(templateKey: string) {
  return templates[templateKey] ?? FallbackBlock;
}
```

- **Server Components** for layout and static blocks.
- **Client Components** only for cart, pixels, interactive widgets.
- **Premium templates:** gate via `Tenant.premiumThemesUnlocked` (existing).

---

## 20. SEO considerations

- Use `generateMetadata` per landing page from `page.seo` JSON (existing in `landing/[slug]/page.tsx`).
- **Canonical URL** must use the tenant's primary domain when on custom host:

```typescript
export function canonicalUrl(host: string, path: string) {
  const proto = process.env.SNIPORDER_PUBLIC_PROTOCOL ?? "https";
  const hostname = canonicalPublicHostname(host);
  return `${proto}://${hostname}${path}`;
}
```

- Dynamic `robots.txt` / `sitemap.xml` per tenant (resolve tenant from `Host`, list published slugs).
- Open Graph: absolute HTTPS image URLs.
- Avoid duplicate content: platform URLs with `?tenant=` should canonicalize to custom domain when set.

---

## 21. Best practices

- One codebase, one DB, host-based routing (same as Webflow/Shopify at MVP scale).
- Denormalize `primaryDomain` / `customDomain` for fast lookups; details in `TenantDomain`.
- Separate platform marketing from tenant storefronts by hostname.
- Log `x-maslama-host`, resolved `tenantId`, and latency per host.
- Bangladesh market: WebP images, CF caching, COD flows; DNS propagation messaging (up to 24h).
- Do not default platform apex to a single tenant in production.

---

## 22. How Shopify/Webflow routing works

1. Merchant enters custom domain in dashboard (**control plane**).
2. Platform returns DNS instructions (CNAME to stable target).
3. Edge/proxy terminates TLS for that hostname.
4. **Host lookup table:** `hostname → shop_id / tenant_id` (database).
5. Same application serves HTML; only data and theme config differ per tenant.
6. No per-tenant deployment.

Maslama today: step 4 is `Tenant.customDomain` + `resolveTenantId`; steps 1–3 are partially manual via super admin.

---

## 23. Implementation roadmap

| Stage | Scope | Status |
|-------|--------|--------|
| **0** | `customDomain`, `resolveTenantId`, `[slug]` on custom host, admin editor | Done |
| **1** | Platform vs tenant in resolver; no default tenant on `sniporder.com`; rename env to `SNIPORDER_*` | Planned |
| **2** | Middleware host classification + www redirect | Planned |
| **3** | `TenantDomain` + CNAME verify API + tenant self-serve UI | Planned |
| **4** | Redis host cache + invalidation | Planned |
| **5** | Per-tenant sitemap, canonical URLs | Planned |
| **6** | Nginx default_server + CF origin cert + ops runbook | Planned |
| **7** | CF for SaaS / read replica / RLS | When scale requires |

---

## Quick reference: request host → tenant

```
sniporder.com
  → platform (no tenantId from host; showcase at /)

kidsworld.sniporder.com
  → Tenant.slug = "kidsworld"

kidsworldbd.com
  → Tenant.customDomain = "kidsworldbd.com"

maslama.com
  → Tenant.slug "maslama" via customDomain (tenant, NOT platform)

localhost:3001/landing/x?tenant=maslama
  → explicit dev/showcase
```
