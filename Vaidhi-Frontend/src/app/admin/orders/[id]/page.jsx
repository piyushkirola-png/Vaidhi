"use client";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Mail, MapPin, Phone, Save } from "lucide-react";
import { Badge, Button, Select, Spinner } from "@/components/ui";
import ShipmentPanel from "@/components/admin/ShipmentPanel";
import {
  api,
  formatDate,
  formatPrice,
  ORDER_STATUSES,
  statusColor,
  statusLabel,
} from "@/utils/helpers";
import { useApp } from "@/context/Providers";

export default function AdminOrderDetailPage() {
  const params = useParams();
  const { notify } = useApp();
  const [data, setData] = useState(null);
  const [orderStatus, setOrderStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const result = await api.get(`/api/admin/orders/${params.id}`);
    setData(result);
    setOrderStatus(result.order.orderStatus);
    setPaymentStatus(result.order.paymentStatus);
  }, [params.id]);

  useEffect(() => {
    void load();
  }, [load]);

  async function save() {
    setSaving(true);
    try {
      await api.patch(`/api/admin/orders/${params.id}`, {
        orderStatus,
        paymentStatus,
      });
      notify("Order updated");
      await load();
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Could not update order",
        "error",
      );
    } finally {
      setSaving(false);
    }
  }

  if (!data) return <Spinner label="Loading order…" />;
  const { order, items, payments } = data;
  const address = order.shippingAddress || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/orders"
            className="flex items-center gap-1 text-xs text-brown hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to orders
          </Link>
          <h1 className="mt-2 font-display text-3xl text-emerald">
            {order.orderNumber}
          </h1>
          <p className="text-sm text-slate-500">
            Placed {formatDate(order.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge className={statusColor(order.orderStatus)}>
            {statusLabel(order.orderStatus)}
          </Badge>
          <Badge className={statusColor(order.paymentStatus)}>
            {statusLabel(order.paymentStatus)}
          </Badge>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-emerald/10 bg-white p-6">
            <h2 className="font-display text-xl text-emerald">Items</h2>
            <div className="mt-4 space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 border-b border-emerald/5 pb-4 last:border-0 last:pb-0"
                >
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-cream">
                    {item.productImage && (
                      <Image
                        src={item.productImage}
                        alt=""
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-emerald">
                      {item.productName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {item.weight} · {formatPrice(item.price)} ×{" "}
                      {item.quantity}
                    </p>
                  </div>
                  <p className="font-semibold text-emerald">
                    {formatPrice(item.total)}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-5 space-y-2 border-t border-emerald/10 pt-4 text-sm">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-emerald">
                  <span>
                    Discount {order.couponCode && `(${order.couponCode})`}
                  </span>
                  <span>− {formatPrice(order.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-500">
                <span>Delivery (customer charge)</span>
                <span>
                  {order.shippingAmount === 0
                    ? "Free"
                    : formatPrice(order.shippingAmount)}
                </span>
              </div>
              {order.fshipShippingCost !== null &&
                order.fshipShippingCost !== undefined && (
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>FShip shipping cost</span>
                    <span>{formatPrice(order.fshipShippingCost)}</span>
                  </div>
                )}
              {order.fshipCodCharge !== null &&
                order.fshipCodCharge !== undefined &&
                Number(order.fshipCodCharge) > 0 && (
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>FShip COD charge</span>
                    <span>{formatPrice(order.fshipCodCharge)}</span>
                  </div>
                )}
              <div className="flex justify-between pt-2 text-lg font-bold text-emerald">
                <span>Total</span>
                <span>{formatPrice(order.totalAmount)}</span>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-emerald/10 bg-white p-6">
            <h2 className="font-display text-xl text-emerald">
              Payment activity
            </h2>
            {payments.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">No payment records.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {payments.map((payment) => (
                  <div
                    key={payment.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-cream/60 p-4 text-sm"
                  >
                    <div>
                      <p className="font-semibold capitalize text-emerald">
                        {payment.gateway} · {payment.status}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatDate(payment.createdAt)}{" "}
                        {payment.gatewayPaymentId &&
                          `· ${payment.gatewayPaymentId}`}{" "}
                        {payment.method && `· ${payment.method}`}
                      </p>
                    </div>
                    <p className="font-bold text-emerald">
                      {formatPrice(payment.amount)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="space-y-6">
          {/* FShip shipment + tracking controls */}
          <ShipmentPanel order={order} onUpdated={load} />

          <section className="rounded-2xl border border-emerald/10 bg-white p-6">
            <h2 className="font-display text-xl text-emerald">Update order</h2>
            <div className="mt-4 space-y-4">
              <Select
                label="Fulfilment status"
                value={orderStatus}
                onChange={(e) => setOrderStatus(e.target.value)}
              >
                {ORDER_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {statusLabel(status)}
                  </option>
                ))}
              </Select>
              <Select
                label="Payment status"
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value)}
              >
                {["pending", "created", "paid", "failed", "refunded"].map(
                  (status) => (
                    <option key={status} value={status}>
                      {statusLabel(status)}
                    </option>
                  ),
                )}
              </Select>
              <Button
                onClick={() => void save()}
                loading={saving}
                className="w-full"
              >
                <Save className="h-4 w-4" /> Save update
              </Button>
              <p className="text-[11px] leading-5 text-slate-400">
                Cancelling or refunding restores item stock once. Marking a COD
                order delivered marks its payment as paid.
              </p>
            </div>
          </section>
          <section className="rounded-2xl border border-emerald/10 bg-white p-6">
            <h2 className="font-display text-xl text-emerald">Customer</h2>
            <div className="mt-4 space-y-2 text-sm text-slate-600">
              <p className="font-semibold text-emerald">{order.customerName}</p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-gold" /> {order.customerEmail}
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-gold" /> {order.customerPhone}
              </p>
            </div>
          </section>
          <section className="rounded-2xl border border-emerald/10 bg-white p-6">
            <h2 className="flex items-center gap-2 font-display text-xl text-emerald">
              <MapPin className="h-5 w-5 text-gold" /> Delivery
            </h2>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              {address.houseNo} {address.street}
              <br />
              {address.addressLine && (
                <>
                  {address.addressLine}
                  <br />
                </>
              )}
              {address.city}, {address.state} – {address.pincode}
            </p>
            {order.notes && (
              <p className="mt-3 rounded-xl bg-cream p-3 text-xs text-brown">
                Note: {order.notes}
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}