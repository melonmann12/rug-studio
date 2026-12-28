// Mock catalog entries have no corresponding Judge.me product or genuine review data.
export function getProductReviewStats(_product: { handle: string; rating: number; reviewCount: number }) {
  void _product;
  return { rating: 0, count: 0 };
}
