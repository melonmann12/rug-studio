export interface NavLinkItem {
  label: string;
  href: string;
}

export interface ProductAccordionItem {
  id: string;
  title: string;
  content: string;
}

export interface ProductItem {
  id: string;
  handle: string;
  title: string;
  price: string;
  badge?: string;
  rating: number;
  reviewCount: number;
  shortDescription: string;
  aboutHeading: string;
  aboutBody: string;
  aboutImageSrc: string;
  aboutImageAlt: string;
  imageSrc: string;
  imageAlt: string;
  galleryImages: { src: string; alt: string }[];
  accordions: ProductAccordionItem[];
}

export interface CategoryMoodItem {
  id: string;
  indexLabel: string;
  title: string;
  href: string;
  imageSrc: string;
  imageAlt: string;
  bgColorClass: string;
  rotationClass: string;
  offsetClass?: string;
}

export interface SaleItem {
  id: string;
  catalogNumber: string;
  discountBadge: string;
  title: string;
  price: string;
  href: string;
  imageSrc: string;
  imageAlt: string;
}

export interface GiftCardItem {
  id: string;
  amount: string;
  subtitle: string;
  variant: "pink" | "lavender";
  rotationClass: string;
  overlapClass?: string;
}

