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
  const [newProd, setNewProd] = useState({ name: "", category: "Electronics", price: "", stock: "25", description: "" });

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
    setNewProd({ name: "", category: "Electronics", price: "", stock: "25", description: "" });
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
    return <div className="py-12 text-center text-sm text-on-surface-variant">Checking admin access...</div>;
  }

  if (!authorized) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-outline-variant bg-surface-container-lowest p-8 text-center shadow-sm">
        <h1 className="font-headline text-xl font-bold text-on-surface">Admin Access Required</h1>
        <p className="mt-2 text-sm text-on-surface-variant">{error}</p>
        <Link href="/login" className="mt-5 inline-block rounded-full bg-primary text-on-primary px-6 py-2.5 text-sm font-semibold">
          Sign In
        </Link>
      </div>
    );
  }

  const totalOrders = summary?.total_orders || 0;
  const avgOrder = totalOrders > 0 ? (summary?.total_revenue || 0) / totalOrders : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-3xl font-bold text-on-surface">Sales Performance Dashboard</h1>
          <p className="text-sm text-on-surface-variant">
            Revenue, order analytics, product catalog, and Power BI reporting for Zyro.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["analytics", "products", "orders"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition-colors ${
                tab === t
                  ? "bg-primary text-on-primary"
                  : "bg-surface-container-low border border-outline-variant text-on-surface hover:border-primary"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      {summary && (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <article className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 shadow-sm flex flex-col justify-between gap-1">
            <span className="text-xs font-semibold text-on-surface-variant">Total Revenue</span>
            <span className="font-mono text-xl font-semibold text-on-surface tabular-nums">
              ₹{summary.total_revenue.toLocaleString("en-IN")}
            </span>
            <span className="text-xs font-semibold text-success">Live from orders</span>
          </article>

          <article className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 shadow-sm flex flex-col justify-between gap-1">
            <span className="text-xs font-semibold text-on-surface-variant">Total Orders</span>
            <span className="font-mono text-xl font-semibold text-on-surface tabular-nums">{summary.total_orders}</span>
            <span className="text-xs text-on-surface-variant">Avg ₹{Math.round(avgOrder).toLocaleString("en-IN")}</span>
          </article>

          <article className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 shadow-sm flex flex-col justify-between gap-1">
            <span className="text-xs font-semibold text-on-surface-variant">Customers</span>
            <span className="font-mono text-xl font-semibold text-on-surface tabular-nums">{summary.total_customers}</span>
            <span className="text-xs text-on-surface-variant">Registered profiles</span>
          </article>

          <article className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 shadow-sm flex flex-col justify-between gap-1">
            <span className="text-xs font-semibold text-on-surface-variant">Products</span>
            <span className="font-mono text-xl font-semibold text-on-surface tabular-nums">{summary.total_products}</span>
            <span className="text-xs text-on-surface-variant">Active catalog</span>
          </article>

          <article className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 shadow-sm flex flex-col justify-between gap-1">
            <span className="text-xs font-semibold text-on-surface-variant">Est. Profit Margin</span>
            <span className="font-mono text-xl font-semibold text-primary tabular-nums">15.6%</span>
            <span className="text-xs font-semibold text-secondary">Target: 15.0%</span>
          </article>
        </section>
      )}

      {/* Analytics Tab */}
      {tab === "analytics" && (
        <div className="space-y-6">
          {summary && (
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <article className="lg:col-span-5 rounded-lg bg-surface-container-lowest border border-outline-variant p-6 shadow-sm space-y-4">
                <div>
                  <h2 className="font-headline text-lg font-semibold text-on-surface">Orders by Payment Mode</h2>
                  <p className="text-xs text-on-surface-variant">Distribution across COD, UPI, Card, and EMI</p>
                </div>
                <div className="flex flex-col gap-2.5 text-sm">
                  {Object.entries(summary.orders_by_payment).map(([mode, count]) => {
                    const pct = totalOrders > 0 ? (count / totalOrders) * 100 : 0;
                    return (
                      <div key={mode} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold">
                          <span>{mode}</span>
                          <span className="font-mono tabular-nums">{count} ({pct.toFixed(0)}%)</span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-surface-container-low overflow-hidden">
                          <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>

              <article className="lg:col-span-7 flex min-h-[300px] flex-col items-center justify-center rounded-lg border-2 border-dashed border-outline-variant bg-surface-container-lowest p-8 text-center">
                <BarChart3 className="h-10 w-10 text-primary" />
                <h2 className="mt-3 font-headline text-lg font-semibold text-on-surface">
                  Embedded Power BI Report Placeholder
                </h2>
                <p className="mt-1.5 max-w-md text-xs text-on-surface-variant">
                  Paste your published Power BI{" "}
                  <code className="rounded bg-surface-container px-1.5 py-0.5">&lt;iframe&gt;</code> embed URL here
                  to display your interactive sales report.
                </p>
              </article>
            </section>
          )}

          {/* Orders Across India (City Breakdown) */}
          <article className="rounded-lg bg-surface-container-lowest border border-outline-variant p-6 shadow-sm space-y-4">
            <div>
              <h2 className="font-headline text-lg font-semibold text-on-surface">Orders Across India (by City)</h2>
              <p className="text-xs text-on-surface-variant">Live regional order record from all customers nationwide</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {Object.entries(
                orders.reduce<Record<string, { count: number; revenue: number }>>((acc, o) => {
                  const city = o.shipping_addr?.city || o.customers?.city || "Other";
                  if (!acc[city]) acc[city] = { count: 0, revenue: 0 };
                  acc[city].count += 1;
                  acc[city].revenue += Number(o.total_amount || 0);
                  return acc;
                }, {})
              )
                .sort((a, b) => b[1].revenue - a[1].revenue)
                .map(([city, stats]) => (
                  <div key={city} className="rounded-md bg-surface-container-low border border-outline-variant p-3.5">
                    <p className="font-headline text-sm font-semibold text-on-surface">{city}</p>
                    <p className="font-mono text-base font-semibold text-primary tabular-nums">
                      ₹{stats.revenue.toLocaleString("en-IN")}
                    </p>
                    <p className="text-xs text-on-surface-variant">{stats.count} {stats.count === 1 ? "order" : "orders"}</p>
                  </div>
                ))}
            </div>
          </article>
        </div>
      )}

      {/* Products CRUD Tab */}
      {tab === "products" && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateProduct}
            className="grid gap-3 rounded-lg border border-outline-variant bg-surface-container-lowest p-5 sm:grid-cols-5"
          >
            <input
              required
              placeholder="Product name"
              value={newProd.name}
              onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
              className="rounded-md border border-outline-variant px-3 py-2 text-sm sm:col-span-2 focus:border-primary outline-none"
            />
            <input
              required
              placeholder="Category"
              value={newProd.category}
              onChange={(e) => setNewProd({ ...newProd, category: e.target.value })}
              className="rounded-md border border-outline-variant px-3 py-2 text-sm focus:border-primary outline-none"
            />
            <input
              required
              type="number"
              step="0.01"
              placeholder="Price (₹)"
              value={newProd.price}
              onChange={(e) => setNewProd({ ...newProd, price: e.target.value })}
              className="rounded-md border border-outline-variant px-3 py-2 text-sm focus:border-primary outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary text-on-primary px-4 py-2 text-sm font-semibold hover:bg-primary-container"
            >
              <Plus className="h-4 w-4" /> Add Product
            </button>
          </form>

          <div className="overflow-x-auto rounded-lg border border-outline-variant bg-surface-container-lowest shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-outline-variant bg-surface-container-low text-xs font-semibold text-on-surface-variant">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-surface-container-low">
                    <td className="px-4 py-3 font-semibold text-on-surface">{p.name}</td>
                    <td className="px-4 py-3 text-on-surface-variant">{p.category}</td>
                    <td className="px-4 py-3 font-mono tabular-nums">₹{Number(p.price).toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3 font-mono tabular-nums">{p.stock}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDeleteProduct(p.id)}
                        className="rounded-lg p-1.5 text-on-surface-variant hover:bg-red-50 hover:text-error"
                      >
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

      {/* Orders Tab */}
      {tab === "orders" && (
        <div className="overflow-x-auto rounded-lg border border-outline-variant bg-surface-container-lowest shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-outline-variant bg-surface-container-low text-xs font-semibold text-on-surface-variant">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-surface-container-low">
                  <td className="px-4 py-3 font-mono font-semibold text-on-surface">#{o.order_code}</td>
                  <td className="px-4 py-3 text-on-surface-variant">{o.customers?.full_name || o.customers?.email || "—"}</td>
                  <td className="px-4 py-3">{o.payment_method}</td>
                  <td className="px-4 py-3 font-mono tabular-nums">₹{Number(o.total_amount).toLocaleString("en-IN")}</td>
                  <td className="px-4 py-3">
                    <select
                      value={o.status}
                      onChange={(e) => handleStatusChange(o.id, e.target.value)}
                      className="rounded-full border border-outline-variant bg-surface-container-lowest px-3 py-1 text-xs font-semibold focus:border-primary outline-none"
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
