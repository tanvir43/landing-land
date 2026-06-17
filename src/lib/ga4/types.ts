export type GA4StandardEvent =
  | "page_view"
  | "view_item"
  | "begin_checkout"
  | "purchase"
  | "generate_lead";

export type ResolvedLandingGA4 = {
  /** True when a valid measurement id resolved (page override or tenant default). */
  active: boolean;
  measurementId: string | null;
};
