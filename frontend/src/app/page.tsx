"use client";

import Link from "next/link";
import { Navbar, ProductCard, Footer } from "@/components/shared";
import { PRODUCTS, CATEGORIES, getFeaturedProducts } from "@/data/products";

export default function HomePage() {
  const featured = getFeaturedProducts();

  return (
    <>
      <Navbar />

      {/* ===== HERO ===== */}
      <section className="relative overflow-hidden gradient-hero text-white">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1920&h=800&fit=crop')] bg-cover bg-center opacity-10" />
        <div className="relative max-w-7xl mx-auto px-4 py-20 md:py-32">
          <div className="max-w-2xl animate-fade-in-up">
            <span className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-sm font-medium px-4 py-2 rounded-full mb-6 border border-white/10">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              Free shipping on orders over $50
            </span>
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold leading-[1.1] mb-6">
              Discover
              <span className="block mt-2" style={{background: "linear-gradient(135deg, #fbbf24, #f59e0b, #fb923c)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent"}}>
                Premium Products
              </span>
            </h1>
            <p className="text-lg text-indigo-200 mb-8 leading-relaxed max-w-lg">
              Curated collection of the finest brands. From tech to fashion — 
              find everything you love at prices you&apos;ll adore.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/products"
                className="bg-white text-indigo-700 font-semibold px-8 py-4 rounded-2xl hover:bg-indigo-50 hover:shadow-xl transition-all text-base" id="shop-now-button">
                Shop Now →
              </Link>
              <Link href="/auth/register"
                className="border-2 border-white/30 text-white font-semibold px-8 py-4 rounded-2xl hover:bg-white/10 backdrop-blur-sm transition-all text-base">
                Create Account
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-6 mt-16 max-w-lg animate-fade-in-up delay-3">
            {[
              { value: "10K+", label: "Products" },
              { value: "50K+", label: "Customers" },
              { value: "4.9★", label: "Rating" },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <p className="text-2xl md:text-3xl font-bold text-white">{s.value}</p>
                <p className="text-xs text-indigo-300 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Wave */}
        <svg className="absolute bottom-0 w-full" viewBox="0 0 1440 80" fill="none">
          <path d="M0 80L60 68C120 56 240 32 360 24C480 16 600 24 720 32C840 40 960 48 1080 44C1200 40 1320 24 1380 16L1440 8V80H0Z" fill="#f8fafc" />
        </svg>
      </section>

      {/* ===== CATEGORIES ===== */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-gray-900 mb-3">Shop by Category</h2>
          <p className="text-gray-500">Browse our curated collections</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {CATEGORIES.map((cat, i) => (
            <Link key={cat.name} href={`/products?category=${cat.name}`}
              className={`group relative overflow-hidden rounded-2xl aspect-[3/4] animate-fade-in-up delay-${i + 1}`}>
              <img src={cat.image} alt={cat.name}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <p className="text-white font-semibold text-sm">{cat.name}</p>
                <p className="text-white/60 text-xs">{cat.count} items</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ===== FEATURED PRODUCTS ===== */}
      <section className="max-w-7xl mx-auto px-4 pb-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Featured Products</h2>
            <p className="text-gray-500">Handpicked by our editors</p>
          </div>
          <Link href="/products" className="text-indigo-600 text-sm font-semibold hover:underline hidden sm:block">
            View All →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featured.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>
      </section>

      {/* ===== PROMO BANNER ===== */}
      <section className="max-w-7xl mx-auto px-4 pb-16">
        <div className="relative overflow-hidden rounded-3xl gradient-primary p-10 md:p-16">
          <div className="absolute top-0 right-0 w-1/2 h-full opacity-10">
            <svg viewBox="0 0 200 200" className="w-full h-full">
              <circle cx="100" cy="100" r="80" fill="white" />
              <circle cx="160" cy="40" r="40" fill="white" />
            </svg>
          </div>
          <div className="relative max-w-md">
            <span className="badge bg-white/20 text-white mb-4">Limited Offer</span>
            <h3 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Get 20% Off Your First Order
            </h3>
            <p className="text-indigo-200 mb-6">
              Sign up today and receive an exclusive discount on your first purchase. No minimum order required.
            </p>
            <Link href="/auth/register" className="inline-block bg-white text-indigo-700 font-semibold px-8 py-3.5 rounded-xl hover:bg-indigo-50 transition">
              Claim Offer →
            </Link>
          </div>
        </div>
      </section>

      {/* ===== ALL PRODUCTS PREVIEW ===== */}
      <section className="max-w-7xl mx-auto px-4 pb-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">New Arrivals</h2>
            <p className="text-gray-500">Latest additions to our catalog</p>
          </div>
          <Link href="/products" className="text-indigo-600 text-sm font-semibold hover:underline">View All →</Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PRODUCTS.slice(0, 4).map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>
      </section>

      <Footer />
    </>
  );
}
