"use client";
import { useEffect, useState } from "react";
import { Button, Input, Select, Textarea } from "@/components/ui";
import { api } from "@/utils/helpers";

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

export function ProductForm({ product, categories = [], onSaved, onClose }) {
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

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
      });
    } else {
      setForm(empty);
    }
  }, [product]);

  function update(field, value) {
    setForm((c) => ({ ...c, [field]: value }));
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
      onSaved?.();
      onClose?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save product");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={(e) => void submit(e)} className="space-y-5">
      {error && (
        <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Name"
          required
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
        />
        <Input
          label="Slug"
          value={form.slug}
          onChange={(e) => update("slug", e.target.value)}
          placeholder="auto if empty"
        />
        <Select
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
        </Select>
        <Input
          label="Weight (display, e.g. 250 g)"
          required
          value={form.weight}
          onChange={(e) => update("weight", e.target.value)}
        />
        <Input
          label="Weight (kg) — for delivery charge"
          type="number"
          step="0.001"
          min="0.001"
          required
          value={form.weightKg}
          onChange={(e) => update("weightKg", e.target.value)}
          placeholder="e.g. 0.25"
        />
        <Input
          label="Length (cm)"
          type="number"
          step="0.01"
          min="0.01"
          required
          value={form.lengthCm}
          onChange={(e) => update("lengthCm", e.target.value)}
          placeholder="e.g. 20"
        />
        <Input
          label="Width (cm)"
          type="number"
          step="0.01"
          min="0.01"
          required
          value={form.widthCm}
          onChange={(e) => update("widthCm", e.target.value)}
          placeholder="e.g. 15"
        />
        <Input
          label="Height (cm)"
          type="number"
          step="0.01"
          min="0.01"
          required
          value={form.heightCm}
          onChange={(e) => update("heightCm", e.target.value)}
          placeholder="e.g. 10"
        />
        <Input
          label="Price (₹)"
          type="number"
          step="0.01"
          min="0"
          required
          value={form.price}
          onChange={(e) => update("price", e.target.value)}
        />
        <Input
          label="Discount price (₹)"
          type="number"
          step="0.01"
          min="0"
          value={form.discountPrice}
          onChange={(e) => update("discountPrice", e.target.value)}
        />
        <Input
          label="Stock"
          type="number"
          min="0"
          value={form.stock}
          onChange={(e) => update("stock", e.target.value)}
        />
        <Input
          label="MOQ"
          type="number"
          min="1"
          value={form.moq}
          onChange={(e) => update("moq", e.target.value)}
        />
        <Input
          label="Quantity step"
          type="number"
          min="1"
          value={form.quantityStep}
          onChange={(e) => update("quantityStep", e.target.value)}
        />
        <Input
          label="Expiry date"
          type="date"
          value={form.expiryDate}
          onChange={(e) => update("expiryDate", e.target.value)}
        />
        <Input
          label="Image URL"
          value={form.image}
          onChange={(e) => update("image", e.target.value)}
        />
      </div>
      <Textarea
        label="Short description"
        rows={2}
        value={form.shortDescription}
        onChange={(e) => update("shortDescription", e.target.value)}
      />
      <Textarea
        label="Description"
        rows={4}
        value={form.description}
        onChange={(e) => update("description", e.target.value)}
      />
      <Textarea
        label="Ingredients"
        rows={2}
        value={form.ingredients}
        onChange={(e) => update("ingredients", e.target.value)}
      />
      <Textarea
        label="Care instructions"
        rows={2}
        value={form.careInstructions}
        onChange={(e) => update("careInstructions", e.target.value)}
      />
      <div className="flex flex-wrap gap-4 text-sm">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.isFeatured}
            onChange={(e) => update("isFeatured", e.target.checked)}
          />
          Featured
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.isBestSelling}
            onChange={(e) => update("isBestSelling", e.target.checked)}
          />
          Best selling
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => update("isActive", e.target.checked)}
          />
          Active
        </label>
      </div>
      <div className="flex gap-2">
        <Button type="submit" loading={saving}>
          {product?.id ? "Save changes" : "Create product"}
        </Button>
        {onClose && (
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}

// Modal wrapper — matches `import { ProductFormModal } from "@/components/admin/ProductForm"`
export function ProductFormModal({
  open,
  onClose,
  product,
  categories = [],
  onSaved,
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4">
      <div className="my-8 w-full max-w-3xl rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl text-emerald">
            {product?.id ? "Edit product" : "New product"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-3 py-1 text-sm text-slate-500 hover:bg-cream"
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