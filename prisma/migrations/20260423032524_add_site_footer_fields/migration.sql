-- AlterTable
ALTER TABLE "SiteSettings" ADD COLUMN     "footerAddress" TEXT NOT NULL DEFAULT 'House-4, Kawlar, New Airport, Uttara, 1229 Dhaka, Bangladesh',
ADD COLUMN     "footerCompanyName" TEXT NOT NULL DEFAULT 'Maslama',
ADD COLUMN     "footerContactHeading" TEXT NOT NULL DEFAULT 'Contact',
ADD COLUMN     "footerCopyrightLine" TEXT,
ADD COLUMN     "footerStoreLabel" TEXT NOT NULL DEFAULT 'Main store:',
ADD COLUMN     "footerStoreLinkText" TEXT NOT NULL DEFAULT 'maslama.shop',
ADD COLUMN     "footerStoreUrl" TEXT NOT NULL DEFAULT 'https://maslama.shop';
