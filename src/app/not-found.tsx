import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFoundPage() {
  return (
    <main id="main-content" className="simple-page empty-state">
      <p className="eyebrow">A SCENT GONE ASTRAY</p>
      <h1>We can’t find that page.</h1>
      <p>Let’s get you back to something worth discovering.</p>
      <Link className="button button-dark" href="/shop">EXPLORE THE COLLECTION</Link>
    </main>
  );
}
