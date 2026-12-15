"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { Button, Input, Select, Textarea } from "@/components/ui";
import { api } from "@/utils/helpers";
import { useApp } from "@/context/Providers";

const empty = {
  name: "",
  slug: "",
  categoryId: "",
  ingredients: "",
  weight: "",
  price: "",
  discountPrice: "",
  expiryDate: "",
  image: "",
  images: [],
  shortDescription: "",
  description: "",
  careInstructions: "",
  stock: "0",
  isFeatured: false,
  isBestSelling: false,
  isActive: true,
};

function CompactInput({ label, className = "", ...props }) {
  return (
    <label className="block">
      {label && (
        <span className="mb-0.5 block text-[11px] font-medium text-forest">
          {label}
        </span>
      )}
      <input
        className={`w-full rounded-lg border border-emerald/15 bg-white px-2.5 py-1.5 text-xs text-ink placeholder:text-slate-400 ${className}`}
        {...props}
      />
    </label>
  );
}

function CompactSelect({ label, children, className = "", ...props }) {
  return (
    <label className="block">
      {label && (
        <span className="mb-0.5 block text-[11px] font-medium text-forest">
          {label}
        </span>
      )}
      <select
        className={`w-full rounded-lg border border-emerald/15 bg-white px-2.5 py-1.5 text-xs text-ink ${className}`}
        {...props}
      >
        {children}
      </select>
    </label>
  );
}

function CompactTextarea({ label, className = "", ...props }) {
  return (
    <label className="block">
      {label && (
        <span className="mb-0.5 block text-[11px] font-medium text-forest">
          {label}
        </span>
      )}
      <textarea
        className={`w-full rounded-lg border border-emerald/15 bg-white px-2.5 py-1.5 text-xs text-ink placeholder:text-slate-400 ${className}`}
        {...props}
      />
    </label>
  );
}

