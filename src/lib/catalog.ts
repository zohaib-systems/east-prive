import { products as fallbackProducts, type Product } from "@/lib/products";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import type { ProductRow } from "@/lib/supabase/database.types";

function toProduct(row: ProductRow): Product {
  return {
    id: row.slug,
    sku: row.sku,
    name: row.name,
    subtitle: row.subtitle,
    price: row.price_pkr,
    compareAtPrice: row.compare_at_price_pkr,
    image: row.image_url,
    category: row.category,
    description: row.description,
    notes: row.notes,
    longevity: row.longevity,
  };
}

export async function getCatalogProducts(): Promise<Product[]> {
  if (!isSupabaseConfigured()) return fallbackProducts;

  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("sort_order")
    .order("name");
  if (error) throw new Error(`Could not load products: ${error.message}`);
  return data.map(toProduct);
}

export async function getCatalogProduct(slug: string): Promise<Product | undefined> {
  if (!isSupabaseConfigured()) {
    return fallbackProducts.find((product) => product.id === slug);
  }

  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  if (error) throw new Error(`Could not load product: ${error.message}`);
  return data ? toProduct(data) : undefined;
}
