import Link from "next/link";
import { whatsappHref } from "@/lib/brand";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link className="wordmark footer-wordmark" href="/">
            <span>EAST PRIVÉ</span>
            <small>SCENT, WITH PRESENCE</small>
          </Link>
          <p>Fragrance made personal. A little ritual, a lasting impression.</p>
        </div>
        <div className="footer-column">
          <h2>Explore</h2>
          <Link href="/shop">Shop all fragrances</Link>
          <Link href="/about">Our story</Link>
          <Link href="/contact">Contact us</Link>
        </div>
        <div className="footer-column">
          <h2>Need a hand?</h2>
          <Link href="/track-order">Track your order</Link>
          <a href={whatsappHref()} target="_blank" rel="noreferrer">
            WhatsApp us
          </a>
          <span>Pakistan · PKR</span>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} East Privé. All rights reserved.</span>
        <span>Made for the moments that stay.</span>
      </div>
    </footer>
  );
}