export function ProductFormModal({ product, onClose, onSaved }) {
  const { notify } = useApp();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [uploadingSlot, setUploadingSlot] = useState(null);

  useEffect(() => {
    void api
      .get("/api/categories")
      .then((data) => setCategories(data.categories));
  }, []);

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name,
        slug: product.slug,
        categoryId: product.categoryId ? String(product.categoryId) : "",
        ingredients: product.ingredients || "",
        weight: product.weight,
        price: String(product.price),
        discountPrice: product.discountPrice
          ? String(product.discountPrice)
          : "",
        expiryDate: product.expiryDate
          ? String(product.expiryDate).slice(0, 10)
          : "",
        image: product.image || "",
        images: Array.isArray(product.images)
          ? product.images.filter(Boolean).slice(0, 4)
          : [],
        shortDescription: product.shortDescription || "",
        description: product.description || "",
        careInstructions: product.careInstructions || "",
        stock: String(product.stock),
        isFeatured: product.isFeatured,
        isBestSelling: product.isBestSelling,
        isActive: product.isActive,
      });
    } else {
      setForm(empty);
    }
  }, [product]);

  async function upload(file, slot) {
    setUploadingSlot(slot);
    try {
      const body = new FormData();
      body.append("image", file);
      const data = await api.upload("/api/products/upload/image", body);
      if (slot === "main") {
        setForm((current) => ({ ...current, image: data.url }));
      } else {
        setForm((current) => {
          const next = [...current.images];
          next[slot] = data.url;
          return { ...current, images: next.slice(0, 4) };
        });
      }
      notify("Image uploaded");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Upload failed", "error");
    } finally {
      setUploadingSlot(null);
    }
  }

  function removeImage(slot) {
    if (slot === "main") {
      setForm((current) => ({ ...current, image: "" }));
    } else {
      setForm((current) => {
        const next = [...current.images];
        next.splice(slot, 1);
        return { ...current, images: next };
      });
    }
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      categoryId: form.categoryId ? Number(form.categoryId) : null,
      price: Number(form.price),
      discountPrice: form.discountPrice ? Number(form.discountPrice) : null,
      stock: Number(form.stock),
      expiryDate: form.expiryDate || null,
      images: form.images.filter(Boolean).slice(0, 4),
    };
    try {
      if (product) await api.put(`/api/products/${product.id}`, payload);
      else await api.post("/api/products", payload);
      notify(product ? "Product updated" : "Product created");
      onSaved();
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Could not save product",
        "error",
      );
    } finally {
      setSaving(false);
    }
  }

  const smallSlots = [0, 1, 2, 3];

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-deep/70 p-3 py-6">
      <div className="w-full max-w-[1200px] rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-emerald/10 px-5 py-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-brown">
              {product ? "Edit" : "Create"}
            </p>
            <h2 className="font-display text-lg text-emerald">
              {product ? product.name : "Add a new product"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-500 hover:bg-cream"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={(event) => void submit(event)} className="px-5 py-4">
          {/* Row 1: Name | Slug | Category | Weight | Price | Discount | Stock | Expiry */}
          <div className="grid gap-3 md:grid-cols-4 lg:grid-cols-6">
            <CompactInput
              label="Product name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <CompactInput
              label="Slug"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="auto"
            />
            <CompactSelect
              label="Category"
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            >
              <option value="">Uncategorised</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </CompactSelect>
            <CompactInput
              label="Weight"
              required
              value={form.weight}
              onChange={(e) => setForm({ ...form, weight: e.target.value })}
              placeholder="e.g. 250 g"
            />
            <CompactInput
              label="Original price (₹)"
              type="number"
              min="1"
              step="0.01"
              required
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
            <CompactInput
              label="Discount price (₹)"
              type="number"
              min="0"
              step="0.01"
              value={form.discountPrice}
              onChange={(e) =>
                setForm({ ...form, discountPrice: e.target.value })
              }
            />
          </div>

          {/* Row 2: Stock | Expiry + checkboxes */}
          <div className="mt-3 grid gap-3 md:grid-cols-4 lg:grid-cols-6">
            <CompactInput
              label="Stock"
              type="number"
              min="0"
              required
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
            />
            <CompactInput
              label="Expiry date"
              type="date"
              value={form.expiryDate}
              onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
            />
            <div className="flex items-end gap-4 md:col-span-2 lg:col-span-4">
              {[
                ["isActive", "Available in store"],
                ["isFeatured", "Featured"],
                ["isBestSelling", "Bestseller"],
              ].map(([key, label]) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-center gap-1.5 pb-1.5 text-[11px] text-emerald"
                >
                  <input
                    type="checkbox"
                    checked={form[key]}
                    onChange={(e) =>
                      setForm({ ...form, [key]: e.target.checked })
                    }
                    className="h-3.5 w-3.5 accent-emerald"
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>

          {/* Row 3: textareas in 2 columns */}
          <div className="mt-3 grid gap-3 lg:grid-cols-2">
            <CompactTextarea
              label="Short description"
              rows={2}
              value={form.shortDescription}
              onChange={(e) =>
                setForm({ ...form, shortDescription: e.target.value })
              }
            />
            <CompactTextarea
              label="Ingredients"
              rows={2}
              value={form.ingredients}
              onChange={(e) =>
                setForm({ ...form, ingredients: e.target.value })
              }
            />
          </div>

          <div className="mt-3 grid gap-3 lg:grid-cols-2">
            <CompactTextarea
              label="Full description"
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
            <CompactTextarea
              label="Care & storage instructions"
              rows={3}
              value={form.careInstructions}
              onChange={(e) =>
                setForm({ ...form, careInstructions: e.target.value })
              }
            />
          </div>

          {/* Images strip */}
          <div className="mt-4 border-t border-emerald/10 pt-3">
            <p className="mb-2 text-[11px] font-medium text-forest">
              Product images{" "}
              <span className="text-[10px] font-normal text-slate-400">
                (max 5 — big image shows on product card)
              </span>
            </p>
            <div className="flex flex-wrap items-start gap-2.5">
              {/* Big main image */}
              <div className="relative h-[120px] w-[120px] shrink-0 overflow-hidden rounded-xl border-2 border-emerald/20 bg-cream">
                {form.image ? (
                  <>
                    <Image
                      src={form.image}
                      alt="Main preview"
                      fill
                      sizes="120px"
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage("main")}
                      className="absolute right-1 top-1 rounded-full bg-white/90 p-0.5 text-red-600 shadow hover:bg-white"
                      aria-label="Remove main image"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </>
                ) : (
                  <label className="grid h-full w-full cursor-pointer place-items-center text-emerald/50 hover:bg-cream/70">
                    {uploadingSlot === "main" ? (
                      <span className="text-[10px]">Uploading…</span>
                    ) : (
                      <span className="flex flex-col items-center gap-0.5">
                        <ImagePlus className="h-6 w-6" />
                        <span className="text-[9px] font-semibold">
                          Main image
                        </span>
                      </span>
                    )}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void upload(file, "main");
                      }}
                    />
                  </label>
                )}
              </div>

              {/* 4 small slots */}
              {smallSlots.map((slot) => {
                const url = form.images[slot];
                return (
                  <div
                    key={slot}
                    className="relative h-[56px] w-[56px] shrink-0 overflow-hidden rounded-lg border border-emerald/20 bg-cream"
                  >
                    {url ? (
                      <>
                        <Image
                          src={url}
                          alt={`Image ${slot + 2}`}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(slot)}
                          className="absolute right-0.5 top-0.5 rounded-full bg-white/90 p-0.5 text-red-600 shadow hover:bg-white"
                          aria-label={`Remove image ${slot + 2}`}
                        >
                          <X className="h-2.5 w-2.5" />
                        </button>
                      </>
                    ) : (
                      <label className="grid h-full w-full cursor-pointer place-items-center text-emerald/50 hover:bg-cream/70">
                        {uploadingSlot === slot ? (
                          <span className="text-[8px]">…</span>
                        ) : (
                          <ImagePlus className="h-4 w-4" />
                        )}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) void upload(file, slot);
                          }}
                        />
                      </label>
                    )}
                  </div>
                );
              })}
            </div>
            <p className="mt-1.5 text-[10px] text-slate-400">
              JPG, PNG, WebP · max 5MB each
            </p>
          </div>

          {/* Footer */}
          <div className="mt-4 flex justify-end gap-2 border-t border-emerald/10 pt-3">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={saving}>
              {product ? "Save changes" : "Create product"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
