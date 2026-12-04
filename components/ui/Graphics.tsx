interface GraphicProps {
  className?: string;
}

export function PinkFlower({ className = "w-10 h-10 text-bubblegum-pink" }: GraphicProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 180 180"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M90 12C102 12 108 38 119 42C130 46 151 28 160 36C169 44 152 68 156 79C160 90 180 96 176 109C172 122 146 121 140 131C134 141 148 164 136 171C124 178 106 155 94 156C82 157 68 179 55 173C42 167 52 141 44 132C36 123 11 127 8 113C5 99 28 89 30 77C32 65 13 44 23 34C33 24 55 41 67 37C79 33 78 12 90 12Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function YellowStarburst({ className = "w-10 h-10 text-butter-yellow" }: GraphicProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M32 2L38 22L58 14L44 30L62 40L40 42L44 62L30 46L14 58L20 38L2 30L22 24L14 6L30 20L32 2Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function HandDrawnUnderline({ className = "w-64 md:w-[460px] h-8 text-bubblegum-pink" }: GraphicProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 460 28"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 16C110 7 290 5 452 13"
        stroke="currentColor"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <path
        d="M36 24C150 18 280 16 392 21"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ScallopedEdge({
  className = "w-full h-5 md:h-7 text-warm-cream block",
  position = "top",
}: GraphicProps & { position?: "top" | "bottom" }) {
  return (
    <svg
      className={`${className} ${position === "bottom" ? "rotate-180" : ""}`}
      viewBox="0 0 1440 28"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0 0H1440V14C1410 14 1395 26 1360 26C1325 26 1310 12 1275 12C1240 12 1225 26 1190 26C1155 26 1140 12 1105 12C1070 12 1055 26 1020 26C985 26 970 12 935 12C900 12 885 26 850 26C815 26 800 12 765 12C730 12 715 26 680 26C645 26 630 12 595 12C560 12 545 26 510 26C475 26 460 12 425 12C390 12 375 26 340 26C305 26 290 12 255 12C220 12 205 26 170 26C135 26 120 12 85 12C50 12 35 26 0 26V0Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function CustomArrow({ className = "hidden md:block w-24 h-12 text-soft-black shrink-0" }: GraphicProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 100 48"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 34C28 12 64 10 90 22"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M80 12L92 23L77 28"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ScallopedCardBg({
  className = "absolute inset-0 w-full h-full text-bubblegum-pink",
  portrait = false,
  strokeWidth = 2.5,
}: GraphicProps & { portrait?: boolean; strokeWidth?: number }) {
  return (
    <svg
      className={className}
      viewBox={portrait ? "0 0 192 320" : "0 0 320 192"}
      preserveAspectRatio={portrait ? "none" : undefined}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M24 10C38 2 52 2 66 10C80 18 94 18 108 10C122 2 136 2 150 10C164 18 178 18 192 10C206 2 220 2 234 10C248 18 262 18 276 10C290 2 308 10 310 26C312 42 304 56 310 72C316 88 316 104 310 120C304 136 312 150 310 166C308 182 290 190 276 182C262 174 248 174 234 182C220 190 206 190 192 182C178 174 164 174 150 182C136 190 122 190 108 182C94 174 80 174 66 182C52 190 38 190 24 182C10 174 2 162 10 146C18 130 18 114 10 98C2 82 2 66 10 50C18 34 10 18 24 10Z"
        transform={portrait ? "translate(192 0) rotate(90)" : undefined}
        fill="currentColor"
        stroke="#242420"
        strokeWidth={strokeWidth}
        vectorEffect={portrait ? "non-scaling-stroke" : undefined}
      />
    </svg>
  );
}

