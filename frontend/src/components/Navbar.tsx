"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ShoppingBag, User, ShieldCheck, LogOut, Package } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useCart } from "./CartContext";

export function Navbar() {
  const { count } = useCart();
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUserEmail(data.session?.user?.email ?? null);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="text-lg font-semibold tracking-tight text-neutral-900">
          ATELIER <span className="font-normal text-neutral-400">STORE</span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-neutral-600 md:flex">
          <Link href="/" className="hover:text-neutral-900">Home</Link>
          <Link href="/products" className="hover:text-neutral-900">Shop</Link>
          <Link href="/orders" className="flex items-center gap-1 hover:text-neutral-900">
            <Package className="h-4 w-4" /> Orders
          </Link>
          <Link href="/admin" className="flex items-center gap-1 hover:text-neutral-900">
            <ShieldCheck className="h-4 w-4" /> Admin
          </Link>
        </nav>

        <div className="flex items-center gap-4">
          <Link
            href="/cart"
            className="relative flex items-center gap-1.5 rounded-full border border-neutral-200 px-3 py-1.5 text-sm font-medium text-neutral-800 hover:bg-neutral-50"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Cart</span>
            {count > 0 && (
              <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-neutral-900 px-1.5 text-xs text-white">
                {count}
              </span>
            )}
          </Link>

          {userEmail ? (
            <button
              onClick={handleLogout}
              title={`Sign out (${userEmail})`}
              className="flex items-center gap-1.5 rounded-full border border-neutral-200 px-3 py-1.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          ) : (
            <Link
              href="/login"
              className="flex items-center gap-1.5 rounded-full bg-neutral-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-neutral-800"
            >
              <User className="h-4 w-4" />
              <span>Sign in</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

