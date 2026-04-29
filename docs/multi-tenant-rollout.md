# Multi-tenant super-admin rollout

This document describes how Maslama is being evolved from a single-tenant admin
into a multi-tenant SaaS with a platform-level super admin, tenant-scoped admin
users, and per-tenant personalization.

The work is intentionally split into eight dependency-ordered slices so each
slice is small, testable, and independently shippable.

## Framework (dependency-aware, eight points)

1. **Data model + migration (minimal).** Add `tenantId` on `AdminUser`
   (nullable; `null` = platform user), formalize roles (`super_admin` /
   `tenant_admin`), and grow `Tenant` with the fields we need for listing and
   branding (`isActive`, `branding`, `settings`). Add foreign keys from
   `AdminUser`, `Product`, `Order`, `LandingPage`, and `Lead` to `Tenant`.
   Update the seed script with one `super_admin` (no `tenantId`) and one
   `tenant_admin` bound to a seeded tenant.

2. **Auth / session.** Extend `src/lib/auth-options.ts` so `authorize`
   returns the user's `tenantId` and `role`; mirror both in the JWT and
   session callbacks. Update `src/types/next-auth.d.ts` so `Session.user`,
   `User`, and `JWT` expose `role` and `tenantId`.

3. **Authorization helper.** Extend `src/lib/api-helpers.ts` with
   `resolveTenantScope(session)` returning `{ mode: "platform" | "tenant",
   tenantId: string | null }`. Rules: a `tenant_admin` must have `tenantId`;
   a `super_admin` may operate without one until a tenant is selected
   (step 6). Pilot the helper on products before rolling it everywhere.

4. **Super-admin shell.** Add `/admin/tenants` for listing and creating
   tenants, visible only when `role === "super_admin"`. Server components
   use `getServerSession` plus a redirect/403; API routes under
   `src/app/api/tenants/` enforce `super_admin` too.

5. **Tenant scoping on existing admin.** Apply `tenantId` filters to every
   query and mutation for `Product`, `Order`, `LandingPage`, and `Lead`. The
   rule for a `super_admin` without an active tenant is: tenant-scoped pages
   redirect them to the tenant picker; they can still see the platform
   dashboard and `/admin/tenants`.

6. **Tenant picker / impersonation.** For `super_admin`, persist the chosen
   tenant as an httpOnly signed cookie (`ms_active_tenant`). The dashboard
   layout reads it and threads it through the authorization helper. Tenant
   admins never impersonate; their scope is fixed.

7. **Personalization.** Store tenant branding (`name`, `accentColor`,
   `logoUrl`) as JSON on `Tenant.branding`. Consume it in the admin
   sidebar and layout so each tenant sees their own brand. `SiteSettings`
   remains global storefront defaults; per-tenant overrides can be layered
   later via `Tenant.settings`.

8. **Tenant resolution for public site.** Implement
   `resolveTenantId(request)` in `src/lib/tenant.ts` using the `Host` /
   `x-forwarded-host` header mapped to `Tenant.slug` (and fall back to a
   dev-only header or query param). The public landing route
   (`/landing/[slug]`) already filters by `tenantId`.

```mermaid
flowchart LR
  subgraph slice1 [1 Schema]
    A[AdminUser tenantId role]
  end
  subgraph slice2 [2 Session]
    B[JWT tenantId role]
  end
  subgraph slice3 [3 Helpers]
    C[resolveTenantScope]
  end
  slice1 --> slice2 --> slice3
  slice3 --> D[4 Platform UI]
  D --> E[5 Scope queries]
  E --> F[6 Impersonation]
  F --> G[7 Branding]
  G --> H[8 Public resolveTenant]
```

## Role model

| Role          | `tenantId` | Access                                                                                           |
| ------------- | ---------- | ------------------------------------------------------------------------------------------------ |
| `super_admin` | `null`     | Platform dashboard, `/admin/tenants`, may impersonate any tenant via a tenant picker.            |
| `tenant_admin`| required   | Scoped to their own tenant for products, landing pages, orders, leads, and tenant settings.      |

