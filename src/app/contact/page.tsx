"use client";

import { useState, type FormEvent } from "react";
import { whatsappHref } from "@/lib/brand";

export default function ContactPage() {
  const [whatsappUrl, setWhatsappUrl] = useState("");

  function prepareMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();
    const text = `Hello East Privé, I’m ${name}. ${message}${email ? ` You can reply to me at ${email}.` : ""}`;
    setWhatsappUrl(whatsappHref(text));
  }

  return (
    <main id="main-content" className="simple-page contact-page">
      <p className="eyebrow">WE’RE JUST A MESSAGE AWAY</p>
      <h1>Let’s talk.</h1>
      <p className="page-lede">A question about a scent or an order? We’d love to hear from you.</p>
      <div className="contact-layout">
        <form className="contact-form" onSubmit={prepareMessage}>
          <label>Your name<input name="name" required maxLength={80} /></label>
          <label>Email address <span className="muted-copy">(optional)</span><input name="email" type="email" /></label>
          <label>Your message<textarea name="message" rows={5} required maxLength={1000} /></label>
          <button className="button button-dark" type="submit">PREPARE WHATSAPP MESSAGE</button>
          {whatsappUrl && <a className="button button-outline" href={whatsappUrl} target="_blank" rel="noreferrer">OPEN WHATSAPP TO SEND</a>}
          <p className="form-note">Your message opens in WhatsApp. Nothing is sent until you choose to send it there.</p>
        </form>
        <aside className="contact-card">
          <p className="eyebrow">SAY HELLO</p>
          <h2>Prefer a quick chat?</h2>
          <p>Reach us directly on WhatsApp for product and order questions.</p>
          <a className="text-link" href={whatsappHref()} target="_blank" rel="noreferrer">+92 324 4513561 ↗</a>
          <div className="contact-divider" />
          <p className="eyebrow">SERVING</p>
          <p>Pakistan · Prices in PKR</p>
        </aside>
      </div>
    </main>
  );
}
