import type { Collection } from "@/lib/data/catalog";
export const COLLECTIONS: { handle: string; name: Collection; description: string; image: string; accent: string; story: string }[] = [
  { handle: "floral", name: "Floral", description: "A little garden underfoot, full of color and soft edges.", image: "/images/daisy-days.svg", accent: "bg-lavender", story: "Flowers, petals, and playful shapes for rooms that could use a little bloom." },
  { handle: "animals", name: "Animals", description: "Friendly creatures with plenty of personality.", image: "/images/wild-thing.svg", accent: "bg-hot-pink", story: "Expressive companions made for cozy corners and colorful floors." },
  { handle: "abstract", name: "Abstract", description: "Unexpected forms and color combinations to make your own.", image: "/images/color-play.svg", accent: "bg-electric-blue text-white", story: "Free-form color and pattern for the joy of looking twice." },
];
