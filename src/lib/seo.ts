import type { Metadata } from "next";

const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

export const siteUrl = configuredSiteUrl ? new URL(configuredSiteUrl) : undefined;

export function absoluteSiteUrl(path: string) {
  return siteUrl ? new URL(path, siteUrl).toString() : undefined;
}

export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function createPageMetadata(
  path: string,
  title: string,
  description: string,
): Metadata {
  const image = siteUrl
    ? [{ url: "/images/zarar.jpg", width: 864, height: 1152, alt: "East Privé Eau de Parfum" }]
    : undefined;

  return {
    title,
    description,
    alternates: siteUrl ? { canonical: path } : undefined,
    openGraph: {
      type: "website",
      siteName: "East Privé",
      title: `${title} | East Privé`,
      description,
      url: absoluteSiteUrl(path),
      images: image,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | East Privé`,
      description,
      images: image?.map(({ url }) => url),
    },
  };
}
