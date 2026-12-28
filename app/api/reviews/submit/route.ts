import { NextResponse } from "next/server";
import { judgeProductExists, invalidateJudgeReviews } from "@/lib/commerce/judgeme/reviews";
import { cloudinaryConfig, requestAllowed, verifyImageProof, withinLimit } from "@/lib/commerce/judgeme/submission";

type Submission = { productId?: unknown; name?: unknown; email?: unknown; rating?: unknown; title?: unknown; body?: unknown; images?: unknown; website?: unknown };
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  if (!requestAllowed(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  if (Number(request.headers.get("content-length") ?? 0) > 12000) return NextResponse.json({ error: "Review is too long." }, { status: 413 });
  let input: Submission;
  try {
    const raw = await request.text();
    if (raw.length > 12000) return NextResponse.json({ error: "Review is too long." }, { status: 413 });
    input = JSON.parse(raw) as Submission;
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("Invalid body");
  } catch { return NextResponse.json({ error: "Invalid review request." }, { status: 400 }); }
  if (typeof input.website === "string" && input.website.trim()) return NextResponse.json({ success: true }, { headers: { "Cache-Control": "no-store" } });
  const productId = input.productId;
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim() : "";
  const title = typeof input.title === "string" ? input.title.trim() : "";
  const body = typeof input.body === "string" ? input.body.trim() : "";
  const rating = input.rating;
  if (typeof productId !== "string" || !/^\d{1,20}$/.test(productId) || !name || name.length > 100 || !emailPattern.test(email) || email.length > 200 || !Number.isInteger(rating) || (rating as number) < 1 || (rating as number) > 5 || title.length > 200 || !body || body.length > 5000) {
    return NextResponse.json({ error: "Check the required review fields." }, { status: 400 });
  }
  const images = input.images ?? [];
  if (!Array.isArray(images) || images.length > 5) return NextResponse.json({ error: "Attach no more than 5 photos." }, { status: 400 });
  const cloud = cloudinaryConfig();
  if (images.length && (!cloud || !images.every((image) => verifyImageProof(productId, image, cloud)))) return NextResponse.json({ error: "Invalid photo attachment. Please upload it again." }, { status: 400 });
  if (!withinLimit(request, "submit", 3, 60 * 60 * 1000)) return NextResponse.json({ error: "Too many reviews. Please try again later." }, { status: 429 });
  try {
    if (!await judgeProductExists(productId)) return NextResponse.json({ error: "This product is unavailable for review." }, { status: 400 });
    const token = process.env.JUDGEME_PRIVATE_TOKEN?.trim();
    const shop = process.env.JUDGEME_SHOP_DOMAIN?.trim();
    if (!token || !shop) throw new Error("Judge.me is not configured.");
    const response = await fetch("https://judge.me/api/v1/reviews", {
      method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, cache: "no-store", signal: AbortSignal.timeout(30000),
      body: JSON.stringify({ api_token: token, shop_domain: shop, platform: "shopify", id: productId, name, email, rating, title, body, picture_urls: images.map((image) => image.url) }),
    });
    if (!response.ok) return NextResponse.json({ error: "Judge.me could not accept the review. Please try again." }, { status: 502 });
    invalidateJudgeReviews(productId);
    return NextResponse.json({ success: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Reviews are temporarily unavailable. Please try again." }, { status: 503 });
  }
}
