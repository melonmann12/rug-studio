import "server-only";
import { createHash, createHmac, randomUUID, timingSafeEqual } from "node:crypto";

export const REVIEW_FOLDER = "sooshii/reviews";
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const PROOF_LIFETIME_MS = 2 * 60 * 60 * 1000;
const limits = new Map<string, { count: number; expires: number }>();

export function cloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  if (!cloudName || !/^[a-zA-Z0-9_-]+$/.test(cloudName) || !apiKey || !apiSecret) return null;
  return { cloudName, apiKey, apiSecret };
}

export function requestAllowed(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try { return new URL(origin).origin === new URL(request.url).origin; }
  catch { return false; }
}

export function withinLimit(request: Request, action: "upload" | "submit", max: number, windowMs: number): boolean {
  const config = cloudinaryConfig();
  const secret = config?.apiSecret ?? process.env.JUDGEME_PRIVATE_TOKEN;
  if (!secret) return false;
  const ip = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const key = createHmac("sha256", secret).update(`${action}:${ip}`).digest("hex");
  const now = Date.now();
  if (limits.size > 20000) for (const [item, value] of limits) if (value.expires <= now) limits.delete(item);
  const entry = limits.get(key);
  if (!entry || entry.expires <= now) { limits.set(key, { count: 1, expires: now + windowMs }); return true; }
  if (entry.count >= max) return false;
  entry.count++;
  return true;
}

export function validImage(bytes: Uint8Array, type: string): boolean {
  if (type === "image/jpeg") return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === "image/png") return bytes.length >= 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((byte, index) => bytes[index] === byte);
  return false;
}

export function validImageUrl(urlString: string, cloudName: string): boolean {
  try {
    const url = new URL(urlString);
    return url.protocol === "https:" && url.hostname === "res.cloudinary.com" && url.username === "" && url.password === ""
      && url.search === "" && url.hash === ""
      && url.pathname.startsWith(`/${cloudName}/image/upload/`) && url.pathname.includes(`/${REVIEW_FOLDER}/`)
      && /\.(jpe?g|png)$/i.test(url.pathname);
  } catch { return false; }
}

export function imageProof(productId: string, url: string, expires: number, secret: string): string {
  return createHmac("sha256", secret).update(`${productId}\n${url}\n${expires}`).digest("hex");
}

export function verifyImageProof(productId: string, image: unknown, config: NonNullable<ReturnType<typeof cloudinaryConfig>>): image is { url: string; expires: number; proof: string } {
  if (!image || typeof image !== "object") return false;
  const { url, expires, proof } = image as Record<string, unknown>;
  if (typeof url !== "string" || typeof expires !== "number" || typeof proof !== "string" || !Number.isSafeInteger(expires)) return false;
  if (expires < Date.now() || expires > Date.now() + PROOF_LIFETIME_MS || !validImageUrl(url, config.cloudName)) return false;
  const expected = imageProof(productId, url, expires, config.apiSecret);
  return /^[a-f0-9]{64}$/.test(proof) && timingSafeEqual(Buffer.from(proof, "hex"), Buffer.from(expected, "hex"));
}

export async function uploadReviewImage(file: File, productId: string) {
  const config = cloudinaryConfig();
  if (!config) throw new Error("Photo uploads are not configured.");
  if (file.size < 1 || file.size > MAX_IMAGE_BYTES || !["image/jpeg", "image/png"].includes(file.type)) throw new Error("Choose a JPG or PNG image under 5 MB.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!validImage(bytes, file.type)) throw new Error("The image file is invalid.");
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const publicId = randomUUID();
  const parameters = `folder=${REVIEW_FOLDER}&public_id=${publicId}&timestamp=${timestamp}`;
  const signature = createHash("sha1").update(parameters + config.apiSecret).digest("hex");
  const form = new FormData();
  form.set("file", new Blob([bytes], { type: file.type }), `review.${file.type === "image/png" ? "png" : "jpg"}`);
  form.set("api_key", config.apiKey);
  form.set("timestamp", timestamp);
  form.set("signature", signature);
  form.set("folder", REVIEW_FOLDER);
  form.set("public_id", publicId);
  const response = await fetch(`https://api.cloudinary.com/v1_1/${config.cloudName}/image/upload`, { method: "POST", body: form, signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error("Photo upload failed.");
  const data: unknown = await response.json();
  const result = data as { secure_url?: unknown; public_id?: unknown };
  if (typeof result?.secure_url !== "string" || typeof result.public_id !== "string" || !result.public_id.startsWith(`${REVIEW_FOLDER}/`) || !validImageUrl(result.secure_url, config.cloudName)) throw new Error("Photo upload failed.");
  const expires = Date.now() + PROOF_LIFETIME_MS;
  return { url: result.secure_url, expires, proof: imageProof(productId, result.secure_url, expires, config.apiSecret) };
}
