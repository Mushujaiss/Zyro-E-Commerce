"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal, Search } from "lucide-react";
import { api } from "@/lib/api";
import type { Product } from "@/lib/types";
import { useCart } from "@/components/CartContext";

function ProductsContent() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("category") || "All";

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>(["All"]);
  const [activeCategory, setActiveCategory] = useState(initialCat);
  const [sortBy, setSortBy] = useState("featured");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const { addItem } = useCart();

  useEffect(() => {
    setActiveCategory(searchParams.get("category") || "All");
  }, [searchParams]);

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

  const sorted = [...products].sort((a, b) => {
    if (sortBy === "price-asc") return Number(a.price) - Number(b.price);
    if (sortBy === "price-desc") return Number(b.price) - Number(a.price);
    return 0;
  });

  return (
    <div className="space-y-6">
      {/* Header & Sort */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-outline-variant">
        <div>
          <h1 className="font-headline text-3xl font-bold text-on-surface">
            {activeCategory === "All" ? "All Products" : activeCategory}
          </h1>
          <p className="text-sm text-on-surface-variant">
            Showing {sorted.length} curated items from Zyro catalog
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-on-surface-variant" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products..."
              className="rounded-full bg-surface-container-lowest border border-outline-variant pl-9 pr-4 py-1.5 text-sm outline-none focus:border-primary"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className="lg:hidden inline-flex items-center gap-1.5 rounded-full bg-surface-container-lowest border border-outline-variant px-4 py-1.5 text-xs font-semibold"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" /> Filters
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-full bg-surface-container-lowest border border-outline-variant px-4 py-1.5 text-xs font-semibold text-on-surface focus:border-primary outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Filters */}
        <aside
          className={`${
            showFilters ? "block" : "hidden"
          } lg:block lg:col-span-3 rounded-lg bg-surface-container-lowest border border-outline-variant p-5 space-y-5`}
        >
          <div>
            <h2 className="font-headline text-base font-semibold text-on-surface mb-3">Category</h2>
            <div className="flex flex-col gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`text-left rounded-full px-3.5 py-2 text-sm font-semibold transition-colors ${
                    activeCategory === cat
                      ? "bg-primary text-on-primary"
                      : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-outline-variant pt-4">
            <h2 className="font-headline text-base font-semibold text-on-surface mb-2">Payment Eligibility</h2>
            <p className="text-xs text-on-surface-variant">
              All items support simulated UPI, Credit/Debit Cards, No-Cost EMI, and Cash on Delivery.
            </p>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {error && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              Could not load products: {error}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-80 animate-pulse rounded-lg bg-surface-container" />
              ))}
            </div>
          ) : sorted.length === 0 ? (
            <div className="rounded-lg border border-outline-variant bg-surface-container-lowest p-12 text-center text-on-surface-variant">
              No products found. Try another category or search term.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {sorted.map((product) => (
                <article
                  key={product.id}
                  className="h-full rounded-lg bg-surface-container-lowest border border-outline-variant p-4 shadow-sm flex flex-col justify-between gap-4"
                >
                  <div className="flex flex-col gap-2">
                    <Link
                      href={`/products/${product.id}`}
                      className="flex h-52 items-center justify-center overflow-hidden rounded-md bg-surface-container-low text-xs font-semibold uppercase tracking-widest text-on-surface-variant"
                    >
                      {product.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        product.category
                      )}
                    </Link>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-on-surface-variant">
                        {product.category}
                        {product.sub_category ? ` · ${product.sub_category}` : ""}
                      </span>
                      <span className="font-semibold text-secondary">★ 4.8</span>
                    </div>
                    <Link href={`/products/${product.id}`}>
                      <h3 className="font-headline text-base font-semibold text-on-surface hover:text-primary transition-colors">
                        {product.name}
                      </h3>
                    </Link>
                    <p className="font-mono text-sm font-semibold text-on-surface tabular-nums">
                      ₹{Number(product.price).toLocaleString("en-IN")}
                    </p>
                  </div>
                  <footer className="pt-3 border-t border-outline-variant">
                    <button
                      onClick={() => addItem(product, 1)}
                      className="w-full inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-4 py-2 text-sm font-semibold hover:bg-primary-container transition-colors"
                    >
                      Add to Bag
                    </button>
                  </footer>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-on-surface-variant">Loading catalog...</div>}>
      <ProductsContent />
    </Suspense>
  );
}
