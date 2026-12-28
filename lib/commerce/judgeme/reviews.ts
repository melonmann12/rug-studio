import "server-only";

export type ReviewSummary = { rating: number; count: number };
export type PublicReview = {
  id: number;
  name: string;
  rating: number;
  title: string;
  body: string;
  images: string[];
  verifiedBuyer: boolean;
};
export type ReviewPage = {
  summary: ReviewSummary;
  reviews: PublicReview[];
  page: number;
  hasMore: boolean;
  canReview: boolean;
};

type JudgeProduct = { id: number; external_id: number | string };
type JudgePicture = { hidden?: boolean; url?: string; urls?: { original?: string; large?: string; compact?: string; small?: string } };
type JudgeReview = {
  id: number; rating: number; title?: string | null; body?: string | null;
  reviewer?: { name?: string | null }; reviewer_name?: string | null;
  verified?: string | null; published?: boolean;
  pictures?: JudgePicture[]; product_external_id?: number | string;
};
type ReviewData = { summary: ReviewSummary; reviews: PublicReview[]; canReview: boolean };

const PAGE_SIZE = 6;
const CACHE_MS = 5 * 60 * 1000;
const cache = new Map<string, { expires: number; value: Promise<ReviewData> }>();
const buyerStatuses = new Set(["confirmed-buyer", "buyer", "verified-purchase", "semi-verified-purchase"]);

function config() {
  const shop = process.env.JUDGEME_SHOP_DOMAIN?.trim();
  const token = process.env.JUDGEME_PRIVATE_TOKEN?.trim();
  if (!shop || !/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(shop) || !token) throw new Error("Judge.me is not configured.");
  return { shop, token };
}

async function judgeGet<T>(path: string, params: Record<string, string>): Promise<T> {
  const { shop, token } = config();
  const url = new URL(`https://api.judge.me/api/v1/${path}`);
  url.searchParams.set("shop_domain", shop);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  let response: Response;
  try {
    response = await fetch(url, { headers: { "X-Api-Token": token, Accept: "application/json" }, cache: "no-store" });
  } catch { throw new Error("Judge.me is temporarily unavailable."); }
  if (!response.ok) throw new Error(`Judge.me returned HTTP ${response.status}.`);
  try { return await response.json() as T; }
  catch { throw new Error("Judge.me returned an invalid response."); }
}

function imageUrl(picture: JudgePicture): string | null {
  if (picture.hidden) return null;
  const candidate = picture.urls?.original ?? picture.urls?.large ?? picture.url ?? picture.urls?.compact ?? picture.urls?.small;
  if (!candidate) return null;
  try { const url = new URL(candidate); return url.protocol === "https:" ? url.toString() : null; }
  catch { return null; }
}

function publicText(value: string | null | undefined, fallback: string): string {
  const text = value?.trim().replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email removed]");
  return text || fallback;
}

function publicReview(review: JudgeReview, externalId: string): PublicReview | null {
  if (review.published === false || review.product_external_id && String(review.product_external_id) !== externalId) return null;
  if (!Number.isInteger(review.id) || !Number.isInteger(review.rating) || review.rating < 1 || review.rating > 5) return null;
  return {
    id: review.id,
    name: publicText(review.reviewer?.name || review.reviewer_name, "Anonymous"),
    rating: review.rating,
    title: publicText(review.title, "Customer review"),
    body: publicText(review.body, ""),
    images: (review.pictures ?? []).map(imageUrl).filter((url): url is string => Boolean(url)),
    verifiedBuyer: buyerStatuses.has(review.verified ?? ""),
  };
}

async function loadReviews(externalId: string): Promise<ReviewData> {
  if (!/^\d+$/.test(externalId)) throw new Error("Invalid Shopify product ID.");
  const lookup = await judgeGet<{ product?: JudgeProduct }>("products/-1", { external_id: externalId });
  if (!lookup.product || String(lookup.product.external_id) !== externalId || !Number.isInteger(lookup.product.id)) {
    return { summary: { rating: 0, count: 0 }, reviews: [], canReview: false };
  }
  const reviews: PublicReview[] = [];
  for (let page = 1; page <= 100; page++) {
    const data = await judgeGet<{ reviews?: JudgeReview[] }>("reviews", {
      product_id: String(lookup.product.id), published: "true", per_page: "100", page: String(page),
    });
    if (!Array.isArray(data.reviews)) throw new Error("Judge.me returned an invalid review list.");
    reviews.push(...data.reviews.map((review) => publicReview(review, externalId)).filter((review): review is PublicReview => Boolean(review)));
    if (data.reviews.length < 100) break;
    if (page === 100) throw new Error("Judge.me review pagination exceeded the supported limit.");
  }
  const count = reviews.length;
  return { summary: { rating: count ? reviews.reduce((total, review) => total + review.rating, 0) / count : 0, count }, reviews, canReview: true };
}

export async function getReviewPage(externalId: string, page: number): Promise<ReviewPage> {
  if (!Number.isInteger(page) || page < 1 || page > 1000) throw new Error("Invalid review page.");
  const now = Date.now();
  let entry = cache.get(externalId);
  if (!entry || entry.expires <= now) {
    const value = loadReviews(externalId);
    entry = { expires: now + CACHE_MS, value };
    cache.set(externalId, entry);
    void value.catch(() => { if (cache.get(externalId)?.value === value) cache.delete(externalId); });
  }
  const data = await entry.value;
  const start = (page - 1) * PAGE_SIZE;
  return { summary: data.summary, reviews: data.reviews.slice(start, start + PAGE_SIZE), page, hasMore: start + PAGE_SIZE < data.reviews.length, canReview: data.canReview };
}

export async function judgeProductExists(externalId: string): Promise<boolean> {
  if (!/^\d+$/.test(externalId)) return false;
  const lookup = await judgeGet<{ product?: JudgeProduct }>("products/-1", { external_id: externalId });
  return Boolean(lookup.product && String(lookup.product.external_id) === externalId && Number.isInteger(lookup.product.id));
}

export function invalidateJudgeReviews(externalId: string) { cache.delete(externalId); }
