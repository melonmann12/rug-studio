import { NextResponse } from "next/server";
import { CONTACT_SUBJECTS, deliverContact } from "@/lib/forms/contact";
import { readJson, sameOrigin, validEmail, withinLimit } from "@/lib/forms/security";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  const input = await readJson(request, 8000);
  if (!input) return NextResponse.json({ error: "Invalid contact request." }, { status: 400 });
  if (typeof input.website === "string" && input.website.trim()) return NextResponse.json({ success: true });
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim() : "";
  const subject = input.subject;
  const message = typeof input.message === "string" ? input.message.trim() : "";
  if (name.length < 2 || name.length > 100 || !validEmail(email) || !CONTACT_SUBJECTS.includes(subject as typeof CONTACT_SUBJECTS[number]) || message.length < 10 || message.length > 5000) {
    return NextResponse.json({ error: "Check the required contact fields." }, { status: 400 });
  }
  if (!withinLimit(request, "contact", 5, 60 * 60 * 1000)) return NextResponse.json({ error: "Too many messages. Try again later." }, { status: 429 });
  try {
    await deliverContact({ name, email, subject: subject as string, message });
    return NextResponse.json({ success: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Message delivery is unavailable. Please email hello@sooshii.com directly." }, { status: 503 });
  }
}
