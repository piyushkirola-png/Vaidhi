"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
} from "lucide-react";
import { useApp } from "@/context/Providers";
import { Button, EmptyState, Input, PageHero, Spinner } from "@/components/ui";
import { api, formatPrice } from "@/utils/helpers";
export default function CartPage() {
  const { notify, refreshCart } = useApp();
  const [cart, setCart] = useState(null);
  const [couponCode, setCouponCode] = useState("");
  const [coupon, setCoupon] = useState(null);
  const [couponMessage, setCouponMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    try {
      const data = await api.get("/api/cart");
      setCart(data);
      const saved = sessionStorage.getItem("makhana_coupon");
      if (saved && data.items.length) {
        const parsed = JSON.parse(saved);
        const result = await api.post("/api/coupons/validate", {
          code: parsed.code,
          subtotal: data.subtotal,
        });
        if (result.valid) {
          setCoupon({
            code: result.code,
            discount: result.discount,
            description: result.description,
          });
          setCouponCode(result.code);
        } else {
          sessionStorage.removeItem("makhana_coupon");
          setCoupon(null);
        }
      }
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Could not load cart",
        "error",
      );
    }
  }, [notify]);
  useEffect(() => {
    void load();
  }, [load]);
  async function updateQuantity(itemId, quantity) {
    setBusy(true);
    try {
      const data = await api.patch("/api/cart", { itemId, quantity });
      setCart(data);
      await refreshCart();
      if (coupon) {
        const result = await api.post("/api/coupons/validate", {
          code: coupon.code,
          subtotal: data.subtotal,
        });
        if (result.valid)
          setCoupon((current) =>
            current ? { ...current, discount: result.discount } : current,
          );
        else {
          setCoupon(null);
          sessionStorage.removeItem("makhana_coupon");
        }
      }
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Could not update cart",
        "error",
      );
    } finally {
      setBusy(false);
    }
  }
  async function applyCoupon() {
    if (!cart || !couponCode.trim()) return;
    setCouponMessage("");
    try {
      const result = await api.post("/api/coupons/validate", {
        code: couponCode.trim(),
        subtotal: cart.subtotal,
      });
      if (!result.valid) {
        setCoupon(null);
        setCouponMessage(result.message || "Invalid coupon");
        return;
      }
      const applied = {
        code: result.code,
        discount: result.discount,
        description: result.description,
      };
      setCoupon(applied);
      sessionStorage.setItem(
        "makhana_coupon",
        JSON.stringify({ code: result.code }),
      );
      notify("Coupon applied");
    } catch (error) {
      setCouponMessage(
        error instanceof Error ? error.message : "Could not apply coupon",
      );
    }
  }
  function removeCoupon() {
    setCoupon(null);
    setCouponCode("");
    sessionStorage.removeItem("makhana_coupon");
    setCouponMessage("");
  }
  if (!cart) return <Spinner label="Preparing your cart…" />;
  const discount = coupon?.discount || 0;
  const finalTotal = Math.max(0, cart.total - discount);
  return (
    <>
      <PageHero
        crumb="Your selection"
        title="Shopping cart"
        subtitle="Review your makhana and proceed when you're ready."
      />
      <div className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
        {cart.items.length === 0 ? (
          <EmptyState
            icon={<ShoppingBag className="h-12 w-12" />}
            title="Your cart is waiting"
            description="Fill it with light, crunchy goodness from our small-batch collection."
            action={
              <Link href="/products">
                <Button variant="primary">
                  Explore makhana <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            }
          />
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
            <div className="space-y-4">
              {cart.items.map((item) => (
                <article
                  key={item.id}
                  className="flex gap-4 rounded-2xl border border-emerald/10 bg-white p-4 sm:gap-6 sm:p-5"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-cream sm:h-28 sm:w-28"
                  >
                    {item.image && (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="112px"
                        className="object-cover"
                      />
                    )}
                  </Link>
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/products/${item.slug}`}
                          className="font-display text-lg text-emerald hover:text-brown"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-1 text-xs text-slate-500">
                          {item.weight}
                        </p>
                      </div>
                      <button
                        onClick={() => void updateQuantity(item.id, 0)}
                        className="rounded-full p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
                      <div className="flex items-center rounded-full border border-emerald/20">
                        <button
                          onClick={() =>
                            void updateQuantity(item.id, item.quantity - 1)
                          }
                          disabled={busy}
                          className="p-2 text-emerald"
                          aria-label="Decrease"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            void updateQuantity(item.id, item.quantity + 1)
                          }
                          disabled={busy || item.quantity >= item.stock}
                          className="p-2 text-emerald disabled:opacity-30"
                          aria-label="Increase"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-emerald">
                          {formatPrice(item.lineTotal)}
                        </p>
                        {item.quantity > 1 && (
                          <p className="text-xs text-slate-400">
                            {formatPrice(item.discountPrice || item.price)} each
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
              <Link
                href="/products"
                className="inline-flex items-center gap-2 text-sm font-semibold text-emerald hover:text-brown"
              >
                ← Continue shopping
              </Link>
            </div>
            <aside className="h-fit rounded-3xl border border-emerald/10 bg-white p-6 card-shadow">
              <h2 className="font-display text-2xl text-emerald">
                Order summary
              </h2>
              <div className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal ({cart.itemCount} items)</span>
                  <span>{formatPrice(cart.subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Shipping</span>
                  <span>
                    {cart.shipping === 0 ? (
                      <span className="text-emerald">Free</span>
                    ) : (
                      formatPrice(cart.shipping)
                    )}
                  </span>
                </div>
                {coupon && (
                  <div className="flex justify-between text-emerald">
                    <span>Coupon ({coupon.code})</span>
                    <span>− {formatPrice(discount)}</span>
                  </div>
                )}
              </div>
              <div className="gold-divider my-5" />
              <div className="flex items-end justify-between">
                <span className="font-semibold text-emerald">Total</span>
                <span className="text-2xl font-bold text-emerald">
                  {formatPrice(finalTotal)}
                </span>
              </div>
              <p className="mt-1 text-right text-[11px] text-slate-400">
                Inclusive of all taxes
              </p>
              <div className="mt-6">
                {coupon ? (
                  <div className="flex items-center justify-between rounded-xl bg-emerald/5 px-4 py-3 text-sm">
                    <span className="flex items-center gap-2 text-emerald">
                      <Tag className="h-4 w-4" /> {coupon.code} applied
                    </span>
                    <button
                      onClick={removeCoupon}
                      className="text-xs text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Input
                      value={couponCode}
                      onChange={(event) =>
                        setCouponCode(event.target.value.toUpperCase())
                      }
                      placeholder="Coupon code"
                      className="!py-2.5"
                    />
                    <Button
                      variant="outline"
                      onClick={() => void applyCoupon()}
                    >
                      Apply
                    </Button>
                  </div>
                )}
                {couponMessage && (
                  <p className="mt-2 text-xs text-red-600">{couponMessage}</p>
                )}
                {!coupon && (
                  <p className="mt-2 text-xs text-slate-500">
                    Try WELCOME10 on your first order
                  </p>
                )}
              </div>
              <Link href="/checkout" className="mt-6 block">
                <Button size="lg" className="w-full">
                  Proceed to checkout <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <div className="mt-4 flex justify-center gap-4 text-[11px] text-slate-500">
                <span>🔒 Secure checkout</span>
                <span>·</span>
                <span>COD available</span>
              </div>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
