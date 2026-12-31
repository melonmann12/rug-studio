import { NextRequest, NextResponse } from "next/server";
import { sameOrigin, readJson } from "@/lib/forms/security";
import { regionRequiresMetaConsent } from "@/lib/analytics/meta-region";
import { parseMetaCustomData, validMetaEventId, type MetaEventName } from "@/lib/analytics/meta-capi-data";
import { browserIdentity, sendMetaCapiEvent } from "@/lib/analytics/meta-capi";

const EVENTS = new Set<MetaEventName>(["PageView", "ViewContent", "Search", "AddToCart"]);
const recent = new Map<string, number>();
const rates = new Map<string, { count: number; expires: number }>();

function noStore(body: object, status: number) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return noStore({ error: "Invalid origin" }, 403);
  if (request.headers.get("sec-gpc") === "1" || request.headers.get("dnt") === "1") return noStore({ error: "Tracking disabled" }, 403);
  const consent = request.cookies.get("sooshii_meta_consent")?.value;
  if (consent === "no" || (consent !== "yes" && regionRequiresMetaConsent(request.headers.get("x-vercel-ip-country")))) return noStore({ error: "Consent required" }, 403);
  if (!process.env.META_CAPI_ACCESS_TOKEN) return noStore({ error: "Server tracking unavailable" }, 503);
  const body = await readJson(request, 2048);
  if (!body || typeof body.event_name !== "string" || !EVENTS.has(body.event_name as MetaEventName) || !validMetaEventId(body.event_id)) return noStore({ error: "Invalid event" }, 400);
  const event = body.event_name as MetaEventName;
  const customData = parseMetaCustomData(event, body.custom_data);
  if (!customData || typeof body.event_source_url !== "string") return noStore({ error: "Invalid event data" }, 400);
  let source;
  try { source = new URL(body.event_source_url); } catch { return noStore({ error: "Invalid event source" }, 400); }
  if (source.origin !== request.nextUrl.origin || !["https:", "http:"].includes(source.protocol)) return noStore({ error: "Invalid event source" }, 400);
  const key = `${request.headers.get("x-vercel-forwarded-for") || "local"}:${body.event_id}`;
  const now = Date.now();
  if (recent.size > 10000) for (const [id, expiry] of recent) if (expiry < now) recent.delete(id);
  if (rates.size > 10000) for (const [id, state] of rates) if (state.expires < now) rates.delete(id);
  const visitor = browserIdentity(request);
  const rateKey = visitor.ip || "unknown";
  const rate = rates.get(rateKey);
  if (rate && rate.expires > now && rate.count >= 120) return noStore({ error: "Too many events" }, 429);
  rates.set(rateKey, rate && rate.expires > now ? { count: rate.count + 1, expires: rate.expires } : { count: 1, expires: now + 60_000 });
  if (recent.has(key)) return noStore({ error: "Repeated event" }, 409);
  recent.set(key, now + 60_000);
  const accepted = await sendMetaCapiEvent({ event_name: event, event_id: body.event_id, event_source_url: source.toString(), custom_data: customData, ...visitor });
  return noStore({ accepted, event_id: body.event_id }, accepted ? 200 : 502);
}
