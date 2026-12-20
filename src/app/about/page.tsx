import type { Metadata } from "next";
import Link from "next/link";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata(
  "/about",
  "Our Story",
  "Get to know East Privé: four considered Eau de Parfums, made to bring a personal signature to your everyday.",
);

export default function AboutPage() {
  return (
    <main id="main-content" className="about-page">
      <section className="page-intro about-intro">
        <p className="eyebrow">THE EAST PRIVÉ POINT OF VIEW</p>
        <h1>A scent is never<br />just a scent.</h1>
        <p>It is a mood, a memory, a quiet way of saying this is me.</p>
      </section>
      <section className="about-story section">
        <div className="about-story-number">EP<br />01</div>
        <div>
          <p className="eyebrow">OUR STORY</p>
          <h2>Fragrance, with feeling.</h2>
          <p>
            East Privé is built around a simple idea: the fragrance you wear should
            feel like it belongs to you. Not saved for a special occasion, but
            made part of the moments that become special—the first meeting, the
            familiar drive, the long-awaited evening.
          </p>
          <p>
            We bring together four distinct Eau de Parfums, from fresh everyday
            signatures to deeper, more expressive blends. Each has a character of
            its own. The rest is yours to make personal.
          </p>
          <Link className="button button-dark" href="/shop">FIND YOUR SIGNATURE</Link>
        </div>
      </section>
      <section className="about-values">
        <div><span>01</span><h2>Personal by nature</h2><p>Choose the notes that feel like your own.</p></div>
        <div><span>02</span><h2>Made for every day</h2><p>Fine fragrance belongs in the everyday, too.</p></div>
        <div><span>03</span><h2>Quietly memorable</h2><p>Leave a feeling, not just a first impression.</p></div>
      </section>
    </main>
  );
}
