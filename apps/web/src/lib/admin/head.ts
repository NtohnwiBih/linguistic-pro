import { pageMetadata } from "@/lib/metadata";

/** Page metadata for an admin screen. */
export function adminHead(title: string, description: string) {
  return pageMetadata({ title: `${title} · linguisticPro Admin`, description, card: "summary" });
}
