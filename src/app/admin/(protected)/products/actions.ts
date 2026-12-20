"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/supabase/admin";
import type { ProductRow } from "@/lib/supabase/database.types";

export type ProductFormState = { error: string };

const productSchema = z.object({
  originalSlug: z.string().max(80),
  slug: z.string().trim().min(1).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  sku: z.string().trim().min(1).max(40).regex(/^[A-Za-z0-9-]+$/),
  name: z.string().trim().min(1).max(100),
  subtitle: z.string().trim().min(1).max(180),
  price: z.coerce.number().int().positive().max(10000000),
  compareAtPrice: z.coerce.number().int().positive().max(10000000),
  imageUrl: z.string().trim().min(1).max(2048),
  category: z.enum(["Everyday", "Luxury"]),
  description: z.string().trim().min(1).max(3000),
  top: z.string().trim().min(1).max(300),
  heart: z.string().trim().min(1).max(300),
  base: z.string().trim().min(1).max(300),
  longevity: z.string().trim().min(1).max(80),
  sortOrder: z.coerce.number().int().min(0).max(10000),
});

function isAllowedProductImage(imageUrl: string) {
  if (/^\/images\/[a-zA-Z0-9._-]+$/.test(imageUrl)) return true;
  const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!projectUrl) return false;

  try {
    const image = new URL(imageUrl);
    const project = new URL(projectUrl);
    return image.origin === project.origin &&
      image.pathname.startsWith("/storage/v1/object/public/product-images/");
  } catch {
    return false;
  }
}

export async function saveProductAction(
  _previousState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const supabase = await requireAdmin();
  const parsed = productSchema.safeParse({
    originalSlug: String(formData.get("originalSlug") ?? ""),
    slug: String(formData.get("slug") ?? ""),
    sku: String(formData.get("sku") ?? ""),
    name: String(formData.get("name") ?? ""),
    subtitle: String(formData.get("subtitle") ?? ""),
    price: formData.get("price"),
    compareAtPrice: formData.get("compareAtPrice"),
    imageUrl: String(formData.get("imageUrl") ?? ""),
    category: String(formData.get("category") ?? ""),
    description: String(formData.get("description") ?? ""),
    top: String(formData.get("top") ?? ""),
    heart: String(formData.get("heart") ?? ""),
    base: String(formData.get("base") ?? ""),
    longevity: String(formData.get("longevity") ?? ""),
    sortOrder: formData.get("sortOrder"),
  });

  if (!parsed.success) return { error: "Check each product field and try again." };
  if (parsed.data.compareAtPrice < parsed.data.price) {
    return { error: "The compare-at price must be equal to or higher than the selling price." };
  }
  if (!isAllowedProductImage(parsed.data.imageUrl)) {
    return { error: "Choose an image from the existing store images or upload one to product storage." };
  }

  const row: Omit<ProductRow, "id" | "created_at" | "updated_at"> = {
    slug: parsed.data.slug,
    sku: parsed.data.sku,
    name: parsed.data.name,
    subtitle: parsed.data.subtitle,
    price_pkr: parsed.data.price,
    compare_at_price_pkr: parsed.data.compareAtPrice,
    image_url: parsed.data.imageUrl,
    category: parsed.data.category,
    description: parsed.data.description,
    notes: {
      top: parsed.data.top,
      heart: parsed.data.heart,
      base: parsed.data.base,
    },
    longevity: parsed.data.longevity,
    is_active: true,
    sort_order: parsed.data.sortOrder,
  };

  const originalSlug = parsed.data.originalSlug.trim();
  const result = originalSlug
    ? await supabase.from("products").update({ ...row, updated_at: new Date().toISOString() }).eq("slug", originalSlug)
    : await supabase.from("products").insert(row);

  if (result.error) {
    console.error("Could not save product.", result.error);
    return { error: "Could not save the product. Check that its slug and SKU are unique." };
  }

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/cart");
  revalidatePath("/checkout");
  revalidatePath("/sitemap.xml");
  revalidatePath(`/products/${originalSlug || row.slug}`);
  revalidatePath(`/products/${row.slug}`);
  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function archiveProductAction(formData: FormData) {
  const supabase = await requireAdmin();
  const slug = z.string().trim().min(1).max(80).safeParse(formData.get("slug"));
  if (!slug.success) throw new Error("Invalid product identifier.");

  const { error } = await supabase
    .from("products")
    .update({ is_active: false, updated_at: new Date().toISOString() })
    .eq("slug", slug.data);
  if (error) throw new Error(`Could not remove product: ${error.message}`);

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/cart");
  revalidatePath("/checkout");
  revalidatePath("/sitemap.xml");
  revalidatePath(`/products/${slug.data}`);
  revalidatePath("/admin/products");
}
