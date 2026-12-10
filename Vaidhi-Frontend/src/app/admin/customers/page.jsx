"use client";
import { useCallback, useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { Badge, Spinner } from "@/components/ui";
import {
  api,
  formatDate,
  formatPrice,
  statusColor,
  statusLabel,
} from "@/utils/helpers";
import { useApp } from "@/context/Providers";
export default function AdminCustomersPage() {
  const { notify } = useApp();
  const [customers, setCustomers] = useState(null);
  const [search, setSearch] = useState("");
  const [detail, setDetail] = useState(null);
  const load = useCallback(async () => {
    const data = await api.get(
      `/api/admin/customers?search=${encodeURIComponent(search)}`,
    );
    setCustomers(data.customers);
  }, [search]);
  useEffect(() => {
    const timer = setTimeout(() => void load(), 200);
    return () => clearTimeout(timer);
  }, [load]);
  async function view(id) {
    const data = await api.get(`/api/admin/customers/${id}`);
    setDetail(data);
  }
  async function toggle(customer) {
    await api.patch(`/api/admin/customers/${customer.id}`, {
      isActive: !customer.isActive,
    });
    notify(
      customer.isActive ? "Customer deactivated" : "Customer activated",
      "info",
    );
    await load();
  }
  if (!customers) return <Spinner label="Loading customers…" />;
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.25em] text-brown">
          Relationships
        </p>
        <h1 className="mt-1 font-display text-3xl text-emerald">Customers</h1>
      </div>
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email or phone…"
          className="w-full rounded-xl border border-emerald/15 bg-white py-2.5 pl-10 pr-4 text-sm"
        />
      </div>
      <div className="overflow-hidden rounded-2xl border border-emerald/10 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[840px] text-left text-sm">
            <thead className="bg-cream text-xs uppercase tracking-wider text-emerald">
              <tr>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Phone</th>
                <th className="px-5 py-3">Joined</th>
                <th className="px-5 py-3">Orders</th>
                <th className="px-5 py-3">Spent</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr
                  key={customer.id}
                  className="border-t border-emerald/5 hover:bg-cream/40"
                >
                  <td className="px-5 py-4">
                    <p className="font-semibold text-emerald">
                      {customer.name}
                    </p>
                    <p className="text-xs text-slate-400">{customer.email}</p>
                  </td>
                  <td className="px-5 py-4 text-slate-500">
                    {customer.phone || "—"}
                  </td>
                  <td className="px-5 py-4 text-slate-500">
                    {formatDate(customer.createdAt)}
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {customer.orderCount}
                  </td>
                  <td className="px-5 py-4 font-semibold text-emerald">
                    {formatPrice(customer.totalSpent)}
                  </td>
                  <td className="px-5 py-4">
                    <Badge
                      className={
                        customer.isActive
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-red-100 text-red-800"
                      }
                    >
                      {customer.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => void view(customer.id)}
                      className="mr-3 text-xs font-semibold text-emerald hover:underline"
                    >
                      View
                    </button>
                    <button
                      onClick={() => void toggle(customer)}
                      className={`text-xs font-semibold hover:underline ${customer.isActive ? "text-red-600" : "text-emerald"}`}
                    >
                      {customer.isActive ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
              {customers.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    No customers yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {detail && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-deep/70 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-display text-2xl text-emerald">
                  {detail.customer.name}
                </h2>
                <p className="text-sm text-slate-500">
                  {detail.customer.email} ·{" "}
                  {detail.customer.phone || "No phone"}
                </p>
              </div>
              <button onClick={() => setDetail(null)}>
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>
            <h3 className="mt-6 font-display text-lg text-emerald">
              Order history
            </h3>
            <div className="mt-3 space-y-2">
              {detail.orders.length === 0 && (
                <p className="text-sm text-slate-500">No orders yet.</p>
              )}
              {detail.orders.map((order) => (
                <div
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-cream/60 p-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-emerald">
                      {order.orderNumber}
                    </p>
                    <p className="text-xs text-slate-400">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <Badge className={statusColor(order.orderStatus)}>
                    {statusLabel(order.orderStatus)}
                  </Badge>
                  <p className="font-semibold text-emerald">
                    {formatPrice(order.totalAmount)}
                  </p>
                </div>
              ))}
            </div>
            <h3 className="mt-6 font-display text-lg text-emerald">
              Saved addresses
            </h3>
            <div className="mt-3 space-y-2">
              {detail.addresses.length === 0 && (
                <p className="text-sm text-slate-500">No saved addresses.</p>
              )}
              {detail.addresses.map((address) => (
                <p
                  key={address.id}
                  className="rounded-xl border border-emerald/10 p-3 text-sm text-slate-600"
                >
                  {address.street}, {address.city}, {address.state} –{" "}
                  {address.pincode}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
