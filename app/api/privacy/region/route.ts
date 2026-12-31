import { regionRequiresMetaConsent } from "@/lib/analytics/meta-region";

export function GET(request: Request) {
  const country = request.headers.get("x-vercel-ip-country")?.toUpperCase() ?? null;
  return Response.json({ requiresConsent: regionRequiresMetaConsent(country) }, {
    headers: { "Cache-Control": "private, no-store", "Vary": "x-vercel-ip-country" },
  });
}
