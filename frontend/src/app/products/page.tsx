"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, ShoppingBag } from "lucide-react";
import { api } from "@/lib/api";
import type { Product } from "@/lib/types";
import { useCart } from "@/components/CartContext";

function ProductsContent() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("category") || "All";

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>(["All"]);
  const [activeCategory, setActiveCategory] = useState(initialCat);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { addItem } = useCart();

  useEffect(() => {
    api
      .getCategories()
      .then((res) => setCategories(["All", ...res.categories]))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    api
      .getProducts({ category: activeCategory, q: query.trim() || undefined })
      .then((res) => setProducts(res.products))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [activeCategory, query]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Catalog</h1>
          <p className="mt-1 text-sm text-neutral-500">Browse all products or filter by category.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products..."
            className="w-full rounded-full border border-neutral-200 bg-white py-2 pl-9 pr-4 text-sm outline-none focus:border-neutral-900"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              activeCategory === cat
                ? "bg-neutral-900 text-white"
                : "border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Could not load products: {error}. Make sure the Flask API is running on port 5000.
        </div>
      )}

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-2xl bg-neutral-200/70" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200 bg-white p-12 text-center text-neutral-500">
          No products found. Try a different category or search term.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <div
              key={product.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white transition hover:shadow-sm"
            >
              <Link href={`/products/${product.id}`} className="flex h-44 items-center justify-center bg-neutral-100 text-xs uppercase tracking-widest text-neutral-400">
                {product.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={product.image_url} alt={product.name} className="h-full w-full object-cover" />
                ) : (
                  product.category
                )}
              </Link>
              <div className="flex flex-1 flex-col p-4">
                <span className="text-xs text-neutral-500">{product.category}</span>
                <Link href={`/products/${product.id}`} className="mt-1 font-medium text-neutral-900 hover:underline">
                  {product.name}
                </Link>
                <div className="mt-auto flex items-center justify-between pt-4">
                  <span className="font-semibold">₹{Number(product.price).toFixed(2)}</span>
                  <button
                    onClick={() => addItem(product, 1)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-neutral-800"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" /> Add
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-neutral-500">Loading catalog...</div>}>
      <ProductsContent />
    </Suspense>
  );
}

