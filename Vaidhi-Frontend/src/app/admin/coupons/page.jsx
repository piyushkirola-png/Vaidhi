"use client";
import { useCallback, useEffect, useState } from "react";
import { Edit3, Plus, TicketPercent, Trash2 } from "lucide-react";
import { Button, Input, Select, Spinner, Textarea } from "@/components/ui";
import { api, formatDate, formatPrice } from "@/utils/helpers";
import { useApp } from "@/context/Providers";
const blank = {
  code: "",
  description: "",
  discountType: "percentage",
  discountValue: "10",
  minOrderAmount: "0",
  maxDiscount: "",
  usageLimit: "",
  expiresAt: "",
  isActive: true,
};
export default function CouponsAdmin() {
  const { notify } = useApp();
  const [coupons, setCoupons] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank);
  const [showForm, setShowForm] = useState(false);
  const load = useCallback(async () => {
    const data = await api.get("/api/admin/coupons");
    setCoupons(data.coupons);
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  function edit(coupon) {
    setEditing(coupon);
    setForm({
      code: coupon.code,
      description: coupon.description || "",
      discountType: coupon.discountType,
      discountValue: String(coupon.discountValue),
      minOrderAmount: String(coupon.minOrderAmount),
      maxDiscount: coupon.maxDiscount ? String(coupon.maxDiscount) : "",
      usageLimit: coupon.usageLimit ? String(coupon.usageLimit) : "",
      expiresAt: coupon.expiresAt ? coupon.expiresAt.slice(0, 10) : "",
      isActive: coupon.isActive,
    });
    setShowForm(true);
  }
  async function submit(event) {
    event.preventDefault();
    const payload = {
      ...form,
      discountValue: Number(form.discountValue),
      minOrderAmount: Number(form.minOrderAmount),
      maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : null,
      usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
      expiresAt: form.expiresAt || null,
    };
    if (editing) await api.patch(`/api/admin/coupons/${editing.id}`, payload);
    else await api.post("/api/admin/coupons", payload);
    notify(editing ? "Coupon updated" : "Coupon created");
    setShowForm(false);
    setEditing(null);
    setForm(blank);
    await load();
  }
  async function remove(coupon) {
    if (!window.confirm(`Delete coupon ${coupon.code}?`)) return;
    await api.delete(`/api/admin/coupons/${coupon.id}`);
    notify("Coupon deleted", "info");
    await load();
  }
  if (!coupons) return <Spinner label="Loading coupons…" />;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-brown">
            Promotions
          </p>
          <h1 className="mt-1 font-display text-3xl text-emerald">
            Coupons & discounts
          </h1>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setForm(blank);
            setShowForm(true);
          }}
        >
          <Plus className="h-4 w-4" /> Add coupon
        </Button>
      </div>
      {showForm && (
        <form
          onSubmit={(event) => void submit(event)}
          className="grid gap-4 rounded-2xl border border-emerald/10 bg-white p-6 md:grid-cols-3"
        >
          <Input
            label="Code"
            required
            value={form.code}
            onChange={(e) =>
              setForm({ ...form, code: e.target.value.toUpperCase() })
            }
          />
          <Select
            label="Discount type"
            value={form.discountType}
            onChange={(e) => setForm({ ...form, discountType: e.target.value })}
          >
            <option value="percentage">Percentage (%)</option>
            <option value="flat">Flat amount (₹)</option>
          </Select>
          <Input
            label="Discount value"
            type="number"
            min="1"
            required
            value={form.discountValue}
            onChange={(e) =>
              setForm({ ...form, discountValue: e.target.value })
            }
          />
          <Input
            label="Minimum order (₹)"
            type="number"
            min="0"
            value={form.minOrderAmount}
            onChange={(e) =>
              setForm({ ...form, minOrderAmount: e.target.value })
            }
          />
          <Input
            label="Maximum discount (₹)"
            type="number"
            min="0"
            value={form.maxDiscount}
            onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })}
          />
          <Input
            label="Usage limit"
            type="number"
            min="0"
            value={form.usageLimit}
            onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
          />
          <Input
            label="Expires on"
            type="date"
            value={form.expiresAt}
            onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
          />
          <label className="flex items-center gap-2 self-end pb-3 text-sm text-emerald">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="h-4 w-4 accent-emerald"
            />{" "}
            Active
          </label>
          <div className="md:col-span-3">
            <Textarea
              label="Description"
              rows={2}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </div>
          <div className="flex gap-2 md:col-span-3">
            <Button type="submit">
              {editing ? "Save changes" : "Create coupon"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {coupons.map((coupon) => (
          <article
            key={coupon.id}
            className="relative overflow-hidden rounded-2xl border border-emerald/10 bg-white p-6"
          >
            <TicketPercent className="absolute -right-3 -top-3 h-20 w-20 text-cream" />
            <div className="relative">
              <div className="flex items-start justify-between">
                <span className="rounded-lg bg-emerald px-3 py-1.5 font-mono text-sm font-bold tracking-wider text-gold">
                  {coupon.code}
                </span>
                <div className="flex gap-1">
                  <button
                    onClick={() => edit(coupon)}
                    className="rounded-lg p-2 text-emerald hover:bg-cream"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => void remove(coupon)}
                    className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="mt-4 text-2xl font-bold text-emerald">
                {coupon.discountType === "percentage"
                  ? `${coupon.discountValue}% off`
                  : `${formatPrice(coupon.discountValue)} off`}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Min order {formatPrice(coupon.minOrderAmount)}
                {coupon.maxDiscount
                  ? ` · Max discount ${formatPrice(coupon.maxDiscount)}`
                  : ""}
              </p>
              {coupon.description && (
                <p className="mt-3 text-xs leading-5 text-slate-600">
                  {coupon.description}
                </p>
              )}
              <div className="mt-4 flex items-center justify-between border-t border-emerald/10 pt-3 text-[11px] text-slate-400">
                <span>
                  Used {coupon.usedCount}
                  {coupon.usageLimit ? ` / ${coupon.usageLimit}` : ""}
                </span>
                <span>
                  {coupon.expiresAt
                    ? `Expires ${formatDate(coupon.expiresAt)}`
                    : "No expiry"}
                </span>
                <span
                  className={coupon.isActive ? "text-emerald" : "text-red-500"}
                >
                  {coupon.isActive ? "Active" : "Inactive"}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
