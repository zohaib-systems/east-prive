"use server";

import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabasePublicClient } from "@/lib/supabase/public";

const checkoutSchema = z.object({
  name: z.string().trim().min(1).max(100),
  phone: z.string().trim().regex(/^[0-9+()\-\s]{7,20}$/),
  city: z.string().trim().min(1).max(80),
  address: z.string().trim().min(1).max(300),
  items: z.array(z.object({
    productId: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    quantity: z.number().int().min(1).max(10),
  })).min(1).max(20),
});

export async function createCodOrder(input: unknown) {
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: "Check your delivery details and try again." };
  }
  if (!isSupabaseConfigured()) {
    return { ok: false as const, error: "Online order saving is not configured yet." };
  }

  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase.rpc("place_cod_order", {
    p_customer_name: parsed.data.name,
    p_customer_phone: parsed.data.phone,
    p_city: parsed.data.city,
    p_address: parsed.data.address,
    p_items: parsed.data.items,
  });
  if (error) {
    console.error("Could not save COD order.", error);
    return {
      ok: false as const,
      error: error.message.includes("no longer available")
        ? "A product in your bag is no longer available. Refresh your bag and try again."
        : "We could not save your order. Please try again or contact us on WhatsApp.",
    };
  }

  const order = data[0];
  if (!order) throw new Error("The order service returned no order reference.");
  return {
    ok: true as const,
    orderId: order.order_number,
    total: order.subtotal_pkr,
  };
}

const lookupSchema = z.object({
  orderId: z.string().trim().min(1).max(32),
  phone: z.string().trim().regex(/^[0-9+()\-\s]{7,20}$/),
});

export async function lookupCodOrder(input: unknown) {
  const parsed = lookupSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: "Enter the order reference and phone number used at checkout." };
  }
  if (!isSupabaseConfigured()) {
    return { ok: false as const, error: "Shared order tracking is not configured yet." };
  }

  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase.rpc("lookup_cod_order", {
    p_order_number: parsed.data.orderId,
    p_customer_phone: parsed.data.phone,
  });
  if (error) {
    console.error("Could not look up COD order.", error);
    return { ok: false as const, error: "We could not look up your order. Please try again." };
  }

  const order = data[0];
  if (!order) return { ok: false as const, error: "No order matches those details." };
  return { ok: true as const, order };
}
