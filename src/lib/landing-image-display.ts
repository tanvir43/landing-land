/** How a photo fills its fixed-aspect frame in landing blocks. */
export type LandingImageObjectFit = "cover" | "contain";

/** Focal alignment when the image is cropped (`cover`) or letterboxed (`contain`). */
export type LandingImageObjectPosition = "center" | "top" | "bottom" | "left" | "right";

const POSITION_CLASS: Record<LandingImageObjectPosition, string> = {
  center: "object-center",
  top: "object-top",
  bottom: "object-bottom",
  left: "object-left",
  right: "object-right",
};

export function landingImageObjectClassName(
  fit?: LandingImageObjectFit,
  position?: LandingImageObjectPosition,
): string {
  const f = fit === "contain" ? "object-contain" : "object-cover";
  const p =
    position && POSITION_CLASS[position] ? POSITION_CLASS[position] : POSITION_CLASS.center;
  return `${f} ${p}`;
}

export function parseLandingImageObjectFit(raw: unknown): LandingImageObjectFit | undefined {
  if (raw === "contain") return "contain";
  if (raw === "cover") return "cover";
  return undefined;
}

export function parseLandingImageObjectPosition(
  raw: unknown,
): LandingImageObjectPosition | undefined {
  if (typeof raw !== "string") return undefined;
  if (raw in POSITION_CLASS) return raw as LandingImageObjectPosition;
  return undefined;
}
