"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { formatPrice } from "@/lib/products";
import { whatsappHref } from "@/lib/brand";
import { readOrderRequests, type OrderRequest } from "@/lib/orders";
import { lookupCodOrder } from "@/app/checkout/actions";

type TrackedOrder = {
  orderId: string;
  status: string;
  total: number;
  createdAt: string;
};

const statusLabels: Record<string, string> = {
  awaiting_whatsapp_confirmation: "Awaiting WhatsApp confirmation",
  confirmed: "Order confirmed",
  processing: "Being prepared",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export default function TrackOrderContent({
  supabaseConfigured,
}: {
  supabaseConfigured: boolean;
}) {
  const [orderId, setOrderId] = useState("");
  const [phone, setPhone] = useState("");
  const [foundOrder, setFoundOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function track(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setFoundOrder(null);

    if (supabaseConfigured) {
      const result = await lookupCodOrder({ orderId, phone });
      if (result.ok) {
        setFoundOrder({
          orderId: result.order.order_number,
          status: statusLabels[result.order.status] ?? result.order.status,
          total: result.order.subtotal_pkr,
          createdAt: result.order.created_at,
        });
      } else {
        setError(result.error);
      }
    } else {
      const match = readOrderRequests().find(
        (order): order is OrderRequest =>
          order.orderId.toLowerCase() === orderId.trim().toLowerCase(),
      );
      if (match) {
        setFoundOrder({
          orderId: match.orderId,
          status: match.status,
          total: match.total,
          createdAt: match.createdAt,
        });
      } else {
        setError("No matching order request was found in this browser. Check the reference or contact us on WhatsApp.");
      }
    }

    setSubmitting(false);
  }

  return (
    <main id="main-content" className="simple-page tracking-page">
      <p className="eyebrow">HERE FOR THE JOURNEY</p>
      <h1>Track your order.</h1>
      <p className="page-lede">
        {supabaseConfigured
          ? "Enter the order reference and phone number used at checkout."
          : "Enter the reference number shown when you prepared your COD request."}
      </p>
      <form className="tracking-form" onSubmit={track}>
        <label htmlFor="order-reference">Order reference</label>
        <div>
          <input
            id="order-reference"
            value={orderId}
            onChange={(event) => setOrderId(event.target.value)}
            placeholder="e.g. EP-..."
            required
          />
          {supabaseConfigured && (
            <input
              aria-label="Phone number used at checkout"
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="Phone number used at checkout"
              required
              minLength={7}
              maxLength={20}
            />
          )}
          <button className="button button-dark" type="submit" disabled={submitting}>
            {submitting ? "CHECKING…" : "LOOK UP"}
          </button>
        </div>
      </form>
      {foundOrder && (
        <section className="tracking-result" aria-live="polite">
          <div><span className="status-dot" /><span>{foundOrder.status}</span></div>
          <h2>{foundOrder.orderId}</h2>
          <p>Request subtotal: {formatPrice(foundOrder.total)}</p>
          <p>Saved {new Intl.DateTimeFormat("en-PK", { dateStyle: "medium", timeStyle: "short" }).format(new Date(foundOrder.createdAt))}</p>
          <p className="form-note">
            {supabaseConfigured
              ? "Order status is provided by East Privé. Message us on WhatsApp for delivery updates."
              : "This is a local request record only. Message us on WhatsApp to confirm your order and get delivery updates."}
          </p>
          <a className="text-link" href={whatsappHref()} target="_blank" rel="noreferrer">CONTACT EAST PRIVÉ ON WHATSAPP</a>
        </section>
      )}
      {error && <p className="tracking-error" role="status">{error}</p>}
      <div className="tracking-note">
        <p className="eyebrow">A NOTE ON ORDER TRACKING</p>
        <p>Live courier tracking needs a connected order and shipping system. This page can show order status managed by the East Privé team, but it does not receive courier updates.</p>
      </div>
      <Link className="text-link" href="/shop">BACK TO THE COLLECTION</Link>
    </main>
  );
}
