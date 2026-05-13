export function metaGraphApiVersion(): string {
  const v = process.env.META_GRAPH_API_VERSION?.trim();
  if (v && /^v\d+\.\d+$/.test(v)) return v;
  return "v21.0";
}
