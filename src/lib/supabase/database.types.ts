export type ProductRow = {
  id: string;
  slug: string;
  sku: string;
  name: string;
  subtitle: string;
  price_pkr: number;
  compare_at_price_pkr: number;
  image_url: string;
  category: "Everyday" | "Luxury";
  description: string;
  notes: { top: string; heart: string; base: string };
  longevity: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type OrderRow = {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  city: string;
  address: string;
  status:
    | "awaiting_whatsapp_confirmation"
    | "confirmed"
    | "processing"
    | "shipped"
    | "delivered"
    | "cancelled";
  payment_method: "cod";
  subtotal_pkr: number;
  created_at: string;
  updated_at: string;
};

export type OrderItemRow = {
  id: string;
  order_id: string;
  product_slug: string;
  product_name: string;
  quantity: number;
  unit_price_pkr: number;
};

export type Database = {
  public: {
    Tables: {
      products: {
        Row: ProductRow;
        Insert: Omit<ProductRow, "id" | "created_at" | "updated_at"> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["products"]["Insert"]>;
        Relationships: [];
      };
      admin_users: {
        Row: { user_id: string; created_at: string };
        Insert: { user_id: string; created_at?: string };
        Update: never;
        Relationships: [];
      };
      orders: {
        Row: OrderRow;
        Insert: never;
        Update: Partial<Pick<OrderRow, "status" | "updated_at">>;
        Relationships: [];
      };
      order_items: {
        Row: OrderItemRow;
        Insert: never;
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: { Args: Record<string, never>; Returns: boolean };
      place_cod_order: {
        Args: {
          p_customer_name: string;
          p_customer_phone: string;
          p_city: string;
          p_address: string;
          p_items: { productId: string; quantity: number }[];
        };
        Returns: { order_number: string; subtotal_pkr: number }[];
      };
      lookup_cod_order: {
        Args: { p_order_number: string; p_customer_phone: string };
        Returns: {
          order_number: string;
          status: OrderRow["status"];
          subtotal_pkr: number;
          created_at: string;
        }[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
