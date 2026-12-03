import type {
  CategoryMoodItem,
  GiftCardItem,
  NavLinkItem,
  ProductItem,
  SaleItem,
} from "@/lib/types/store";

export const PRIMARY_NAV_LINKS: NavLinkItem[] = [
  { label: "SHOP", href: "/products" },
  { label: "COLLECTIONS", href: "/collections" },
  { label: "CUSTOM RUGS", href: "/custom-rugs" },
  { label: "ABOUT", href: "/about" },
];

export const UTILITY_NAV_LINKS: NavLinkItem[] = [
  { label: "SEARCH", href: "/search" },
];

export const HERO_CONTENT = {
  eyebrow: "HANDMADE OBJECTS FOR HAPPY SPACES.",
  headlineLines: ["GOOD", "RUGS."] as const,
  ctaLabel: "EXPLORE THE SHOP",
  ctaHref: "/products",
  supportingText: "NOT JUST A RUG. A LITTLE PIECE OF ART.",
  rugImageSrc: "/images/hero-cloud-rug.svg",
  rugImageAlt:
    "Irregular organic handmade tufted wool rug in lavender and butter yellow",
};

export const BRAND_STATEMENT_CONTENT = {
  headline: "Life's too short for boring floors.",
  body: "A little color. A little comfort. A lot of personality.",
};

const DEFAULT_ACCORDIONS = [
  {
    id: "delivery",
    title: "DELIVERY & RETURNS",
    content:
      "Shipping destinations, rates, and return terms are still being finalized. Read the draft Shipping Policy and Returns pages for current information.",
  },
  {
    id: "features",
    title: "FEATURES & MATERIALS",
    content:
      "Material and construction details shown in this development catalog need verification before live sales. Review the product description for this piece's current mock specifications.",
  },
  {
    id: "care",
    title: "CARE INSTRUCTIONS",
    content:
      "Vacuum gently without a beater bar and blot spills promptly. Check the final product care label before using any cleaning product.",
  },
];

