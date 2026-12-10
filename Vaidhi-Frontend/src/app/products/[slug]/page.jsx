"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ProductPurchase } from "@/components/products/ProductPurchase";
import { ProductCard } from "@/components/products/ProductCard";
import { ReviewSection } from "@/components/products/ReviewSection";
import { Spinner } from "@/components/ui";
import { productService } from "@/services/productService";

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params?.slug;
  const [product, setProduct] = useState(null);
  const [images, setImages] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    try {
      const data = await productService.getBySlug(slug);
      setProduct(data.product);
      setImages((data.images || []).map((image) => image.url));
      setReviews(data.reviews || []);
      if (data.product?.categorySlug) {
        const relatedData = await productService.list({
          category: data.product.categorySlug,
          limit: 5,
        });
        setRelated(
          (relatedData.products || [])
            .filter((item) => item.id !== data.product.id)
            .slice(0, 4),
        );
      }
    } catch {
      setProduct(null);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <Spinner label="Opening the makhana tin…" />;
  if (!product) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl text-emerald">
          Product not found
        </h1>
        <p className="mt-3 text-sm text-slate-600">
          This makhana may have been retired from our collection.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-full bg-emerald px-6 py-3 text-sm text-white"
        >
          Browse all products
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-cream">
      <div className="mx-auto max-w-7xl px-4 py-10 lg:px-8 lg:py-14">
        <nav className="mb-8 text-xs text-slate-500">
          <Link href="/" className="hover:text-emerald">
            Home
          </Link>
          <span className="mx-2">/</span>
          <Link href="/products" className="hover:text-emerald">
            Shop
          </Link>
          <span className="mx-2">/</span>
          <span className="text-emerald">{product.name}</span>
        </nav>
        <ProductPurchase product={product} images={images} />
        <div className="mt-16 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="rounded-3xl bg-white p-7 md:p-10">
            <h2 className="font-display text-3xl text-emerald">
              The full story
            </h2>
            <p className="mt-5 whitespace-pre-line text-sm leading-8 text-slate-600">
              {product.description}
            </p>
          </div>
          <aside className="rounded-3xl bg-emerald p-7 text-lightgold md:p-8">
            <h2 className="font-display text-2xl text-cream">Care & storage</h2>
            <div className="gold-divider my-5" />
            <p className="text-sm leading-7 text-lightgold/80">
              {product.careInstructions}
            </p>
            <div className="mt-6 space-y-2 text-xs text-gold">
              <p>✦ Keep the pouch tightly sealed</p>
              <p>✦ Always use a dry spoon</p>
              <p>✦ Best enjoyed within 15 days of opening</p>
            </div>
          </aside>
        </div>
        <ReviewSection
          productId={product.id}
          reviews={reviews}
          onReviewed={load}
        />
        {related.length > 0 && (
          <div className="mt-16">
            <h2 className="font-display text-3xl text-emerald">
              You may also love
            </h2>
            <div className="mt-7 grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
