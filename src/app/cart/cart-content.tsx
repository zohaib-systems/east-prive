"use client";

import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/products";
import { formatPrice } from "@/lib/products";
import { useStore } from "@/lib/store-context";

export default function CartContent({ products }: { products: Product[] }) {
  const { cart, ready, updateQuantity, removeFromCart } = useStore();
  const items = cart.flatMap((item) => {
    const product = products.find((entry) => entry.id === item.productId);
    return product ? [{ product, quantity: item.quantity }] : [];
  });
  const subtotal = items.reduce((total, item) => total + item.product.price * item.quantity, 0);

  if (!ready) {
    return <main id="main-content" className="simple-page"><p className="eyebrow">YOUR BAG</p><h1>Loading your selection…</h1></main>;
  }

  return (
    <main id="main-content" className="simple-page cart-page">
      <p className="eyebrow">YOUR EAST PRIVÉ SELECTION</p>
      <h1>Your bag{items.length ? ` (${items.length})` : ""}</h1>
      {items.length ? (
        <div className="cart-layout">
          <div className="cart-items">
            {items.map(({ product, quantity }) => (
              <article className="cart-item" key={product.id}>
                <Link className="cart-item-image" href={`/products/${product.id}`}>
                  <Image src={product.image} alt={product.name} fill sizes="120px" />
                </Link>
                <div className="cart-item-details">
                  <Link href={`/products/${product.id}`} className="product-name">{product.name}</Link>
                  <span>100 ml · Eau de Parfum</span>
                  <div className="quantity-control">
                    <button aria-label={`Decrease ${product.name} quantity`} onClick={() => updateQuantity(product.id, quantity - 1)}>−</button>
                    <span>{quantity}</span>
                    <button aria-label={`Increase ${product.name} quantity`} onClick={() => updateQuantity(product.id, quantity + 1)}>+</button>
                  </div>
                </div>
                <div className="cart-item-total">
                  <strong>{formatPrice(product.price * quantity)}</strong>
                  <button className="remove-button" onClick={() => removeFromCart(product.id)}>Remove</button>
                </div>
              </article>
            ))}
          </div>
          <aside className="order-summary">
            <h2>Order summary</h2>
            <div><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
            <div><span>Delivery</span><span>Calculated at checkout</span></div>
            <p>Cash on delivery available. Online payment options are preview placeholders.</p>
            <Link className="button button-dark" href="/checkout">CONTINUE TO CHECKOUT</Link>
            <Link className="text-link" href="/shop">CONTINUE SHOPPING</Link>
          </aside>
        </div>
      ) : (
        <div className="empty-state">
          <p>Your bag is waiting for its first signature.</p>
          <Link className="button button-dark" href="/shop">EXPLORE THE COLLECTION</Link>
        </div>
      )}
    </main>
  );
}
