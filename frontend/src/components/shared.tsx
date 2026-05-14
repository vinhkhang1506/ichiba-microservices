"use client";

import Link from "next/link";
import { useCartStore } from "@/stores/cartStore";
import { useAuthStore } from "@/stores/authStore";
import type { Product } from "@/types";

/* ===================================================================
   NAVBAR — Glassmorphism header with cart badge and auth
   =================================================================== */
export function Navbar() {
  const totalItems = useCartStore((s) => s.totalItems());
  const { user, isAuthenticated, logout } = useAuthStore();

  return (
    <nav className="sticky top-0 z-50 glass">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center">
              <span className="text-white text-lg font-bold">I</span>
            </div>
            <span className="text-xl font-extrabold text-gradient hidden sm:block">Ichiba</span>
          </Link>

          {/* Search bar (desktop) */}
          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search products, brands..."
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition"
              />
            </div>
          </div>

          {/* Nav links */}
          <div className="hidden lg:flex items-center gap-6 mr-6">
            <Link href="/" className="text-sm font-medium text-gray-600 hover:text-indigo-600 transition">Home</Link>
            <Link href="/products" className="text-sm font-medium text-gray-600 hover:text-indigo-600 transition">Products</Link>
          </div>

          {/* Right: Cart + Auth */}
          <div className="flex items-center gap-3">
            <Link href="/cart" className="relative p-2.5 hover:bg-gray-100 rounded-xl transition" id="cart-button">
              <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                  d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-5 h-5 flex items-center justify-center bg-indigo-600 text-white text-[10px] font-bold rounded-full animate-scale-in">
                  {totalItems > 9 ? "9+" : totalItems}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-white text-xs font-bold">
                  {user?.fullName?.charAt(0) || "U"}
                </div>
                <span className="text-sm font-medium text-gray-700 hidden sm:block">{user?.fullName?.split(" ")[0]}</span>
                {user?.roles?.includes("ADMIN") && (
                  <Link href="/admin/dashboard" className="badge badge-info text-[10px]">Admin</Link>
                )}
                <button onClick={logout} className="text-xs text-gray-400 hover:text-red-500 transition ml-1" id="logout-button">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                </button>
              </div>
            ) : (
              <Link href="/auth/login"
                className="btn-primary text-sm px-5 py-2.5" id="login-button">
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

/* ===================================================================
   PRODUCT CARD — With real images, badges, ratings
   =================================================================== */
export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const addItem = useCartStore((s) => s.addItem);
  const discount = product.compareAtPrice
    ? Math.round((1 - product.price / product.compareAtPrice) * 100)
    : 0;

  return (
    <div className={`group card overflow-hidden hover-lift animate-fade-in-up delay-${Math.min(index + 1, 8)}`}>
      {/* Image */}
      <Link href={`/products/${product.id}`} className="block relative aspect-[4/3] overflow-hidden bg-gray-100">
        <img
          src={product.thumbnailUrl || product.images?.[0] || ""}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
          onError={(e) => {
            const target = e.currentTarget;
            target.style.display = "none";
            const fallback = target.parentElement?.querySelector(".img-fallback") as HTMLElement;
            if (fallback) fallback.style.display = "flex";
          }}
        />
        <div className="img-fallback hidden w-full h-full items-center justify-center bg-gradient-to-br from-indigo-100 to-purple-100 absolute inset-0">
          <span className="text-4xl">📦</span>
        </div>
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.featured && (
            <span className="badge bg-amber-400 text-amber-900 text-[10px]">⭐ Featured</span>
          )}
          {discount > 0 && (
            <span className="badge bg-red-500 text-white text-[10px]">-{discount}%</span>
          )}
        </div>
        {/* Quick add overlay */}
        <div className="absolute inset-x-0 bottom-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          <button
            onClick={(e) => { e.preventDefault(); addItem(product); }}
            className="w-full btn-primary py-2.5 text-sm rounded-xl backdrop-blur-sm"
            id={`add-to-cart-${product.id}`}
          >
            Add to Cart
          </button>
        </div>
      </Link>

      {/* Info */}
      <div className="p-4">
        {/* Brand + Category */}
        <div className="flex items-center gap-2 mb-1.5">
          {product.brand && (
            <span className="text-[11px] font-semibold text-indigo-600 uppercase tracking-wider">{product.brand}</span>
          )}
          <span className="text-[11px] text-gray-400">·</span>
          <span className="text-[11px] text-gray-400">{product.category}</span>
        </div>

        {/* Name */}
        <h3 className="font-semibold text-gray-900 text-sm leading-snug mb-2 line-clamp-2 group-hover:text-indigo-600 transition">
          <Link href={`/products/${product.id}`}>{product.name}</Link>
        </h3>

        {/* Rating */}
        {product.rating && (
          <div className="flex items-center gap-1.5 mb-2.5">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((star) => (
                <svg key={star} className={`w-3.5 h-3.5 ${star <= Math.floor(product.rating!) ? "text-amber-400" : "text-gray-200"}`}
                  fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <span className="text-xs text-gray-500">{product.rating}</span>
            <span className="text-xs text-gray-400">({product.reviewCount?.toLocaleString()})</span>
          </div>
        )}

        {/* Price */}
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-gray-900">${product.price.toFixed(2)}</span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-sm text-gray-400 line-through">${product.compareAtPrice.toFixed(2)}</span>
          )}
        </div>
      </div>
    </div>
  );
}

/* ===================================================================
   FOOTER
   =================================================================== */
export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 mt-20">
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center">
                <span className="text-white text-lg font-bold">I</span>
              </div>
              <span className="text-xl font-extrabold text-white">Ichiba</span>
            </div>
            <p className="text-sm leading-relaxed">Premium marketplace for quality products at unbeatable prices. Shop with confidence.</p>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Shop</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/products" className="hover:text-white transition">All Products</Link></li>
              <li><Link href="/products?category=Electronics" className="hover:text-white transition">Electronics</Link></li>
              <li><Link href="/products?category=Fashion" className="hover:text-white transition">Fashion</Link></li>
              <li><Link href="/products?category=Home" className="hover:text-white transition">Home & Living</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Support</h4>
            <ul className="space-y-2.5 text-sm">
              <li><a href="#" className="hover:text-white transition">Help Center</a></li>
              <li><a href="#" className="hover:text-white transition">Shipping Info</a></li>
              <li><a href="#" className="hover:text-white transition">Returns & Exchanges</a></li>
              <li><a href="#" className="hover:text-white transition">Contact Us</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Newsletter</h4>
            <p className="text-sm mb-3">Get 10% off your first order.</p>
            <div className="flex gap-2">
              <input type="email" placeholder="Your email" className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-white placeholder-gray-500 focus:border-indigo-500 outline-none" />
              <button className="btn-primary px-4 py-2 text-sm">Join</button>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs">© 2024 Ichiba Marketplace. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="text-xs">Powered by</span>
            <span className="text-xs font-medium text-white">Spring Boot · Next.js · Kafka</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
