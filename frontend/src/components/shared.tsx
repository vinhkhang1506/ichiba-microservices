"use client";

import Link from "next/link";
import { useCartStore } from "@/stores/cartStore";
import { useAuthStore } from "@/stores/authStore";

/** Reusable Navbar component with cart badge and auth state */
export function Navbar() {
  const totalItems = useCartStore((s) => s.totalItems());
  const { user, isAuthenticated, logout } = useAuthStore();

  return (
    <nav className="sticky top-0 z-50 glass border-b border-white/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl font-extrabold bg-clip-text text-transparent gradient-primary">
              🏯 Ichiba
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/" className="text-sm font-medium text-gray-600 hover:text-indigo-600 transition">
              Home
            </Link>
            <Link href="/products" className="text-sm font-medium text-gray-600 hover:text-indigo-600 transition">
              Products
            </Link>
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-4">
            {/* Cart */}
            <Link href="/cart" className="relative p-2 hover:bg-gray-100 rounded-xl transition" id="cart-button">
              <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4m1.6 8l-1.6 8h13.2M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
              </svg>
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center bg-red-500 text-white text-xs font-bold rounded-full">
                  {totalItems}
                </span>
              )}
            </Link>

            {/* Auth */}
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-gray-700">{user?.fullName}</span>
                {user?.roles?.includes("ADMIN") && (
                  <Link href="/admin/dashboard" className="text-xs bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full font-medium">
                    Admin
                  </Link>
                )}
                <button onClick={logout} className="text-sm text-gray-500 hover:text-red-500 transition" id="logout-button">
                  Logout
                </button>
              </div>
            ) : (
              <Link href="/auth/login"
                className="bg-indigo-600 text-white text-sm font-medium px-5 py-2 rounded-xl hover:bg-indigo-700 transition" id="login-button">
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

/** Product Card component */
export function ProductCard({ product }: { product: any }) {
  const addItem = useCartStore((s) => s.addItem);

  return (
    <div className="group bg-white rounded-2xl overflow-hidden shadow-sm hover-lift border border-gray-100">
      {/* Image */}
      <div className="relative aspect-square bg-gray-50 overflow-hidden">
        <div className="w-full h-full flex items-center justify-center text-6xl bg-gradient-to-br from-indigo-50 to-purple-50">
          🛍️
        </div>
        {product.featured && (
          <span className="absolute top-3 left-3 bg-amber-400 text-amber-900 text-xs font-bold px-2 py-1 rounded-full">
            Featured
          </span>
        )}
        {product.compareAtPrice && product.compareAtPrice > product.price && (
          <span className="absolute top-3 right-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
            -{Math.round((1 - product.price / product.compareAtPrice) * 100)}%
          </span>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        <p className="text-xs text-indigo-600 font-medium mb-1">{product.category}</p>
        <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-indigo-600 transition">
          <Link href={`/products/${product.id}`}>{product.name}</Link>
        </h3>
        <div className="flex items-center gap-2 mb-3">
          <span className="text-lg font-bold text-gray-900">${product.price?.toFixed(2)}</span>
          {product.compareAtPrice && (
            <span className="text-sm text-gray-400 line-through">${product.compareAtPrice?.toFixed(2)}</span>
          )}
        </div>
        <button
          onClick={() => addItem(product)}
          className="w-full bg-indigo-600 text-white text-sm font-medium py-2.5 rounded-xl hover:bg-indigo-700 active:scale-95 transition-all"
          id={`add-to-cart-${product.id}`}
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}
