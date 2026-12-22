"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      if (mode === "signup") {
        const { error: err } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName } },
        });
        if (err) throw err;
        setMessage("Account created! Check your email to verify, or sign in if confirmation is disabled.");
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
        router.push("/products");
        router.refresh();
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-8 flex flex-col gap-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <Link href="/" className="flex items-center gap-2">
          <svg viewBox="0 0 36 36" className="w-10 h-10 shrink-0" fill="none" aria-hidden="true">
            <rect width="36" height="36" rx="10" fill="#00288E" />
            <path d="M10.5 11.5H25.5L13.5 24.5H25.5" stroke="#FFFFFF" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="25.5" cy="11.5" r="2.25" fill="#D97707" />
          </svg>
          <span className="font-headline text-2xl font-bold text-on-surface">Zyro</span>
        </Link>
        <p className="text-sm text-on-surface-variant">
          {mode === "login"
            ? "Sign in to track orders, manage saved items, and checkout faster."
            : "Create your Zyro account to start shopping."}
        </p>
      </div>

      <main className="rounded-lg bg-surface-container-lowest border border-outline-variant p-8 shadow-sm flex flex-col gap-5">
        <h1 className="font-headline text-2xl font-semibold text-on-surface">
          {mode === "login" ? "Welcome back" : "Create account"}
        </h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {mode === "signup" && (
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-on-surface">Full name</span>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Aarav Mehta"
                className="w-full rounded-md bg-surface-container-lowest border border-outline-variant px-3.5 py-2.5 text-sm text-on-surface focus:border-primary outline-none"
              />
            </label>
          )}

          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-on-surface">Email address</span>
            <div className="relative flex items-center">
              <Mail className="absolute left-3.5 h-4 w-4 text-on-surface-variant pointer-events-none" />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aarav.mehta@zyro.in"
                className="w-full rounded-md bg-surface-container-lowest border border-outline-variant pl-10 pr-3.5 py-2.5 text-sm text-on-surface focus:border-primary outline-none"
              />
            </div>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-on-surface">Password</span>
            <div className="relative flex items-center">
              <Lock className="absolute left-3.5 h-4 w-4 text-on-surface-variant pointer-events-none" />
              <input
                required
                type={showPassword ? "text" : "password"}
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-md bg-surface-container-lowest border border-outline-variant pl-10 pr-10 py-2.5 text-sm text-on-surface focus:border-primary outline-none"
              />
              <button
                type="button"
                aria-label="Toggle password visibility"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 text-on-surface-variant hover:text-on-surface"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </label>

          {error && <p className="rounded-md bg-red-50 p-3 text-xs text-red-700">{error}</p>}
          {message && <p className="rounded-md bg-success-container p-3 text-xs text-on-success-container">{message}</p>}

          <button
            disabled={loading}
            type="submit"
            className="w-full rounded-full bg-primary text-on-primary py-3 text-sm font-semibold hover:bg-primary-container transition-colors disabled:opacity-50 mt-1"
          >
            {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
          </button>
        </form>

        <p className="text-center text-sm text-on-surface-variant">
          {mode === "login" ? "New to Zyro? " : "Already have an account? "}
          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "signup" : "login");
              setError(null);
              setMessage(null);
            }}
            className="font-semibold text-primary hover:underline"
          >
            {mode === "login" ? "Create an account" : "Sign In"}
          </button>
        </p>
      </main>

      <div className="flex items-center justify-between text-xs font-semibold text-on-surface-variant px-1">
        <Link href="/" className="hover:text-primary">← Back to Store</Link>
        <Link href="/admin" className="hover:text-primary">Admin Sign In →</Link>
      </div>
    </div>
  );
}
