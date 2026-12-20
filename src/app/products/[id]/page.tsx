import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetailClient from "./product-detail-client";
import { formatPrice, getProduct, products } from "@/lib/products";
import { absoluteSiteUrl, serializeJsonLd, siteUrl } from "@/lib/seo";

type ProductPageProps = {
  params: Promise<{ id: string }>;
};

export function generateStaticParams() {
  return products.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) return { title: "Fragrance not found", robots: { index: false, follow: false } };

  const title = `${product.name} Eau de Parfum 100 ml`;
  const description =
    `Discover East Privé ${product.name} Eau de Parfum, 100 ml. ${product.subtitle} ` +
    `Shop in Pakistan for ${formatPrice(product.price)} with cash on delivery.`;

  return {
    title,
    description,
    alternates: siteUrl ? { canonical: `/products/${product.id}` } : undefined,
    openGraph: {
      type: "website",
      title: `${title} | East Privé`,
      description,
      url: absoluteSiteUrl(`/products/${product.id}`),
      images: siteUrl
        ? [{ url: product.image, width: 864, height: 1152, alt: `East Privé ${product.name} perfume` }]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | East Privé`,
      description,
      images: siteUrl ? [product.image] : undefined,
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) notFound();

  const productStructuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `East Privé ${product.name} Eau de Parfum`,
    description: product.description,
    category: `${product.category} fragrance`,
    sku: product.sku,
    brand: { "@type": "Brand", name: "East Privé" },
    image: absoluteSiteUrl(product.image),
    offers: {
      "@type": "Offer",
      priceCurrency: "PKR",
      price: product.price,
      ...(absoluteSiteUrl(`/products/${product.id}`)
        ? { url: absoluteSiteUrl(`/products/${product.id}`) }
        : {}),
      seller: { "@type": "Organization", name: "East Privé" },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(productStructuredData) }}
      />
      <ProductDetailClient product={product} />
    </>
  );
}
