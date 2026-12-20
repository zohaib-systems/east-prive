import Link from "next/link";
import ProductForm from "../product-form";

export default function NewProductPage() {
  return (
    <section className="admin-section">
      <Link className="text-link" href="/admin/products">← ALL PRODUCTS</Link>
      <p className="eyebrow">CATALOG</p>
      <h2>Add a product</h2>
      <ProductForm />
    </section>
  );
}
