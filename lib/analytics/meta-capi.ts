import "server-only";
import { isIP } from "node:net";
import { META_PIXEL_ID } from "@/lib/analytics/meta";
import type { MetaEventName } from "@/lib/analytics/meta-capi-data";

export type MetaServerEvent = {
  event_name: MetaEventName; event_id: string; event_source_url: string;
  custom_data: Record<string, unknown>; user_agent: string; ip: string | null;
  fbp: string | null; fbc: string | null;
};

export function browserIdentity(request: Request) {
  const ipCandidate = (request.headers.get("x-vercel-forwarded-for") || request.headers.get("x-forwarded-for") || "").split(",")[0]?.trim();
  const cookie = request.headers.get("cookie") || "";
  const getCookie = (name: string) => cookie.split("; ").find((part) => part.startsWith(`${name}=`))?.slice(name.length + 1) || null;
  return {
    user_agent: request.headers.get("user-agent") || "",
    ip: ipCandidate && isIP(ipCandidate) ? ipCandidate : null,
    fbp: getCookie("_fbp"), fbc: getCookie("_fbc"),
  };
}

export async function sendMetaCapiEvent(event: MetaServerEvent): Promise<boolean> {
  const token = process.env.META_CAPI_ACCESS_TOKEN;
  if (!token) return false;
  const version = process.env.META_GRAPH_API_VERSION || "v25.0";
  if (!/^v\d+\.\d+$/.test(version)) return false;
  const endpoint = new URL(`https://graph.facebook.com/${version}/${META_PIXEL_ID}/events`);
  endpoint.searchParams.set("access_token", token);
  const user_data: Record<string, string> = { client_user_agent: event.user_agent };
  if (event.ip) user_data.client_ip_address = event.ip;
  if (event.fbp) user_data.fbp = event.fbp;
  if (event.fbc) user_data.fbc = event.fbc;
  const payload = {
    data: [{
      event_name: event.event_name, event_time: Math.floor(Date.now() / 1000), event_id: event.event_id,
      action_source: "website", event_source_url: event.event_source_url,
      user_data, custom_data: event.custom_data,
    }],
    ...(process.env.VERCEL_ENV !== "production" && process.env.META_TEST_EVENT_CODE ? { test_event_code: process.env.META_TEST_EVENT_CODE } : {}),
  };
  try {
    const response = await fetch(endpoint, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload), cache: "no-store", signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) { console.error("Meta CAPI rejected an event:", response.status); return false; }
    const result = await response.json() as { events_received?: number };
    return result.events_received === 1;
  } catch { console.error("Meta CAPI request failed"); return false; }
}
