"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BarChart3, Plus, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import type { AnalyticsSummary, Order, Product } from "@/lib/types";

const ORDER_STATUSES = ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"];

export default function AdminPage() {
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [tab, setTab] = useState<"analytics" | "products" | "orders">("analytics");

  const [newProd, setNewProd] = useState({ name: "", category: "Clothing", price: "", stock: "25", description: "" });

  const loadAll = async () => {
    try {
      const me = await api.getMe();
      if (me.user.role !== "admin") {
        setAuthorized(false);
        setError("Your account does not have admin privileges. Set role = 'admin' in public.customers.");
        return;
      }
      setAuthorized(true);
      const [sumRes, prodRes, ordRes] = await Promise.all([
        api.getAnalyticsSummary(),
        api.getProducts({ all: true }),
        api.getAdminOrders(),
      ]);
      setSummary(sumRes);
      setProducts(prodRes.products);
      setOrders(ordRes.orders);
    } catch (err: unknown) {
      setAuthorized(false);
      setError(err instanceof Error ? err.message : "Sign in as an admin to access this page.");
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createProduct({
      name: newProd.name,
      category: newProd.category,
      price: Number(newProd.price),
      stock: Number(newProd.stock),
      description: newProd.description,
    });
    setNewProd({ name: "", category: "Clothing", price: "", stock: "25", description: "" });
    loadAll();
  };

  const handleDeleteProduct = async (id: string) => {
    await api.deleteProduct(id);
    loadAll();
  };

  const handleStatusChange = async (orderId: string, status: string) => {
    await api.updateOrderStatus(orderId, status);
    loadAll();
  };

  if (authorized === null) {
    return <div className="py-12 text-center text-sm text-neutral-500">Checking admin access...</div>;
  }

  if (!authorized) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-neutral-200 bg-white p-8 text-center">
        <h1 className="text-xl font-semibold">Admin Access Required</h1>
        <p className="mt-2 text-sm text-neutral-500">{error}</p>
        <Link href="/login" className="mt-5 inline-block rounded-full bg-neutral-900 px-6 py-2.5 text-sm font-medium text-white">
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Admin Dashboard</h1>
          <p className="text-sm text-neutral-500">Manage products, track orders, and embed your Power BI sales report.</p>
        </div>
        <div className="flex gap-2">
          {(["analytics", "products", "orders"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium capitalize ${
                tab === t ? "bg-neutral-900 text-white" : "border border-neutral-200 bg-white text-neutral-700"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {summary && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-neutral-200 bg-white p-5">
            <p className="text-xs text-neutral-500">Total Revenue</p>
            <p className="mt-1 text-2xl font-semibold">₹{summary.total_revenue.toFixed(2)}</p>
          </div>
          <div className="rounded-2xl border border-neutral-200 bg-white p-5">
            <p className="text-xs text-neutral-500">Total Orders</p>
            <p className="mt-1 text-2xl font-semibold">{summary.total_orders}</p>
          </div>
          <div className="rounded-2xl border border-neutral-200 bg-white p-5">
            <p className="text-xs text-neutral-500">Customers</p>
            <p className="mt-1 text-2xl font-semibold">{summary.total_customers}</p>
          </div>
          <div className="rounded-2xl border border-neutral-200 bg-white p-5">
            <p className="text-xs text-neutral-500">Products</p>
            <p className="mt-1 text-2xl font-semibold">{summary.total_products}</p>
          </div>
        </div>
      )}

      {tab === "analytics" && (
        <div className="flex min-h-[380px] flex-col items-center justify-center rounded-3xl border-2 border-dashed border-neutral-300 bg-white p-10 text-center">
          <BarChart3 className="h-12 w-12 text-neutral-400" />
          <h2 className="mt-4 text-xl font-semibold">Embedded Power BI Report Placeholder</h2>
          <p className="mt-2 max-w-md text-sm text-neutral-500">
            Paste your Power BI <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs">&lt;iframe&gt;</code> embed URL
            here once your sales dashboard is published.
          </p>
          {summary && Object.keys(summary.orders_by_payment).length > 0 && (
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {Object.entries(summary.orders_by_payment).map(([mode, count]) => (
                <span key={mode} className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700">
                  {mode}: {count} orders
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "products" && (
        <div className="space-y-6">
          <form onSubmit={handleCreateProduct} className="grid gap-3 rounded-2xl border border-neutral-200 bg-white p-5 sm:grid-cols-5">
            <input required placeholder="Product name" value={newProd.name} onChange={(e) => setNewProd({ ...newProd, name: e.target.value })} className="rounded-xl border border-neutral-300 px-3 py-2 text-sm sm:col-span-2" />
            <input required placeholder="Category" value={newProd.category} onChange={(e) => setNewProd({ ...newProd, category: e.target.value })} className="rounded-xl border border-neutral-300 px-3 py-2 text-sm" />
            <input required type="number" step="0.01" placeholder="Price" value={newProd.price} onChange={(e) => setNewProd({ ...newProd, price: e.target.value })} className="rounded-xl border border-neutral-300 px-3 py-2 text-sm" />
            <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-neutral-900 px-4 py-2 text-sm font-medium text-white">
              <Plus className="h-4 w-4" /> Add Product
            </button>
          </form>

          <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase text-neutral-500">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-medium">{p.name}</td>
                    <td className="px-4 py-3 text-neutral-500">{p.category}</td>
                    <td className="px-4 py-3">₹{Number(p.price).toFixed(2)}</td>
                    <td className="px-4 py-3">{p.stock}</td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => handleDeleteProduct(p.id)} className="rounded-lg p-1.5 text-neutral-400 hover:bg-red-50 hover:text-red-600">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "orders" && (
        <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase text-neutral-500">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="px-4 py-3 font-medium">{o.order_code}</td>
                  <td className="px-4 py-3 text-neutral-600">{o.customers?.full_name || o.customers?.email || "—"}</td>
                  <td className="px-4 py-3">{o.payment_method}</td>
                  <td className="px-4 py-3">₹{Number(o.total_amount).toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <select
                      value={o.status}
                      onChange={(e) => handleStatusChange(o.id, e.target.value)}
                      className="rounded-lg border border-neutral-300 bg-white px-2 py-1 text-xs"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

