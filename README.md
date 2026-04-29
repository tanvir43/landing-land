# Sniporder — Multi-tenant commerce platform

Next.js 14 app: a **single high-converting landing page** for campaigns plus an **admin panel** to manage products, orders, and page copy. Payments default to **cash on delivery** (bKash / Nagad / online can be wired later).

## Stack

- Next.js (App Router), TypeScript, Tailwind CSS  
- PostgreSQL + Prisma (with `pg` adapter)  
- NextAuth (credentials) for admin  
- Local image uploads → `public/uploads/`

## Setup

1. **PostgreSQL** — create a database and set `DATABASE_URL` in `.env.local` (see [.env.example](.env.example)).

2. **Install & migrate**

   ```bash
   npm install
   npx prisma migrate deploy
   # or during development:
   npx prisma migrate dev
   ```

3. **Environment** — copy `.env.example` to `.env.local` and set:

   - `DATABASE_URL`  
   - `NEXTAUTH_URL` (e.g. `http://localhost:3000`)  
   - `NEXTAUTH_SECRET` (long random string)

4. **Seed admin user**

   ```bash
   npx prisma db seed
   ```

   Default (if `ADMIN_EMAIL` / `ADMIN_PASSWORD` are not set): email `admin@maslama.local`, password `changeme123`. **Change this in production.**

5. **Run**

   ```bash
   npm run dev
   ```

- Public landing: [http://localhost:3000](http://localhost:3000)  
- Admin: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)

## Features

- **Landing**: hero (title, subtitle, CTA, optional banner), trust badges, product grid, footer, checkout drawer (cart, variants, COD, WhatsApp follow-up).  
- **Admin**: dashboard stats, products (CRUD, images, variants, display order, active toggle), orders (filters, detail, status), site settings (hero, contacts, delivery charge, badges).

## Production notes

- Set `NEXTAUTH_URL` to your public URL (used for metadata / OAuth callbacks).  
- Use a strong `NEXTAUTH_SECRET`.  
- Consider moving uploads to S3/Cloudinary for multi-instance hosting.  
- Run `npx prisma migrate deploy` on deploy.
