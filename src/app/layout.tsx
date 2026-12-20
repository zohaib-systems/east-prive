import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { whatsappHref } from "@/lib/brand";
import { absoluteSiteUrl, siteUrl } from "@/lib/seo";
import { StoreProvider } from "@/lib/store-context";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: "Inspired Perfumes in Pakistan | East Privé",
    template: "%s | East Privé",
  },
  description:
    "Discover East Privé Eau de Parfums: four distinctive fragrances inspired by timeless scents. Shop online in Pakistan with cash on delivery.",
  applicationName: "East Privé",
  category: "shopping",
  creator: "East Privé",
  publisher: "East Privé",
  keywords: [
    "perfume Pakistan",
    "Eau de Parfum Pakistan",
    "inspired perfumes",
    "long lasting perfume",
    "East Privé",
  ],
  alternates: siteUrl ? { canonical: "/" } : undefined,
  openGraph: {
    type: "website",
    locale: "en_PK",
    siteName: "East Privé",
    url: absoluteSiteUrl("/"),
    title: "Inspired Perfumes in Pakistan | East Privé",
    description:
      "Discover four distinctive East Privé Eau de Parfums. Shop online in Pakistan with cash on delivery.",
    images: siteUrl
      ? [{ url: "/images/zarar.jpg", width: 864, height: 1152, alt: "East Privé Zarar Eau de Parfum" }]
      : undefined,
  },
  twitter: {
    card: "summary_large_image",
    title: "Inspired Perfumes in Pakistan | East Privé",
    description:
      "Discover four distinctive East Privé Eau de Parfums. Shop online in Pakistan with cash on delivery.",
    images: siteUrl ? ["/images/zarar.jpg"] : undefined,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-PK">
      <body>
        <StoreProvider>
          <a className="skip-link" href="#main-content">Skip to content</a>
          <Header />
          {children}
          <Footer />
          <a
            className="whatsapp-float"
            href={whatsappHref()}
            target="_blank"
            rel="noreferrer"
            aria-label="Chat with East Privé on WhatsApp"
          >
            <span aria-hidden="true">W</span>
            <span className="whatsapp-float-label">Chat with us</span>
          </a>
        </StoreProvider>
      </body>
    </html>
  );
}
