-- Fix typo: SnipOrdre → SnipOrder in site footer settings.
UPDATE "SiteSettings"
SET "footerCopyrightLine" = REPLACE("footerCopyrightLine", 'SnipOrdre', 'SnipOrder')
WHERE "footerCopyrightLine" LIKE '%SnipOrdre%';

UPDATE "SiteSettings"
SET "footerCompanyName" = 'SnipOrder'
WHERE "footerCompanyName" = 'SnipOrdre';