`super_admin` impersonation is modelled as an httpOnly cookie
(`ms_active_tenant`) so switching tenants never requires a re-login and
tenant admins can never see or set it.

## Data model

```
Tenant (id, slug, name, plan, isActive, branding, settings)
  ├── AdminUser (tenantId?)
  ├── Product (tenantId?)
  ├── Order (tenantId?)
  ├── LandingPage (tenantId?)
  └── Lead (tenantId?)
```

`tenantId` stays nullable on the child models so legacy data keeps working
until it is backfilled.

## Point-by-point plan

### Point 1 — Data model + migration

- Edit `prisma/schema.prisma`: add `AdminUser.tenantId` + relation to
  `Tenant`; add `Tenant.isActive`, `Tenant.branding`, `Tenant.settings` plus
  back-relations (`adminUsers`, `products`, `orders`, `landingPages`,
  `leads`); add `Lead.tenantId` + relation.
- Generate a migration and run it against the dev DB.
- Update `prisma/seed.ts`: create a default tenant, upsert a `super_admin`
  with no `tenantId`, and upsert a `tenant_admin` bound to the tenant.

### Point 2 — Auth / session

- `authorize` reads `tenantId` and `role` from `AdminUser` and returns both.
- The `jwt` callback mirrors `tenantId` onto the token; the `session`
  callback copies `tenantId` + `role` onto `session.user`.
- Extend `src/types/next-auth.d.ts` so both shapes are typed.

### Point 3 — Authorization helper

- Add `resolveTenantScope(session, request?)` that reads the active-tenant
  cookie for `super_admin` and errors out for `tenant_admin` without a
  `tenantId`.
- Add `requireTenantScopedAdmin()` built on top of `requireAdmin()`.
- Pilot it in `src/app/api/products/route.ts` +
  `src/app/api/products/[id]/route.ts`, then extend.

### Point 4 — Super-admin shell

- `/admin/tenants` lists tenants with status + quick edit.
- `POST /api/tenants` creates a tenant (slug + name).
- `PATCH /api/tenants/:id` edits name, plan, `isActive`, branding.
- All routes 403 for non-`super_admin` callers.

### Point 5 — Tenant scoping everywhere else

- Admin pages in `src/app/admin/(dashboard)/*` pass the resolved tenant to
  every `prisma.*` call for products, orders, landing pages, and leads.
- API routes for products, orders, landing pages, and leads filter by
  tenant, and writes set `tenantId` from scope.
- A `super_admin` without an active tenant on a tenant-scoped page is
  redirected to `/admin/tenants` with a message.

### Point 6 — Tenant picker / impersonation

- Dashboard layout surfaces a tenant picker (dropdown) for `super_admin`.
- `POST /api/tenants/active` sets the `ms_active_tenant` cookie; DELETE
  clears it.
- The cookie is httpOnly, same-site, and validated against a real tenant on
  every request.

### Point 7 — Personalization

- `Tenant.branding` JSON: `{ displayName?, accentColor?, logoUrl? }`.
- `AdminSidebar` reads branding and renders the tenant's display name +
  optional accent. The layout passes the branding in via a server helper.

### Point 8 — Public `resolveTenantId`

- `resolveTenantId(request)` parses `Host` / `x-forwarded-host`, extracts
  the subdomain, and maps it to `Tenant.slug`. In development it also
  honours `?tenant=<slug>` and `x-maslama-tenant` for convenience.
- `src/app/landing/[slug]/page.tsx` and `src/app/page.tsx` are unchanged
  structurally; they now resolve a real tenant instead of always receiving
  `null`.

## Rollout checklist

- [x] Documentation (`docs/multi-tenant-rollout.md`).
- [x] Prisma schema + migration + seed.
- [x] NextAuth JWT/session tenant + role.
- [x] `resolveTenantScope` + pilot API.
- [x] Super-admin `/admin/tenants` UI + API.
- [x] Tenant scoping across admin pages and APIs.
- [x] Tenant picker / active-tenant cookie.
- [x] Tenant branding in admin chrome.
- [x] `resolveTenantId(request)` for the public storefront.
