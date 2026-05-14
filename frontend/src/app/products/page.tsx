"use client";

import { useState } from "react";
import { Navbar, ProductCard } from "@/components/shared";

const ALL_PRODUCTS = [
  { id: "1", name: "Premium Wireless Headphones", price: 149.99, compareAtPrice: 199.99, category: "Electronics", stock: 50, active: true, featured: true, images: [], rating: 4.8, reviewCount: 234 },
  { id: "2", name: "Organic Cotton T-Shirt", price: 39.99, category: "Fashion", stock: 100, active: true, featured: true, images: [] },
  { id: "3", name: "Smart Home Hub", price: 89.99, compareAtPrice: 129.99, category: "Electronics", stock: 30, active: true, featured: true, images: [] },
  { id: "4", name: "Artisan Coffee Beans 1kg", price: 24.99, category: "Food & Drink", stock: 200, active: true, featured: false, images: [] },
  { id: "5", name: "Minimalist Leather Wallet", price: 59.99, category: "Accessories", stock: 75, active: true, featured: true, images: [] },
  { id: "6", name: "Yoga Mat Premium", price: 45.99, compareAtPrice: 69.99, category: "Sports", stock: 45, active: true, featured: false, images: [] },
  { id: "7", name: "Mechanical Keyboard RGB", price: 129.99, category: "Electronics", stock: 60, active: true, featured: true, images: [] },
  { id: "8", name: "Plant-Based Protein Powder", price: 34.99, category: "Health", stock: 120, active: true, featured: false, images: [] },
  { id: "9", name: "Bluetooth Speaker Portable", price: 79.99, category: "Electronics", stock: 40, active: true, featured: false, images: [] },
  { id: "10", name: "Running Shoes Ultra", price: 119.99, compareAtPrice: 159.99, category: "Sports", stock: 55, active: true, featured: true, images: [] },
  { id: "11", name: "Stainless Steel Water Bottle", price: 29.99, category: "Accessories", stock: 150, active: true, featured: false, images: [] },
  { id: "12", name: "Linen Blend Shirt", price: 54.99, category: "Fashion", stock: 80, active: true, featured: false, images: [] },
];

const CATEGORIES = ["All", "Electronics", "Fashion", "Food & Drink", "Accessories", "Sports", "Health"];

export default function ProductsPage() {
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");

  const filtered = ALL_PRODUCTS.filter((p) => {
    if (category !== "All" && p.category !== category) return false;
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">All Products</h1>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <input type="text" placeholder="Search products..." id="product-search"
            className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
            value={search} onChange={(e) => setSearch(e.target.value)} />
          <div className="flex gap-2 flex-wrap">
            {CATEGORIES.map((cat) => (
              <button key={cat} onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                  category === cat
                    ? "bg-indigo-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}>
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-20">
            <p className="text-5xl mb-4">🔍</p>
            <p className="text-gray-500 text-lg">No products found. Try a different search or category.</p>
          </div>
        )}
      </div>
    </>
  );
}
