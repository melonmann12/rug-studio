export interface StorefrontGraphQLError {
  message: string;
  path?: (string | number)[];
  extensions?: { code?: string };
}

export function sanitizeShopifyGraphQLErrors(errors: StorefrontGraphQLError[], token: string): StorefrontGraphQLError[] {
  return errors.map((error) => ({
    message: String(error.message ?? "Unknown GraphQL error")
      .replaceAll(token, "[redacted]")
      .replace(/\b(?:shpat|shpca|shpss|shpua)_[A-Za-z0-9]+\b/g, "[redacted]")
      .slice(0, 500),
    path: Array.isArray(error.path) ? error.path.slice(0, 12).filter((part): part is string | number => typeof part === "string" || typeof part === "number").map((part) => typeof part === "string" ? part.slice(0, 100) : part) : undefined,
    extensions: error.extensions?.code && /^[A-Z0-9_]{1,64}$/.test(error.extensions.code) ? { code: error.extensions.code } : undefined,
  }));
}
