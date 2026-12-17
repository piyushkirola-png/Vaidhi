"use client";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  RefreshCw,
  Truck,
  XCircle,
} from "lucide-react";
import { useApp } from "@/context/Providers";
import { Badge, Button, PageHero, Spinner } from "@/components/ui";
import TrackingTimeline from "@/components/orders/TrackingTimeline";
import {
  api,
  formatDate,
  formatPrice,
  statusColor,
  statusLabel,
} from "@/utils/helpers";

function loadScript(src) {
  return new Promise((resolve) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve(true);
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const steps = ["pending", "confirmed", "processing", "shipped", "delivered"];

function OrderDetailContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { notify, refreshCart } = useApp();
  const [data, setData] = useState(null);
  const [tracking, setTracking] = useState(null);
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [retrying, setRetrying] = useState(false);

  const load = useCallback(async () => {
    try {
      const result = await api.get(`/api/orders/${params.id}`);
      setData(result);
    } catch {
      setData(null);
    }
  }, [params.id]);

  const loadTracking = useCallback(
    async (refresh = false) => {
      setTrackingLoading(true);
      try {
        const result = await api.get(
          `/api/orders/${params.id}/tracking${refresh ? "?refresh=1" : ""}`,
        );
        setTracking(result);
      } catch {
        setTracking(null);
      } finally {
        setTrackingLoading(false);
      }
    },
    [params.id],
  );

  useEffect(() => {
    void load();
    void loadTracking(false);
  }, [load, loadTracking]);

  useEffect(() => {
    const gateway = searchParams.get("gateway");
    const gatewayOrderId = searchParams.get("order_id");
    if (
      gateway === "cashfree" &&
      gatewayOrderId &&
      data?.order.paymentStatus !== "paid"
    ) {
      void api
        .post("/api/payments/cashfree/verify", {
          orderId: Number(params.id),
          gatewayOrderId,
        })
        .then((result) => {
          if (result.verified) notify("Payment confirmed. Thank you!");
          else if (result.message) notify(result.message, "info");
          return load();
        })
        .catch(() => undefined);
    }
  }, [searchParams, data?.order.paymentStatus, params.id, load, notify]);

  async function retryPayment() {
    if (!data) return;
    setRetrying(true);
    try {
      const payment = await api.post("/api/payments/retry", {
        orderId: data.order.id,
      });
      if (payment.type === "already_paid") {
        await load();
        return;
      }
      if (payment.type === "razorpay") {
        const loaded = await loadScript(
          "https://checkout.razorpay.com/v1/checkout.js",
        );
        if (!loaded || !window.Razorpay)
          throw new Error("Could not load Razorpay");
        const checkout = new window.Razorpay({
          key: payment.keyId,
          amount: payment.amount,
          currency: payment.currency,
          name: payment.merchantName,
          description: `Order ${payment.orderNumber}`,
          order_id: payment.gatewayOrderId,
          prefill: payment.prefill,
          theme: { color: "#064E35" },
          handler: async (response) => {
            await api.post("/api/payments/razorpay/verify", {
              orderId: data.order.id,
              ...response,
            });
            notify("Payment successful!");
            await refreshCart();
            await load();
          },
          modal: { ondismiss: () => setRetrying(false) },
        });
        checkout.open();
        return;
      }
      if (payment.type === "cashfree") {
        const loaded = await loadScript(
          "https://sdk.cashfree.com/js/v3/cashfree.js",
        );
        if (!loaded || !window.Cashfree)
          throw new Error("Could not load Cashfree");
        const cashfree = window.Cashfree({
          mode:
            String(payment.environment) === "production"
              ? "production"
              : "sandbox",
        });
        await cashfree.checkout({
          paymentSessionId: String(payment.paymentSessionId),
          redirectTarget: "_modal",
        });
        const result = await api.post("/api/payments/cashfree/verify", {
          orderId: data.order.id,
          gatewayOrderId: payment.gatewayOrderId,
        });
        if (result.verified) notify("Payment successful!");
        else notify(result.message || "Payment is still pending", "info");
        await load();
      }
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Could not start payment",
        "error",
      );
    } finally {
      setRetrying(false);
    }
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <Package className="mx-auto h-12 w-12 text-gold" />
        <h1 className="mt-4 font-display text-3xl text-emerald">
          Order not found
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          We couldn’t load this order. It may belong to another account.
        </p>
        <Link href="/account/orders" className="mt-6 inline-block">
          <Button>Back to my orders</Button>
        </Link>
      </div>
    );
  }

  const { order, items, payments } = data;
  const address = order.shippingAddress || {};
  const currentStep = steps.indexOf(order.orderStatus);
  const paymentNotice = searchParams.get("payment");

  return (
    <>
      <PageHero
        crumb={`Order ${order.orderNumber}`}
        title="Order details"
        subtitle={`Placed on ${formatDate(order.createdAt)}`}
      />
      <div className="mx-auto max-w-6xl px-4 py-10 lg:px-8">
        {paymentNotice === "success" && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            <CheckCircle2 className="h-5 w-5" /> Thank you! Your payment was
            verified and your order is confirmed.
          </div>
        )}
        {paymentNotice === "failed" && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <XCircle className="h-5 w-5" /> Payment was not completed. Your
            order is saved — you can retry below.
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-2">
            <Badge className={statusColor(order.orderStatus)}>
              {statusLabel(order.orderStatus)}
            </Badge>
            <Badge className={statusColor(order.paymentStatus)}>
              Payment: {statusLabel(order.paymentStatus)}
            </Badge>
          </div>
          <div className="flex gap-2">
            {order.paymentStatus !== "paid" &&
              order.paymentMethod !== "cod" &&
              order.orderStatus !== "cancelled" && (
                <Button onClick={() => void retryPayment()} loading={retrying}>
                  <RefreshCw className="h-4 w-4" /> Retry payment
                </Button>
              )}
            <Button
              variant="outline"
              onClick={() => router.push("/account/orders")}
            >
              All orders
            </Button>
          </div>
        </div>

        {!["cancelled", "refunded"].includes(order.orderStatus) && (
          <div className="mt-8 rounded-3xl border border-emerald/10 bg-white p-6 md:p-8">
            <div className="relative flex items-start justify-between">
              {steps.map((step, index) => {
                const isCompleted = index <= currentStep;
                const isLineCompleted = index < currentStep;
                return (
                  <div
                    key={step}
                    className="relative flex flex-1 flex-col items-center"
                  >
                    {index < steps.length - 1 && (
                      <div
                        className={`absolute left-1/2 top-[18px] h-0.5 w-full -translate-y-1/2 ${
                          isLineCompleted ? "bg-emerald" : "bg-cream"
                        }`}
                      />
                    )}
                    <div
                      className={`relative z-10 grid h-9 w-9 place-items-center rounded-full text-xs font-bold ${
                        isCompleted
                          ? "bg-emerald text-white"
                          : "bg-cream text-slate-400"
                      }`}
                    >
                      {index < currentStep ? "✓" : index + 1}
                    </div>
                    <p
                      className={`relative z-10 mt-2 text-center text-[10px] uppercase tracking-wider sm:text-xs ${
                        isCompleted ? "text-emerald" : "text-slate-400"
                      }`}
                    >
                      {statusLabel(step)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Real courier tracking (FShip) */}
        {(order.waybill || tracking?.waybill) && (
          <div className="mt-6">
            <TrackingTimeline
              tracking={tracking}
              loading={trackingLoading}
              onRefresh={() => void loadTracking(true)}
            />
          </div>
        )}

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
          <div className="space-y-6">
            <section className="rounded-3xl border border-emerald/10 bg-white p-6">
              <h2 className="font-display text-2xl text-emerald">Items</h2>
              <div className="mt-5 space-y-4">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 border-b border-emerald/5 pb-4 last:border-0 last:pb-0"
                  >
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-cream">
                      {item.productImage && (
                        <Image
                          src={item.productImage}
                          alt={item.productName}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-emerald">
                        {item.productName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {item.weight} · Qty {item.quantity}
                      </p>
                    </div>
                    <p className="text-sm font-bold text-emerald">
                      {formatPrice(item.total)}
                    </p>
                  </div>
                ))}
              </div>
            </section>
            <section className="rounded-3xl border border-emerald/10 bg-white p-6">
              <h2 className="flex items-center gap-2 font-display text-xl text-emerald">
                <MapPin className="h-5 w-5 text-gold" /> Delivery address
              </h2>
              <div className="mt-4 text-sm leading-7 text-slate-600">
                <p className="font-semibold text-emerald">
                  {order.customerName}
                </p>
                <p>
                  {address.houseNo} {address.street}
                </p>
                {address.addressLine && <p>{address.addressLine}</p>}
                <p>
                  {address.city}, {address.state} – {address.pincode}
                </p>
                <p>
                  {order.customerPhone} · {order.customerEmail}
                </p>
              </div>
            </section>
            {payments.length > 0 && (
              <section className="rounded-3xl border border-emerald/10 bg-white p-6">
                <h2 className="font-display text-xl text-emerald">
                  Payment activity
                </h2>
                <div className="mt-4 space-y-3">
                  {payments.map((payment) => (
                    <div
                      key={payment.id}
                      className="flex items-center justify-between text-sm"
                    >
                      <div>
                        <p className="font-medium capitalize text-emerald">
                          {payment.gateway} · {payment.status}
                        </p>
                        <p className="text-xs text-slate-400">
                          {formatDate(payment.createdAt)}{" "}
                          {payment.gatewayPaymentId &&
                            `· ${payment.gatewayPaymentId}`}
                        </p>
                      </div>
                      <p className="font-semibold text-emerald">
                        {formatPrice(payment.amount)}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
          <aside className="h-fit rounded-3xl bg-emerald p-6 text-lightgold">
            <h2 className="font-display text-2xl text-cream">Summary</h2>
            <div className="gold-divider my-5" />
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-gold">
                  <span>
                    Discount {order.couponCode && `(${order.couponCode})`}
                  </span>
                  <span>− {formatPrice(order.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery</span>
                <span>
                  {order.shippingAmount === 0
                    ? "Free"
                    : formatPrice(order.shippingAmount)}
                </span>
              </div>
            </div>
            <div className="gold-divider my-5" />
            <div className="flex items-center justify-between">
              <span className="font-semibold text-cream">Total</span>
              <span className="text-2xl font-bold text-gold">
                {formatPrice(order.totalAmount)}
              </span>
            </div>
            <p className="mt-4 text-xs text-lightgold/60">
              {order.paymentMethod === "cod"
                ? "Pay cash on delivery"
                : `Payment method: ${order.paymentMethod}`}
            </p>
            <div className="mt-6 flex items-center gap-2 text-xs text-lightgold/70">
              {order.orderStatus === "delivered" ? (
                <CheckCircle2 className="h-4 w-4 text-gold" />
              ) : order.orderStatus === "shipped" ? (
                <Truck className="h-4 w-4 text-gold" />
              ) : (
                <Clock className="h-4 w-4 text-gold" />
              )}
              {order.orderStatus === "delivered"
                ? "Delivered — enjoy your makhana!"
                : "We’ll update this page as your order moves."}
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}

export default function OrderDetailPage() {
  return (
    <Suspense fallback={<Spinner label="Loading order…" />}>
      <OrderDetailContent />
    </Suspense>
  );
}