import { getCatalogProducts } from "@/lib/catalog";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import CheckoutContent from "./checkout-content";

export default async function CheckoutPage() {
  const products = await getCatalogProducts();
  return (
    <CheckoutContent
      products={products}
      supabaseConfigured={isSupabaseConfigured()}
    />
  );
}
