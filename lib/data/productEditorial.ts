export interface ProductEditorialCopy {
  inspiration: string;
  texture: string;
  placement: string;
}

/** Development copy keyed by the stable product handle. */
export const PRODUCT_EDITORIAL: Record<string, ProductEditorialCopy> = {
  "daisy-days": {
    inspiration: "An open daisy silhouette turns a familiar flower into a cheerful floor-sized gesture. White petals, a yellow center, and green leaves keep the composition bright without feeling busy.",
    texture: "Soft tufted edges give the petals a gently dimensional outline.",
    placement: "Try it beside a bed, near a reading chair, or anywhere a small corner needs a little bloom.",
  },
  "wild-thing": {
    inspiration: "This playful leopard trades traditional animal print for a pink palette and bold spots. Its silhouette adds a wink of character even before the pattern comes into view.",
    texture: "Carved-looking spots add visual rhythm against the plush pink surface.",
    placement: "A lively accent for a bedroom, dressing area, or creative workspace.",
  },
  "color-play": {
    inspiration: "A loose, painterly shape brings pink, lavender, yellow, and lime into one friendly composition. The off-center color blocks make every angle feel a little different.",
    texture: "An organic outline softens the geometry of the color fields.",
    placement: "Let it anchor a desk, sit beside a sofa, or brighten a simple bedside setup.",
  },
  "cozy-cat": {
    inspiration: "A curled-up cat becomes a warm, graphic companion. Orange stripes and a rosy nose keep the character expressive without taking over the room.",
    texture: "The curved silhouette and tufted stripe details give the design a cozy, layered look.",
    placement: "Set it near a lounge chair, at a bedside, or in a sunny corner that could use a companion.",
  },
  "daydream-cloud": {
    inspiration: "A soft cloud outline brings an easygoing, sky-inspired shape down to the floor. Its gentle blue color keeps the mood calm and playful.",
    texture: "Rounded contours make the shape feel light and pillowy.",
    placement: "A quiet accent for a bedroom, nursery corner, or reading nook.",
  },
  "wavy-checker": {
    inspiration: "A familiar checker pattern gets a looser, wavier rhythm. The repeated blocks add energy while the rectangular format keeps the composition grounded.",
    texture: "The tufted pattern gives the alternating shapes a soft, graphic edge.",
    placement: "Use it to define a seating area or add pattern beneath a compact table.",
  },
  "tea-time-tuft": {
    inspiration: "A small round form brings a sweet, everyday ritual into the room. Its pink palette keeps the design warm and lighthearted.",
    texture: "The circular silhouette creates a compact, soft focal point.",
    placement: "A good fit beside a chair, under a side table, or in a small conversation corner.",
  },
  "sunny-tiger": {
    inspiration: "Tiger stripes meet a sunny yellow palette for a creature with plenty of presence. The organic outline lets the character feel playful rather than formal.",
    texture: "Bold stripe shapes create visual movement across the tufted surface.",
    placement: "Give it room in a living area, studio, or larger bedroom corner.",
  },
  "berry-sweet": {
    inspiration: "A berry-inspired shape turns a small natural motif into a bright pink floor accent. Its playful form adds color without asking for a whole room makeover.",
    texture: "The organic perimeter gives the color a soft, hand-shaped appearance.",
    placement: "Try it in an entryway, near a bedside, or beside a favorite chair.",
  },
  "hypno-swirl": {
    inspiration: "Concentric curves make this round rug feel like a little optical daydream. Purple tones keep the movement expressive and easy to pair with neutrals.",
    texture: "The spiral design draws the eye inward while the rounded edge keeps it soft.",
    placement: "A playful center for a reading corner or a compact lounge space.",
  },
  "tulip-arch": {
    inspiration: "A tulip motif sits inside an arch-like frame, balancing botanical softness with a more structured outline. Green accents give it a fresh, garden-minded mood.",
    texture: "The defined border gives the floral shape a crisp visual frame.",
    placement: "Use it along a bedside, in a hallway, or in a calm corner with natural materials.",
  },
  "happy-frog": {
    inspiration: "A friendly frog shape brings a little humor to the floor. Green color and rounded features keep the character open and welcoming.",
    texture: "Curved edges make the silhouette feel soft and approachable.",
    placement: "A cheerful accent for a play space, reading nook, or creative room.",
  },
};

export const SALE_ABOUT_COPY: Record<string, { heading: string; body: string }> = {
  "daydream-cloud": { heading: "A soft spot for daydreaming.", body: "Daydream Cloud takes an easy blue cloud shape and turns it into a gentle floor accent. Its rounded outline brings a calm note to a colorful room and a playful note to a quiet one." },
  "wavy-checker": { heading: "A little pattern, a lot of movement.", body: "Wavy Checker loosens the familiar grid with rolling lines and a bold rectangular silhouette. The result feels graphic from across the room and more playful up close." },
  "tea-time-tuft": { heading: "A small moment worth savoring.", body: "Tea Time Tuft is a compact round accent with a warm pink mood. Its simple shape makes an inviting landing beside a chair or a little table." },
  "sunny-tiger": { heading: "A bright creature with big character.", body: "Sunny Tiger brings striped energy to the floor in a warm yellow palette. Its animal outline adds personality without needing extra decoration around it." },
  "berry-sweet": { heading: "Something sweet for your floor.", body: "Berry Sweet turns a playful fruit-inspired form into a pink statement. Small in footprint and full of color, it can brighten a corner in one easy move." },
  "hypno-swirl": { heading: "Get lost in the good kind of pattern.", body: "Hypno Swirl uses circling purple curves to create a lively round focal point. The repeated motion gives a simple space a little extra depth." },
  "tulip-arch": { heading: "A flower with a little structure.", body: "Tulip Arch pairs a botanical motif with a defined arch silhouette. Green tones and a framed composition bring a fresh visual rhythm to the room." },
  "happy-frog": { heading: "A cheerful hello from the floor.", body: "Happy Frog is an expressive green companion with rounded shapes and a lighthearted mood. It invites a smile wherever a room needs one." },
};
