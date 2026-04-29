-- Optional JSON config for bespoke step funnels (e.g. bd-taal-patali-funnel).
ALTER TABLE "LandingPage" ADD COLUMN "funnelConfig" JSONB NOT NULL DEFAULT '{}';
