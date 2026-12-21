"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { Button } from "@/components/ui";
import { api } from "@/utils/helpers";
import { useApp } from "@/context/Providers";

const empty = {
  name: "",
  slug: "",
  categoryId: "",
  ingredients: "",
  weight: "",
  weightKg: "",
  lengthCm: "",
  widthCm: "",
  heightCm: "",
  price: "",
  discountPrice: "",
  expiryDate: "",
  image: "",
  images: [],
  shortDescription: "",
  description: "",
  careInstructions: "",
  stock: "",
  moq: 1,
  quantityStep: 1,
  isFeatured: false,
  isBestSelling: false,
  isActive: true,
};

function CInput({ label, className = "", ...props }) {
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

function CSelect({ label, children, className = "", ...props }) {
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

function CTextarea({ label, className = "", ...props }) {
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

export function ProductForm({ product, categories = [], onSaved, onClose }) {
  const { notify } = useApp();
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [uploadingSlot, setUploadingSlot] = useState(null);

  useEffect(() => {
    if (product) {
      setForm({
        ...empty,
        ...product,
        categoryId: product.categoryId || "",
        discountPrice: product.discountPrice ?? "",
        expiryDate: product.expiryDate || "",
        weightKg: product.weightKg ?? "",
        lengthCm: product.lengthCm ?? "",
        widthCm: product.widthCm ?? "",
        heightCm: product.heightCm ?? "",
        images: Array.isArray(product.images)
          ? product.images.filter(Boolean).slice(0, 4)
          : [],
      });
    } else {
      setForm(empty);
    }
  }, [product]);

  function update(field, value) {
    setForm((c) => ({ ...c, [field]: value }));
  }

  async function upload(file, slot) {
    setUploadingSlot(slot);
    try {
      const body = new FormData();
      body.append("image", file);
      const data = await api.upload("/api/products/upload/image", body);
      if (slot === "main") {
        setForm((c) => ({ ...c, image: data.url }));
      } else {
        setForm((c) => {
          const next = [...c.images];
          next[slot] = data.url;
          return { ...c, images: next.slice(0, 4) };
        });
      }
      notify("Image uploaded");
    } catch (e) {
      notify(e instanceof Error ? e.message : "Upload failed", "error");
    } finally {
      setUploadingSlot(null);
    }
  }

  function removeImage(slot) {
    if (slot === "main") {
      setForm((c) => ({ ...c, image: "" }));
    } else {
      setForm((c) => {
        const next = [...c.images];
        next.splice(slot, 1);
        return { ...c, images: next };
      });
    }
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        name: form.name,
        slug: form.slug || undefined,
        categoryId: form.categoryId ? Number(form.categoryId) : null,
        ingredients: form.ingredients || null,
        weight: form.weight,
        weightKg: Number(form.weightKg),
        lengthCm: Number(form.lengthCm),
        widthCm: Number(form.widthCm),
        heightCm: Number(form.heightCm),
        price: Number(form.price),
        discountPrice:
          form.discountPrice === "" || form.discountPrice === null
            ? null
            : Number(form.discountPrice),
        expiryDate: form.expiryDate || null,
        image: form.image || null,
        images: form.images.filter(Boolean).slice(0, 4),
        shortDescription: form.shortDescription || null,
        description: form.description || null,
        careInstructions: form.careInstructions || null,
        stock: form.stock === "" ? 0 : Number(form.stock),
        moq: Number(form.moq || 1),
        quantityStep: Number(form.quantityStep || 1),
        isFeatured: Boolean(form.isFeatured),
        isBestSelling: Boolean(form.isBestSelling),
        isActive: Boolean(form.isActive),
      };
      if (product?.id) {
        await api.patch(`/api/admin/products/${product.id}`, payload);
      } else {
        await api.post("/api/admin/products", payload);
      }
      notify(product?.id ? "Product updated" : "Product created");
      onSaved?.();
      onClose?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save product");
    } finally {
      setSaving(false);
    }
  }

  const smallSlots = [0, 1, 2, 3];

  return (
    <form onSubmit={(e) => void submit(e)} className="space-y-3">
      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </p>
      )}

      {/* Row 1 */}
      <div className="grid gap-3 md:grid-cols-4 lg:grid-cols-6">
        <CInput
          label="Name"
          required
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
        />
        <CInput
          label="Slug"
          value={form.slug}
          onChange={(e) => update("slug", e.target.value)}
          placeholder="auto if empty"
        />
        <CSelect
          label="Category"
          value={form.categoryId}
          onChange={(e) => update("categoryId", e.target.value)}
        >
          <option value="">Uncategorised</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </CSelect>
        <CInput
          label="Weight (display)"
          required
          value={form.weight}
          onChange={(e) => update("weight", e.target.value)}
          placeholder="250 g"
        />
        <CInput
          label="Price (₹)"
          type="number"
          step="0.01"
          min="0"
          required
          value={form.price}
          onChange={(e) => update("price", e.target.value)}
        />
        <CInput
          label="Discount (₹)"
          type="number"
          step="0.01"
          min="0"
          value={form.discountPrice}
          onChange={(e) => update("discountPrice", e.target.value)}
        />
      </div>

      {/* Row 2 */}
      <div className="grid gap-3 md:grid-cols-4 lg:grid-cols-6">
        <CInput
          label="Weight (kg)"
          type="number"
          step="0.001"
          min="0.001"
          required
          value={form.weightKg}
          onChange={(e) => update("weightKg", e.target.value)}
          placeholder="0.25"
        />
        <CInput
          label="Length (cm)"
          type="number"
          step="0.01"
          min="0.01"
          required
          value={form.lengthCm}
          onChange={(e) => update("lengthCm", e.target.value)}
        />
        <CInput
          label="Width (cm)"
          type="number"
          step="0.01"
          min="0.01"
          required
          value={form.widthCm}
          onChange={(e) => update("widthCm", e.target.value)}
        />
        <CInput
          label="Height (cm)"
          type="number"
          step="0.01"
          min="0.01"
          required
          value={form.heightCm}
          onChange={(e) => update("heightCm", e.target.value)}
        />
        <CInput
          label="Stock"
          type="number"
          min="0"
          value={form.stock}
          onChange={(e) => update("stock", e.target.value)}
        />
        <CInput
          label="Expiry date"
          type="date"
          value={form.expiryDate}
          onChange={(e) => update("expiryDate", e.target.value)}
        />
      </div>

      {/* Row 3 */}
      <div className="grid gap-3 md:grid-cols-4 lg:grid-cols-6">
        <CInput
          label="MOQ"
          type="number"
          min="1"
          value={form.moq}
          onChange={(e) => update("moq", e.target.value)}
        />
        <CInput
          label="Quantity step"
          type="number"
          min="1"
          value={form.quantityStep}
          onChange={(e) => update("quantityStep", e.target.value)}
        />
        <div className="flex items-end gap-4 md:col-span-2 lg:col-span-4">
          {[
            ["isActive", "Active"],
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
                onChange={(e) => update(key, e.target.checked)}
                className="h-3.5 w-3.5 accent-emerald"
              />
              {label}
            </label>
          ))}
        </div>
      </div>

      {/* Textareas */}
      <div className="grid gap-3 lg:grid-cols-2">
        <CTextarea
          label="Short description"
          rows={2}
          value={form.shortDescription}
          onChange={(e) => update("shortDescription", e.target.value)}
        />
        <CTextarea
          label="Ingredients"
          rows={2}
          value={form.ingredients}
          onChange={(e) => update("ingredients", e.target.value)}
        />
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <CTextarea
          label="Description"
          rows={3}
          value={form.description}
          onChange={(e) => update("description", e.target.value)}
        />
        <CTextarea
          label="Care instructions"
          rows={3}
          value={form.careInstructions}
          onChange={(e) => update("careInstructions", e.target.value)}
        />
      </div>

      {/* Images strip */}
      <div className="border-t border-emerald/10 pt-3">
        <p className="mb-2 text-[11px] font-medium text-forest">
          Product images{" "}
          <span className="text-[10px] font-normal text-slate-400">
            (max 5 — big image shows on product card)
          </span>
        </p>
        <div className="flex flex-wrap items-start gap-2.5">
          {/* Main image */}
          <div className="relative h-[110px] w-[110px] shrink-0 overflow-hidden rounded-xl border-2 border-emerald/20 bg-cream">
            {form.image ? (
              <>
                <Image
                  src={form.image}
                  alt="Main"
                  fill
                  sizes="110px"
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
                    <ImagePlus className="h-5 w-5" />
                    <span className="text-[9px] font-semibold">Main image</span>
                  </span>
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void upload(f, "main");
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
                className="relative h-[52px] w-[52px] shrink-0 overflow-hidden rounded-lg border border-emerald/20 bg-cream"
              >
                {url ? (
                  <>
                    <Image
                      src={url}
                      alt={`Image ${slot + 2}`}
                      fill
                      sizes="52px"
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
                        const f = e.target.files?.[0];
                        if (f) void upload(f, slot);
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

      <div className="flex gap-2 border-t border-emerald/10 pt-3">
        <Button type="submit" size="sm" loading={saving}>
          {product?.id ? "Save changes" : "Create product"}
        </Button>
        {onClose && (
          <Button type="button" size="sm" variant="outline" onClick={onClose}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}

export function ProductFormModal({
  onClose,
  product,
  categories = [],
  onSaved,
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-3 py-6">
      <div className="my-4 w-full max-w-[1200px] rounded-2xl bg-white p-5 shadow-xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg text-emerald">
            {product?.id ? "Edit product" : "New product"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-2.5 py-1 text-sm text-slate-500 hover:bg-cream"
          >
            ✕
          </button>
        </div>
        <ProductForm
          product={product}
          categories={categories}
          onSaved={onSaved}
          onClose={onClose}
        />
      </div>
    </div>
  );
}

export default ProductForm;
