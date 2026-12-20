import type { MetadataRoute } from "next";
import { getCatalogProducts } from "@/lib/catalog";
import { absoluteSiteUrl, siteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!siteUrl) return [];
  const products = await getCatalogProducts();

  const publicPages: MetadataRoute.Sitemap = [
    { url: absoluteSiteUrl("/")!, changeFrequency: "weekly", priority: 1 },
    { url: absoluteSiteUrl("/shop")!, changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteSiteUrl("/about")!, changeFrequency: "monthly", priority: 0.6 },
    { url: absoluteSiteUrl("/contact")!, changeFrequency: "monthly", priority: 0.5 },
  ];

  return [
    ...publicPages,
    ...products.map((product) => ({
      url: absoluteSiteUrl(`/products/${product.id}`)!,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
