export { classNames } from "./classnames";
export { api } from "@/services/api";

export function formatPrice(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

export function discountPercent(price, discountPrice) {
  if (!discountPrice || discountPrice >= price) return 0;
  return Math.round(((price - discountPrice) / price) * 100);
}

export function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function sellingPrice(product) {
  return product.discountPrice && product.discountPrice > 0
    ? product.discountPrice
    : product.price;
}

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
];

export function statusLabel(status) {
  return status ? status.charAt(0).toUpperCase() + status.slice(1) : "—";
}

export function statusColor(status) {
  const map = {
    pending: "bg-amber-100 text-amber-800",
    created: "bg-amber-100 text-amber-800",
    confirmed: "bg-blue-100 text-blue-800",
    processing: "bg-indigo-100 text-indigo-800",
    shipped: "bg-purple-100 text-purple-800",
    delivered: "bg-emerald-100 text-emerald-800",
    paid: "bg-emerald-100 text-emerald-800",
    cancelled: "bg-red-100 text-red-800",
    failed: "bg-red-100 text-red-800",
    refunded: "bg-slate-200 text-slate-700",
    new: "bg-amber-100 text-amber-800",
    read: "bg-slate-100 text-slate-700",
    resolved: "bg-emerald-100 text-emerald-800",
  };
  return map[status] || "bg-slate-100 text-slate-700";
}
