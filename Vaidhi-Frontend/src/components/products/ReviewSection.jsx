"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import { useState } from "react";
import { useApp } from "@/context/Providers";
import { Button, Textarea } from "@/components/ui";
import { api, formatDate } from "@/utils/helpers";
export function ReviewSection({ productId, reviews, onReviewed }) {
  const { user, notify } = useApp();
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit() {
    setLoading(true);
    try {
      await api.post("/api/reviews", { productId, rating, comment });
      notify("Thank you for your review");
      setComment("");
      if (onReviewed) await onReviewed();
      else router.refresh();
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Could not submit review",
        "error",
      );
    } finally {
      setLoading(false);
    }
  }
  return (
    <section className="mt-16">
      <h2 className="font-display text-3xl text-emerald">Customer reviews</h2>
      <div className="mt-7 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          {reviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-emerald/20 bg-white/50 p-8 text-center text-sm text-slate-500">
              No reviews yet. Be the first to share your experience.
            </div>
          ) : (
            reviews.map((review) => (
              <article
                key={review.id}
                className="rounded-2xl border border-emerald/10 bg-white p-6"
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-emerald">
                      {review.customerName || "Verified customer"}
                    </p>
                    <p className="text-xs text-slate-400">
                      {formatDate(review.createdAt)}
                    </p>
                  </div>
                  <span className="flex text-gold">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star
                        key={index}
                        className={`h-4 w-4 ${index < review.rating ? "fill-current" : "opacity-25"}`}
                      />
                    ))}
                  </span>
                </div>
                {review.comment && (
                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {review.comment}
                  </p>
                )}
              </article>
            ))
          )}
        </div>
        <div className="h-fit rounded-3xl bg-white p-6">
          <h3 className="font-display text-xl text-emerald">Write a review</h3>
          {user ? (
            <>
              <div className="mt-4 flex gap-1">
                {Array.from({ length: 5 }).map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setRating(index + 1)}
                    aria-label={`${index + 1} stars`}
                  >
                    <Star
                      className={`h-6 w-6 ${index < rating ? "fill-current text-gold" : "text-slate-300"}`}
                    />
                  </button>
                ))}
              </div>
              <div className="mt-4">
                <Textarea
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  rows={4}
                  placeholder="What did you love about this makhana?"
                />
              </div>
              <Button
                onClick={() => void submit()}
                loading={loading}
                className="mt-4 w-full"
              >
                Submit review
              </Button>
            </>
          ) : (
            <p className="mt-3 text-sm leading-6 text-slate-600">
              <Link
                href="/login"
                className="font-semibold text-emerald underline"
              >
                Sign in
              </Link>{" "}
              to share your experience with this product.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
