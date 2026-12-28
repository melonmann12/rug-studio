import { NextResponse } from "next/server";
import { getReviewPage } from "@/lib/commerce/judgeme/reviews";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const productId = params.get("productId") ?? "";
  const page = Number(params.get("page") ?? "1");
  if (!/^\d+$/.test(productId) || !Number.isInteger(page) || page < 1 || page > 1000) {
    return NextResponse.json({ error: "Invalid review request." }, { status: 400 });
  }
  try {
    const data = await getReviewPage(productId, page);
    return NextResponse.json(data, { headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" } });
  } catch {
    return NextResponse.json({ error: "Reviews are temporarily unavailable." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
