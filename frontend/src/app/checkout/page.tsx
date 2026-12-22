"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Lock } from "lucide-react";
import { api } from "@/lib/api";
import type { Order, PaymentMethod } from "@/lib/types";
import { useCart } from "@/components/CartContext";

const PAYMENT_OPTIONS: {
  value: PaymentMethod;
  label: string;
  desc: string;
  badge?: string;
}[] = [
  { value: "UPI", label: "UPI Instant Pay", desc: "Google Pay, PhonePe, BHIM, Paytm (simulated)", badge: "Instant" },
  { value: "CARD", label: "Credit / Debit Card", desc: "Visa, Mastercard, RuPay (simulated)" },
  { value: "EMI", label: "No-Cost EMI", desc: "3/6/12 month installment plan (simulated)" },
  { value: "COD", label: "Cash on Delivery (COD)", desc: "Pay via cash or UPI QR at doorstep" },
];

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("UPI");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Bangalore");
  const [postalCode, setPostalCode] = useState("");
  const [upiId, setUpiId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-lg rounded-xl border border-outline-variant bg-surface-container-lowest p-10 text-center shadow-sm">
        <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
        <h1 className="mt-4 font-headline text-2xl font-bold text-on-surface">Order Confirmed!</h1>
        <p className="mt-2 text-sm text-on-surface-variant">
          Order <span className="font-mono font-semibold text-on-surface">{placedOrder.order_code}</span> placed via{" "}
          <span className="font-semibold text-on-surface">{placedOrder.payment_method}</span> ({placedOrder.payment_status}).
        </p>
        <p className="mt-2 font-mono text-xl font-semibold text-on-surface">
          Total: ₹{Number(placedOrder.total_amount).toLocaleString("en-IN")}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/orders" className="rounded-full bg-primary text-on-primary px-6 py-2.5 text-sm font-semibold hover:bg-primary-container">
            View Orders
          </Link>
          <Link href="/products" className="rounded-full border border-outline-variant px-6 py-2.5 text-sm font-semibold text-on-surface hover:bg-surface-container-low">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-14 text-center">
        <h1 className="font-headline text-xl font-bold text-on-surface">Nothing to check out</h1>
        <Link href="/products" className="mt-4 inline-block rounded-full bg-primary text-on-primary px-6 py-2.5 text-sm font-semibold">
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
        shipping_address: { fullName, phone, address, city, postalCode },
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
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center justify-between border-b border-outline-variant pb-4">
        <div>
          <h1 className="font-headline text-3xl font-bold text-on-surface">Zyro Checkout</h1>
          <p className="text-sm text-on-surface-variant">Demo mode — test payments only, no real money is charged.</p>
        </div>
        <div className="flex items-center gap-1.5 text-success text-xs font-semibold">
          <Lock className="h-4 w-4" />
          <span className="hidden sm:inline">Secure Checkout</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Step 1: Delivery Address */}
          <section className="rounded-lg bg-surface-container-lowest border border-outline-variant p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-xl font-semibold text-on-surface">1. Delivery Address</h2>
              <span className="text-xs font-semibold text-primary">Pan-India Express</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-on-surface">Full name</span>
                <input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Aarav Mehta" className="w-full rounded-md bg-surface-container-lowest border border-outline-variant px-3.5 py-2 text-sm text-on-surface focus:border-primary outline-none" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-on-surface">Mobile number</span>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98450 21490" className="w-full rounded-md bg-surface-container-lowest border border-outline-variant px-3.5 py-2 text-sm text-on-surface focus:border-primary outline-none" />
              </label>
              <label className="sm:col-span-2 flex flex-col gap-1">
                <span className="text-xs font-semibold text-on-surface">Street address</span>
                <input required value={address} onChange={(e) => setAddress(e.target.value)} placeholder="42, 12th Main Road, Indiranagar" className="w-full rounded-md bg-surface-container-lowest border border-outline-variant px-3.5 py-2 text-sm text-on-surface focus:border-primary outline-none" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-on-surface">City</span>
                <select value={city} onChange={(e) => setCity(e.target.value)} className="w-full rounded-md bg-surface-container-lowest border border-outline-variant px-3.5 py-2 text-sm text-on-surface focus:border-primary outline-none">
                  <option>Bangalore</option>
                  <option>Mumbai</option>
                  <option>Ahmedabad</option>
                  <option>Chennai</option>
                  <option>New Delhi</option>
                  <option>Pune</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-on-surface">PIN code</span>
                <input required value={postalCode} onChange={(e) => setPostalCode(e.target.value)} placeholder="560038" className="w-full rounded-md bg-surface-container-lowest border border-outline-variant px-3.5 py-2 font-mono text-sm text-on-surface focus:border-primary outline-none" />
              </label>
            </div>
          </section>

          {/* Step 2: Payment Mode */}
          <section className="rounded-lg bg-surface-container-lowest border border-outline-variant p-6 space-y-4">
            <h2 className="font-headline text-xl font-semibold text-on-surface">2. Payment Mode</h2>
            <div className="flex flex-col gap-2.5">
              {PAYMENT_OPTIONS.map((opt) => {
                const selected = paymentMethod === opt.value;
                return (
                  <label
                    key={opt.value}
                    className={`flex items-center justify-between gap-4 rounded-md p-4 cursor-pointer transition-colors ${
                      selected
                        ? "border-2 border-primary bg-surface-container-low"
                        : "border border-outline-variant hover:bg-surface-container-low"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="payment_mode"
                        checked={selected}
                        onChange={() => setPaymentMethod(opt.value)}
                        className="text-primary focus:ring-primary"
                      />
                      <div>
                        <p className="text-sm font-semibold text-on-surface">{opt.label}</p>
                        <p className="text-xs text-on-surface-variant">{opt.desc}</p>
                      </div>
                    </div>
                    {opt.badge && <span className="text-xs font-semibold text-success">{opt.badge}</span>}
                  </label>
                );
              })}
            </div>

            {paymentMethod === "UPI" && (
              <label className="flex flex-col gap-1 pt-1">
                <span className="text-xs font-semibold text-on-surface">UPI ID (optional demo)</span>
                <input
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="aarav.mehta@okicici"
                  className="w-full rounded-md bg-surface-container-lowest border border-outline-variant px-3.5 py-2 text-sm text-on-surface focus:border-primary outline-none"
                />
              </label>
            )}
          </section>
        </div>

        {/* Summary Sidebar */}
        <aside className="lg:col-span-5 rounded-lg bg-surface-container-lowest border border-outline-variant p-6 shadow-sm flex flex-col gap-4">
          <h2 className="font-headline text-xl font-semibold text-on-surface">Order Summary</h2>
          <div className="flex flex-col gap-3">
            {items.map(({ product, quantity }) => (
              <div key={product.id} className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-on-surface">{product.name}</p>
                  <p className="text-xs text-on-surface-variant">Qty {quantity}</p>
                </div>
                <span className="font-mono text-sm font-semibold tabular-nums">
                  ₹{(Number(product.price) * quantity).toLocaleString("en-IN")}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-b border-outline-variant py-3 flex flex-col gap-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Subtotal</span>
              <span className="font-mono tabular-nums">₹{subtotal.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Delivery</span>
              <span className="font-semibold text-success">Free</span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="font-headline text-base font-semibold">Total Payable</span>
            <span className="font-mono text-xl font-semibold tabular-nums">₹{subtotal.toLocaleString("en-IN")}</span>
          </div>

          {error && <p className="rounded-md bg-red-50 p-3 text-xs text-red-700">{error}</p>}

          <button
            disabled={loading}
            type="submit"
            className="w-full rounded-full bg-primary text-on-primary py-3 text-sm font-semibold hover:bg-primary-container transition-colors disabled:opacity-50"
          >
            {loading ? "Processing..." : `Pay ₹${subtotal.toLocaleString("en-IN")} (${paymentMethod})`}
          </button>

          <p className="text-xs text-on-surface-variant text-center">
            Estimated delivery in 2–4 business days across India
          </p>
        </aside>
      </div>
    </form>
  );
}
