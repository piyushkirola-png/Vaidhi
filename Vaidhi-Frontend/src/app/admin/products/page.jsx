"use client";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { Edit3, Plus, Search, Trash2 } from "lucide-react";
import { ProductFormModal } from "@/components/admin/ProductForm";
import { Badge, Button, Select, Spinner } from "@/components/ui";
import { api, formatPrice } from "@/utils/helpers";
import { useApp } from "@/context/Providers";
function ProductsAdmin() {
  const searchParams = useSearchParams();
  const [categories, setCategories] = useState([]);
  const { notify } = useApp();
  const [products, setProducts] = useState(null);
  const [search, setSearch] = useState("");
  const [stock, setStock] = useState("");
  const [editing, setEditing] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const load = useCallback(async () => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (stock) params.set("stock", stock);
    const data = await api.get(`/api/admin/products?${params}`);
    setProducts(data.products);
  }, [search, stock]);
  useEffect(() => {
    void api
      .get("/api/categories")
      .then((data) => setCategories(data.categories || []));
  }, []);
  useEffect(() => {
    const timer = setTimeout(() => void load(), 200);
    return () => clearTimeout(timer);
  }, [load]);
  useEffect(() => {
    if (searchParams.get("action") === "new") {
      setEditing(null);
      setModalOpen(true);
    }
  }, [searchParams]);
  async function toggle(product, field) {
    await api.put(`/api/products/${product.id}`, { [field]: !product[field] });
    setProducts(
      (current) =>
        current?.map((item) =>
          item.id === product.id ? { ...item, [field]: !product[field] } : item,
        ) || [],
    );
  }
  async function remove(product) {
    if (!window.confirm(`Delete “${product.name}”? This cannot be undone.`))
      return;
    await api.delete(`/api/products/${product.id}`);
    notify("Product deleted", "info");
    await load();
  }
  if (!products) return <Spinner label="Loading catalog…" />;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-brown">
            Catalog
          </p>
          <h1 className="mt-1 font-display text-3xl text-emerald">
            Manage products
          </h1>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" /> Add product
        </Button>
      </div>
      <div className="flex flex-col gap-3 rounded-2xl border border-emerald/10 bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products…"
            className="w-full rounded-xl border border-emerald/15 py-2.5 pl-10 pr-4 text-sm"
          />
        </div>
        <div className="w-full sm:w-44">
          <Select value={stock} onChange={(e) => setStock(e.target.value)}>
            <option value="">All stock levels</option>
            <option value="low">Low stock (≤10)</option>
            <option value="out">Out of stock</option>
          </Select>
        </div>
      </div>
      <div className="overflow-hidden rounded-2xl border border-emerald/10 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-sm">
            <thead className="bg-cream text-xs uppercase tracking-wider text-emerald">
              <tr>
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3">Price</th>
                <th className="px-5 py-3">Stock</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Featured</th>
                <th className="px-5 py-3">Bestseller</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr
                  key={product.id}
                  className="border-t border-emerald/5 hover:bg-cream/40"
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-cream">
                        {product.image && (
                          <Image
                            src={product.image}
                            alt=""
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-emerald">
                          {product.name}
                        </p>
                        <p className="text-xs text-slate-400">
                          {product.weight} · {product.slug}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <p className="font-semibold text-emerald">
                      {formatPrice(product.discountPrice || product.price)}
                    </p>
                    {product.discountPrice && (
                      <p className="text-xs text-slate-400 line-through">
                        {formatPrice(product.price)}
                      </p>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`font-semibold ${product.stock === 0 ? "text-red-600" : product.stock <= 10 ? "text-amber-600" : "text-emerald"}`}
                    >
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <button onClick={() => void toggle(product, "isActive")}>
                      <Badge
                        className={
                          product.isActive
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-600"
                        }
                      >
                        {product.isActive ? "Active" : "Hidden"}
                      </Badge>
                    </button>
                  </td>
                  <td className="px-5 py-3">
                    <input
                      type="checkbox"
                      checked={product.isFeatured}
                      onChange={() => void toggle(product, "isFeatured")}
                      className="h-4 w-4 accent-emerald"
                    />
                  </td>
                  <td className="px-5 py-3">
                    <input
                      type="checkbox"
                      checked={product.isBestSelling}
                      onChange={() => void toggle(product, "isBestSelling")}
                      className="h-4 w-4 accent-emerald"
                    />
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => {
                          setEditing(product);
                          setModalOpen(true);
                        }}
                        className="rounded-lg p-2 text-emerald hover:bg-cream"
                        aria-label="Edit"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => void remove(product)}
                        className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                        aria-label="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    No products match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {modalOpen && (
        <ProductFormModal
          open={modalOpen}
          product={editing}
          categories={categories}
          onClose={() => setModalOpen(false)}
          onSaved={() => {
            setModalOpen(false);
            void load();
          }}
        />
      )}
    </div>
  );
}
export default function AdminProductsPage() {
  return (
    <Suspense fallback={<Spinner label="Loading products…" />}>
      <ProductsAdmin />
    </Suspense>
  );
}
