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
  shortDescription: "",
  description: "",
  careInstructions: "",
  stock: "0",
  isFeatured: false,
  isBestSelling: false,
  isActive: true,
};
export function ProductFormModal({ product, onClose, onSaved }) {
  const { notify } = useApp();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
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
  async function upload(file) {
    setUploading(true);
    try {
      const body = new FormData();
      body.append("image", file);
      const data = await api.upload("/api/products/upload/image", body);
      setForm((current) => ({ ...current, image: data.url }));
      notify("Image uploaded");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Upload failed", "error");
    } finally {
      setUploading(false);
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
  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-deep/70 p-4 py-10">
      <div className="w-full max-w-4xl rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-emerald/10 px-6 py-5">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-brown">
              {product ? "Edit" : "Create"}
            </p>
            <h2 className="font-display text-2xl text-emerald">
              {product ? product.name : "Add a new product"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-slate-500 hover:bg-cream"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={(event) => void submit(event)} className="p-6">
          <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
            <div>
              <div className="relative aspect-square overflow-hidden rounded-2xl border border-dashed border-emerald/25 bg-cream">
                {form.image ? (
                  <Image
                    src={form.image}
                    alt="Preview"
                    fill
                    sizes="220px"
                    className="object-cover"
                  />
                ) : (
                  <div className="grid h-full place-items-center text-emerald/40">
                    <ImagePlus className="h-10 w-10" />
                  </div>
                )}
              </div>
              <label className="mt-3 block cursor-pointer rounded-full border border-emerald/25 px-4 py-2 text-center text-xs font-semibold text-emerald hover:bg-cream">
                {uploading ? "Uploading…" : "Upload image"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) void upload(file);
                  }}
                />
              </label>
              <p className="mt-2 text-center text-[10px] text-slate-400">
                JPG, PNG, WebP · max 5MB
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Product name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <Input
                label="Slug"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="auto-generated"
              />
              <Select
                label="Category"
                value={form.categoryId}
                onChange={(e) =>
                  setForm({ ...form, categoryId: e.target.value })
                }
              >
                <option value="">Uncategorised</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </Select>
              <Input
                label="Weight"
                required
                value={form.weight}
                onChange={(e) => setForm({ ...form, weight: e.target.value })}
                placeholder="e.g. 250 g"
              />
              <Input
                label="Original price (₹)"
                type="number"
                min="1"
                step="0.01"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
              <Input
                label="Discount price (₹)"
                type="number"
                min="0"
                step="0.01"
                value={form.discountPrice}
                onChange={(e) =>
                  setForm({ ...form, discountPrice: e.target.value })
                }
              />
              <Input
                label="Stock"
                type="number"
                min="0"
                required
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
              />
              <Input
                label="Expiry date"
                type="date"
                value={form.expiryDate}
                onChange={(e) =>
                  setForm({ ...form, expiryDate: e.target.value })
                }
              />
              <div className="sm:col-span-2">
                <Textarea
                  label="Short description"
                  rows={2}
                  value={form.shortDescription}
                  onChange={(e) =>
                    setForm({ ...form, shortDescription: e.target.value })
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <Textarea
                  label="Ingredients"
                  rows={2}
                  value={form.ingredients}
                  onChange={(e) =>
                    setForm({ ...form, ingredients: e.target.value })
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <Textarea
                  label="Full description"
                  rows={4}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <Textarea
                  label="Care & storage instructions"
                  rows={3}
                  value={form.careInstructions}
                  onChange={(e) =>
                    setForm({ ...form, careInstructions: e.target.value })
                  }
                />
              </div>
              <div className="flex flex-wrap gap-5 sm:col-span-2">
                {[
                  ["isActive", "Available in store"],
                  ["isFeatured", "Featured product"],
                  ["isBestSelling", "Bestseller"],
                ].map(([key, label]) => (
                  <label
                    key={key}
                    className="flex cursor-pointer items-center gap-2 text-sm text-emerald"
                  >
                    <input
                      type="checkbox"
                      checked={form[key]}
                      onChange={(e) =>
                        setForm({ ...form, [key]: e.target.checked })
                      }
                      className="h-4 w-4 accent-emerald"
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-7 flex justify-end gap-3 border-t border-emerald/10 pt-5">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {product ? "Save changes" : "Create product"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
