"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, CreditCard, Smartphone, Banknote, CalendarClock } from "lucide-react";
import { api } from "@/lib/api";
import type { Order, PaymentMethod } from "@/lib/types";
import { useCart } from "@/components/CartContext";

const PAYMENT_OPTIONS: { value: PaymentMethod; label: string; desc: string; icon: typeof CreditCard }[] = [
  { value: "UPI", label: "UPI (Simulated)", desc: "Instant demo confirmation via UPI ID", icon: Smartphone },
  { value: "CARD", label: "Credit / Debit Card (Simulated)", desc: "Test card flow — no real charge", icon: CreditCard },
  { value: "EMI", label: "No-Cost EMI (Simulated)", desc: "3/6 month demo installment plan", icon: CalendarClock },
  { value: "COD", label: "Cash on Delivery", desc: "Pay upon delivery (marked Pending)", icon: Banknote },
];

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("UPI");
  const [fullName, setFullName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-emerald-200 bg-white p-10 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
        <h1 className="mt-4 text-2xl font-semibold">Order Confirmed!</h1>
        <p className="mt-2 text-sm text-neutral-600">
          Order <span className="font-semibold text-neutral-900">{placedOrder.order_code}</span> placed via{" "}
          <span className="font-medium">{placedOrder.payment_method}</span> ({placedOrder.payment_status}).
        </p>
        <p className="mt-1 text-lg font-semibold">Total: ₹{Number(placedOrder.total_amount).toFixed(2)}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/orders" className="rounded-full bg-neutral-900 px-6 py-2.5 text-sm font-medium text-white">
            View Orders
          </Link>
          <Link href="/products" className="rounded-full border border-neutral-300 px-6 py-2.5 text-sm font-medium">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-neutral-200 bg-white p-14 text-center">
        <h1 className="text-xl font-semibold">Nothing to check out</h1>
        <Link href="/products" className="mt-4 inline-block rounded-full bg-neutral-900 px-6 py-2.5 text-sm text-white">
          Browse Products
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api.createOrder({
        items: items.map((i) => ({ product_id: i.product.id, quantity: i.quantity })),
        payment_method: paymentMethod,
        shipping_address: { fullName, address, city, state: stateName, postalCode },
      });
      setPlacedOrder(res.order);
      clearCart();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Checkout</h1>
          <p className="mt-1 text-sm text-neutral-500">Demo mode — test payments only, no real money is charged.</p>
        </div>

        <div className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-6">
          <h2 className="font-semibold">Shipping Details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <input required placeholder="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} className="rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm sm:col-span-2" />
            <input required placeholder="Street Address" value={address} onChange={(e) => setAddress(e.target.value)} className="rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm sm:col-span-2" />
            <input required placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} className="rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm" />
            <input required placeholder="State" value={stateName} onChange={(e) => setStateName(e.target.value)} className="rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm" />
            <input required placeholder="Postal Code" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} className="rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm" />
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border border-neutral-200 bg-white p-6">
          <h2 className="font-semibold">Payment Method (Simulated)</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {PAYMENT_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const selected = paymentMethod === opt.value;
              return (
                <button
                  type="button"
                  key={opt.value}
                  onClick={() => setPaymentMethod(opt.value)}
                  className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                    selected ? "border-neutral-900 bg-neutral-50" : "border-neutral-200 hover:border-neutral-400"
                  }`}
                >
                  <Icon className="mt-0.5 h-5 w-5 text-neutral-800" />
                  <div>
                    <p className="text-sm font-medium">{opt.label}</p>
                    <p className="text-xs text-neutral-500">{opt.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="h-fit space-y-4 rounded-2xl border border-neutral-200 bg-white p-6">
        <h2 className="text-lg font-semibold">Summary</h2>
        <ul className="space-y-2 text-sm text-neutral-600">
          {items.map(({ product, quantity }) => (
            <li key={product.id} className="flex justify-between">
              <span>{product.name} × {quantity}</span>
              <span>₹{(Number(product.price) * quantity).toFixed(2)}</span>
            </li>
          ))}
        </ul>
        <div className="flex justify-between border-t border-neutral-200 pt-3 text-base font-semibold">
          <span>Total</span>
          <span>₹{subtotal.toFixed(2)}</span>
        </div>
        {error && <p className="rounded-xl bg-red-50 p-3 text-xs text-red-700">{error}</p>}
        <button
          disabled={loading}
          type="submit"
          className="w-full rounded-full bg-neutral-900 py-3 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
        >
          {loading ? "Placing order..." : `Place Demo Order (${paymentMethod})`}
        </button>
      </div>
    </form>
  );
}

