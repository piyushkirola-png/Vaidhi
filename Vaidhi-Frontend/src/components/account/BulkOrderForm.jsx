"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useApp } from "@/context/Providers";
import { Button, Spinner } from "@/components/ui";
import { api, formatPrice, sellingPrice } from "@/utils/helpers";

let rowSeq = 1;
const nextKey = () => `row-${rowSeq++}`;

function emptyRow() {
  return { key: nextKey(), productId: "", quantity: 1 };
}

export function BulkOrderForm() {
  const router = useRouter();
  const { notify, refreshCart } = useApp();
  const [products, setProducts] = useState([]);
  const [rows, setRows] = useState([emptyRow()]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const data = await api.get("/api/products", {
          params: { limit: 100, sort: "newest" },
        });
        if (!cancelled) setProducts(data.products || []);
      } catch (error) {
        if (!cancelled)
          notify(
            error instanceof Error ? error.message : "Could not load products",
            "error",
          );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [notify]);

  const productMap = useMemo(() => {
    const map = new Map();
    for (const p of products) map.set(Number(p.id), p);
    return map;
  }, [products]);

  const updateRow = useCallback((key, patch) => {
    setRows((current) =>
      current.map((row) => (row.key === key ? { ...row, ...patch } : row)),
    );
  }, []);

  const handleProductChange = (key, productId) => {
    const product = productMap.get(Number(productId));
    if (!product) {
      updateRow(key, { productId: "", quantity: 1 });
      return;
    }
    const moq = Math.max(1, Number(product.moq || 1));
    updateRow(key, { productId, quantity: moq });
  };

  const handleQuantityChange = (key, rawValue) => {
    const row = rows.find((r) => r.key === key);
    if (!row) return;
    const product = productMap.get(Number(row.productId));
    const value = Number(rawValue);
    if (!Number.isFinite(value) || value < 1) {
      updateRow(key, { quantity: 1 });
      return;
    }
    const capped = product
      ? Math.min(Math.floor(value), Number(product.stock || value))
      : Math.floor(value);
    updateRow(key, { quantity: capped });
  };

  const addRow = () => {
    setRows((current) => [...current, emptyRow()]);
  };

  const removeRow = (key) => {
    setRows((current) => {
      if (current.length === 1) return [emptyRow()];
      return current.filter((row) => row.key !== key);
    });
  };

  const validation = useMemo(() => {
    const issues = [];
    const seen = new Set();
    const cleaned = [];
    rows.forEach((row, index) => {
      const product = productMap.get(Number(row.productId));
      const label = `Row ${index + 1}`;
      if (!product) {
        issues.push(`${label}: choose a product`);
        return;
      }
      if (seen.has(product.id)) {
        issues.push(`${label}: ${product.name} is already in another row`);
        return;
      }
      seen.add(product.id);
      const stock = Number(product.stock);
      const moq = Math.max(1, Number(product.moq || 1));
      const step = Math.max(1, Number(product.quantityStep || 1));
      const qty = Number(row.quantity);
      if (stock < 1) {
        issues.push(`${label}: ${product.name} is out of stock`);
        return;
      }
      if (qty < moq) {
        issues.push(`${label}: minimum for ${product.name} is ${moq}`);
        return;
      }
      if (qty > stock) {
        issues.push(`${label}: only ${stock} of ${product.name} available`);
        return;
      }
      if (step > 1 && qty % step !== 0) {
        issues.push(
          `${label}: quantity for ${product.name} must be a multiple of ${step}`,
        );
        return;
      }
      cleaned.push({ productId: product.id, quantity: qty });
    });
    return { issues, cleaned };
  }, [rows, productMap]);

  const estimatedSubtotal = useMemo(() => {
    return validation.cleaned.reduce((sum, item) => {
      const product = productMap.get(item.productId);
      if (!product) return sum;
      return sum + sellingPrice(product) * item.quantity;
    }, 0);
  }, [validation.cleaned, productMap]);

  const canSubmit =
    !submitting &&
    validation.cleaned.length > 0 &&
    validation.issues.length === 0;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      await api.post("/api/cart/bulk", { items: validation.cleaned });
      await refreshCart();
      notify("Bulk order added to your cart");
      router.push("/cart");
    } catch (error) {
      notify(
        error instanceof Error
          ? error.message
          : "Could not add bulk order to cart",
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner label="Loading products…" />;

  return (
    <form
      onSubmit={(event) => void handleSubmit(event)}
      className="rounded-3xl border border-emerald/10 bg-white p-6 md:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl text-emerald">
            Bulk order builder
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Pick multiple products and quantities — we will add them all to your
            cart in one go.
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={addRow}
          className="shrink-0"
        >
          <Plus className="h-4 w-4" /> Add product
        </Button>
      </div>

      <div className="mt-6 space-y-4">
        {rows.map((row, index) => {
          const product = productMap.get(Number(row.productId));
          const moq = product ? Math.max(1, Number(product.moq || 1)) : 1;
          const step = product
            ? Math.max(1, Number(product.quantityStep || 1))
            : 1;
          const stock = product ? Number(product.stock) : null;
          const lineTotal = product
            ? sellingPrice(product) * Number(row.quantity || 0)
            : 0;

          return (
            <div
              key={row.key}
              className="grid gap-3 rounded-2xl border border-emerald/10 bg-cream/40 p-4 sm:grid-cols-[1fr_140px_auto]"
            >
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-brown">
                  Product
                </label>
                <select
                  value={row.productId}
                  onChange={(event) =>
                    handleProductChange(row.key, event.target.value)
                  }
                  className="w-full rounded-xl border border-emerald/20 bg-white px-3 py-2.5 text-sm text-emerald focus:border-gold focus:outline-none"
                >
                  <option value="">Select a product…</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id} disabled={p.stock < 1}>
                      {p.name} · {p.weight}
                      {p.stock < 1 ? " (Out of stock)" : ""}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-brown">
                  Quantity
                </label>
                <input
                  type="number"
                  value={row.quantity}
                  min={moq}
                  step={step}
                  max={stock || undefined}
                  onChange={(event) =>
                    handleQuantityChange(row.key, event.target.value)
                  }
                  disabled={!product}
                  className="w-full rounded-xl border border-emerald/20 bg-white px-3 py-2.5 text-sm text-emerald focus:border-gold focus:outline-none disabled:opacity-50"
                />
              </div>
              <div className="flex items-end justify-between gap-2 sm:flex-col sm:items-end">
                <div className="text-right">
                  <p className="text-[10px] uppercase tracking-wide text-brown">
                    Line total
                  </p>
                  <p className="text-sm font-bold text-emerald">
                    {product ? formatPrice(lineTotal) : "—"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeRow(row.key)}
                  className="rounded-full p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                  aria-label={`Remove row ${index + 1}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              {product && (moq > 1 || step > 1) && (
                <p className="text-xs text-brown sm:col-span-3">
                  {moq > 1 && `Minimum: ${moq}`}
                  {moq > 1 && step > 1 && " · "}
                  {step > 1 && `Multiples of ${step}`}
                  {stock !== null && ` · ${stock} in stock`}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {validation.issues.length > 0 && (
        <ul className="mt-4 space-y-1 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-800">
          {validation.issues.map((issue) => (
            <li key={issue}>• {issue}</li>
          ))}
        </ul>
      )}

      <div className="mt-6 flex flex-wrap items-end justify-between gap-3 border-t border-emerald/10 pt-5">
        <div>
          <p className="text-xs uppercase tracking-wide text-brown">
            Estimated subtotal
          </p>
          <p className="font-display text-2xl text-emerald">
            {formatPrice(estimatedSubtotal)}
          </p>
          <p className="text-[11px] text-slate-500">
            Final totals including shipping and coupons are calculated in the
            cart.
          </p>
        </div>
        <Button
          type="submit"
          size="lg"
          loading={submitting}
          disabled={!canSubmit}
        >
          <ShoppingBag className="h-4 w-4" /> Add bulk order to cart
        </Button>
      </div>
    </form>
  );
}
