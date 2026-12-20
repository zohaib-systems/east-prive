"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { formatPrice, type Product } from "@/lib/products";
import { whatsappHref } from "@/lib/brand";
import { addProductReview, useProductReviews } from "@/lib/reviews";
import { useStore } from "@/lib/store-context";

export default function ProductDetailClient({ product }: { product: Product }) {
  const router = useRouter();
  const { addToCart, clearCart } = useStore();
  const reviews = useProductReviews(product.id);
  const [reviewName, setReviewName] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [rating, setRating] = useState("5");
  const [notice, setNotice] = useState("");

  const currentProduct = product;

  function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const review = {
      name: reviewName.trim(),
      rating: Number(rating),
      text: reviewText.trim(),
      date: new Intl.DateTimeFormat("en-PK", { dateStyle: "medium" }).format(new Date()),
    };
    addProductReview(currentProduct.id, review);
    setReviewName("");
    setReviewText("");
    setNotice("Thank you — your review has been added on this device.");
  }

  function buyNow() {
    clearCart();
    addToCart(currentProduct.id);
    router.push("/checkout");
  }

  return (
    <main id="main-content">
      <div className="breadcrumbs">
        <Link href="/">Home</Link><span>/</span><Link href="/shop">Shop</Link><span>/</span><span>{product.name}</span>
      </div>
      <section className="product-detail">
        <div className="product-detail-image">
          <Image
            src={product.image}
            alt={`East Privé ${product.name} Eau de Parfum, 100 ml`}
            fill
            priority
            sizes="(max-width: 760px) 100vw, 55vw"
          />
        </div>
        <div className="product-detail-info">
          <p className="eyebrow">{product.category === "Luxury" ? "THE RESERVE" : "SIGNATURE SCENTS"}</p>
          <h1>{product.name}</h1>
          <p className="product-detail-subtitle">{product.subtitle}</p>
          <div className="detail-price">
            <strong>{formatPrice(product.price)}</strong>
            <del>{formatPrice(product.compareAtPrice)}</del>
            <span>100 ml · Eau de Parfum</span>
          </div>
          <p className="product-long-description">{product.description}</p>
          <div className="product-detail-actions">
            <button
              className="button button-dark"
              onClick={() => { addToCart(product.id); setNotice(`${product.name} has been added to your bag.`); }}
            >
              ADD TO BAG — {formatPrice(product.price)}
            </button>
            <button className="button button-outline" onClick={buyNow}>BUY NOW</button>
          </div>
          <div className="product-assurances">
            <span>Cash on delivery</span><span>Delivery across Pakistan</span><a href={whatsappHref()} target="_blank" rel="noreferrer">Need help? WhatsApp us</a>
          </div>
          {notice && <p className="inline-notice" role="status">{notice}</p>}
          <div className="notes-list">
            <div><span>TOP NOTES</span><p>{product.notes.top}</p></div>
            <div><span>HEART NOTES</span><p>{product.notes.heart}</p></div>
            <div><span>BASE NOTES</span><p>{product.notes.base}</p></div>
            <div><span>LONGEVITY</span><p>{product.longevity}</p></div>
          </div>
        </div>
      </section>

      <section className="reviews-section section" id="reviews">
        <div className="section-heading">
          <div><p className="eyebrow">YOUR EXPERIENCE</p><h2>Reviews{reviews.length > 0 ? ` (${reviews.length})` : ""}</h2></div>
          <span className="muted-copy">A couple of notes from the East Privé community.</span>
        </div>
        <div className="review-layout">
          <div className="review-list">
            {reviews.length ? reviews.map((review, index) => (
              <article className="review-card" key={`${review.date}-${index}`}>
                {review.rating !== undefined && (
                  <div className="review-stars" aria-label={`${review.rating} out of 5 stars`}>
                    {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
                  </div>
                )}
                <h3>{review.name}</h3>
                <p>{review.text}</p>
                {review.date && <time>{review.date}</time>}
              </article>
            )) : <p className="empty-reviews">Be the first to share what this scent means to you.</p>}
          </div>
          <form className="review-form" onSubmit={submitReview}>
            <h3>Leave a review</h3>
            <label>Your name<input value={reviewName} onChange={(event) => setReviewName(event.target.value)} required maxLength={60} /></label>
            <label>Rating
              <select value={rating} onChange={(event) => setRating(event.target.value)}>
                <option value="5">5 — Loved it</option><option value="4">4 — Really liked it</option>
                <option value="3">3 — It’s nice</option><option value="2">2 — Not for me</option><option value="1">1 — Disappointed</option>
              </select>
            </label>
            <label>Your thoughts<textarea value={reviewText} onChange={(event) => setReviewText(event.target.value)} required maxLength={600} rows={4} /></label>
            <p className="form-note">Prototype reviews are saved only in this browser.</p>
            <button className="button button-dark" type="submit">SUBMIT REVIEW</button>
            {notice.includes("review") && <p className="inline-notice" role="status">{notice}</p>}
          </form>
        </div>
      </section>
    </main>
  );
}
