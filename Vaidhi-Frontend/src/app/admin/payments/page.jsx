"use client";
import { useEffect, useState } from "react";
import { Badge, Select, Spinner } from "@/components/ui";
import {
  api,
  formatDate,
  formatPrice,
  statusColor,
  statusLabel,
} from "@/utils/helpers";
export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState(null);
  const [gateway, setGateway] = useState("all");
  const [status, setStatus] = useState("all");
  useEffect(() => {
    void api
      .get("/api/admin/payments")
      .then((data) => setPayments(data.payments));
  }, []);
  if (!payments) return <Spinner label="Loading transactions…" />;
  const filtered = payments.filter(
    (payment) =>
      (gateway === "all" || payment.gateway === gateway) &&
      (status === "all" || payment.status === status),
  );
  const collected = filtered
    .filter((payment) => payment.status === "paid")
    .reduce((sum, payment) => sum + payment.amount, 0);
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.25em] text-brown">
          Finance
        </p>
        <h1 className="mt-1 font-display text-3xl text-emerald">Payments</h1>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-emerald/10 bg-white p-5">
          <p className="text-xs text-slate-500">Transactions</p>
          <p className="mt-1 text-2xl font-bold text-emerald">
            {filtered.length}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald/10 bg-white p-5">
          <p className="text-xs text-slate-500">Collected (filtered)</p>
          <p className="mt-1 text-2xl font-bold text-emerald">
            {formatPrice(collected)}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald/10 bg-white p-5">
          <p className="text-xs text-slate-500">Failed / pending</p>
          <p className="mt-1 text-2xl font-bold text-amber-700">
            {
              filtered.filter((payment) =>
                ["failed", "pending", "created"].includes(payment.status),
              ).length
            }
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="w-full sm:w-48">
          <Select value={gateway} onChange={(e) => setGateway(e.target.value)}>
            <option value="all">All gateways</option>
            <option value="razorpay">Razorpay</option>
            <option value="cashfree">Cashfree</option>
            <option value="cod">COD</option>
          </Select>
        </div>
        <div className="w-full sm:w-48">
          <Select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">All statuses</option>
            <option value="paid">Paid</option>
            <option value="created">Created</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </Select>
        </div>
      </div>
      <div className="overflow-hidden rounded-2xl border border-emerald/10 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[940px] text-left text-sm">
            <thead className="bg-cream text-xs uppercase tracking-wider text-emerald">
              <tr>
                <th className="px-5 py-3">Transaction</th>
                <th className="px-5 py-3">Order</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Gateway</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((payment) => (
                <tr
                  key={payment.id}
                  className="border-t border-emerald/5 hover:bg-cream/40"
                >
                  <td className="px-5 py-4">
                    <p className="font-mono text-xs text-emerald">
                      {payment.gatewayPaymentId ||
                        payment.gatewayOrderId ||
                        "—"}
                    </p>
                    {payment.method && (
                      <p className="text-xs text-slate-400">{payment.method}</p>
                    )}
                  </td>
                  <td className="px-5 py-4 font-semibold text-emerald">
                    {payment.orderNumber || "—"}
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-slate-600">{payment.customerName}</p>
                    <p className="text-xs text-slate-400">
                      {payment.customerEmail}
                    </p>
                  </td>
                  <td className="px-5 py-4 uppercase text-slate-500">
                    {payment.gateway}
                  </td>
                  <td className="px-5 py-4">
                    <Badge className={statusColor(payment.status)}>
                      {statusLabel(payment.status)}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 text-slate-500">
                    {formatDate(payment.createdAt)}
                  </td>
                  <td className="px-5 py-4 text-right font-semibold text-emerald">
                    {formatPrice(payment.amount)}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    No transactions found.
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
