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
export function ProductCard({ product }) {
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
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-emerald/10 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_50px_rgba(8,45,34,0.14)]">
      <div className="relative aspect-[4/4.2] overflow-hidden bg-cream">
        <Link href={`/products/${product.slug}`} className="block h-full">
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              className="object-cover transition duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-5xl">
              🪷
            </div>
          )}
        </Link>
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {discount > 0 && (
            <Badge className="bg-gold px-2.5 py-1 text-sm font-bold text-deep">
              {discount}% OFF
            </Badge>
          )}
          {product.isBestSelling && (
            <Badge className="bg-emerald text-white">Bestseller</Badge>
          )}
          {Number(product.moq || 1) > 1 && (
            <Badge className="bg-brown text-cream">Min. {product.moq}</Badge>
          )}
        </div>
        <button
          onClick={() => void toggleWishlist()}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          className={classNames(
            "absolute right-3 top-3 rounded-full p-2.5 shadow-md transition",
            wished
              ? "bg-emerald text-white"
              : "bg-white/90 text-emerald hover:bg-white",
          )}
        >
          <Heart
            className={classNames("h-4 w-4", wished ? "fill-current" : "")}
          />
        </button>
        {outOfStock && (
          <div className="absolute inset-x-0 bottom-0 bg-deep/85 py-2 text-center text-xs font-semibold uppercase tracking-widest text-cream">
            Sold out
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between gap-2">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brown">
            {product.categoryName || "Premium Makhana"}
          </p>
          <span className="text-[11px] text-slate-500">{product.weight}</span>
        </div>
        <Link href={`/products/${product.slug}`}>
          <h3 className="font-display text-lg leading-snug text-emerald transition group-hover:text-brown">
            {product.name}
          </h3>
        </Link>
        {product.rating ? (
          <div className="mt-1.5 flex items-center gap-1 text-xs text-amber-600">
            <Star className="h-3.5 w-3.5 fill-current" />
            <span className="font-semibold">
              {Number(product.rating).toFixed(1)}
            </span>
            <span className="text-slate-400">({product.reviewCount || 0})</span>
          </div>
        ) : null}
        <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-600">
          {product.shortDescription}
        </p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div>
            <span className="text-xl font-bold text-emerald">
              {formatPrice(finalPrice)}
            </span>
            {discount > 0 && (
              <span className="ml-2 text-sm font-semibold text-slate-500 line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </div>
          <button
            onClick={() => void addToCart()}
            disabled={adding || outOfStock}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-forest disabled:opacity-50"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {adding ? "Adding…" : "Add"}
          </button>
        </div>
      </div>
    </article>
  );
}
