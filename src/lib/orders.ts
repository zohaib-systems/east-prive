export type OrderRequest = {
  orderId: string;
  createdAt: string;
  lines: { name: string; quantity: number; price: number }[];
  total: number;
  status: "Awaiting WhatsApp confirmation";
};

const ORDER_STORAGE_KEY = "east-prive-order-requests";

export function readOrderRequests(): OrderRequest[] {
  const saved = window.localStorage.getItem(ORDER_STORAGE_KEY);
  if (!saved) return [];
  try {
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) throw new Error("Saved order data is not an array.");
    return parsed.filter(
      (order): order is OrderRequest =>
        typeof order?.orderId === "string" &&
        typeof order?.createdAt === "string" &&
        Array.isArray(order?.lines) &&
        typeof order?.total === "number" &&
        order?.status === "Awaiting WhatsApp confirmation",
    );
  } catch (error) {
    console.error("Could not restore saved order requests.", error);
    window.localStorage.removeItem(ORDER_STORAGE_KEY);
    return [];
  }
}

export function saveOrderRequest(order: OrderRequest) {
  const existing = readOrderRequests();
  window.localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify([order, ...existing].slice(0, 20)));
}
