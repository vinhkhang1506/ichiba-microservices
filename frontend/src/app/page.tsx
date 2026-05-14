"use client";

import Link from "next/link";
import { Navbar, ProductCard } from "@/components/shared";

// Demo products for initial display (replaced by API in production)
const DEMO_PRODUCTS = [
  { id: "1", name: "Premium Wireless Headphones", price: 149.99, compareAtPrice: 199.99, category: "Electronics", stock: 50, active: true, featured: true, images: [], rating: 4.8, reviewCount: 234 },
  { id: "2", name: "Organic Cotton T-Shirt", price: 39.99, category: "Fashion", stock: 100, active: true, featured: true, images: [], rating: 4.5, reviewCount: 89 },
  { id: "3", name: "Smart Home Hub", price: 89.99, compareAtPrice: 129.99, category: "Electronics", stock: 30, active: true, featured: true, images: [], rating: 4.7, reviewCount: 156 },
  { id: "4", name: "Artisan Coffee Beans 1kg", price: 24.99, category: "Food & Drink", stock: 200, active: true, featured: false, images: [], rating: 4.9, reviewCount: 412 },
  { id: "5", name: "Minimalist Leather Wallet", price: 59.99, category: "Accessories", stock: 75, active: true, featured: true, images: [], rating: 4.6, reviewCount: 67 },
  { id: "6", name: "Yoga Mat Premium", price: 45.99, compareAtPrice: 69.99, category: "Sports", stock: 45, active: true, featured: false, images: [], rating: 4.4, reviewCount: 198 },
  { id: "7", name: "Mechanical Keyboard RGB", price: 129.99, category: "Electronics", stock: 60, active: true, featured: true, images: [], rating: 4.8, reviewCount: 321 },
  { id: "8", name: "Plant-Based Protein Powder", price: 34.99, category: "Health", stock: 120, active: true, featured: false, images: [], rating: 4.3, reviewCount: 145 },
];

const CATEGORIES = ["Electronics", "Fashion", "Food & Drink", "Accessories", "Sports", "Health"];

export default function HomePage() {
  return (
    <>
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="gradient-primary text-white py-24 px-4">
          <div className="max-w-7xl mx-auto text-center animate-fade-in">
            <span className="inline-block bg-white/20 text-white text-sm font-medium px-4 py-1.5 rounded-full mb-6 backdrop-blur-sm">
              🎉 Free shipping on orders over $50
            </span>
            <h1 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight">
              Discover
              <span className="block text-amber-300">Quality Products</span>
            </h1>
            <p className="text-xl text-indigo-100 mb-8 max-w-2xl mx-auto">
              Ichiba is your trusted marketplace for premium products at unbeatable prices.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/products"
                className="bg-white text-indigo-700 font-semibold px-8 py-4 rounded-2xl hover:bg-indigo-50 transition text-lg" id="shop-now-button">
                Shop Now →
              </Link>
              <Link href="/auth/register"
                className="border-2 border-white/40 text-white font-semibold px-8 py-4 rounded-2xl hover:bg-white/10 transition text-lg backdrop-blur-sm">
                Create Account
              </Link>
            </div>
          </div>
        </div>
        {/* Decorative wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L48 105C96 90 192 60 288 52.5C384 45 480 60 576 67.5C672 75 768 75 864 67.5C960 60 1056 45 1152 45C1248 45 1344 60 1392 67.5L1440 75V120H0Z" fill="#f8fafc" />
          </svg>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Shop by Category</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {CATEGORIES.map((cat) => (
            <Link key={cat} href={`/products?category=${cat}`}
              className="group bg-white rounded-2xl p-6 text-center shadow-sm hover-lift border border-gray-100">
              <div className="text-4xl mb-3">
                {cat === "Electronics" ? "🔌" : cat === "Fashion" ? "👕" : cat === "Food & Drink" ? "☕"
                  : cat === "Accessories" ? "👜" : cat === "Sports" ? "🏃" : "💊"}
              </div>
              <p className="font-medium text-gray-700 group-hover:text-indigo-600 transition">{cat}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 pb-20">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-gray-900">Featured Products</h2>
          <Link href="/products" className="text-indigo-600 font-medium hover:underline">View All →</Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {DEMO_PRODUCTS.map((product, i) => (
            <div key={product.id} className={`animate-slide-up stagger-${(i % 4) + 1}`} style={{ opacity: 0 }}>
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-2xl font-bold text-white mb-4">🏯 Ichiba</p>
          <p>Premium Marketplace — Quality products at unbeatable prices.</p>
          <p className="mt-4 text-sm">© 2024 Ichiba. All rights reserved.</p>
        </div>
      </footer>
    </>
  );
}
