"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Heart, MoveRight, ShoppingBag, Trash2 } from "lucide-react";
import { useApp } from "@/context/Providers";
import { Button, EmptyState, PageHero, Spinner } from "@/components/ui";
import { api, formatPrice } from "@/utils/helpers";
export default function WishlistPage() {
  const { notify, refreshCart, refreshWishlist } = useApp();
  const [items, setItems] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const load = useCallback(async () => {
    try {
      const data = await api.get("/api/wishlist");
      setItems(data.items);
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Could not load wishlist",
        "error",
      );
    }
  }, [notify]);
  useEffect(() => {
    void load();
  }, [load]);
  async function remove(productId) {
    setBusyId(productId);
    try {
      await api.delete(`/api/wishlist?productId=${productId}`);
      setItems(
        (current) =>
          current?.filter((item) => item.productId !== productId) || [],
      );
      await refreshWishlist();
      notify("Removed from wishlist", "info");
    } finally {
      setBusyId(null);
    }
  }
  async function moveToCart(productId) {
    setBusyId(productId);
    try {
      await api.post("/api/wishlist", { productId, moveToCart: true });
      setItems(
        (current) =>
          current?.filter((item) => item.productId !== productId) || [],
      );
      await Promise.all([refreshCart(), refreshWishlist()]);
      notify("Moved to your cart");
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Could not move to cart",
        "error",
      );
    } finally {
      setBusyId(null);
    }
  }
  if (!items) return <Spinner label="Gathering your favourites…" />;
  return (
    <>
      <PageHero
        crumb="Saved for later"
        title="My wishlist"
        subtitle="The makhana you love, all in one beautiful place."
      />
      <div className="mx-auto max-w-6xl px-4 py-10 lg:px-8">
        {items.length === 0 ? (
          <EmptyState
            icon={<Heart className="h-12 w-12" />}
            title="No favourites yet"
            description="Tap the heart on any makhana to save it here for later."
            action={
              <Link href="/products">
                <Button>Discover makhana</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <article
                key={item.id}
                className="overflow-hidden rounded-2xl border border-emerald/10 bg-white"
              >
                <Link
                  href={`/products/${item.slug}`}
                  className="relative block aspect-[4/3] bg-cream"
                >
                  {item.image && (
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="33vw"
                      className="object-cover"
                    />
                  )}
                </Link>
                <div className="p-5">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-brown">
                    {item.weight}
                  </p>
                  <Link
                    href={`/products/${item.slug}`}
                    className="mt-1 block font-display text-xl text-emerald hover:text-brown"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-500">
                    {item.shortDescription}
                  </p>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="text-lg font-bold text-emerald">
                      {formatPrice(item.discountPrice || item.price)}
                    </span>
                    {item.discountPrice && (
                      <span className="text-xs text-slate-400 line-through">
                        {formatPrice(item.price)}
                      </span>
                    )}
                  </div>
                  <div className="mt-5 flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => void moveToCart(item.productId)}
                      loading={busyId === item.productId}
                      disabled={item.stock < 1}
                      className="flex-1"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" /> Move to cart
                    </Button>
                    <button
                      onClick={() => void remove(item.productId)}
                      className="rounded-full border border-red-200 px-3 text-red-600 hover:bg-red-50"
                      aria-label="Remove"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
        {items.length > 0 && (
          <p className="mt-8 text-center text-sm text-slate-500">
            Ready to check out?{" "}
            <Link href="/cart" className="font-semibold text-emerald underline">
              View your cart <MoveRight className="inline h-4 w-4" />
            </Link>
          </p>
        )}
      </div>
    </>
  );
}
