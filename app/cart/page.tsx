import { redirect } from "next/navigation";
import { isShopifyMode } from "@/lib/commerce/mode";

/** Legacy bag URLs now land in the catalog with the global drawer open. */
export default function LegacyCartRedirect() {
  redirect(isShopifyMode ? "/products" : "/products?bag=1");
}
