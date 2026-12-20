"use client";

import { useMemo, useState } from "react";
import { ProductCard } from "@/components/product-card";
import type { Product } from "@/lib/products";

type Collection = "All" | "Everyday" | "Luxury";

export function ShopContent({
  initialQuery,
  products,
}: {
  initialQuery: string;
  products: Product[];
}) {
  const [query, setQuery] = useState(initialQuery);
  const [collection, setCollection] = useState<Collection>("All");

  const visibleProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCollection = collection === "All" || product.category === collection;
      const matchesQuery =
        !normalizedQuery ||
        `${product.name} ${product.subtitle} ${product.description} ${product.category}`
          .toLowerCase()
          .includes(normalizedQuery);
      return matchesCollection && matchesQuery;
    });
  }, [collection, products, query]);

  return (
    <main id="main-content">
      <section className="page-intro">
        <p className="eyebrow">THE EAST PRIVÉ COLLECTION</p>
        <h1>Find the one that feels like you.</h1>
        <p>Four distinct Eau de Parfums. Your next signature is somewhere here.</p>
      </section>
      <section className="shop-content section">
        <div className="shop-toolbar">
          <div className="filter-tabs" aria-label="Filter by collection">
            {(["All", "Everyday", "Luxury"] as Collection[]).map((filter) => (
              <button
                key={filter}
                className={collection === filter ? "filter-tab active" : "filter-tab"}
                onClick={() => setCollection(filter)}
                aria-pressed={collection === filter}
              >
                {filter === "All" ? "All fragrances" : filter}
              </button>
            ))}
          </div>
          <label className="shop-search">
            <span className="sr-only">Search fragrances</span>
            <input
              type="search"
              placeholder="Search the collection"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <span aria-hidden="true">⌕</span>
          </label>
        </div>
        {visibleProducts.length ? (
          <div className="product-grid">
            {visibleProducts.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        ) : (
          <div className="empty-search">
            <p className="eyebrow">NO MATCHES JUST YET</p>
            <h2>Try another scent or note.</h2>
            <button className="text-link" onClick={() => { setQuery(""); setCollection("All"); }}>
              CLEAR SEARCH
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
