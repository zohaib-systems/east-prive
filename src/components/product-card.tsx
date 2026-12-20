"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { formatPrice, type Product } from "@/lib/products";
import { useStore } from "@/lib/store-context";

export function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useStore();
  const [added, setAdded] = useState(false);

  function handleAdd() {
    addToCart(product.id);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  }

  return (
    <article className="product-card">
      <Link className="product-card-image" href={`/products/${product.id}`}>
        <Image
          src={product.image}
          alt={`East Privé ${product.name} Eau de Parfum`}
          fill
          sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 25vw"
        />
        <span className="product-tag">{product.category === "Luxury" ? "THE RESERVE" : "SIGNATURE"}</span>
      </Link>
      <div className="product-card-info">
        <div className="product-card-heading">
          <div>
            <Link href={`/products/${product.id}`} className="product-name">
              {product.name}
            </Link>
            <p>{product.subtitle}</p>
          </div>
          <div className="product-prices">
            <span>{formatPrice(product.price)}</span>
            <del>{formatPrice(product.compareAtPrice)}</del>
          </div>
        </div>
        <button className="button button-outline product-add" onClick={handleAdd}>
          {added ? "ADDED TO BAG" : "ADD TO BAG"}
        </button>
      </div>
    </article>
  );
}
