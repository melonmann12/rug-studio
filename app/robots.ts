import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { isPreviewHost, SITE_ORIGIN } from "@/lib/seo";

export default async function robots(): Promise<MetadataRoute.Robots> {
  if (isPreviewHost((await headers()).get("host"))) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/cart", "/search", "/track-order"] },
    sitemap: `${SITE_ORIGIN}/sitemap.xml`,
  };
}
