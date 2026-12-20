export type Product = {
  id: string;
  sku: string;
  name: string;
  subtitle: string;
  price: number;
  compareAtPrice: number;
  image: string;
  category: "Everyday" | "Luxury";
  description: string;
  notes: {
    top: string;
    heart: string;
    base: string;
  };
  longevity: string;
};

export const products: Product[] = [
  {
    id: "zarar",
    sku: "EP-ZAR-100",
    name: "Zarar",
    subtitle: "Fresh. Confident. Everyday.",
    price: 2500,
    compareAtPrice: 3200,
    image: "/images/zarar.jpg",
    category: "Everyday",
    description:
      "Crisp citrus and cool herbs open into an aromatic heart, before settling into a warm, refined woody finish. An effortless signature for workdays and everything after.",
    notes: {
      top: "Bergamot, green citrus, cool mint",
      heart: "Lavender, aromatic spices, geranium",
      base: "Sandalwood, cedarwood, clean musk",
    },
    longevity: "6–8 hours",
  },
  {
    id: "janan",
    sku: "EP-JAN-100",
    name: "Janan",
    subtitle: "Smooth. Warm. Unmistakable.",
    price: 2500,
    compareAtPrice: 3200,
    image: "/images/janan.jpg",
    category: "Everyday",
    description:
      "Bright fruity accords meet gentle spice and a rich amber-musk finish. A versatile, quietly confident scent for every gathering and every season.",
    notes: {
      top: "Sweet orange, bergamot, crisp fruit",
      heart: "Warm spices, soft vanilla, subtle florals",
      base: "Golden amber, white musk, smooth woods",
    },
    longevity: "7–9 hours",
  },
  {
    id: "oud-elite",
    sku: "EP-OUD-100",
    name: "Oud Elite",
    subtitle: "Deep. Regal. Made to linger.",
    price: 3500,
    compareAtPrice: 4500,
    image: "/images/oud-elite.jpg",
    category: "Luxury",
    description:
      "A bold oriental blend of smoky oud, saffron, golden amber and warm leather. Rich, considered and made for evenings that call for something memorable.",
    notes: {
      top: "Saffron, cardamom, warm spices",
      heart: "Oud wood, damask rose, smoky incense",
      base: "Rich amber, fine leather, sandalwood",
    },
    longevity: "8–10+ hours",
  },
  {
    id: "sauvage",
    sku: "EP-SAU-100",
    name: "Sauvage",
    subtitle: "Magnetic. Bold. Always noticed.",
    price: 3500,
    compareAtPrice: 4500,
    image: "/images/sauvage.jpg",
    category: "Luxury",
    description:
      "A vivid rush of bergamot and pepper gives way to aromatic lavender and a smooth, woody trail. Fresh, powerful and full of character.",
    notes: {
      top: "Bergamot, fresh black pepper",
      heart: "Sichuan pepper, lavender, patchouli",
      base: "Ambroxan, cedarwood, labdanum",
    },
    longevity: "8–10+ hours",
  },
];

export function getProduct(id: string) {
  return products.find((product) => product.id === id);
}

export function formatPrice(price: number) {
  return `Rs. ${new Intl.NumberFormat("en-PK", {
    maximumFractionDigits: 0,
  }).format(price)}`;
}
