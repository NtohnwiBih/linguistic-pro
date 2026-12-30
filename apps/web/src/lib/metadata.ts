import type { Metadata } from "next";

type PageMeta = {
  title: string;
  description: string;
  ogTitle?: string;
  ogDescription?: string;
  noindex?: boolean;
  card?: "summary" | "summary_large_image";
};

/** One place that shapes page metadata, so every route stays consistent. */
export function pageMetadata({
  title,
  description,
  ogTitle = title,
  ogDescription = description,
  noindex = false,
  card = "summary_large_image",
}: PageMeta): Metadata {
  return {
    title,
    description,
    openGraph: { title: ogTitle, description: ogDescription, type: "website" },
    twitter: { card },
    ...(noindex ? { robots: { index: false } } : {}),
  };
}
