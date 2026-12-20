"use client";

import { useActionState, useState, type ChangeEvent } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Product } from "@/lib/products";
import {
  saveProductAction,
  type ProductFormState,
} from "./actions";

const initialProductFormState: ProductFormState = { error: "" };

export default function ProductForm({ product }: { product?: Product }) {
  const [state, formAction, pending] = useActionState(saveProductAction, initialProductFormState);
  const [imageUrl, setImageUrl] = useState(product?.image ?? "");
  const [uploadError, setUploadError] = useState("");
  const [uploading, setUploading] = useState(false);

  async function uploadImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadError("");

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setUploadError("Choose a JPG, PNG or WebP image up to 5 MB.");
      event.target.value = "";
      return;
    }

    setUploading(true);
    const client = createSupabaseBrowserClient();
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const path = `${crypto.randomUUID()}-${safeName}`;
    const { error } = await client.storage
      .from("product-images")
      .upload(path, file, { contentType: file.type, upsert: false });

    if (error) {
      console.error("Could not upload product image.", error);
      setUploadError("Image upload failed. Check your admin access and try again.");
      setUploading(false);
      return;
    }

    setImageUrl(client.storage.from("product-images").getPublicUrl(path).data.publicUrl);
    setUploading(false);
  }

  return (
    <form className="checkout-form admin-product-form" action={formAction}>
      <input type="hidden" name="originalSlug" value={product?.id ?? ""} />
      <label>Product name<input name="name" defaultValue={product?.name} required maxLength={100} /></label>
      <div className="form-grid">
        <label>URL slug<input name="slug" defaultValue={product?.id} required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={80} /></label>
        <label>SKU<input name="sku" defaultValue={product?.sku} required maxLength={40} /></label>
        <label>Price (PKR)<input name="price" type="number" defaultValue={product?.price} min={1} required /></label>
        <label>Compare-at price (PKR)<input name="compareAtPrice" type="number" defaultValue={product?.compareAtPrice} min={1} required /></label>
      </div>
      <label>Short tagline<input name="subtitle" defaultValue={product?.subtitle} required maxLength={180} /></label>
      <label>Category
        <select name="category" defaultValue={product?.category ?? "Everyday"}>
          <option value="Everyday">Everyday</option>
          <option value="Luxury">Luxury</option>
        </select>
      </label>
      <label>Description<textarea name="description" defaultValue={product?.description} required rows={4} maxLength={3000} /></label>
      <div className="form-grid">
        <label>Top notes<input name="top" defaultValue={product?.notes.top} required maxLength={300} /></label>
        <label>Heart notes<input name="heart" defaultValue={product?.notes.heart} required maxLength={300} /></label>
        <label>Base notes<input name="base" defaultValue={product?.notes.base} required maxLength={300} /></label>
        <label>Longevity<input name="longevity" defaultValue={product?.longevity} required maxLength={80} /></label>
      </div>
      <label>Display order<input name="sortOrder" type="number" defaultValue={product ? 0 : 10} min={0} max={10000} required /></label>
      <label>Product image
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadImage} />
      </label>
      <input type="hidden" name="imageUrl" value={imageUrl} />
      {imageUrl && <p className="form-note">Current image: {imageUrl}</p>}
      {uploading && <p className="form-note" role="status">Uploading image…</p>}
      {uploadError && <p className="form-error" role="alert">{uploadError}</p>}
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      <button className="button button-dark" type="submit" disabled={pending || uploading || !imageUrl}>
        {pending ? "SAVING…" : product ? "SAVE PRODUCT" : "ADD PRODUCT"}
      </button>
    </form>
  );
}
