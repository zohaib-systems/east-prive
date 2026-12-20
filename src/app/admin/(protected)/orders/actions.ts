"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/supabase/admin";

const orderStatusSchema = z.enum([
  "awaiting_whatsapp_confirmation",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
]);

export async function updateOrderStatus(formData: FormData) {
  const supabase = await requireAdmin();
  const orderId = z.string().uuid().safeParse(formData.get("orderId"));
  const status = orderStatusSchema.safeParse(formData.get("status"));
  if (!orderId.success || !status.success) throw new Error("Invalid order update.");

  const { error } = await supabase
    .from("orders")
    .update({ status: status.data, updated_at: new Date().toISOString() })
    .eq("id", orderId.data);
  if (error) throw new Error(`Could not update order status: ${error.message}`);

  revalidatePath("/admin/orders");
}
