"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Order } from "@/lib/types";

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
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
    return <div className="py-12 text-center text-sm text-neutral-500">Loading your orders...</div>;
  }

  if (error) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-neutral-200 bg-white p-8 text-center">
        <h1 className="text-xl font-semibold">Sign in required</h1>
        <p className="mt-2 text-sm text-neutral-500">{error}</p>
        <Link href="/login" className="mt-5 inline-block rounded-full bg-neutral-900 px-6 py-2.5 text-sm font-medium text-white">
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight">Order History</h1>
      {orders.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200 bg-white p-12 text-center text-neutral-500">
          You haven&apos;t placed any orders yet.{" "}
          <Link href="/products" className="font-medium text-neutral-900 underline">Start shopping</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="rounded-2xl border border-neutral-200 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-4">
                <div>
                  <p className="font-semibold">{order.order_code}</p>
                  <p className="text-xs text-neutral-500">
                    {new Date(order.order_date).toLocaleDateString()} • Payment: {order.payment_method} ({order.payment_status})
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-800">
                    {order.status}
                  </span>
                  <span className="text-lg font-semibold">₹{Number(order.total_amount).toFixed(2)}</span>
                </div>
              </div>
              {order.order_details && order.order_details.length > 0 && (
                <ul className="mt-3 space-y-1 text-sm text-neutral-600">
                  {order.order_details.map((d) => (
                    <li key={d.id} className="flex justify-between">
                      <span>
                        {d.products?.name || "Product"} × {d.quantity}
                      </span>
                      <span>₹{(Number(d.unit_price) * d.quantity).toFixed(2)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

