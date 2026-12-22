"use client";

import Link from "next/link";
import { Trash2 } from "lucide-react";
import { useCart } from "@/components/CartContext";

export default function CartPage() {
  const { items, count, subtotal, updateQty, removeItem } = useCart();

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-14 text-center">
        <h1 className="font-headline text-2xl font-bold text-on-surface">Your Shopping Bag is empty</h1>
        <p className="mt-2 text-sm text-on-surface-variant">Add curated essentials from Zyro to get started.</p>
        <Link
          href="/products"
          className="mt-6 inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-7 py-3 text-sm font-semibold hover:bg-primary-container transition-colors"
        >
          Shop Collection
        </Link>
      </div>
    );
  }

  const estimatedGst = Math.round(subtotal * 0.18);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-headline text-3xl font-bold text-on-surface">
          Your Shopping Bag ({count} {count === 1 ? "item" : "items"})
        </h1>
        <p className="text-sm text-on-surface-variant">
          You qualify for complimentary express delivery across India.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 flex flex-col gap-4">
          {items.map(({ product, quantity }) => (
            <article
              key={product.id}
              className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4"
            >
              <div className="w-24 h-24 shrink-0 rounded-md overflow-hidden bg-surface-container-low flex items-center justify-center text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant">
                {product.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                  product.category
                )}
              </div>

              <div className="flex-1 flex flex-col gap-0.5">
                <span className="text-xs font-semibold text-on-surface-variant">
                  {product.category}{product.sub_category ? ` · ${product.sub_category}` : ""}
                </span>
                <Link href={`/products/${product.id}`} className="font-headline text-base font-semibold text-on-surface hover:text-primary">
                  {product.name}
                </Link>
                <span className="text-xs text-on-surface-variant">
                  ₹{Number(product.price).toLocaleString("en-IN")} each
                </span>
              </div>

              <div className="flex items-center gap-4 self-end sm:self-center">
                <div className="inline-flex items-center rounded-full bg-surface-container-low border border-outline-variant px-2 py-0.5 gap-3">
                  <button
                    type="button"
                    onClick={() => updateQty(product.id, quantity - 1)}
                    className="w-6 h-6 rounded-full hover:bg-surface-container font-semibold text-sm"
                  >
                    −
                  </button>
                  <span className="font-mono text-sm tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQty(product.id, quantity + 1)}
                    className="w-6 h-6 rounded-full hover:bg-surface-container font-semibold text-sm"
                  >
                    +
                  </button>
                </div>
                <span className="font-mono text-sm font-semibold text-on-surface tabular-nums w-24 text-right">
                  ₹{(Number(product.price) * quantity).toLocaleString("en-IN")}
                </span>
                <button
                  type="button"
                  onClick={() => removeItem(product.id)}
                  aria-label="Remove item"
                  className="text-on-surface-variant hover:text-error"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>

        <aside className="lg:col-span-4 rounded-lg bg-surface-container-lowest border border-outline-variant p-6 shadow-sm flex flex-col gap-4">
          <h2 className="font-headline text-xl font-semibold text-on-surface">Order Summary</h2>

          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Promo code (e.g. ZYRO10)"
              className="flex-1 rounded-full bg-surface-container-low border border-outline-variant px-4 py-2 text-xs text-on-surface focus:border-primary outline-none"
            />
            <button
              type="button"
              className="rounded-full bg-surface-container-low border border-outline-variant px-4 py-2 text-xs font-semibold text-on-surface hover:border-primary"
            >
              Apply
            </button>
          </div>

          <div className="flex flex-col gap-2 border-t border-b border-outline-variant py-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-on-surface-variant">Subtotal ({count} items)</span>
              <span className="font-mono font-semibold tabular-nums">₹{subtotal.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-on-surface-variant">Express Delivery</span>
              <span className="font-semibold text-success">Free</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-on-surface-variant">Estimated GST (included)</span>
              <span className="font-mono text-on-surface-variant tabular-nums">₹{estimatedGst.toLocaleString("en-IN")}</span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="font-headline text-base font-semibold">Total</span>
            <span className="font-mono text-xl font-semibold tabular-nums">₹{subtotal.toLocaleString("en-IN")}</span>
          </div>

          <Link
            href="/checkout"
            className="w-full inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-6 py-3 text-sm font-semibold hover:bg-primary-container transition-colors"
          >
            Proceed to Checkout
          </Link>

          <p className="text-xs text-on-surface-variant text-center">
            UPI, Credit/Debit Cards, EMI &amp; COD available at checkout
          </p>
        </aside>
      </div>
    </div>
  );
}
