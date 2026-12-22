"use client";

import Link from "next/link";
import { Trash2, ArrowRight } from "lucide-react";
import { useCart } from "@/components/CartContext";

export default function CartPage() {
  const { items, subtotal, updateQty, removeItem } = useCart();

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-neutral-200 bg-white p-14 text-center">
        <h1 className="text-2xl font-semibold">Your cart is empty</h1>
        <p className="mt-2 text-sm text-neutral-500">Add a few essentials from the catalog to get started.</p>
        <Link
          href="/products"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-neutral-900 px-6 py-2.5 text-sm font-medium text-white"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        <h1 className="text-3xl font-semibold tracking-tight">Shopping Cart</h1>
        {items.map(({ product, quantity }) => (
          <div
            key={product.id}
            className="flex items-center justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-4"
          >
            <div>
              <p className="text-xs text-neutral-500">{product.category}</p>
              <Link href={`/products/${product.id}`} className="font-medium hover:underline">
                {product.name}
              </Link>
              <p className="mt-1 text-sm text-neutral-600">₹{Number(product.price).toFixed(2)} each</p>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => updateQty(product.id, Number(e.target.value))}
                className="w-16 rounded-lg border border-neutral-300 px-2 py-1 text-center text-sm"
              />
              <span className="w-24 text-right font-medium">
                ₹{(Number(product.price) * quantity).toFixed(2)}
              </span>
              <button
                onClick={() => removeItem(product.id)}
                className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-red-600"
                aria-label="Remove item"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="h-fit rounded-2xl border border-neutral-200 bg-white p-6">
        <h2 className="text-lg font-semibold">Order Summary</h2>
        <div className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between text-neutral-600">
            <span>Subtotal</span>
            <span>₹{subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-neutral-600">
            <span>Shipping</span>
            <span className="text-emerald-600">Free</span>
          </div>
          <div className="flex justify-between border-t border-neutral-200 pt-3 text-base font-semibold">
            <span>Total</span>
            <span>₹{subtotal.toFixed(2)}</span>
          </div>
        </div>
        <Link
          href="/checkout"
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-neutral-900 py-3 text-sm font-medium text-white hover:bg-neutral-800"
        >
          Proceed to Checkout <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