export const FRESH_DROPS_PRODUCTS: ProductItem[] = [
  {
    id: "prod-daisy-days",
    handle: "daisy-days",
    title: "DAISY DAYS",
    price: "$89.00",
    badge: "NEW",
    rating: 5,
    reviewCount: 24,
    shortDescription:
      "A cheerful, hand-tufted botanical rug with plush white petals, a sunny yellow center, and sage-green leaves.",
    aboutHeading: "A little meadow for your favorite corner.",
    aboutBody:
      "Designed to bring instant warmth to bedrooms, entryways, and reading nooks, Daisy Days is tufted by hand using dense New Zealand wool. Its organic flower silhouette softens hard floors and pairs effortlessly with wood, tile, or neutral carpeting.",
    aboutImageSrc: "/images/lifestyle-sky-rugs.svg",
    aboutImageAlt: "Handmade tufted rugs hanging outdoors in bright sunlight",
    imageSrc: "/images/daisy-days.svg",
    imageAlt: "DAISY DAYS green floral daisy-shaped handmade tufted rug",
    galleryImages: [
      {
        src: "/images/daisy-days.svg",
        alt: "DAISY DAYS front studio view",
      },
      {
        src: "/images/lifestyle-sky-rugs.svg",
        alt: "DAISY DAYS styled outdoors",
      },
      {
        src: "/images/color-play.svg",
        alt: "DAISY DAYS wool texture detail",
      },
    ],
    accordions: DEFAULT_ACCORDIONS,
  },
  {
    id: "prod-wild-thing",
    handle: "wild-thing",
    title: "WILD THING",
    price: "$129.00",
    badge: "NEW",
    rating: 4.9,
    reviewCount: 18,
    shortDescription:
      "Playful bubblegum-pink leopard rug with hand-carved spots and a plush, sink-your-toes-in wool pile.",
    aboutHeading: "Bold pattern, soft landing.",
    aboutBody:
      "Wild Thing reimagines the classic animal rug in our signature bubblegum pink and soft black palette. Every spot is individually tufted and carved by hand for crisp dimension and unmistakable personality.",
    aboutImageSrc: "/images/lifestyle-sky-rugs.svg",
    aboutImageAlt: "Handmade tufted rugs hanging outdoors in bright sunlight",
    imageSrc: "/images/wild-thing.svg",
    imageAlt: "WILD THING playful pink leopard-shaped handmade tufted rug",
    galleryImages: [
      {
        src: "/images/wild-thing.svg",
        alt: "WILD THING front studio view",
      },
      {
        src: "/images/lifestyle-sky-rugs.svg",
        alt: "WILD THING styled outdoors",
      },
      {
        src: "/images/hero-cloud-rug.svg",
        alt: "WILD THING wool pile detail",
      },
    ],
    accordions: DEFAULT_ACCORDIONS,
  },
  {
    id: "prod-color-play",
    handle: "color-play",
    title: "COLOR PLAY",
    price: "$99.00",
    badge: "NEW",
    rating: 4.8,
    reviewCount: 15,
    shortDescription:
      "An abstract organic blob rug blending pastel pink, lavender, butter yellow, and soft lime.",
    aboutHeading: "Sculptural color for everyday spaces.",
    aboutBody:
      "Color Play is an easy way to anchor a desk, coffee table, or bedside with joyful color blocking. Its asymmetrical silhouette feels like a piece of modern textile art underfoot.",
    aboutImageSrc: "/images/lifestyle-sky-rugs.svg",
    aboutImageAlt: "Handmade tufted rugs hanging outdoors in bright sunlight",
    imageSrc: "/images/color-play.svg",
    imageAlt: "COLOR PLAY colorful abstract organic handmade tufted rug",
    galleryImages: [
      {
        src: "/images/color-play.svg",
        alt: "COLOR PLAY front studio view",
      },
      {
        src: "/images/lifestyle-sky-rugs.svg",
        alt: "COLOR PLAY styled outdoors",
      },
      {
        src: "/images/daisy-days.svg",
        alt: "COLOR PLAY companion palette",
      },
    ],
    accordions: DEFAULT_ACCORDIONS,
  },
  {
    id: "prod-cozy-cat",
    handle: "cozy-cat",
    title: "COZY CAT",
    price: "$119.00",
    badge: "NEW",
    rating: 5,
    reviewCount: 31,
    shortDescription:
      "A curled-up orange tabby cat rug with hand-tufted stripes, rosy nose, and ultra-soft wool texture.",
    aboutHeading: "The lowest-maintenance studio companion.",
    aboutBody:
      "Cozy Cat brings warmth and humor to any room. Crafted with multi-tonal terracotta and cream wool yarns, it's thick enough for lounging and durable enough for high-traffic hallways.",
    aboutImageSrc: "/images/lifestyle-sky-rugs.svg",
    aboutImageAlt: "Handmade tufted rugs hanging outdoors in bright sunlight",
    imageSrc: "/images/cozy-cat.svg",
    imageAlt: "COZY CAT orange cat-shaped handmade tufted rug",
    galleryImages: [
      {
        src: "/images/cozy-cat.svg",
        alt: "COZY CAT front studio view",
      },
      {
        src: "/images/lifestyle-sky-rugs.svg",
        alt: "COZY CAT styled outdoors",
      },
      {
        src: "/images/custom-sun-rug.svg",
        alt: "COZY CAT wool detail",
      },
    ],
    accordions: DEFAULT_ACCORDIONS,
  },
];

export function getProductByHandle(handle: string): ProductItem | undefined {
  return FRESH_DROPS_PRODUCTS.find((product) => product.handle === handle);
}

export const FLOOR_MOOD_CATEGORIES: CategoryMoodItem[] = [
  {
    id: "cat-floral",
    indexLabel: "01 / BOTANICAL",
    title: "FLORAL",
    href: "/collections/floral",
    imageSrc: "/images/daisy-days.svg",
    imageAlt: "Floral rugs",
    bgColorClass: "bg-bubblegum-pink",
    rotationClass: "-rotate-1",
  },
  {
    id: "cat-animals",
    indexLabel: "02 / CREATURES",
    title: "ANIMALS",
    href: "/collections/animals",
    imageSrc: "/images/wild-thing.svg",
    imageAlt: "Animal shaped rugs",
    bgColorClass: "bg-lavender",
    rotationClass: "rotate-1",
    offsetClass: "lg:translate-y-4",
  },
  {
    id: "cat-abstract",
    indexLabel: "03 / FORMS",
    title: "ABSTRACT",
    href: "/collections/abstract",
    imageSrc: "/images/color-play.svg",
    imageAlt: "Abstract organic rugs",
    bgColorClass: "bg-butter-yellow",
    rotationClass: "-rotate-1",
  },
  {
    id: "cat-custom",
    indexLabel: "04 / BESPOKE",
    title: "CUSTOM RUGS",
    href: "/custom-rugs",
    imageSrc: "/images/custom-sun-rug.svg",
    imageAlt: "Custom made rugs",
    bgColorClass: "bg-soft-lime",
    rotationClass: "rotate-2",
    offsetClass: "lg:translate-y-4",
  },
];

