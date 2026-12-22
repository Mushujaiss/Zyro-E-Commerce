import { supabase } from "./supabase";
import type { AnalyticsSummary, Order, PaymentMethod, Product, UserProfile } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

async function getAuthHeader(): Promise<Record<string, string>> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const authHeader = await getAuthHeader();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...authHeader,
      ...(options.headers || {}),
    },
    cache: "no-store",
  });

  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return body as T;
}

export const api = {
  getMe: () => apiFetch<{ user: UserProfile }>("/api/me"),
  getCategories: () => apiFetch<{ categories: string[] }>("/api/categories"),
  getProducts: (params?: { category?: string; q?: string; all?: boolean }) => {
    const qs = new URLSearchParams();
    if (params?.category && params.category !== "All") qs.set("category", params.category);
    if (params?.q) qs.set("q", params.q);
    if (params?.all) qs.set("all", "1");
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return apiFetch<{ products: Product[] }>(`/api/products${suffix}`);
  },
  getProduct: (id: string) => apiFetch<{ product: Product }>(`/api/products/${id}`),
  createProduct: (payload: Partial<Product>) =>
    apiFetch<{ product: Product }>("/api/products", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateProduct: (id: string, payload: Partial<Product>) =>
    apiFetch<{ product: Product }>(`/api/products/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  deleteProduct: (id: string) =>
    apiFetch<{ deleted: string }>(`/api/products/${id}`, { method: "DELETE" }),
  getOrders: () => apiFetch<{ orders: Order[] }>("/api/orders"),
  createOrder: (payload: {
    items: { product_id: string; quantity: number }[];
    shipping_address: Record<string, string>;
    payment_method: PaymentMethod;
  }) =>
    apiFetch<{ order: Order }>("/api/orders", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getAdminOrders: () => apiFetch<{ orders: Order[] }>("/api/admin/orders"),
  updateOrderStatus: (id: string, status: string) =>
    apiFetch<{ order: Order }>(`/api/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  getAnalyticsSummary: () => apiFetch<AnalyticsSummary>("/api/admin/analytics/summary"),
};
