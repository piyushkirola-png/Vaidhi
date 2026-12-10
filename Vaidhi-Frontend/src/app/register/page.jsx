"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Leaf, UserPlus } from "lucide-react";
import { useApp } from "@/context/Providers";
import { Button, Input } from "@/components/ui";
import { api } from "@/utils/helpers";
export default function RegisterPage() {
  const router = useRouter();
  const { refreshSession, notify } = useApp();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api.post("/api/auth/register", form);
      await refreshSession();
      notify("Welcome to VAIDHI ENTERPRISES Makhana Co.!");
      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="grid min-h-[calc(100vh-112px)] lg:grid-cols-2">
      <div className="flex items-center justify-center bg-cream px-4 py-14">
        <div className="w-full max-w-md">
          <p className="text-xs uppercase tracking-[0.3em] text-brown">
            Join the family
          </p>
          <h1 className="mt-2 font-display text-4xl text-emerald">
            Create your account
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Already registered?{" "}
            <Link
              href="/login"
              className="font-semibold text-emerald underline"
            >
              Sign in
            </Link>
          </p>
          <form
            onSubmit={(event) => void submit(event)}
            className="mt-8 space-y-4"
          >
            <Input
              label="Full name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your name"
              minLength={2}
            />
            <Input
              label="Email address"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
            />
            <Input
              label="Mobile number"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="10-digit mobile"
              maxLength={10}
            />
            <Input
              label="Password"
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="At least 6 characters"
              minLength={6}
            />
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
              <UserPlus className="h-4 w-4" /> Create account
            </Button>
            <p className="text-center text-xs leading-5 text-slate-500">
              By creating an account, you agree to our{" "}
              <Link href="/terms" className="underline">
                Terms
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="underline">
                Privacy Policy
              </Link>
              .
            </p>
          </form>
        </div>
      </div>
      <div className="hero-pattern hidden flex-col justify-center px-16 lg:flex">
        <Leaf className="h-10 w-10 text-gold" />
        <h2 className="mt-6 font-display text-5xl leading-tight text-cream">
          A little ritual.
          <br />
          <span className="gold-text">A lot of goodness.</span>
        </h2>
        <p className="mt-5 max-w-md text-sm leading-7 text-lightgold/75">
          Save addresses, build a wishlist and reorder your favourites in a
          single tap. Your makhana journey starts here.
        </p>
      </div>
    </div>
  );
}
