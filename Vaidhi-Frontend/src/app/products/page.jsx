"use client";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { api } from "@/utils/helpers";
import { ProductCard } from "@/components/products/ProductCard";
import { EmptyState, PageHero, Select, Spinner } from "@/components/ui";
const priceRanges = [
  { value: "", label: "All prices" },
  { value: "0-200", label: "Under ₹200" },
  { value: "200-300", label: "₹200 – ₹300" },
  { value: "300-500", label: "₹300 – ₹500" },
  { value: "500-", label: "Above ₹500" },
];
function ShopBrowser() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [price, setPrice] = useState("");
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const [bestSelling, setBestSelling] = useState(
    searchParams.get("bestSelling") === "true",
  );
  const [filtersOpen, setFiltersOpen] = useState(false);
  useEffect(() => {
    void api.get("/api/categories").then((data) => {
      setCategories(data.categories.filter((item) => item.isActive));
    });
  }, []);
  useEffect(() => {
    setSearch(searchParams.get("search") || "");
    setCategory(searchParams.get("category") || "");
    setBestSelling(searchParams.get("bestSelling") === "true");
  }, [searchParams]);
  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (category) params.set("category", category);
      if (bestSelling) params.set("bestSelling", "true");
      if (sort) params.set("sort", sort);
      if (price) {
        const [min, max] = price.split("-");
        if (min) params.set("minPrice", min);
        if (max) params.set("maxPrice", max);
      }
      const data = await api.get(`/api/products?${params.toString()}`);
      setProducts(data.products);
    } finally {
      setLoading(false);
    }
  }, [search, category, bestSelling, sort, price]);
  useEffect(() => {
    const timer = setTimeout(() => void loadProducts(), 250);
    return () => clearTimeout(timer);
  }, [loadProducts]);
  const activeFilters = useMemo(
    () => [category, price, bestSelling].filter(Boolean).length,
    [category, price, bestSelling],
  );
  function updateUrl(nextCategory = category, nextSearch = search) {
    const params = new URLSearchParams();
    if (nextCategory) params.set("category", nextCategory);
    if (nextSearch) params.set("search", nextSearch);
    if (bestSelling) params.set("bestSelling", "true");
    router.replace(`/products?${params.toString()}`, { scroll: false });
  }
  function clearAll() {
    setSearch("");
    setCategory("");
    setPrice("");
    setSort("newest");
    setBestSelling(false);
    router.replace("/products", { scroll: false });
  }
  const filterPanel = (
    <div className="space-y-7">
      <div>
        <h3 className="font-display text-lg text-emerald">Categories</h3>
        <div className="mt-3 space-y-1">
          <button
            onClick={() => {
              setCategory("");
              updateUrl("", search);
            }}
            className={`block w-full rounded-lg px-3 py-2 text-left text-sm ${!category ? "bg-emerald text-white" : "text-slate-600 hover:bg-white"}`}
          >
            All makhana
          </button>
          {categories.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setCategory(item.slug);
                updateUrl(item.slug, search);
              }}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm ${category === item.slug ? "bg-emerald text-white" : "text-slate-600 hover:bg-white"}`}
            >
              <span>{item.name}</span>
              <span
                className={`text-xs ${category === item.slug ? "text-lightgold" : "text-slate-400"}`}
              >
                {item.productCount}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div>
        <h3 className="font-display text-lg text-emerald">Price</h3>
        <div className="mt-3 space-y-1">
          {priceRanges.map((range) => (
            <button
              key={range.value || "all"}
              onClick={() => setPrice(range.value)}
              className={`block w-full rounded-lg px-3 py-2 text-left text-sm ${price === range.value ? "bg-emerald text-white" : "text-slate-600 hover:bg-white"}`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>
      <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-white p-3 text-sm text-emerald">
        <input
          type="checkbox"
          checked={bestSelling}
          onChange={(event) => setBestSelling(event.target.checked)}
          className="h-4 w-4 accent-emerald"
        />
        Bestsellers only
      </label>
      {activeFilters > 0 && (
        <button
          onClick={clearAll}
          className="text-sm font-semibold text-brown hover:underline"
        >
          Clear all filters
        </button>
      )}
    </div>
  );
  return (
    <>
      <PageHero
        crumb="The makhana pantry"
        title="Shop our collection"
        subtitle="Small-batch roasted, honestly seasoned and packed fresh. Find your everyday favourite."
      />
      <div className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
        <div className="flex flex-col gap-4 border-b border-emerald/10 pb-6 md:flex-row md:items-center md:justify-between">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              updateUrl(category, search);
              void loadProducts();
            }}
            className="relative w-full md:max-w-md"
          >
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search classic, peri peri, caramel…"
              className="w-full rounded-full border border-emerald/15 bg-white py-3 pl-11 pr-4 text-sm"
            />
          </form>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setFiltersOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-emerald/20 bg-white px-4 py-2.5 text-sm text-emerald lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" /> Filters
              {activeFilters > 0 && (
                <span className="rounded-full bg-gold px-1.5 text-xs text-deep">
                  {activeFilters}
                </span>
              )}
            </button>
            <div className="w-44">
              <Select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                aria-label="Sort products"
              >
                <option value="newest">Newest first</option>
                <option value="popularity">Most popular</option>
                <option value="price_asc">Price: low to high</option>
                <option value="price_desc">Price: high to low</option>
                <option value="discount">Biggest discount</option>
              </Select>
            </div>
          </div>
        </div>
        <div className="mt-8 grid gap-8 lg:grid-cols-[240px_1fr]">
          <aside className="hidden lg:block">{filterPanel}</aside>
          <div>
            <p className="mb-5 text-sm text-slate-500">
              {loading
                ? "Finding the finest makhana…"
                : `${products.length} product${products.length === 1 ? "" : "s"}`}
            </p>
            {loading ? (
              <div className="grid grid-cols-2 gap-4 md:gap-6 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className="skeleton h-[390px] rounded-2xl" />
                ))}
              </div>
            ) : products.length === 0 ? (
              <EmptyState
                icon={<Search className="h-10 w-10" />}
                title="No makhana found"
                description="Try a different search or clear your filters to see the full collection."
                action={
                  <button
                    onClick={clearAll}
                    className="rounded-full bg-emerald px-6 py-2.5 text-sm text-white"
                  >
                    Clear filters
                  </button>
                }
              />
            ) : (
              <div className="grid grid-cols-2 gap-4 md:gap-6 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      {filtersOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div
            className="absolute inset-0 bg-deep/60"
            onClick={() => setFiltersOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-[86%] max-w-sm overflow-y-auto bg-cream p-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-display text-2xl text-emerald">Filters</h2>
              <button onClick={() => setFiltersOpen(false)}>
                <X className="h-6 w-6 text-emerald" />
              </button>
            </div>
            {filterPanel}
            <button
              onClick={() => setFiltersOpen(false)}
              className="mt-8 w-full rounded-full bg-emerald py-3 text-sm font-semibold text-white"
            >
              Show results
            </button>
          </div>
        </div>
      )}
    </>
  );
}
export default function ProductsPage() {
  return (
    <Suspense fallback={<Spinner label="Loading the collection…" />}>
      <ShopBrowser />
    </Suspense>
  );
}
