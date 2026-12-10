"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { useApp } from "@/context/Providers";
import { Button, Input, Spinner } from "@/components/ui";
import { api } from "@/utils/helpers";
function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshSession, notify } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await api.post("/api/auth/login", { email, password });
      await refreshSession();
      notify("Welcome back!");
      const next = searchParams.get("next");
      router.push(data.user.role === "admin" ? "/admin" : next || "/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed");
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="grid min-h-[calc(100vh-112px)] lg:grid-cols-2">
      <div className="hero-pattern hidden flex-col justify-center px-16 lg:flex">
        <p className="text-xs uppercase tracking-[0.35em] text-gold">
          Welcome to the family
        </p>
        <h1 className="mt-5 font-display text-5xl leading-tight text-cream">
          Goodness, rooted in tradition.
        </h1>
        <p className="mt-5 max-w-md text-sm leading-7 text-lightgold/75">
          Sign in to track orders, save your favourite makhana and enjoy a
          faster checkout.
        </p>
        <div className="gold-divider my-8 max-w-sm" />
        <p className="font-display text-xl text-lightgold">
          “From our ponds to your home, with love.”
        </p>
      </div>
      <div className="flex items-center justify-center bg-cream px-4 py-14">
        <div className="w-full max-w-md">
          <p className="text-xs uppercase tracking-[0.3em] text-brown">
            Your account
          </p>
          <h2 className="mt-2 font-display text-4xl text-emerald">Sign in</h2>
          <p className="mt-2 text-sm text-slate-600">
            New here?{" "}
            <Link
              href="/register"
              className="font-semibold text-emerald underline"
            >
              Create an account
            </Link>
          </p>
          <form
            onSubmit={(event) => void submit(event)}
            className="mt-8 space-y-4"
          >
            <Input
              label="Email address"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-forest">
                Password
              </span>
              <span className="relative block">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your password"
                  className="w-full rounded-xl border border-emerald/15 bg-white px-4 py-2.5 pr-11 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </span>
            </label>
            {error && (
              <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </p>
            )}
            <Button
              type="submit"
              size="lg"
              loading={loading}
              className="w-full"
            >
              <LockKeyhole className="h-4 w-4" /> Sign in securely
            </Button>
          </form>
          <div className="mt-6 flex items-center gap-3 text-xs text-slate-500">
            <Mail className="h-4 w-4 text-gold" /> Your session is protected
            with an encrypted, HTTP-only cookie.
          </div>
        </div>
      </div>
    </div>
  );
}
export default function LoginPage() {
  return (
    <Suspense fallback={<Spinner label="Loading sign in…" />}>
      <LoginForm />
    </Suspense>
  );
}
