import type { MetadataRoute } from "next";
import { getServices } from "@/lib/data";
import { SITE_URL } from "@/lib/env";

export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = ["", "/about", "/services", "/rentals", "/gallery", "/contact", "/book", ...(await getServices()).map((s) => `/services/${s.slug}`)];
  return paths.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "weekly", priority: p === "" ? 1 : 0.7 }));
}
