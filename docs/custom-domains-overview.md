# Custom domain multi-tenant plan (high level)

**Detailed guide:** [custom-domains-implementation.md](./custom-domains-implementation.md)

## What you're building

One Next.js app and one database serve many tenants. Visitors use **their** domain (e.g. `kidsworldbd.com`); your platform runs on **your** domain (e.g. `sniporder.com`). The server reads the request hostname, finds the tenant, and serves that tenant's storefront and data.

**Platform ≠ any tenant.** Sniporder is the product; Maslama, Kidsworld, etc. are tenants. Tenant domains live in the database, not in platform env vars.

---

## Core architecture

```
User browser → Cloudflare (DNS + SSL + CDN) → Your server (Nginx optional) → Next.js → PostgreSQL
```

- **Single deployment**, **single database**, **shared infra** (no microservices/K8s for MVP).
- **Host header** is the routing key: `Host` → tenant → scoped content.
- **Admin** stays on platform domain; **storefronts** run on subdomains or custom domains.

---

## Three hostname types

| Type | Example | Meaning |
|------|---------|--------|
| **Platform** | `sniporder.com` | Marketing, admin, APIs that aren't tied to one store |
| **Subdomain tenant** | `kidsworld.sniporder.com` | Tenant = subdomain → slug in DB |
| **Custom domain** | `kidsworldbd.com` | Tenant = row in DB (`customDomain` / future `TenantDomain`) |

---

## Request flow

**Middleware** classifies the host (platform vs tenant) → **app/API** resolves `tenantId` from host (and dev `?tenant=` if needed) → **all reads/writes** filter by `tenantId` → **landing/theme** renders from that tenant's published pages.

---

## What you already have (Maslama codebase)

- `Tenant.customDomain` in Postgres
- Host → tenant resolution (`resolveTenantId` in `src/lib/tenant.ts`)
- Short URLs on custom domains (`src/app/[slug]/page.tsx`)
- Admin UI to set a domain (super admin → Tenants)
- Platform homepage separate from tenant storefronts (`src/app/page.tsx` — Sniporder showcase)

See also: [multi-tenant-rollout.md](./multi-tenant-rollout.md) for the broader tenant/admin rollout.

---

## What to add (phased)

| Phase | Goal |
|-------|------|
| **1** | Clear **platform vs tenant** rules: platform host → no default tenant; tenants only via DB or explicit `?tenant=` in dev |
| **2** | **Middleware** hints (host type, optional cache) — not a second source of truth |
| **3** | **Self-serve domain connect**: pending → verify DNS → active |
| **4** | **Optional cache** (host → tenantId) for scale |
| **5** | **SEO** on custom domains (canonical URLs, sitemap per tenant) |
| **6** | **Ops**: Cloudflare + Nginx, preserve `X-Forwarded-Host`, SSL Full (strict) |

---

## DNS & SSL (tenant connects a domain)

1. Tenant enters domain in dashboard.
2. You show: **CNAME** → `shops.sniporder.com` (or your stable target).
3. Tenant updates DNS at their registrar.
4. You verify, mark domain **active** in DB.
5. Cloudflare terminates HTTPS; same app serves all hostnames.

Shopify/Webflow use the same pattern: many domains → one app → lookup table in DB.

---

## Data model (conceptual)

- **Tenant** — identity, slug, branding, settings.
- **Domain mapping** — hostname → tenant (today: one `customDomain`; later: `TenantDomain` for multiple + verification).
- **Everything else** — products, orders, landing pages, leads — all carry `tenantId`.

---

## Tenant isolation

- Every query includes `tenantId` from resolved host (or admin session).
- Never trust client-sent tenant id on public APIs.
- Admin users scoped by role + session (platform super-admin vs tenant admin).

---

## Theme / storefront

- Published **landing pages** per tenant (JSON theme + blocks).
- Same template engine for all tenants; data and branding differ.
- Custom domain can use shorter paths (`/product-slug`); platform can use `/landing/slug?tenant=…` for demos.

---

## Caching

- CDN for static assets.
- Short-lived cache for **host → tenant** lookups.
- Don't cache admin or checkout POSTs.

---

## Security (headlines)

- Verify domains before going live.
- Unique hostname per tenant.
- Admin only on platform host.
- Trusted proxy headers only.

---

## Deployment (Bangladesh-friendly MVP)

- One small VPS or managed Node host + managed Postgres (or Postgres on same box early).
- Cloudflare free tier for DNS/SSL/CDN.
- Nginx optional reverse proxy in front of Next.js.
- Scale later with cache, read replica, second app instance — not day one.

---

## Environment variables (high level)

Use **platform** naming (Sniporder), not tenant brand names (Maslama):

| Variable | Purpose |
|----------|---------|
| `SNIPORDER_ROOT_DOMAIN` | Platform apex (e.g. `sniporder.com`) |
| `SNIPORDER_PLATFORM_HOSTS` | Hostnames that are the platform itself — never auto-map to a tenant |
| `SNIPORDER_STOREFRONT_CNAME_TARGET` | DNS target you give tenants (e.g. `shops.sniporder.com`) |
| `SNIPORDER_DEV_DEFAULT_TENANT_SLUG` | **Dev only** — fallback on localhost when using `?tenant=` isn't set |

**Not in env:** tenant custom domains like `maslama.com` or `kidsworldbd.com` — those belong in `Tenant.customDomain` (or `TenantDomain` later).

Legacy names in code today: `MASLAMA_ROOT_DOMAIN`, `MASLAMA_DEFAULT_TENANT_SLUG` (see `.env.example`). Prefer migrating to `SNIPORDER_*` when implementing phase 1.

---

## Routing examples

```
sniporder.com              → platform (/, /admin, showcase)
maslama.sniporder.com      → tenant maslama (subdomain → slug)
maslama.com                → tenant maslama (customDomain in DB)
kidsworldbd.com            → tenant kidsworld (customDomain in DB)
localhost:3001?tenant=x    → dev override
```

---

## Roadmap summary

```
MVP (now)     → DB custom domain + host resolution + admin sets domain
Stabilize     → platform/tenant split in resolver + middleware classification
Productize    → self-serve connect + DNS verification
Scale         → host cache, multi-domain per tenant, better SEO/ops runbook
```

---

## Success criteria

- Visiting a **tenant domain** shows **only that tenant's** published site.
- Visiting the **platform domain** shows **platform** UI (not silently one tenant).
- Adding a new tenant domain is **DNS + DB**, not a new deploy.
- Cost stays low: one app, one DB, Cloudflare in front.
