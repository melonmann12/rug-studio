import type { ReviewPage } from "./reviews";

const pending = new Map<string, Promise<ReviewPage>>();

export function shopifyProductNumber(id: string): string | null {
  return /^gid:\/\/shopify\/Product\/(\d+)$/.exec(id)?.[1] ?? null;
}

export function loadJudgeReviews(productId: string, page = 1): Promise<ReviewPage> {
  const numericId = shopifyProductNumber(productId);
  if (!numericId) return Promise.reject(new Error("Reviews are unavailable for this product."));
  const key = `${numericId}:${page}`;
  let request = pending.get(key);
  if (!request) {
    request = fetch(`/api/reviews?productId=${numericId}&page=${page}`, { cache: "no-store" }).then(async (response) => {
      if (!response.ok) throw new Error("Reviews are temporarily unavailable.");
      return await response.json() as ReviewPage;
    });
    pending.set(key, request);
    void request.catch(() => { if (pending.get(key) === request) pending.delete(key); });
  }
  return request;
}

export function clearJudgeReviews(productId: string) {
  const numericId = shopifyProductNumber(productId);
  if (numericId) for (const key of pending.keys()) if (key.startsWith(`${numericId}:`)) pending.delete(key);
}
