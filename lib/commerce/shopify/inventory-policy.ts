import type { StorefrontGraphQLError } from "./errors";

export function inventoryQuantityEnabled(value: string | undefined): boolean {
  return value === "true";
}

type GraphQLFailure = { kind: string; graphQLErrors?: StorefrontGraphQLError[] };

function missingInventoryPermission(error: unknown): boolean {
  if (!error || typeof error !== "object" || !("kind" in error) || error.kind !== "graphql") return false;
  const failure = error as GraphQLFailure;
  return Boolean(failure.graphQLErrors?.length) && failure.graphQLErrors!.every((item) => {
    const inventoryField = item.path?.includes("quantityAvailable") || /\bquantityAvailable\b/.test(item.message);
    const denied = item.extensions?.code === "ACCESS_DENIED" || /access denied|required access|access token/i.test(item.message);
    return inventoryField && denied;
  });
}

export async function readOptionalInventory<T>(
  enabled: boolean,
  read: () => Promise<T>,
): Promise<{ data: T | null; status: "available" | "disabled" | "permission-denied" }> {
  if (!enabled) return { data: null, status: "disabled" };
  try {
    return { data: await read(), status: "available" };
  } catch (error) {
    if (missingInventoryPermission(error)) return { data: null, status: "permission-denied" };
    throw error;
  }
}

export function mergeVariantInventory<T extends { id: string; availableForSale: boolean }>(
  variants: T[],
  quantities: Map<string, number | null> | null,
): Array<T & { quantityAvailable: number | null }> {
  return variants.map((variant) => ({
    ...variant,
    quantityAvailable: quantities?.get(variant.id) ?? null,
  }));
}