export const LIFESTYLE_CAMPAIGN_CONTENT = {
  headlineLines: ["SOFT THINGS.", "BIG PERSONALITY."] as const,
  body: "Designed to make everyday spaces a little more extraordinary.",
  ctaLabel: "DISCOVER OUR WORLD",
  ctaHref: "/about",
  imageSrc: "/images/lifestyle-sky-rugs.svg",
  imageAlt:
    "Colorful handmade tufted rugs hanging outdoors against a bright blue sky",
};

export const SALE_ITEMS: SaleItem[] = [
  {
    id: "sale-001",
    catalogNumber: "001",
    discountBadge: "-25%",
    title: "DAYDREAM CLOUD",
    price: "$74.00",
    href: "/products/daydream-cloud",
    imageSrc: "/images/daydream-cloud.svg",
    imageAlt: "Daydream Cloud rug",
  },
  {
    id: "sale-002",
    catalogNumber: "002",
    discountBadge: "-20%",
    title: "WAVY CHECKER",
    price: "$88.00",
    href: "/products/wavy-checker",
    imageSrc: "/images/wavy-checker.svg",
    imageAlt: "Wavy Checker rug",
  },
  {
    id: "sale-003",
    catalogNumber: "003",
    discountBadge: "-30%",
    title: "TEA TIME TUFT",
    price: "$69.00",
    href: "/products/tea-time-tuft",
    imageSrc: "/images/tea-time-tuft.svg",
    imageAlt: "Tea Time Tuft rug",
  },
  {
    id: "sale-004",
    catalogNumber: "004",
    discountBadge: "-15%",
    title: "SUNNY TIGER",
    price: "$109.00",
    href: "/products/sunny-tiger",
    imageSrc: "/images/sunny-tiger.svg",
    imageAlt: "Sunny Tiger rug",
  },
  {
    id: "sale-005",
    catalogNumber: "005",
    discountBadge: "-20%",
    title: "BERRY SWEET",
    price: "$79.00",
    href: "/products/berry-sweet",
    imageSrc: "/images/berry-sweet.svg",
    imageAlt: "Berry Sweet rug",
  },
  {
    id: "sale-006",
    catalogNumber: "006",
    discountBadge: "-25%",
    title: "HYPNO SWIRL",
    price: "$82.00",
    href: "/products/hypno-swirl",
    imageSrc: "/images/hypno-swirl.svg",
    imageAlt: "Hypno Swirl rug",
  },
  {
    id: "sale-007",
    catalogNumber: "007",
    discountBadge: "-20%",
    title: "TULIP ARCH",
    price: "$89.00",
    href: "/products/tulip-arch",
    imageSrc: "/images/tulip-arch.svg",
    imageAlt: "Tulip Arch rug",
  },
  {
    id: "sale-008",
    catalogNumber: "008",
    discountBadge: "-15%",
    title: "HAPPY FROG",
    price: "$76.00",
    href: "/products/happy-frog",
    imageSrc: "/images/happy-frog.svg",
    imageAlt: "Happy Frog rug",
  },
];

export const CUSTOM_RUGS_CONTENT = {
  eyebrow: "BESPOKE COMMISSION",
  headlineLines: ["YOUR IDEA.", "YOUR RUG."] as const,
  body: "Turn your favorite things into something soft, colorful, and uniquely yours.",
  ctaLabel: "CREATE YOUR CUSTOM RUG",
  ctaHref: "/custom-rugs",
  imageSrc: "/images/custom-sun-rug.svg",
  imageAlt:
    "Custom handmade tufted rug shaped like a smiling sun and rainbow waves",
};

export const GIFT_CARDS_CONTENT = {
  headline: "GOOD GIFTS. GOOD MOODS.",
  ctaLabel: "ASK ABOUT GIFT CARDS",
  ctaHref: "/contact",
  cards: [
    {
      id: "gift-100",
      amount: "$100",
      subtitle: "FOR ANY FLOOR",
      variant: "pink",
      rotationClass: "-rotate-6",
    },
    {
      id: "gift-150",
      amount: "$150",
      subtitle: "HAPPY SPACES",
      variant: "lavender",
      rotationClass: "rotate-6",
      overlapClass: "sm:-ml-10",
    },
  ] satisfies GiftCardItem[],
};

