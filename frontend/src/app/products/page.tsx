"use client";

import { useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Navbar, ProductCard, Footer } from "@/components/shared";
import { PRODUCTS, CATEGORIES } from "@/data/products";

type SortOption = "newest" | "price-asc" | "price-desc" | "rating" | "name";

/* ── Inner component that reads searchParams (must be inside <Suspense>) ── */
function ProductsContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";

  const [category, setCategory] = useState(initialCategory);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("newest");

  const filtered = useMemo(() => {
    let result = PRODUCTS.filter((p) => p.active);

    if (category !== "All") result = result.filter((p) => p.category === category);

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q)
      );
    }

    switch (sort) {
      case "price-asc":  result = [...result].sort((a, b) => a.price - b.price); break;
      case "price-desc": result = [...result].sort((a, b) => b.price - a.price); break;
      case "rating":     result = [...result].sort((a, b) => (b.rating || 0) - (a.rating || 0)); break;
      case "name":       result = [...result].sort((a, b) => a.name.localeCompare(b.name)); break;
    }

    return result;
  }, [category, search, sort]);

  return (
    <>
      {/* Header */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {category === "All" ? "All Products" : category}
          </h1>
          <p className="text-gray-500">{filtered.length} products found</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <aside className="lg:w-64 shrink-0">
            <div className="card p-5 sticky top-20 space-y-6">
              {/* Search */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">Search</label>
                <div className="relative">
                  <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input type="text" placeholder="Search products..." className="input-field pl-10 text-sm"
                    value={search} onChange={(e) => setSearch(e.target.value)} id="product-search" />
                </div>
              </div>

              {/* Categories */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 block">Category</label>
                <div className="space-y-1">
                  <button onClick={() => setCategory("All")}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition ${category === "All" ? "bg-indigo-50 text-indigo-700" : "text-gray-600 hover:bg-gray-50"}`}>
                    All Products
                  </button>
                  {CATEGORIES.map((cat) => (
                    <button key={cat.name} onClick={() => setCategory(cat.name)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition flex items-center justify-between ${category === cat.name ? "bg-indigo-50 text-indigo-700" : "text-gray-600 hover:bg-gray-50"}`}>
                      <span>{cat.icon} {cat.name}</span>
                      <span className="text-xs text-gray-400">{cat.count}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">Sort by</label>
                <select value={sort} onChange={(e) => setSort(e.target.value as SortOption)} className="input-field text-sm">
                  <option value="newest">Newest</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                  <option value="name">Name A-Z</option>
                </select>
              </div>
            </div>
          </aside>

          {/* Products Grid */}
          <div className="flex-1">
            {filtered.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filtered.map((product, i) => (
                  <ProductCard key={product.id} product={product} index={i} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 card">
                <p className="text-5xl mb-4">🔍</p>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No products found</h3>
                <p className="text-gray-500 mb-6">Try adjusting your search or filter.</p>
                <button onClick={() => { setSearch(""); setCategory("All"); }} className="btn-primary px-6 py-2.5 text-sm">
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

/* ── Skeleton while Suspense loads ── */
function ProductsLoadingSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex gap-8">
        <div className="w-64 shrink-0 space-y-4">
          {[1,2,3].map(i => <div key={i} className="skeleton h-10 rounded-xl" />)}
        </div>
        <div className="flex-1 grid grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="card overflow-hidden">
              <div className="skeleton aspect-[4/3]" />
              <div className="p-4 space-y-2">
                <div className="skeleton h-3 w-1/3 rounded" />
                <div className="skeleton h-4 w-3/4 rounded" />
                <div className="skeleton h-5 w-1/4 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Page export — wraps searchParams consumer in Suspense ── */
export default function ProductsPage() {
  return (
    <>
      <Navbar />
      <Suspense fallback={<ProductsLoadingSkeleton />}>
        <ProductsContent />
      </Suspense>
      <Footer />
    </>
  );
}
