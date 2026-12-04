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
