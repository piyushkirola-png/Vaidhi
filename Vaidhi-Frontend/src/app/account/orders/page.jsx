"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Package } from "lucide-react";
import { PageHero, EmptyState, Spinner, Badge } from "@/components/ui";
import {
  api,
  formatDate,
  formatPrice,
  statusColor,
  statusLabel,
} from "@/utils/helpers";
export default function OrdersPage() {
  const [orders, setOrders] = useState(null);
  useEffect(() => {
    void api
      .get("/api/orders")
      .then((data) => setOrders(data.orders))
      .catch(() => setOrders([]));
  }, []);
  if (!orders) return <Spinner label="Fetching your orders…" />;
  return (
    <>
      <PageHero
        crumb="Your account"
        title="My orders"
        subtitle="Track deliveries, view invoices and manage payments."
      />
      <div className="mx-auto max-w-5xl px-4 py-10 lg:px-8">
        {orders.length === 0 ? (
          <EmptyState
            icon={<Package className="h-12 w-12" />}
            title="No orders yet"
            description="Your future makhana orders will appear here."
            action={
              <Link
                href="/products"
                className="rounded-full bg-emerald px-6 py-2.5 text-sm text-white"
              >
                Start shopping
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Link
                key={order.id}
                href={`/account/orders/${order.id}`}
                className="block rounded-2xl border border-emerald/10 bg-white p-5 transition hover:border-gold hover:shadow-lg sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-brown">
                      Order {order.orderNumber}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {formatDate(order.createdAt)} · {order.itemCount} item
                      {order.itemCount === 1 ? "" : "s"}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge className={statusColor(order.orderStatus)}>
                      {statusLabel(order.orderStatus)}
                    </Badge>
                    <Badge className={statusColor(order.paymentStatus)}>
                      Payment: {statusLabel(order.paymentStatus)}
                    </Badge>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-emerald/10 pt-4">
                  <p className="text-sm text-slate-500">
                    {order.paymentMethod === "cod"
                      ? "Cash on Delivery"
                      : order.paymentMethod === "razorpay"
                        ? "Paid via Razorpay"
                        : "Paid via Cashfree"}
                  </p>
                  <p className="flex items-center gap-3">
                    <span className="text-lg font-bold text-emerald">
                      {formatPrice(order.totalAmount)}
                    </span>
                    <ArrowRight className="h-4 w-4 text-gold" />
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
