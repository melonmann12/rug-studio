export interface ProductReview {
  name: string;
  rating: number;
  title: string;
  body: string;
}

// Illustrative local copy for layout review; never render as production customer feedback.
export const SAMPLE_PRODUCT_REVIEWS: readonly ProductReview[] = [
  {
    name: "Maya L.",
    rating: 5,
    title: "A happy little corner",
    body: "The soft texture and playful shape make the room feel warmer. It adds just the right amount of color.",
  },
  {
    name: "Jordan P.",
    rating: 5,
    title: "So much personality",
    body: "A cozy statement piece for my creative corner. The handmade texture is my favorite part.",
  },
  {
    name: "Sam R.",
    rating: 4,
    title: "Soft and cheerful",
    body: "It brightens the bedroom without overwhelming it. I keep finding new little details to love.",
  },
];

// Only approved, genuine customer feedback belongs in this collection.
// The sample above remains available for local visual development.
export const PUBLISHED_PRODUCT_REVIEWS: Readonly<Record<string, readonly ProductReview[]>> = {};

export function getPublishedReviews(handle: string): readonly ProductReview[] {
  return PUBLISHED_PRODUCT_REVIEWS[handle] ?? [];
}

export function getProductReviewStats(product: { handle: string; rating: number; reviewCount: number }) {
  if (process.env.NODE_ENV !== "production") return { rating: product.rating, count: product.reviewCount };
  const reviews = getPublishedReviews(product.handle);
  return { rating: reviews.length ? reviews.reduce((total, review) => total + review.rating, 0) / reviews.length : 0, count: reviews.length };
}
