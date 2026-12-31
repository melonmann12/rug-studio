export type MetaEventName = "PageView" | "ViewContent" | "Search" | "AddToCart";

export function validMetaEventId(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export function parseMetaCustomData(event: MetaEventName, value: unknown): Record<string, unknown> | null {
  if (event === "PageView") return value == null ? {} : null;
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const data = value as Record<string, unknown>;
  if (event === "Search") {
    return typeof data.search_string === "string" && data.search_string.trim().length > 0 && data.search_string.length <= 120
      ? { search_string: data.search_string.trim() } : null;
  }
  const id = Array.isArray(data.content_ids) && data.content_ids.length === 1 ? data.content_ids[0] : null;
  if (typeof id !== "string" || !/^\d{1,30}$/.test(id) || data.content_type !== "product") return null;
  if (typeof data.value !== "number" || !Number.isFinite(data.value) || data.value < 0 || data.value > 1_000_000) return null;
  if (typeof data.currency !== "string" || !/^[A-Z]{3}$/.test(data.currency)) return null;
  const result: Record<string, unknown> = { content_ids: [id], content_type: "product", value: data.value, currency: data.currency };
  if (typeof data.content_name === "string" && data.content_name.length <= 200) result.content_name = data.content_name;
  if (event === "AddToCart") {
    const item = Array.isArray(data.contents) && data.contents.length === 1 ? data.contents[0] as Record<string, unknown> : null;
    if (!item || item.id !== id || item.quantity !== 1 || item.item_price !== data.value) return null;
    result.contents = [{ id, quantity: 1, item_price: data.value }];
  }
  return result;
}
