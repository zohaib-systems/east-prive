import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { getCatalogProducts } from "@/lib/catalog";
import { featuredReviews } from "@/lib/review-data";
import { absoluteSiteUrl, createPageMetadata, serializeJsonLd, siteUrl } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = createPageMetadata(
  "/",
  "Shop Signature Perfumes in Pakistan",
  "Find your signature scent with East Privé. Shop four 100 ml Eau de Parfums with cash on delivery and delivery across Pakistan.",
);

export default async function HomePage() {
  const products = await getCatalogProducts();
  const structuredData = siteUrl ? [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "East Privé",
      url: absoluteSiteUrl("/"),
      contactPoint: {
        "@type": "ContactPoint",
        telephone: "+923244513561",
        contactType: "customer service",
        areaServed: "PK",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "East Privé",
      url: absoluteSiteUrl("/"),
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${absoluteSiteUrl("/shop") ?? "/shop"}?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
  ] : [];

  return (
    <main id="main-content">
      {structuredData.map((data) => (
        <script
          key={data["@type"]}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
        />
      ))}
      <section className="hero">
        <Image
          className="hero-image"
          src="/images/zarar.jpg"
          alt="East Privé Zarar Eau de Parfum"
          fill
          priority
          sizes="(max-width: 700px) 77vw, 62vw"
        />
        <div className="hero-shade" />
        <div className="hero-content">
          <p className="eyebrow">A NEW KIND OF SIGNATURE</p>
          <h1>Leave a little<br />of yourself behind.</h1>
          <p className="hero-copy">
            Fragrances made to be remembered. Discover your next signature scent.
          </p>
          <Link className="button button-gold" href="/shop">
            DISCOVER THE COLLECTION <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <div className="hero-caption">
          <span>EAU DE PARFUM</span>
          <span>MADE FOR YOUR MOMENT</span>
        </div>
      </section>

      <section className="trust-strip" aria-label="Shopping benefits">
        <div><span className="trust-icon">01</span><span>100 ml Eau de Parfum</span></div>
        <div><span className="trust-icon">02</span><span>Cash on delivery available</span></div>
        <div><span className="trust-icon">03</span><span>Delivery across Pakistan</span></div>
      </section>

      <section className="section collection-section" id="collection">
        <div className="section-heading">
          <div>
            <p className="eyebrow">THE EAST PRIVÉ COLLECTION</p>
            <h2>Find your signature.</h2>
          </div>
          <Link className="text-link" href="/shop">SHOP ALL FOUR <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="product-grid">
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
        <section className="home-reviews" aria-labelledby="home-reviews-title">
          <div className="home-reviews-heading">
            <div>
              <p className="eyebrow">KIND WORDS, WORN WELL</p>
              <h3 id="home-reviews-title">A note from our customers.</h3>
            </div>
            <span className="muted-copy">A little love for their signature scents.</span>
          </div>
          <div className="home-review-grid">
            {featuredReviews.map((review) => (
              <article className="home-review-card" key={review.productId}>
                <span className="home-review-mark" aria-hidden="true">“</span>
                <blockquote>{review.text}</blockquote>
                <div className="home-review-byline">
                  <span>{review.name}</span>
                  <Link href={`/products/${review.productId}`}>{review.productName} <span aria-hidden="true">↗</span></Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </section>

      <section className="brand-intro">
        <div className="brand-intro-image">
          <Image
            src="/images/oud-elite.jpg"
            alt="Oud Elite, one of East Privé's signature fragrances"
            fill
            sizes="(max-width: 760px) 100vw, 50vw"
          />
        </div>
        <div className="brand-intro-copy">
          <p className="eyebrow">A NOTE ABOUT US</p>
          <h2>Made to feel like<br />it was always yours.</h2>
          <p>
            East Privé is for the quiet confidence of a familiar ritual and the
            small details people remember. Four considered scents, each with its
            own point of view, made to find their way into your everyday.
          </p>
          <Link className="text-link" href="/about">GET TO KNOW US <span aria-hidden="true">↗</span></Link>
        </div>
      </section>

      <section className="closing-cta">
        <p className="eyebrow">YOUR NEXT SIGNATURE IS HERE</p>
        <h2>Make an entrance.<br />Leave an impression.</h2>
        <Link className="button button-gold" href="/shop">SHOP EAST PRIVÉ <span aria-hidden="true">↗</span></Link>
      </section>
    </main>
  );
}
