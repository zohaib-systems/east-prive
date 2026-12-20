import Link from "next/link";
import { requireAdmin } from "@/lib/supabase/admin";

export default async function AdminProductsPage() {
  const supabase = await requireAdmin();
  const { data: products, error } = await supabase
    .from("products")
    .select("slug, name, sku, price_pkr, is_active, sort_order")
    .order("sort_order")
    .order("name");

  if (error) throw new Error(`Could not load products: ${error.message}`);

  return (
    <section className="admin-section">
      <div className="admin-section-heading">
        <div><p className="eyebrow">CATALOG</p><h2>Products</h2></div>
        <Link className="button button-dark" href="/admin/products/new">ADD PRODUCT</Link>
      </div>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>Product</th><th>SKU</th><th>Price</th><th>Status</th><th>Manage</th></tr></thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.slug}>
                <td>{product.name}</td>
                <td>{product.sku}</td>
                <td>Rs. {product.price_pkr.toLocaleString("en-PK")}</td>
                <td>{product.is_active ? "Active" : "Archived"}</td>
                <td><Link className="text-link" href={`/admin/products/${product.slug}`}>EDIT</Link></td>
              </tr>
            ))}
            {!products.length && <tr><td colSpan={5}>No products yet. Add your first product.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
