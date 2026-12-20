import Link from "next/link";
import { requireAdmin } from "@/lib/supabase/admin";

export default async function AdminOverviewPage() {
  const supabase = await requireAdmin();
  const [{ count: productCount, error: productError }, { count: orderCount, error: orderError }] =
    await Promise.all([
      supabase.from("products").select("id", { count: "exact", head: true }).eq("is_active", true),
      supabase.from("orders").select("id", { count: "exact", head: true }),
    ]);

  if (productError) throw new Error(`Could not load products: ${productError.message}`);
  if (orderError) throw new Error(`Could not load orders: ${orderError.message}`);

  return (
    <section className="admin-overview">
      <p className="page-lede">Your product catalog and customer orders at a glance.</p>
      <div className="admin-stat-grid">
        <Link className="admin-stat-card" href="/admin/products">
          <span>Active products</span><strong>{productCount ?? 0}</strong><small>Manage your collection ↗</small>
        </Link>
        <Link className="admin-stat-card" href="/admin/orders">
          <span>Total orders</span><strong>{orderCount ?? 0}</strong><small>Review and update orders ↗</small>
        </Link>
      </div>
    </section>
  );
}
