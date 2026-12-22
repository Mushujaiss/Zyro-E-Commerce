"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Order } from "@/lib/types";

const STATUS_BADGE: Record<string, string> = {
  Delivered: "bg-success-container text-on-success-container",
  Shipped: "bg-warning-container text-on-warning-container",
  Confirmed: "bg-warning-container text-on-warning-container",
  Pending: "bg-surface-container text-on-surface-variant",
  Cancelled: "bg-red-100 text-red-800",
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<"All" | "Shipped" | "Delivered" | "Cancelled">("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getOrders()
      .then((res) => setOrders(res.orders))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-12 text-center text-sm text-on-surface-variant">Loading your orders...</div>;
  }

  if (error) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-outline-variant bg-surface-container-lowest p-8 text-center shadow-sm">
        <h1 className="font-headline text-xl font-bold text-on-surface">Sign in required</h1>
        <p className="mt-2 text-sm text-on-surface-variant">{error}</p>
        <Link href="/login" className="mt-5 inline-block rounded-full bg-primary text-on-primary px-6 py-2.5 text-sm font-semibold">
          Sign In
        </Link>
      </div>
    );
  }

  const filtered =
    filter === "All"
      ? orders
      : orders.filter((o) =>
          filter === "Shipped" ? o.status === "Shipped" || o.status === "Confirmed" : o.status === filter
        );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-3xl font-bold text-on-surface">Order History</h1>
          <p className="text-sm text-on-surface-variant">
            Track shipments, review payment modes, and reorder past purchases.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["All", "Shipped", "Delivered", "Cancelled"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                filter === tab
                  ? "bg-primary text-on-primary"
                  : "bg-surface-container-low border border-outline-variant text-on-surface hover:border-primary"
              }`}
            >
              {tab === "All" ? `All (${orders.length})` : tab === "Shipped" ? "In Transit" : tab}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-outline-variant bg-surface-container-lowest p-12 text-center text-on-surface-variant">
          No orders found.{" "}
          <Link href="/products" className="font-semibold text-primary hover:underline">
            Start shopping
          </Link>
        </div>
      ) : (
        <div className="w-full overflow-x-auto rounded-lg bg-surface-container-lowest border border-outline-variant shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th className="px-4 py-3 text-xs font-semibold text-on-surface-variant">Order ID</th>
                <th className="px-4 py-3 text-xs font-semibold text-on-surface-variant">Date</th>
                <th className="px-4 py-3 text-xs font-semibold text-on-surface-variant">Items</th>
                <th className="px-4 py-3 text-xs font-semibold text-on-surface-variant">Payment</th>
                <th className="px-4 py-3 text-xs font-semibold text-on-surface-variant">Status</th>
                <th className="px-4 py-3 text-xs font-semibold text-on-surface-variant text-right">Total</th>
                <th className="px-4 py-3 text-xs font-semibold text-on-surface-variant text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filtered.map((order) => {
                const badgeClass = STATUS_BADGE[order.status] || "bg-surface-container text-on-surface-variant";
                const itemCount = order.order_details?.length || 0;
                const firstItem = order.order_details?.[0]?.products?.name || "Zyro order";
                return (
                  <tr key={order.id} className="hover:bg-surface-container-low transition-colors">
                    <td className="px-4 py-3 font-mono text-sm font-semibold text-on-surface tabular-nums">
                      #{order.order_code}
                    </td>
                    <td className="px-4 py-3 text-sm text-on-surface-variant">
                      {new Date(order.order_date).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-3 text-sm text-on-surface">
                      {firstItem}
                      {itemCount > 1 ? ` +${itemCount - 1}` : ""}
                    </td>
                    <td className="px-4 py-3 text-sm text-on-surface-variant">{order.payment_method}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${badgeClass}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-sm font-semibold text-on-surface text-right tabular-nums">
                      ₹{Number(order.total_amount).toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link href="/products" className="text-xs font-semibold text-primary hover:underline">
                        Reorder
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
