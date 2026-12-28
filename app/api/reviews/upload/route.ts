import { NextResponse } from "next/server";
import { cloudinaryConfig, requestAllowed, uploadReviewImage, withinLimit, MAX_IMAGE_BYTES } from "@/lib/commerce/judgeme/submission";

export async function POST(request: Request) {
  if (!requestAllowed(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  if (!cloudinaryConfig()) return NextResponse.json({ error: "Photo uploads are temporarily unavailable." }, { status: 503 });
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_IMAGE_BYTES + 100_000) return NextResponse.json({ error: "The image must be 5 MB or smaller." }, { status: 413 });
  if (!withinLimit(request, "upload", 15, 60 * 60 * 1000)) return NextResponse.json({ error: "Too many uploads. Please try again later." }, { status: 429 });
  try {
    const form = await request.formData();
    const productId = form.get("productId");
    const file = form.get("file");
    if (typeof productId !== "string" || !/^\d{1,20}$/.test(productId) || !(file instanceof File)) return NextResponse.json({ error: "Invalid photo request." }, { status: 400 });
    if (file.size > MAX_IMAGE_BYTES) return NextResponse.json({ error: "The image must be 5 MB or smaller." }, { status: 413 });
    const uploaded = await uploadReviewImage(file, productId);
    return NextResponse.json(uploaded, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const message = error instanceof Error && /^(Choose a JPG|The image file)/.test(error.message) ? error.message : "The photo could not be uploaded. Please try again.";
    return NextResponse.json({ error: message }, { status: message.startsWith("The photo could") ? 502 : 400 });
  }
}
