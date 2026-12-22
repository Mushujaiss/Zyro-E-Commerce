import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/components/CartContext";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Atelier Store — Modern Ecommerce",
  description: "Curated fashion & essentials powered by Next.js, Flask, and Supabase.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">
        <CartProvider>
          <Navbar />
          <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">{children}</main>
        </CartProvider>
      </body>
    </html>
  );
}

