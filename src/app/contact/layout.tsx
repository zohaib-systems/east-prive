import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata(
  "/contact",
  "Contact East Privé",
  "Questions about East Privé fragrances or an order? Contact our team on WhatsApp. Serving customers across Pakistan.",
);

export default function ContactLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
