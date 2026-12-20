"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { formatPrice, type Product } from "@/lib/products";
import { whatsappHref } from "@/lib/brand";
import { useStore } from "@/lib/store-context";
import { saveOrderRequest, type OrderRequest } from "@/lib/orders";
import { createCodOrder } from "./actions";

type PaymentMethod = "cod" | "card" | "easypaisa";
type CheckoutOrder = { orderId: string; createdAt: string; total: number };

export default function CheckoutContent({
  products,
  supabaseConfigured,
}: {
  products: Product[];
  supabaseConfigured: boolean;
}) {
  const { cart, ready, clearCart } = useStore();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [message, setMessage] = useState("");
  const [order, setOrder] = useState<CheckoutOrder | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const items = cart.flatMap((item) => {
    const product = products.find((entry) => entry.id === item.productId);
    return product ? [{ product, quantity: item.quantity }] : [];
  });
  const subtotal = items.reduce((total, item) => total + item.product.price * item.quantity, 0);

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (paymentMethod !== "cod") {
      setMessage("Card and Easypaisa are display-only options for now. Choose cash on delivery to prepare an order.");
      return;
    }

    setSubmitting(true);
    setMessage("");
    const formData = new FormData(event.currentTarget);
    const customer = {
      name: String(formData.get("name") ?? "").trim(),
      phone: String(formData.get("phone") ?? "").trim(),
      city: String(formData.get("city") ?? "").trim(),
      address: String(formData.get("address") ?? "").trim(),
    };
    let orderRequest: CheckoutOrder;

    if (supabaseConfigured) {
      const result = await createCodOrder({
        ...customer,
        items: items.map(({ product, quantity }) => ({
          productId: product.id,
          quantity,
        })),
      });
      if (!result.ok) {
        setMessage(result.error);
        setSubmitting(false);
        return;
      }
      orderRequest = {
        orderId: result.orderId,
        createdAt: new Date().toISOString(),
        total: result.total,
      };
    } else {
      const localOrder: OrderRequest = {
        orderId: `EP-${Date.now().toString(36).toUpperCase()}`,
        createdAt: new Date().toISOString(),
        lines: items.map(({ product, quantity }) => ({
          name: product.name,
          quantity,
          price: product.price,
        })),
        total: subtotal,
        status: "Awaiting WhatsApp confirmation",
      };
      saveOrderRequest(localOrder);
      orderRequest = localOrder;
    }

    setOrder(orderRequest);
    setMessage(
      `Hello East Privé, I’d like to place a cash-on-delivery order. Reference: ${orderRequest.orderId}. ` +
      `Name: ${customer.name}. Phone: ${customer.phone}. City: ${customer.city}. ` +
      `Address: ${customer.address}. ` +
      `Items: ${items.map(({ product, quantity }) => `${product.name} x${quantity}`).join(", ")}. ` +
      `Subtotal: ${formatPrice(orderRequest.total)}. Please confirm delivery charges and availability.`,
    );
    clearCart();
    setSubmitting(false);
  }

  if (!ready) {
    return <main id="main-content" className="simple-page"><p className="eyebrow">CHECKOUT</p><h1>Loading your selection…</h1></main>;
  }

  if (order) {
    const whatsappUrl = whatsappHref(message);
    return (
      <main id="main-content" className="simple-page checkout-success">
        <div className="success-mark" aria-hidden="true">✓</div>
        <p className="eyebrow">ONE LAST STEP</p>
        <h1>Your order request is ready.</h1>
        <p className="success-copy">
          Reference <strong>{order.orderId}</strong> {supabaseConfigured ? "is saved securely." : "is saved in this browser."}
          {" "}Send the prepared message to East Privé on WhatsApp so the team can
          confirm your COD order, stock and delivery charges.
        </p>
        <a className="button button-dark" href={whatsappUrl} target="_blank" rel="noreferrer">
          SEND ORDER ON WHATSAPP
        </a>
        {!supabaseConfigured && <p className="form-note">This frontend prototype does not submit orders to a server. Your order is not confirmed until the team replies.</p>}
        <Link className="text-link" href="/track-order">VIEW REQUEST STATUS</Link>
      </main>
    );
  }

  if (!items.length) {
    return (
      <main id="main-content" className="simple-page empty-state">
        <p className="eyebrow">CHECKOUT</p>
        <h1>Your bag is empty.</h1>
        <Link className="button button-dark" href="/shop">EXPLORE THE COLLECTION</Link>
      </main>
    );
  }

  return (
    <main id="main-content" className="simple-page checkout-page">
      <p className="eyebrow">ALMOST YOURS</p>
      <h1>Checkout</h1>
      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={submitOrder}>
          <section className="checkout-block">
            <h2><span>01</span> Delivery details</h2>
            <div className="form-grid">
              <label>Full name<input name="name" autoComplete="name" required maxLength={100} /></label>
              <label>Mobile number<input name="phone" type="tel" placeholder="03XX XXXXXXX" autoComplete="tel" required minLength={7} maxLength={20} /></label>
              <label>City<input name="city" autoComplete="address-level2" required maxLength={80} /></label>
              <label className="form-span">Complete delivery address<textarea name="address" autoComplete="street-address" required rows={3} maxLength={300} /></label>
            </div>
          </section>
          <section className="checkout-block">
            <h2><span>02</span> How would you like to pay?</h2>
            <div className="payment-options">
              <button type="button" className={`payment-option ${paymentMethod === "cod" ? "selected" : ""}`} onClick={() => setPaymentMethod("cod")} aria-pressed={paymentMethod === "cod"}>
                <span className="payment-radio" /><span><strong>Cash on delivery</strong><small>Pay when your order arrives</small></span><b>COD</b>
              </button>
              <button type="button" className={`payment-option ${paymentMethod === "card" ? "selected" : ""}`} onClick={() => setPaymentMethod("card")} aria-pressed={paymentMethod === "card"}>
                <span className="payment-radio" /><span><strong>Debit / credit card</strong><small>Online payment preview</small></span><b>VISA · MC</b>
              </button>
              <button type="button" className={`payment-option ${paymentMethod === "easypaisa" ? "selected" : ""}`} onClick={() => setPaymentMethod("easypaisa")} aria-pressed={paymentMethod === "easypaisa"}>
                <span className="payment-radio" /><span><strong>Easypaisa</strong><small>Online payment preview</small></span><b>EP</b>
              </button>
            </div>
            <p className="form-note">Card and Easypaisa are visual placeholders only. No payment details are requested or processed.</p>
          </section>
          {message && !order && <p className="form-error" role="alert">{message}</p>}
          <button className="button button-dark place-order" type="submit" disabled={submitting}>
            {submitting ? "SAVING ORDER…" : paymentMethod === "cod" ? "PREPARE COD ORDER" : "CONTINUE"}
          </button>
          <p className="form-note">{supabaseConfigured ? "Your order details are securely saved for the East Privé team. Delivery charges are confirmed on WhatsApp." : "Your details are used to prepare a WhatsApp order message and are not sent to a website server."}</p>
        </form>
        <aside className="order-summary checkout-summary">
          <h2>Your selection</h2>
          {items.map(({ product, quantity }) => (
            <div className="checkout-item" key={product.id}>
              <div className="checkout-item-image"><Image src={product.image} alt={product.name} fill sizes="64px" /></div>
              <div><strong>{product.name}</strong><span>Qty {quantity}</span></div>
              <strong>{formatPrice(product.price * quantity)}</strong>
            </div>
          ))}
          <div className="summary-total"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
          <p>Delivery charges confirmed by our team on WhatsApp.</p>
          <a className="text-link" href={whatsappHref()} target="_blank" rel="noreferrer">QUESTIONS? MESSAGE US</a>
        </aside>
      </div>
    </main>
  );
}
