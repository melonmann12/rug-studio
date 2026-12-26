import "server-only";
import { isIP } from "node:net";
import { sanitizeShopifyGraphQLErrors, type StorefrontGraphQLError } from "./errors";

export const STOREFRONT_API_VERSION = "2026-10";

interface GraphQLResponse<T> {
  data?: T | null;
  errors?: StorefrontGraphQLError[];
}

export class ShopifyStorefrontError extends Error {
  constructor(
    message: string,
    public readonly kind: "configuration" | "network" | "http" | "graphql" | "response",
    public readonly status?: number,
    public readonly graphQLErrors?: StorefrontGraphQLError[],
  ) {
    super(message);
    this.name = "ShopifyStorefrontError";
  }
}

function configuration() {
  const domain = process.env.SHOPIFY_STORE_DOMAIN?.trim();
  const token = process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN?.trim();
  if (!domain || !/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(domain) || !token) {
    throw new ShopifyStorefrontError("Shopify Storefront API is not configured.", "configuration");
  }
  return { domain, token };
}

/** Pass buyerIp only when it comes from a trusted request context, never from an arbitrary client value. */
export async function storefrontQuery<T>(
  query: string,
  variables: Record<string, unknown> = {},
  options: { buyerIp?: string } = {},
): Promise<T> {
  const { domain, token } = configuration();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "Shopify-Storefront-Private-Token": token,
  };
  if (options.buyerIp !== undefined) {
    if (!isIP(options.buyerIp)) {
      throw new ShopifyStorefrontError("Invalid buyer IP address.", "configuration");
    }
    headers["Shopify-Storefront-Buyer-IP"] = options.buyerIp;
  }

  let response: Response;
  try {
    response = await fetch(`https://${domain}/api/${STOREFRONT_API_VERSION}/graphql.json`, {
      method: "POST",
      headers,
      body: JSON.stringify({ query, variables }),
      cache: "no-store",
    });
  } catch {
    throw new ShopifyStorefrontError("Shopify Storefront API request failed.", "network");
  }
  if (!response.ok) {
    throw new ShopifyStorefrontError(`Shopify Storefront API returned HTTP ${response.status}.`, "http", response.status);
  }

  let result: GraphQLResponse<T>;
  try {
    result = (await response.json()) as GraphQLResponse<T>;
  } catch {
    throw new ShopifyStorefrontError("Shopify Storefront API returned invalid JSON.", "response");
  }
  if (result.errors?.length) {
    const errors = sanitizeShopifyGraphQLErrors(result.errors, token);
    if (process.env.NODE_ENV === "development") {
      const operation = query.match(/\b(?:query|mutation)\s+([A-Za-z_][A-Za-z0-9_]*)/)?.[1] ?? "anonymous";
      console.error("Shopify Storefront GraphQL error", { operation, errors });
    }
    throw new ShopifyStorefrontError("Shopify Storefront API returned GraphQL errors.", "graphql", undefined, errors);
  }
  if (!result.data) {
    throw new ShopifyStorefrontError("Shopify Storefront API returned no data.", "response");
  }
  return result.data;
}
