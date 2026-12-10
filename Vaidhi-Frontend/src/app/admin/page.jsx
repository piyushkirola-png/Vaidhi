"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  IndianRupee,
  Package,
  ShoppingCart,
  TrendingUp,
  Users,
} from "lucide-react";
import { Badge, Spinner } from "@/components/ui";
import {
  api,
  formatDate,
  formatPrice,
  statusColor,
  statusLabel,
} from "@/utils/helpers";
export default function AdminDashboard() {
  const [data, setData] = useState(null);
  useEffect(() => {
    void api
      .get("/api/admin/stats")
      .then(setData)
      .catch(() => setData(null));
  }, []);
  if (!data) return <Spinner label="Loading business insights…" />;
  const maxRevenue = Math.max(...data.sales.map((day) => day.revenue), 1);
  const cards = [
    {
      label: "Total revenue",
      value: formatPrice(data.stats.totalRevenue),
      icon: IndianRupee,
      note: "Verified + COD sales",
    },
    {
      label: "Total orders",
      value: data.stats.totalOrders,
      icon: ShoppingCart,
      note: `${data.stats.pendingOrders} need attention`,
    },
    {
      label: "Products",
      value: data.stats.totalProducts,
      icon: Package,
      note: "In your catalog",
    },
    {
      label: "Customers",
      value: data.stats.totalCustomers,
      icon: Users,
      note: "Registered accounts",
    },
    {
      label: "Pending orders",
      value: data.stats.pendingOrders,
      icon: TrendingUp,
      note: "To process",
    },
    {
      label: "Delivered",
      value: data.stats.deliveredOrders,
      icon: Package,
      note: "Successfully completed",
    },
  ];
  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-brown">
            Overview
          </p>
          <h1 className="mt-1 font-display text-3xl text-emerald md:text-4xl">
            Good morning, here’s your store
          </h1>
        </div>
        <Link
          href="/admin/products?action=new"
          className="rounded-full bg-emerald px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest"
        >
          + Add new product
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-emerald/10 bg-white p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-500">{card.label}</p>
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-cream text-emerald">
                <card.icon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold text-emerald">{card.value}</p>
            <p className="mt-1 text-[11px] text-slate-400">{card.note}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section className="rounded-2xl border border-emerald/10 bg-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl text-emerald">
                Revenue — last 7 days
              </h2>
              <p className="text-xs text-slate-500">
                Daily verified and COD sales
              </p>
            </div>
            <p className="text-sm font-bold text-emerald">
              {formatPrice(
                data.sales.reduce((sum, day) => sum + day.revenue, 0),
              )}
            </p>
          </div>
          <div className="mt-8 flex h-56 items-end gap-2 sm:gap-4">
            {data.sales.map((day) => (
              <div
                key={day.day}
                className="flex h-full flex-1 flex-col items-center justify-end gap-2"
              >
                <span className="text-[10px] text-slate-400">
                  {day.revenue > 0 ? formatPrice(day.revenue) : ""}
                </span>
                <div
                  className="w-full max-w-12 rounded-t-lg bg-gradient-to-t from-emerald to-gold transition-all"
                  style={{
                    height: `${Math.max((day.revenue / maxRevenue) * 100, day.revenue > 0 ? 8 : 2)}%`,
                  }}
                  title={`${day.orders} orders`}
                />
                <span className="text-xs text-slate-500">{day.label}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="rounded-2xl border border-emerald/10 bg-white p-6">
          <h2 className="font-display text-xl text-emerald">Order pipeline</h2>
          <div className="mt-5 space-y-4">
            {data.statusBreakdown.length === 0 && (
              <p className="text-sm text-slate-500">No orders yet.</p>
            )}
            {data.statusBreakdown.map((row) => {
              const total =
                data.statusBreakdown.reduce(
                  (sum, item) => sum + Number(item.value),
                  0,
                ) || 1;
              return (
                <div key={row.status}>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-600">
                      {statusLabel(row.status)}
                    </span>
                    <span className="font-semibold text-emerald">
                      {row.value}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-cream">
                    <div
                      className="h-full rounded-full bg-emerald"
                      style={{ width: `${(Number(row.value) / total) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          {data.lowStock.length > 0 && (
            <div className="mt-7 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-amber-800">
                <AlertTriangle className="h-4 w-4" /> Low stock alert
              </p>
              <div className="mt-2 space-y-1">
                {data.lowStock.map((item) => (
                  <Link
                    key={item.id}
                    href={`/admin/products`}
                    className="flex justify-between text-xs text-amber-900 hover:underline"
                  >
                    <span className="truncate pr-2">{item.name}</span>
                    <span className="font-bold">{item.stock} left</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      <section className="overflow-hidden rounded-2xl border border-emerald/10 bg-white">
        <div className="flex items-center justify-between p-6">
          <h2 className="font-display text-xl text-emerald">Recent orders</h2>
          <Link
            href="/admin/orders"
            className="text-sm font-semibold text-brown hover:underline"
          >
            View all →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-cream text-xs uppercase tracking-wider text-emerald">
              <tr>
                <th className="px-6 py-3">Order</th>
                <th className="px-6 py-3">Customer</th>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Payment</th>
                <th className="px-6 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {data.recentOrders.map((order) => (
                <tr
                  key={order.id}
                  className="border-t border-emerald/5 hover:bg-cream/50"
                >
                  <td className="px-6 py-4">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-semibold text-emerald hover:underline"
                    >
                      {order.orderNumber}
                    </Link>
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    {order.customerName}
                  </td>
                  <td className="px-6 py-4 text-slate-500">
                    {formatDate(order.createdAt)}
                  </td>
                  <td className="px-6 py-4">
                    <Badge className={statusColor(order.orderStatus)}>
                      {statusLabel(order.orderStatus)}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <Badge className={statusColor(order.paymentStatus)}>
                      {statusLabel(order.paymentStatus)}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-right font-semibold text-emerald">
                    {formatPrice(order.totalAmount)}
                  </td>
                </tr>
              ))}
              {data.recentOrders.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-slate-500"
                  >
                    No orders yet — your first sale is around the corner.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
