"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { useStore } from "@/lib/store-context";

export function Header() {
  const { cart } = useStore();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInput = useRef<HTMLInputElement>(null);
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (window.matchMedia("(max-width: 700px)").matches && !searchOpen) {
      setSearchOpen(true);
      searchInput.current?.focus();
      return;
    }
    const value = query.trim();
    router.push(value ? `/shop?q=${encodeURIComponent(value)}` : "/shop");
  }

  return (
    <>
      <div className="announcement">
        <span>CASH ON DELIVERY AVAILABLE · SHIPPING ACROSS PAKISTAN</span>
      </div>
      <header className="site-header">
        <div className="header-inner">
          <details className="mobile-menu">
            <summary aria-label="Open navigation menu">
              <span />
              <span />
              <span />
            </summary>
            <nav className="mobile-menu-panel" aria-label="Mobile navigation">
              <Link href="/shop">Shop all</Link>
              <Link href="/about">Our story</Link>
              <Link href="/contact">Contact</Link>
              <Link href="/track-order">Track an order</Link>
            </nav>
          </details>
          <Link className="wordmark" href="/" aria-label="East Privé home">
            <span>EAST PRIVÉ</span>
            <small>SCENT, WITH PRESENCE</small>
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            <Link href="/shop">Shop</Link>
            <Link href="/about">Our story</Link>
            <Link href="/contact">Contact</Link>
          </nav>
          <div className="header-actions">
            <form className={searchOpen ? "header-search search-open" : "header-search"} onSubmit={search} role="search">
              <input
                ref={searchInput}
                aria-label="Search fragrances"
                placeholder="Search scents"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <button type="submit" aria-label="Submit search">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="10.8" cy="10.8" r="6.8" />
                  <path d="m16 16 5 5" />
                </svg>
              </button>
            </form>
            <Link className="track-link" href="/track-order">
              Track order
            </Link>
            <Link className="cart-link" href="/cart" aria-label={`Bag, ${cartCount} items`}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 8h14l1 13H4L5 8Z" />
                <path d="M9 9V6a3 3 0 0 1 6 0v3" />
              </svg>
              <span>Bag</span>
              <span className="cart-count">{cartCount}</span>
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
