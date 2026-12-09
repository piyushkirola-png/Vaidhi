"use client";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { Edit3, ImagePlus, Plus, Trash2, X } from "lucide-react";
import { Button, Input, Spinner, Textarea } from "@/components/ui";
import { api } from "@/utils/helpers";
import { useApp } from "@/context/Providers";

const blank = { name: "", slug: "", description: "", image: "", sortOrder: "0", isActive: true };

export default function CategoriesAdmin() {
    const { notify } = useApp();
    const [categories, setCategories] = useState(null);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(blank);
    const [showForm, setShowForm] = useState(false);
    const [uploading, setUploading] = useState(false);

    const load = useCallback(async () => {
        const data = await api.get("/api/categories");
        setCategories(data.categories);
    }, []);

    useEffect(() => { void load(); }, [load]);

    function edit(category) {
        setEditing(category);
        setForm({
            name: category.name,
            slug: category.slug,
            description: category.description || "",
            image: category.image || "",
            sortOrder: String(category.sortOrder),
            isActive: category.isActive,
        });
        setShowForm(true);
    }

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
        const payload = { ...form, sortOrder: Number(form.sortOrder) };
        if (editing)
            await api.put(`/api/categories/${editing.id}`, payload);
        else
            await api.post("/api/categories", payload);
        notify(editing ? "Category updated" : "Category created");
        setShowForm(false);
        setEditing(null);
        setForm(blank);
        await load();
    }

    async function remove(category) {
        if (!window.confirm(`Delete ${category.name}? Products will become uncategorised.`))
            return;
        await api.delete(`/api/categories/${category.id}`);
        notify("Category deleted", "info");
        await load();
    }

    if (!categories)
        return <Spinner label="Loading categories…" />;

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-xs uppercase tracking-[0.25em] text-brown">Catalog</p>
                    <h1 className="mt-1 font-display text-3xl text-emerald">Categories</h1>
                </div>
                <Button onClick={() => { setEditing(null); setForm(blank); setShowForm(true); }}>
                    <Plus className="h-4 w-4" /> Add category
                </Button>
            </div>

            {showForm && (
                <form onSubmit={(event) => void submit(event)} className="grid gap-4 rounded-2xl border border-emerald/10 bg-white p-6 md:grid-cols-2">
                    {/* Image upload block */}
                    <div className="md:col-span-2">
                        <div className="flex items-start gap-4">
                            <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl border border-dashed border-emerald/25 bg-cream">
                                {form.image ? (
                                    <Image src={form.image} alt="Preview" fill sizes="112px" className="object-cover" />
                                ) : (
                                    <div className="grid h-full place-items-center text-emerald/40">
                                        <ImagePlus className="h-8 w-8" />
                                    </div>
                                )}
                            </div>
                            <div className="flex-1">
                                <label className="inline-block cursor-pointer rounded-full border border-emerald/25 px-4 py-2 text-xs font-semibold text-emerald hover:bg-cream">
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
                                {form.image && (
                                    <button
                                        type="button"
                                        onClick={() => setForm({ ...form, image: "" })}
                                        className="ml-2 inline-flex items-center gap-1 rounded-full px-3 py-2 text-xs text-red-600 hover:bg-red-50"
                                    >
                                        <X className="h-3 w-3" /> Remove
                                    </button>
                                )}
                                <p className="mt-2 text-[10px] text-slate-400">JPG, PNG, WebP · max 5MB</p>
                            </div>
                        </div>
                    </div>

                    <Input label="Category name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                    <Input label="Slug (optional)" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
                    <Input label="Sort order" type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} />
                    <label className="flex items-center gap-2 self-end pb-3 text-sm text-emerald">
                        <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="h-4 w-4 accent-emerald" /> Active
                    </label>
                    <div className="md:col-span-2">
                        <Textarea label="Description" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                    </div>
                    <div className="flex gap-2 md:col-span-2">
                        <Button type="submit">{editing ? "Save changes" : "Create category"}</Button>
                        <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
                    </div>
                </form>
            )}

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {categories.map((category) => (
                    <article key={category.id} className="overflow-hidden rounded-2xl border border-emerald/10 bg-white">
                        {/* Category image or emoji */}
                        <div className="relative h-32 w-full bg-cream">
                            {category.image ? (
                                <Image src={category.image} alt={category.name} fill sizes="300px" className="object-cover" />
                            ) : (
                                <div className="grid h-full place-items-center text-3xl">🪷</div>
                            )}
                        </div>
                        <div className="p-5">
                            <div className="flex items-start justify-between">
                                <h2 className="font-display text-xl text-emerald">{category.name}</h2>
                                <div className="flex gap-1">
                                    <button onClick={() => edit(category)} className="rounded-lg p-2 text-emerald hover:bg-cream"><Edit3 className="h-4 w-4" /></button>
                                    <button onClick={() => void remove(category)} className="rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                                </div>
                            </div>
                            <p className="text-xs text-slate-400">/{category.slug} · {category.productCount} products</p>
                            <p className="mt-3 line-clamp-3 text-xs leading-5 text-slate-600">{category.description}</p>
                            <span className={`mt-4 inline-block rounded-full px-2.5 py-1 text-[10px] font-semibold ${category.isActive ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"}`}>
                                {category.isActive ? "Active" : "Hidden"}
                            </span>
                        </div>
                    </article>
                ))}
            </div>
        </div>
    );
}