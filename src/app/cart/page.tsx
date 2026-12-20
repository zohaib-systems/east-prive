import { getCatalogProducts } from "@/lib/catalog";
import CartContent from "./cart-content";

export default async function CartPage() {
  const products = await getCatalogProducts();
  return <CartContent products={products} />;
}
