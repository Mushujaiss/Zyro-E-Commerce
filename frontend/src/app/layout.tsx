import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { CartProvider } from "@/components/CartContext";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Zyro — Electronics, Furniture & Clothing",
  description:
    "Curated electronics, architectural furniture, and handloom clothing delivered across India.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700&family=Instrument+Sans:wght@400;600&family=Spline+Sans+Mono:wght@500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-surface text-on-surface font-body antialiased">
        <CartProvider>
          <Navbar />
          <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            {children}
          </main>
          <footer className="bg-surface-container-lowest border-t border-outline-variant mt-12">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
                    <rect width="36" height="36" rx="10" fill="#00288E" />
                    <path
                      d="M10.5 11.5H25.5L13.5 24.5H25.5"
                      stroke="#FFFFFF"
                      strokeWidth="2.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle cx="25.5" cy="11.5" r="2.25" fill="#D97707" />
                  </svg>
                  <span className="font-headline text-lg font-semibold text-on-surface">Zyro</span>
                </div>
                <p className="text-xs text-on-surface-variant">
                  Curated electronics, architectural furniture, and handloom clothing delivered across India.
                </p>
              </div>
              <div className="flex flex-col gap-1.5">
                <h4 className="text-xs font-semibold text-on-surface mb-1">Departments</h4>
                <Link href="/products?category=Electronics" className="text-xs text-on-surface-variant hover:text-primary">Electronics</Link>
                <Link href="/products?category=Clothing" className="text-xs text-on-surface-variant hover:text-primary">Clothing</Link>
                <Link href="/products?category=Accessories" className="text-xs text-on-surface-variant hover:text-primary">Accessories</Link>
                <Link href="/products?category=Home%20%26%20Living" className="text-xs text-on-surface-variant hover:text-primary">Home &amp; Living</Link>
              </div>
              <div className="flex flex-col gap-1.5">
                <h4 className="text-xs font-semibold text-on-surface mb-1">Account</h4>
                <Link href="/login" className="text-xs text-on-surface-variant hover:text-primary">Sign In</Link>
                <Link href="/orders" className="text-xs text-on-surface-variant hover:text-primary">Order History</Link>
                <Link href="/cart" className="text-xs text-on-surface-variant hover:text-primary">Shopping Bag</Link>
              </div>
              <div className="flex flex-col gap-1.5">
                <h4 className="text-xs font-semibold text-on-surface mb-1">Payments Accepted</h4>
                <p className="text-xs text-on-surface-variant">UPI · Credit &amp; Debit Cards · EMI · Cash on Delivery</p>
                <Link href="/admin" className="text-xs font-semibold text-primary hover:underline mt-1">
                  Admin Sales Dashboard →
                </Link>
              </div>
            </div>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
