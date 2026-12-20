import { requireAdmin } from "@/lib/supabase/admin";
import type { OrderItemRow, OrderRow } from "@/lib/supabase/database.types";
import { updateOrderStatus } from "./actions";

const statusLabels: Record<OrderRow["status"], string> = {
  awaiting_whatsapp_confirmation: "Awaiting WhatsApp confirmation",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const statuses = Object.keys(statusLabels) as OrderRow["status"][];

export default async function AdminOrdersPage() {
  const supabase = await requireAdmin();
  const { data: orders, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(`Could not load orders: ${error.message}`);
  const orderIds = orders.map((order) => order.id);
  let items: OrderItemRow[] = [];

  if (orderIds.length) {
    const result = await supabase
      .from("order_items")
      .select("*")
      .in("order_id", orderIds);
    if (result.error) throw new Error(`Could not load order items: ${result.error.message}`);
    items = result.data;
  }

  return (
    <section className="admin-section">
      <div className="admin-section-heading">
        <div><p className="eyebrow">FULFILMENT</p><h2>Orders</h2></div>
        <span>{orders.length} total</span>
      </div>
      {!orders.length ? (
        <p className="form-note">No orders have been placed yet.</p>
      ) : (
        <div className="admin-order-list">
          {orders.map((order) => (
            <article className="admin-order-card" key={order.id}>
              <div className="admin-order-heading">
                <div>
                  <p className="eyebrow">{order.order_number}</p>
                  <h3>{order.customer_name}</h3>
                </div>
                <strong>Rs. {order.subtotal_pkr.toLocaleString("en-PK")}</strong>
              </div>
              <p>{order.customer_phone} · {order.city}</p>
              <p>{order.address}</p>
              <ul>
                {items.filter((item) => item.order_id === order.id).map((item) => (
                  <li key={item.id}>{item.product_name} × {item.quantity} — Rs. {(item.unit_price_pkr * item.quantity).toLocaleString("en-PK")}</li>
                ))}
              </ul>
              <p className="form-note">
                Placed {new Intl.DateTimeFormat("en-PK", { dateStyle: "medium", timeStyle: "short" }).format(new Date(order.created_at))}
                {" · Cash on delivery"}
              </p>
              <form action={updateOrderStatus} className="admin-order-status">
                <input type="hidden" name="orderId" value={order.id} />
                <label>Status
                  <select name="status" defaultValue={order.status}>
                    {statuses.map((status) => <option value={status} key={status}>{statusLabels[status]}</option>)}
                  </select>
                </label>
                <button className="button button-outline" type="submit">UPDATE</button>
              </form>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
