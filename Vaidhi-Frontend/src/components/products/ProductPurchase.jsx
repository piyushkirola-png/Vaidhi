"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Heart, Minus, Plus, ShoppingBag, Star, Truck } from "lucide-react";
import { useEffect, useState } from "react";
import { useApp, useRequireAuth } from "@/context/Providers";
import { Badge, Button } from "@/components/ui";
import { api, discountPercent, formatPrice } from "@/utils/helpers";

export function ProductPurchase({ product, images }) {
  const router = useRouter();
  const requireAuth = useRequireAuth();
  const { notify, refreshCart, refreshWishlist, wishlistIds } = useApp();
  const gallery = images.length ? images : product.image ? [product.image] : [];
  const moq = Math.max(1, Number(product.moq || 1));
  const step = Math.max(1, Number(product.quantityStep || 1));
  const [selected, setSelected] = useState(gallery[0] || "");
  const [quantity, setQuantity] = useState(moq);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (gallery.length && !gallery.includes(selected)) {
      setSelected(gallery[0]);
    }
  }, [product?.id]);

  const wished = wishlistIds.includes(product.id);
  const discount = discountPercent(product.price, product.discountPrice);
  const finalPrice = product.discountPrice || product.price;
  const thumbs = gallery.filter((img) => img !== selected).slice(0, 4);

  async function addToCart(redirect = false) {
    if (!requireAuth()) {
      router.push("/login");
      return;
    }
    setBusy(true);
    try {
      await api.post("/api/cart", { productId: product.id, quantity });
      await refreshCart();
      if (redirect) router.push("/checkout");
      else notify("Added to your cart");
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Could not add to cart",
        "error",
      );
    } finally {
      setBusy(false);
    }
  }

  async function toggleWishlist() {
    if (!requireAuth()) {
      router.push("/login");
      return;
    }
    try {
      if (wished) {
        await api.delete(`/api/wishlist?productId=${product.id}`);
        notify("Removed from wishlist", "info");
      } else {
        await api.post("/api/wishlist", { productId: product.id });
        notify("Saved to your wishlist");
      }
      await refreshWishlist();
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Could not update wishlist",
        "error",
      );
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      {/* Gallery: thumbs left (desktop) / thumbs bottom (mobile) + big right */}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-start">
        {/* Thumbs column */}
        {thumbs.length > 0 && (
          <div className="flex flex-row gap-2 overflow-x-auto sm:w-[88px] sm:flex-col sm:overflow-visible">
            {thumbs.map((image) => (
              <button
                key={image}
                onClick={() => setSelected(image)}
                className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 border-emerald/15 transition hover:border-gold sm:h-20 sm:w-20"
              >
                <Image
                  src={image}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}

        {/* Big image */}
        <div className="relative aspect-square flex-1 overflow-hidden rounded-3xl border border-emerald/10 bg-white">
          {selected ? (
            <Image
              src={selected}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          ) : (
            <div className="grid h-full place-items-center text-7xl">🪷</div>
          )}
          {discount > 0 && (
            <Badge className="absolute left-4 top-4 bg-gold px-3 py-1.5 text-sm text-deep">
              Save {discount}%
            </Badge>
          )}
        </div>
      </div>

      {/* Details */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brown">
          {product.categoryName || "Premium collection"}
        </p>
        <h1 className="mt-3 font-display text-3xl leading-tight text-emerald md:text-5xl">
          {product.name}
        </h1>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          {product.rating > 0 && (
            <span className="flex items-center gap-1 text-sm text-amber-600">
              <Star className="h-4 w-4 fill-current" />
              <span className="font-semibold">
                {Number(product.rating).toFixed(1)}
              </span>
              <span className="text-slate-400">
                ({product.reviewCount} reviews)
              </span>
            </span>
          )}
          <span className="text-sm text-slate-500">
            Net weight: {product.weight}
          </span>
        </div>
        <div className="mt-5 flex items-baseline gap-3">
          <span className="text-3xl font-bold text-emerald">
            {formatPrice(finalPrice)}
          </span>
          {discount > 0 && (
            <>
              <span className="text-lg text-slate-400 line-through">
                {formatPrice(product.price)}
              </span>
              <span className="text-sm font-semibold text-brown">
                {discount}% off
              </span>
            </>
          )}
        </div>
        <p className="mt-1 text-xs text-slate-500">Inclusive of all taxes</p>
        <div className="gold-divider my-6" />
        <p className="text-sm leading-7 text-slate-600">
          {product.shortDescription}
        </p>
        {product.ingredients && (
          <p className="mt-4 text-sm leading-7 text-slate-600">
            <span className="font-semibold text-emerald">Ingredients: </span>
            {product.ingredients}
          </p>
        )}
        {product.expiryDate && (
          <p className="mt-3 text-xs text-slate-500">
            Best before:{" "}
            {new Date(product.expiryDate).toLocaleDateString("en-IN", {
              month: "long",
              year: "numeric",
            })}
          </p>
        )}
        <div className="mt-6 flex items-center gap-4">
          <span className="text-sm font-medium text-emerald">Quantity</span>
          <div className="flex items-center rounded-full border border-emerald/20 bg-white">
            <button
              onClick={() =>
                setQuantity((value) => Math.max(moq, value - step))
              }
              className="p-2.5 text-emerald disabled:opacity-30"
              disabled={quantity <= moq}
              aria-label="Decrease quantity"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-10 text-center text-sm font-semibold">
              {quantity}
            </span>
            <button
              onClick={() =>
                setQuantity((value) => Math.min(product.stock, value + step))
              }
              className="p-2.5 text-emerald disabled:opacity-30"
              disabled={quantity + step > product.stock}
              aria-label="Increase quantity"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <span
            className={`text-xs ${product.stock <= 10 ? "text-amber-700" : "text-slate-500"}`}
          >
            {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
          </span>
        </div>
        {moq > 1 && (
          <p className="mt-2 text-xs font-medium text-brown">
            Minimum order: {moq}
            {step > 1 ? ` · in multiples of ${step}` : ""}
          </p>
        )}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button
            size="lg"
            onClick={() => void addToCart(false)}
            loading={busy}
            disabled={product.stock < 1 || quantity < moq}
            className="flex-1"
          >
            <ShoppingBag className="h-4 w-4" /> Add to cart
          </Button>
          <Button
            size="lg"
            variant="gold"
            onClick={() => void addToCart(true)}
            disabled={busy || product.stock < 1 || quantity < moq}
            className="flex-1"
          >
            Buy now
          </Button>
          <button
            onClick={() => void toggleWishlist()}
            aria-label="Toggle wishlist"
            className={`grid place-items-center rounded-full border px-4 py-2.5 ${wished ? "border-emerald bg-emerald text-white" : "border-emerald/25 text-emerald"}`}
          >
            <Heart className={`h-5 w-5 ${wished ? "fill-current" : ""}`} />
          </button>
        </div>
        <div className="mt-6 flex items-center gap-3 rounded-2xl bg-cream p-4 text-sm text-emerald">
          <Truck className="h-5 w-5 shrink-0 text-brown" />
          <p>
            Free shipping on orders above ₹499 · Dispatched within 24–48 hours
          </p>
        </div>
      </div>
    </div>
  );
}
