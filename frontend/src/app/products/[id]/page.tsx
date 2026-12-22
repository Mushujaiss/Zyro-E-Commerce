"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, ShoppingBag } from "lucide-react";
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
    return <div className="py-16 text-center text-sm text-neutral-500">Loading product...</div>;
  }

  if (!product) {
    return (
      <div className="space-y-4 py-16 text-center">
        <p className="text-neutral-600">Product not found.</p>
        <Link href="/products" className="text-sm font-medium underline">Back to catalog</Link>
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
      <Link href="/products" className="inline-flex items-center gap-1.5 text-sm text-neutral-600 hover:text-neutral-900">
        <ArrowLeft className="h-4 w-4" /> Back to catalog
      </Link>

      <div className="grid gap-10 rounded-3xl border border-neutral-200 bg-white p-6 md:grid-cols-2 md:p-10">
        <div className="flex aspect-square items-center justify-center rounded-2xl bg-neutral-100 text-sm uppercase tracking-widest text-neutral-400">
          {product.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.image_url} alt={product.name} className="h-full w-full rounded-2xl object-cover" />
          ) : (
            product.category
          )}
        </div>

        <div className="flex flex-col justify-center space-y-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-neutral-500">
              {product.category}{product.sub_category ? ` • ${product.sub_category}` : ""}
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">{product.name}</h1>
            <p className="mt-3 text-2xl font-semibold">₹{Number(product.price).toFixed(2)}</p>
          </div>

          <p className="text-sm leading-relaxed text-neutral-600">
            {product.description || "Curated modern essential crafted for quality and durability."}
          </p>

          <p className="text-xs text-neutral-500">
            In stock: <span className="font-medium text-neutral-900">{product.stock}</span> units
            {product.product_code ? ` • SKU: ${product.product_code}` : ""}
          </p>

          <div className="flex items-center gap-3 pt-2">
            <input
              type="number"
              min={1}
              max={Math.max(1, product.stock)}
              value={qty}
              onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
              className="w-20 rounded-full border border-neutral-300 px-4 py-2.5 text-center text-sm"
            />
            <button
              onClick={handleAdd}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-neutral-900 px-6 py-3 text-sm font-medium text-white hover:bg-neutral-800"
            >
              <ShoppingBag className="h-4 w-4" />
              {added ? "Added to cart!" : "Add to Cart"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

