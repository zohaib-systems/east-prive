import type { MetadataRoute } from "next";
import { products } from "@/lib/products";
import { absoluteSiteUrl, siteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteUrl) return [];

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
