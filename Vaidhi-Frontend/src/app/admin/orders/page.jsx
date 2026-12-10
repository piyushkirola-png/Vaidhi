"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Badge, Select, Spinner } from "@/components/ui";
import {
  api,
  formatDate,
  formatPrice,
  ORDER_STATUSES,
  statusColor,
  statusLabel,
} from "@/utils/helpers";
export default function AdminOrdersPage() {
  const [orders, setOrders] = useState(null);
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const load = useCallback(async () => {
    const params = new URLSearchParams();
    if (status !== "all") params.set("status", status);
    if (search) params.set("search", search);
    const data = await api.get(`/api/admin/orders?${params}`);
    setOrders(data.orders);
  }, [status, search]);
  useEffect(() => {
    const timer = setTimeout(() => void load(), 200);
    return () => clearTimeout(timer);
  }, [load]);
  if (!orders) return <Spinner label="Loading orders…" />;
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.25em] text-brown">
          Fulfilment
        </p>
        <h1 className="mt-1 font-display text-3xl text-emerald">
          Manage orders
        </h1>
      </div>
      <div className="flex flex-col gap-3 rounded-2xl border border-emerald/10 bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order number, customer or email…"
            className="w-full rounded-xl border border-emerald/15 py-2.5 pl-10 pr-4 text-sm"
          />
        </div>
        <div className="w-full sm:w-52">
          <Select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">All statuses</option>
            {ORDER_STATUSES.map((item) => (
              <option key={item} value={item}>
                {statusLabel(item)}
              </option>
            ))}
          </Select>
        </div>
      </div>
      <div className="overflow-hidden rounded-2xl border border-emerald/10 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="bg-cream text-xs uppercase tracking-wider text-emerald">
              <tr>
                <th className="px-5 py-3">Order</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Method</th>
                <th className="px-5 py-3">Payment</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="border-t border-emerald/5 hover:bg-cream/40"
                >
                  <td className="px-5 py-4">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-semibold text-emerald hover:underline"
                    >
                      {order.orderNumber}
                    </Link>
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-medium text-emerald">
                      {order.customerName}
                    </p>
                    <p className="text-xs text-slate-400">
                      {order.customerEmail}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-slate-500">
                    {formatDate(order.createdAt)}
                  </td>
                  <td className="px-5 py-4 uppercase text-slate-500">
                    {order.paymentMethod}
                  </td>
                  <td className="px-5 py-4">
                    <Badge className={statusColor(order.paymentStatus)}>
                      {statusLabel(order.paymentStatus)}
                    </Badge>
                  </td>
                  <td className="px-5 py-4">
                    <Badge className={statusColor(order.orderStatus)}>
                      {statusLabel(order.orderStatus)}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 text-right font-semibold text-emerald">
                    {formatPrice(order.totalAmount)}
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    No orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
