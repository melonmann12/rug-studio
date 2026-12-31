import { redirect } from "next/navigation";

/** Legacy bag URLs now land in the catalog with the global drawer open. */
export default function LegacyCartRedirect() {
  redirect("/products?bag=1");
}

export const metadata = { robots: { index: false, follow: false } };
