import type { LandingBlock } from "@/lib/landing-blocks";
import type { EditControllerValue } from "./EditController";

export function isTextFieldHidden(
  block: LandingBlock | undefined,
  path: string,
): boolean {
  return Boolean(block?.hiddenTextFields?.includes(path));
}

export function hideTextField(
  ctrl: EditControllerValue,
  blockId: string,
  path: string,
): void {
  const block = ctrl.getBlock(blockId);
  if (!block) return;
  const current = block.hiddenTextFields ?? [];
  if (current.includes(path)) return;
  ctrl.patchField(blockId, "hiddenTextFields", [...current, path]);
}

export function restoreTextField(
  ctrl: EditControllerValue,
  blockId: string,
  path: string,
): void {
  const block = ctrl.getBlock(blockId);
  if (!block) return;
  const current = block.hiddenTextFields ?? [];
  if (!current.includes(path)) return;
  ctrl.patchField(
    blockId,
    "hiddenTextFields",
    current.filter((p) => p !== path),
  );
}
