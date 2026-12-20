import type { Metadata } from "next";
import { ShopContent } from "@/components/shop-content";
import { getCatalogProducts } from "@/lib/catalog";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata(
  "/shop",
  "Shop All Perfumes",
  "Explore all four East Privé Eau de Parfums, from fresh everyday scents to rich oud. Shop online in Pakistan with cash on delivery.",
);

type ShopPageProps = {
  searchParams: Promise<{ q?: string }>;
};

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const { q = "" } = await searchParams;
  const products = await getCatalogProducts();
  return <ShopContent initialQuery={q} products={products} />;
}
