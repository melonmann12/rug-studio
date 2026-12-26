import "server-only";
import type { CommerceAdapter } from "./types";
import { mockCommerceAdapter } from "./mock-adapter";
import { shopifyCommerceAdapter } from "./shopify/adapter";

/** Choose the source explicitly. The existing UI continues to use its development mock files. */
export function getCommerceAdapter(source: "mock" | "shopify"): CommerceAdapter {
  return source === "shopify" ? shopifyCommerceAdapter : mockCommerceAdapter;
}
