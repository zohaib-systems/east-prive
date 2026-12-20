"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { formatPrice } from "@/lib/products";
import { whatsappHref } from "@/lib/brand";
import { readOrderRequests, type OrderRequest } from "@/lib/orders";

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState("");
  const [foundOrder, setFoundOrder] = useState<OrderRequest | null>(null);
  const [searched, setSearched] = useState(false);

  function track(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const match = readOrderRequests().find(
      (order) => order.orderId.toLowerCase() === orderId.trim().toLowerCase(),
    );
    setFoundOrder(match ?? null);
    setSearched(true);
  }

  return (
    <main id="main-content" className="simple-page tracking-page">
      <p className="eyebrow">HERE FOR THE JOURNEY</p>
      <h1>Track your order.</h1>
      <p className="page-lede">Enter the reference number shown when you prepared your COD request.</p>
      <form className="tracking-form" onSubmit={track}>
        <label htmlFor="order-reference">Order reference</label>
        <div><input id="order-reference" value={orderId} onChange={(event) => { setOrderId(event.target.value); setFoundOrder(null); setSearched(false); }} placeholder="e.g. EP-M..." required />
          <button className="button button-dark" type="submit">LOOK UP</button></div>
      </form>
      {foundOrder && (
        <section className="tracking-result" aria-live="polite">
          <div><span className="status-dot" /><span>{foundOrder.status}</span></div>
          <h2>{foundOrder.orderId}</h2>
          <p>Request subtotal: {formatPrice(foundOrder.total)}</p>
          <p>Saved {new Intl.DateTimeFormat("en-PK", { dateStyle: "medium", timeStyle: "short" }).format(new Date(foundOrder.createdAt))}</p>
          <p className="form-note">This is a local request record only. Message us on WhatsApp to confirm your order and get delivery updates.</p>
          <a className="text-link" href={whatsappHref()} target="_blank" rel="noreferrer">CONTACT EAST PRIVÉ ON WHATSAPP</a>
        </section>
      )}
      {searched && !foundOrder && (
        <p className="tracking-error" role="status">No matching order request was found in this browser. Check the reference or contact us on WhatsApp.</p>
      )}
      <div className="tracking-note">
        <p className="eyebrow">A NOTE ON ORDER TRACKING</p>
        <p>Live courier tracking needs a connected order and shipping system. This prototype can look up COD requests created in this browser, but it does not receive courier updates.</p>
      </div>
      <Link className="text-link" href="/shop">BACK TO THE COLLECTION</Link>
    </main>
  );
}
