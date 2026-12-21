"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { useState } from "react";
import { useApp, useRequireAuth } from "@/context/Providers";
import {
  api,
  classNames,
  discountPercent,
  formatPrice,
  sellingPrice,
} from "@/utils/helpers";
import { Badge } from "@/components/ui";

export function ProductCard({ product, compact = false }) {
  const router = useRouter();
  const { notify, refreshCart, refreshWishlist, wishlistIds } = useApp();
  const requireAuth = useRequireAuth();
  const [adding, setAdding] = useState(false);
  const wished = wishlistIds.includes(product.id);
  const discount = discountPercent(product.price, product.discountPrice);
  const finalPrice = sellingPrice(product);
  const outOfStock = product.stock !== undefined && product.stock < 1;

  async function addToCart() {
    if (!requireAuth()) {
      router.push("/login");
      return;
    }
    setAdding(true);
    try {
      await api.post("/api/cart", {
        productId: product.id,
        quantity: Math.max(1, Number(product.moq || 1)),
      });
      await refreshCart();
      notify("Added to your cart");
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Could not add to cart",
        "error",
      );
    } finally {
      setAdding(false);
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
    <article
      className={classNames(
        "group relative flex flex-col overflow-hidden rounded-xl border border-emerald/10 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(8,45,34,0.14)]",
        compact ? "rounded-lg" : "rounded-2xl",
      )}
    >
      <div
        className={classNames(
          "relative overflow-hidden bg-cream",
          compact ? "aspect-square" : "aspect-[4/4.2]",
        )}
      >
        <Link href={`/products/${product.slug}`} className="block h-full">
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes={
                compact
                  ? "(max-width: 640px) 33vw, (max-width: 1024px) 20vw, 18vw"
                  : "(max-width: 768px) 50vw, 25vw"
              }
              className="object-cover transition duration-700 group-hover:scale-105"
            />
          ) : (
            <div
              className={classNames(
                "flex h-full items-center justify-center",
                compact ? "text-3xl" : "text-5xl",
              )}
            >
              🪷
            </div>
          )}
        </Link>

        {/* Badges */}
        <div
          className={classNames(
            "absolute flex flex-col gap-1",
            compact ? "left-1.5 top-1.5" : "left-3 top-3 gap-1.5",
          )}
        >
          {discount > 0 && (
            <Badge
              className={classNames(
                "bg-gold font-bold text-deep",
                compact ? "px-1.5 py-0.5 text-[9px]" : "px-2.5 py-1 text-sm",
              )}
            >
              {discount}% OFF
            </Badge>
          )}
          {product.isBestSelling && !compact && (
            <Badge className="bg-emerald text-white">Bestseller</Badge>
          )}
          {Number(product.moq || 1) > 1 && !compact && (
            <Badge className="bg-brown text-cream">Min. {product.moq}</Badge>
          )}
        </div>

        {/* Wishlist */}
        <button
          onClick={() => void toggleWishlist()}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          className={classNames(
            "absolute rounded-full shadow-md transition",
            compact ? "right-1.5 top-1.5 p-1.5" : "right-3 top-3 p-2.5",
            wished
              ? "bg-emerald text-white"
              : "bg-white/90 text-emerald hover:bg-white",
          )}
        >
          <Heart
            className={classNames(
              wished ? "fill-current" : "",
              compact ? "h-3 w-3" : "h-4 w-4",
            )}
          />
        </button>

        {outOfStock && (
          <div
            className={classNames(
              "absolute inset-x-0 bottom-0 bg-deep/85 text-center font-semibold uppercase tracking-widest text-cream",
              compact ? "py-1 text-[9px]" : "py-2 text-xs",
            )}
          >
            Sold out
          </div>
        )}
      </div>

      <div
        className={classNames(
          "flex flex-1 flex-col",
          compact ? "p-2.5" : "p-4",
        )}
      >
        <div className="mb-1 flex items-center justify-between gap-2">
          <p
            className={classNames(
              "font-semibold uppercase tracking-[0.18em] text-brown",
              compact ? "text-[8px]" : "text-[10px]",
            )}
          >
            {product.categoryName || "Premium Makhana"}
          </p>
          <span
            className={classNames(
              "text-slate-500",
              compact ? "text-[9px]" : "text-[11px]",
            )}
          >
            {product.weight}
          </span>
        </div>

        <Link href={`/products/${product.slug}`}>
          <h3
            className={classNames(
              "font-display leading-snug text-emerald transition group-hover:text-brown",
              compact ? "line-clamp-2 text-xs" : "text-lg",
            )}
          >
            {product.name}
          </h3>
        </Link>

        {product.rating ? (
          <div
            className={classNames(
              "mt-1 flex items-center gap-1 text-amber-600",
              compact ? "text-[10px]" : "mt-1.5 text-xs",
            )}
          >
            <Star
              className={classNames(
                "fill-current",
                compact ? "h-2.5 w-2.5" : "h-3.5 w-3.5",
              )}
            />
            <span className="font-semibold">
              {Number(product.rating).toFixed(1)}
            </span>
            {!compact && (
              <span className="text-slate-400">
                ({product.reviewCount || 0})
              </span>
            )}
          </div>
        ) : null}

        {!compact && (
          <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-600">
            {product.shortDescription}
          </p>
        )}

        <div
          className={classNames(
            "mt-auto flex items-end justify-between gap-2",
            compact ? "pt-2" : "pt-4",
          )}
        >
          <div className="min-w-0">
            <span
              className={classNames(
                "font-bold text-emerald",
                compact ? "text-xs" : "text-xl",
              )}
            >
              {formatPrice(finalPrice)}
            </span>
            {discount > 0 && (
              <span
                className={classNames(
                  "font-semibold text-slate-500 line-through",
                  compact ? "ml-1 block text-[9px]" : "ml-2 text-sm",
                )}
              >
                {formatPrice(product.price)}
              </span>
            )}
          </div>
          <button
            onClick={() => void addToCart()}
            disabled={adding || outOfStock}
            className={classNames(
              "inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald font-semibold text-white transition hover:bg-forest disabled:opacity-50",
              compact ? "px-2 py-1 text-[9px]" : "px-3.5 py-2 text-xs",
            )}
          >
            <ShoppingBag
              className={classNames(compact ? "h-3 w-3" : "h-3.5 w-3.5")}
            />
            {adding ? (compact ? "…" : "Adding…") : "Add"}
          </button>
        </div>
      </div>
    </article>
  );
}
