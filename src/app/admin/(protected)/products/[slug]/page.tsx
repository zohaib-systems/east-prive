import { notFound } from "next/navigation";
import Link from "next/link";
import ProductForm from "../product-form";
import { archiveProductAction } from "../actions";
import { requireAdmin } from "@/lib/supabase/admin";
import type { Product } from "@/lib/products";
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

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await requireAdmin();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw new Error(`Could not load product: ${error.message}`);
  if (!data) notFound();

  return (
    <section className="admin-section">
      <Link className="text-link" href="/admin/products">← ALL PRODUCTS</Link>
      <p className="eyebrow">CATALOG</p>
      <h2>Edit {data.name}</h2>
      {data.is_active ? <ProductForm product={toProduct(data)} /> : <p className="form-note">This product is archived and hidden from the shop.</p>}
      {data.is_active && (
        <form action={archiveProductAction} className="admin-archive-form">
          <input type="hidden" name="slug" value={data.slug} />
          <button className="remove-button" type="submit">REMOVE FROM SHOP</button>
        </form>
      )}
    </section>
  );
}
