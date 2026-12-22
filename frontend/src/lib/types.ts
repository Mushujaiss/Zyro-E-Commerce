export interface Product {
  id: string;
  product_code?: string | null;
  name: string;
  category: string;
  sub_category?: string | null;
  description?: string;
  price: number;
  stock: number;
  image_url?: string | null;
  is_active?: boolean;
  created_at?: string;
}

export interface OrderDetail {
  id: string;
  order_id: string;
  product_id?: string | null;
  quantity: number;
  unit_price: number;
  profit?: number;
  line_total?: number;
  products?: {
    name?: string;
    category?: string;
    image_url?: string | null;
  } | null;
}

export type PaymentMethod = "COD" | "UPI" | "CARD" | "EMI";

export interface Order {
  id: string;
  order_code: string;
  customer_id?: string | null;
  order_date: string;
  status: string;
  payment_method: PaymentMethod;
  payment_status: string;
  total_amount: number;
  shipping_addr?: {
    fullName?: string;
    address?: string;
    city?: string;
    state?: string;
    postalCode?: string;
  };
  customers?: {
    full_name?: string;
    email?: string;
    city?: string;
  } | null;
  order_details?: OrderDetail[];
}

export interface UserProfile {
  id: string;
  auth_user_id?: string;
  email?: string;
  role: "customer" | "admin";
  full_name?: string;
}

export interface AnalyticsSummary {
  total_revenue: number;
  total_orders: number;
  total_customers: number;
  total_products: number;
  orders_by_payment: Record<string, number>;
}
