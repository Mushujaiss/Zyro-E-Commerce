"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ShoppingBag, Heart } from "lucide-react";
import { api } from "@/lib/api";
import type { Product } from "@/lib/types";
import { useCart } from "@/components/CartContext";

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();

  useEffect(() => {
    if (!id) return;
    api
      .getProduct(id)
      .then((res) => setProduct(res.product))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="py-16 text-center text-sm text-on-surface-variant">Loading product...</div>;
  }

  if (!product) {
    return (
      <div className="space-y-4 py-16 text-center">
        <p className="text-on-surface-variant">Product not found.</p>
        <Link href="/products" className="text-sm font-semibold text-primary underline">
          Back to catalog
        </Link>
      </div>
    );
  }

  const handleAdd = () => {
    addItem(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-semibold text-on-surface-variant">
        <Link href="/" className="hover:text-primary">Home</Link>
        <span>/</span>
        <Link href={`/products?category=${encodeURIComponent(product.category)}`} className="hover:text-primary">
          {product.category}
        </Link>
        <span>/</span>
        <span className="text-on-surface">{product.name}</span>
      </nav>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7">
          <div className="rounded-lg bg-surface-container-lowest border border-outline-variant overflow-hidden flex items-center justify-center h-80 sm:h-[460px]">
            {product.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-sm font-semibold uppercase tracking-widest text-on-surface-variant">
                {product.category}
              </span>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col gap-5">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-xs font-semibold text-primary">
                {product.category}{product.sub_category ? ` · ${product.sub_category}` : ""}
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container text-xs font-semibold">
                {product.stock > 0 ? "In Stock" : "Out of Stock"}
              </span>
            </div>
            <h1 className="font-headline text-3xl font-bold text-on-surface">{product.name}</h1>
            <div className="mt-1 flex items-center gap-2 text-xs">
              <span className="font-semibold text-secondary">★ 4.8</span>
              <span className="text-on-surface-variant">(Verified Zyro listing)</span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="font-mono text-2xl font-semibold text-on-surface tabular-nums">
              ₹{Number(product.price).toLocaleString("en-IN")}
            </span>
            <span className="text-xs text-on-surface-variant">Inclusive of all taxes · Free delivery</span>
          </div>

          <p className="text-sm text-on-surface-variant leading-relaxed">
            {product.description || "Curated essential crafted for everyday durability and refined living."}
          </p>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 pt-1">
            <div className="inline-flex items-center rounded-full bg-surface-container-lowest border border-outline-variant px-2 py-1 gap-4">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="w-8 h-8 rounded-full hover:bg-surface-container-low font-semibold"
              >
                −
              </button>
              <span className="font-mono text-sm font-semibold tabular-nums">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                className="w-8 h-8 rounded-full hover:bg-surface-container-low font-semibold"
              >
                +
              </button>
            </div>

            <button
              onClick={handleAdd}
              className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-6 py-3 text-sm font-semibold hover:bg-primary-container transition-colors"
            >
              <ShoppingBag className="h-4 w-4" />
              {added ? "Added to Bag!" : "Add to Bag"}
            </button>

            <button
              type="button"
              aria-label="Save to wishlist"
              className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface hover:bg-surface-container-low"
            >
              <Heart className="h-4 w-4" />
            </button>
          </div>

          <div className="rounded-lg bg-surface-container-low border border-outline-variant p-4 space-y-2">
            <h2 className="text-xs font-semibold text-on-surface">Specifications</h2>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <span className="text-on-surface-variant">SKU</span>
              <span className="font-mono text-on-surface">{product.product_code || "—"}</span>
              <span className="text-on-surface-variant">Available Stock</span>
              <span className="font-mono text-on-surface">{product.stock} units</span>
              <span className="text-on-surface-variant">Payment Modes</span>
              <span className="text-on-surface">UPI, Cards, EMI, COD</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
