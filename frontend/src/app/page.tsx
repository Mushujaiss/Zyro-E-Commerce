import Link from "next/link";
import { ArrowRight, ShieldCheck, CreditCard, BarChart3 } from "lucide-react";

const CATEGORIES = [
  { name: "Clothing", desc: "Linen shirts, kurtas & tailored essentials" },
  { name: "Electronics", desc: "Audio gear & everyday smart devices" },
  { name: "Accessories", desc: "Leather bags & polarized eyewear" },
  { name: "Home & Living", desc: "Minimalist stoneware & soft textiles" },
];

export default function HomePage() {
  return (
    <div className="space-y-16">
      <section className="rounded-3xl bg-neutral-900 px-8 py-16 text-white sm:px-14 sm:py-24">
        <span className="inline-block rounded-full border border-white/20 px-3 py-1 text-xs uppercase tracking-widest text-neutral-300">
          Portfolio Demo Store • Test Payments Only
        </span>
        <h1 className="mt-6 max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
          Modern essentials, curated for everyday living.
        </h1>
        <p className="mt-4 max-w-xl text-neutral-300">
          Full-stack demo built with Next.js, Flask REST API, and PostgreSQL (Supabase).
          Browse by category, check out with simulated COD/UPI/Card/EMI, and manage sales from the admin panel.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-neutral-900 hover:bg-neutral-100"
          >
            Shop Collection <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-sm font-medium text-white hover:bg-white/10"
          >
            Admin & Analytics
          </Link>
        </div>
      </section>

      <section>
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-semibold tracking-tight">Shop by Category</h2>
          <Link href="/products" className="text-sm font-medium text-neutral-600 hover:text-neutral-900">
            View all →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              href={`/products?category=${encodeURIComponent(cat.name)}`}
              className="group rounded-2xl border border-neutral-200 bg-white p-6 transition hover:border-neutral-900"
            >
              <h3 className="text-lg font-medium group-hover:underline">{cat.name}</h3>
              <p className="mt-1 text-sm text-neutral-500">{cat.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-6 border-t border-neutral-200 pt-10 sm:grid-cols-3">
        <div className="flex gap-3">
          <CreditCard className="mt-0.5 h-5 w-5 text-neutral-700" />
          <div>
            <h3 className="font-medium">Simulated Checkout</h3>
            <p className="text-sm text-neutral-500">Test COD, UPI, Card, and EMI payment flows safely.</p>
          </div>
        </div>
        <div className="flex gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 text-neutral-700" />
          <div>
            <h3 className="font-medium">Role-Protected Admin</h3>
            <p className="text-sm text-neutral-500">Supabase JWT verification + Postgres RLS policies.</p>
          </div>
        </div>
        <div className="flex gap-3">
          <BarChart3 className="mt-0.5 h-5 w-5 text-neutral-700" />
          <div>
            <h3 className="font-medium">Sales Analytics Ready</h3>
            <p className="text-sm text-neutral-500">Admin KPIs plus an embedded Power BI report placeholder.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

