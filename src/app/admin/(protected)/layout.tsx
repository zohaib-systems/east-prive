import Link from "next/link";
import type { ReactNode } from "react";
import { requireAdmin } from "@/lib/supabase/admin";
import { signOutAdmin } from "../auth-actions";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdmin();

  return (
    <main id="main-content" className="simple-page admin-page">
      <header className="admin-header">
        <div>
          <p className="eyebrow">EAST PRIVÉ · ADMIN</p>
          <h1>Store management</h1>
        </div>
        <form action={signOutAdmin}>
          <button className="button button-outline" type="submit">SIGN OUT</button>
        </form>
      </header>
      <nav className="admin-nav" aria-label="Admin">
        <Link href="/admin">Overview</Link>
        <Link href="/admin/products">Products</Link>
        <Link href="/admin/orders">Orders</Link>
      </nav>
      {children}
    </main>
  );
}
