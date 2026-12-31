import { NextResponse, type NextRequest } from "next/server";
import { isPreviewHost } from "@/lib/seo";

export function proxy(request: NextRequest) {
  const response = NextResponse.next();
  if (isPreviewHost(request.headers.get("host"))) response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = { matcher: ["/((?!api/|_next/|favicon.ico|robots.txt|sitemap.xml).*)"] };
