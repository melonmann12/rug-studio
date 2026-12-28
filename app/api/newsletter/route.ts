import { NextResponse } from "next/server";
import { subscribeNewsletter } from "@/lib/forms/newsletter";
import { readJson, sameOrigin, validEmail, withinLimit } from "@/lib/forms/security";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  const input = await readJson(request, 1000);
  if (!input) return NextResponse.json({ error: "Invalid newsletter request." }, { status: 400 });
  if (typeof input.website === "string" && input.website.trim()) return NextResponse.json({ success: true });
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  if (!validEmail(email) || input.consent !== true) return NextResponse.json({ error: "Enter your email and agree to receive marketing emails." }, { status: 400 });
  if (!withinLimit(request, "newsletter", 5, 60 * 60 * 1000)) return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  try {
    await subscribeNewsletter(email);
    return NextResponse.json({ success: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Newsletter signup is unavailable right now. Please try again later." }, { status: 503 });
  }
}
