/**
 * Dotted-path helpers for inline block editing.
 *
 * Paths address fields inside a `LandingBlock`, including array items by
 * numeric index, e.g. `"heading"`, `"items.2.title"`,
 * `"fdfDealPanel.title"`. Used by the visual editor's `EditableText` /
 * `EditableMediaSlot` primitives so a bespoke renderer can bind any field
 * without a bespoke setter per field.
 *
 * All writes are immutable — each object/array on the path is shallow
 * cloned — so React sees new references and re-renders only what changed.
 */

type AnyRecord = Record<string, unknown>;

function isIndex(key: string): boolean {
  return /^\d+$/.test(key);
}

/** Read the value at a dotted path. Returns `undefined` for missing links. */
export function getByPath(root: unknown, path: string): unknown {
  const keys = path.split(".");
  let cur: unknown = root;
  for (const k of keys) {
    if (cur == null || typeof cur !== "object") return undefined;
    cur = (cur as AnyRecord)[k];
  }
  return cur;
}

/**
 * Immutably set `value` at a dotted path, cloning every container on the
 * way down. Missing intermediate containers are created as arrays when the
 * next key is a numeric index, otherwise as plain objects.
 */
export function setByPath<T>(root: T, path: string, value: unknown): T {
  const keys = path.split(".");

  function assign(node: unknown, depth: number): unknown {
    const key = keys[depth];
    const last = depth === keys.length - 1;

    const base: AnyRecord | unknown[] = Array.isArray(node)
      ? [...(node as unknown[])]
      : { ...((node as AnyRecord) ?? {}) };

    if (last) {
      (base as AnyRecord)[key] = value;
      return base;
    }

    const child = (base as AnyRecord)[key];
    const nextChild =
      child == null
        ? isIndex(keys[depth + 1])
          ? []
          : {}
        : child;
    (base as AnyRecord)[key] = assign(nextChild, depth + 1);
    return base;
  }

  return assign(root, 0) as T;
}

/** Append `item` to the array at `path` (creating the array if missing). */
export function appendArrayItem<T>(root: T, path: string, item: unknown): T {
  const current = getByPath(root, path);
  const arr = Array.isArray(current) ? [...current, item] : [item];
  return setByPath(root, path, arr);
}

/** Remove the element at `index` from the array at `path`. No-op if invalid. */
export function removeArrayItemAt<T>(root: T, path: string, index: number): T {
  const current = getByPath(root, path);
  if (!Array.isArray(current)) return root;
  if (index < 0 || index >= current.length) return root;
  const arr = current.filter((_, i) => i !== index);
  return setByPath(root, path, arr);
}
