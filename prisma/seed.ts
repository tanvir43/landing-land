/**
 * Seed admin user and default site settings.
 * Run: `npx prisma db seed` (requires DATABASE_URL and generated client).
 */
import { config as loadEnv } from "dotenv";
loadEnv({ path: ".env" });
loadEnv({ path: ".env.local", override: true });

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import bcrypt from "bcryptjs";
import { encryptPassword, isVaultConfigured } from "../src/lib/password-vault";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}

const adapter = new PrismaPg(connectionString);
const prisma = new PrismaClient({ adapter });

async function main() {
  const superEmail = (process.env.ADMIN_EMAIL || "admin@maslama.local").toLowerCase();
  const superPassword = process.env.ADMIN_PASSWORD || "changeme123";
  const superHash = await bcrypt.hash(superPassword, 12);

  /** Platform super-admin: no tenantId, can manage every tenant. */
  await prisma.adminUser.upsert({
    where: { email: superEmail },
    create: {
      email: superEmail,
      password: superHash,
      name: "Platform Admin",
      role: "super_admin",
      tenantId: null,
    },
    update: {
      password: superHash,
      role: "super_admin",
      tenantId: null,
    },
  });

  /** Demo tenant and a tenant_super_admin scoped to it.
   *  `premiumThemesUnlocked` seeded as `false` so locked-template UI is
   *  testable locally by flipping `ALL_THEMES_FREE` off. Update block is
   *  intentionally empty so any manual unlock done via the admin UI is
   *  preserved across re-seeds. */
  const demoTenant = await prisma.tenant.upsert({
    where: { slug: "maslama" },
    create: {
      slug: "maslama",
      name: "Maslama",
      plan: "free",
      isActive: true,
      branding: {
        displayName: "Maslama",
        accentColor: "#065f46",
      },
      premiumThemesUnlocked: false,
      premiumUnlockedAt: null,
    },
    update: {},
  });

  const tenantEmail = (process.env.TENANT_ADMIN_EMAIL || "owner@maslama.local").toLowerCase();
  const tenantPassword = process.env.TENANT_ADMIN_PASSWORD || "changeme123";
  const tenantHash = await bcrypt.hash(tenantPassword, 12);
  const tenantPasswordEnc = isVaultConfigured()
    ? encryptPassword(tenantPassword)
    : null;
  if (!tenantPasswordEnc) {
    console.warn(
      "[seed] ADMIN_PASSWORD_ENC_KEY not set; seeded tenant admin will not be viewable from super-admin UI.",
    );
  }
  await prisma.adminUser.upsert({
    where: { email: tenantEmail },
    create: {
      email: tenantEmail,
      password: tenantHash,
      passwordEnc: tenantPasswordEnc,
      name: "Maslama Owner",
      role: "tenant_super_admin",
      tenantId: demoTenant.id,
    },
    update: {
      password: tenantHash,
      passwordEnc: tenantPasswordEnc,
      role: "tenant_super_admin",
      tenantId: demoTenant.id,
    },
  });

  await prisma.siteSettings.upsert({
    where: { id: "site" },
    create: { id: "site" },
    update: {},
  });

  /** Demo product + published campaign landing `/landing/chocolategur` (skip if slug taken). */
  const existingLp = await prisma.landingPage.findFirst({
    where: { tenantId: demoTenant.id, slug: "chocolategur" },
  });
  if (!existingLp) {
    let demoProduct = await prisma.product.findFirst({
      where: { nameEn: "Special Chocolate Gur (demo)" },
    });
    if (!demoProduct) {
      demoProduct = await prisma.product.create({
        data: {
          tenantId: demoTenant.id,
          name: "স্পেশাল চকলেট গুড় (ডেমো)",
          nameEn: "Special Chocolate Gur (demo)",
          description:
            "প্রাকৃতিক মিষ্টি — খাঁটি খেজুরের রস থেকে তৈরি। ক্যাম্পেইন ল্যান্ডিং ডেমো পণ্য।",
          images: [],
          price: 450,
          discountPrice: null,
          variants: [
            { label: "500g", price: 450 },
            { label: "1kg", price: 850 },
          ],
          category: "Gur",
          isActive: true,
          displayOrder: 0,
          stock: 99,
        },
      });
    } else if (demoProduct.tenantId == null) {
      demoProduct = await prisma.product.update({
        where: { id: demoProduct.id },
        data: { tenantId: demoTenant.id },
      });
    }

    await prisma.landingPage.create({
      data: {
        tenantId: demoTenant.id,
        slug: "chocolategur",
        title: "স্পেশাল চকলেট গুড় — ক্যাম্পেইন",
        productId: demoProduct.id,
        isPublished: true,
        theme: {},
        seo: {
          title: "স্পেশাল চকলেট গুড় | Maslama",
          description: "প্রাকৃতিক চকলেট গুড় — অর্ডার করুন ক্যাশ অন ডেলিভারিতে।",
        },
        tracking: {},
        announcementBar: {
          text: "🎉 Free delivery on orders above ৳1000 (demo)",
          enabled: true,
        },
        blocks: [
          {
            id: "blk_seed_hero",
            type: "hero",
            layout: "stacked",
            overlay: "medium",
            eyebrow: "Maslama · Trusted food",
            heading: "আপনার সন্তানের জন্য বাজারের কেমিক্যাল ও ভেজাল যুক্ত চকলেট না কিনে, Maslama স্পেশাল চকলেট গুড় নিন",
            sub: "প্রাকৃতিক মিষ্টি, মুখে দিলেই মোলায়েম চকলেটের মতো গলে যাবে।",
            ctaLabel: "অর্ডার করুন",
          },
          {
            id: "blk_seed_feat",
            type: "feature-grid",
            heading: "মূল বৈশিষ্ট্য",
            items: [
              {
                title: "প্রাকৃতিক উপাদান",
                body: "খাঁটি খেজুরের রস — কোনো কৃত্রিম রং বা প্রিজারভেটিভ নয়।",
              },
              {
                title: "চকলেটের মতো স্বাদ",
                body: "অনেকের কাছে স্বাদ চকলেট বা সন্দেশের মতো লাগে।",
              },
            ],
          },
          {
            id: "blk_seed_use",
            type: "usecases",
            heading: "কিভাবে ব্যবহার করবেন",
            items: [
              { title: "সরাসরি খাওয়া", body: "স্বাস্থ্যকর স্ন্যাক হিসেবে।" },
              { title: "পিঠা ও ডেজার্ট", body: "কেক, কুকিজ, বেকড পণ্যে।" },
            ],
          },
          {
            id: "blk_seed_cta",
            type: "cta",
            heading: "এখনই অর্ডার করুন",
            body: "ক্যাশ অন ডেলিভারি — দ্রুত নিশ্চিতকরণ।",
            ctaLabel: "অর্ডার করুন",
          },
          {
            id: "blk_seed_checkout",
            type: "checkout",
            heading: "Quick checkout",
            layout: "inline",
          },
        ],
      },
    });
    console.log("  Demo landing: /landing/chocolategur");
  }

  console.log("Seed complete.");
  console.log(`  Super admin: ${superEmail}`);
  console.log(`  Tenant super admin: ${tenantEmail} (tenant: ${demoTenant.slug})`);
  console.log(`  Passwords: ADMIN_PASSWORD / TENANT_ADMIN_PASSWORD (default "changeme123")`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
