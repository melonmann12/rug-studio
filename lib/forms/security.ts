import "server-only";
import { createHmac } from "node:crypto";

const limits = new Map<string, { count: number; expires: number }>();

export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try { return new URL(origin).origin === new URL(request.url).origin; }
  catch { return false; }
}

export async function readJson(request: Request, maxBytes: number): Promise<Record<string, unknown> | null> {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return null;
  if (Number(request.headers.get("content-length") ?? 0) > maxBytes) return null;
  if (!request.body) return null;
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > maxBytes) { await reader.cancel(); return null; }
      chunks.push(value);
    }
  } catch { return null; }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  try {
    const value: unknown = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
  } catch { return null; }
}

export function validEmail(value: unknown): value is string {
  return typeof value === "string" && value.length <= 254 && /^[^\s@\r\n]+@[^\s@\r\n]+\.[^\s@\r\n]+$/.test(value);
}

export function withinLimit(request: Request, action: string, max: number, windowMs: number): boolean {
  const secret = process.env.FORM_RATE_LIMIT_SECRET || process.env.SHOPIFY_ADMIN_ACCESS_TOKEN || process.env.RESEND_API_KEY;
  if (!secret) return false;
  const ip = request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const key = createHmac("sha256", secret).update(`${action}:${ip}`).digest("hex");
  const now = Date.now();
  if (limits.size > 10000) for (const [item, value] of limits) if (value.expires <= now) limits.delete(item);
  const current = limits.get(key);
  if (!current || current.expires <= now) { limits.set(key, { count: 1, expires: now + windowMs }); return true; }
  if (current.count >= max) return false;
  current.count++;
  return true;
}
