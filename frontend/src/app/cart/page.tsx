"use client";

import Link from "next/link";
import { Navbar, Footer } from "@/components/shared";
import { useCartStore } from "@/stores/cartStore";

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart, totalAmount, totalItems } = useCartStore();

  return (
    <>
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 py-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 animate-fade-in">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Shopping Cart</h1>
            <p className="text-gray-500 mt-1">{totalItems()} {totalItems() === 1 ? "item" : "items"}</p>
          </div>
          {items.length > 0 && (
            <button onClick={clearCart} className="text-sm text-gray-400 hover:text-red-500 transition flex items-center gap-1.5" id="clear-cart">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Clear All
            </button>
          )}
        </div>

        {items.length === 0 ? (
          /* Empty State */
          <div className="card p-16 text-center animate-scale-in">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gray-50 flex items-center justify-center">
              <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
            <p className="text-gray-500 mb-8 max-w-sm mx-auto">
              Looks like you haven&apos;t added anything yet. Explore our products and find something you love!
            </p>
            <Link href="/products" className="btn-primary inline-block px-8 py-3.5 text-sm">
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-3">
              {items.map((item, i) => (
                <div key={item.product.id}
                  className={`card p-4 sm:p-5 flex gap-4 animate-fade-in-up delay-${Math.min(i + 1, 8)} group`}>
                  {/* Image */}
                  <Link href={`/products/${item.product.id}`} className="shrink-0">
                    <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
                      <img
                        src={item.product.thumbnailUrl || item.product.images?.[0] || ""}
                        alt={item.product.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                          const p = e.currentTarget.parentElement;
                          if (p) p.innerHTML = `<div style="width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;background:linear-gradient(135deg,#eef2ff,#f3e8ff);font-size:24px">📦</div>`;
                        }}
                      />
                    </div>
                  </Link>

                  {/* Info */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      {item.product.brand && (
                        <span className="text-[11px] font-semibold text-indigo-600 uppercase tracking-wider">{item.product.brand}</span>
                      )}
                      <h3 className="font-semibold text-gray-900 text-sm leading-snug mt-0.5">
                        <Link href={`/products/${item.product.id}`} className="hover:text-indigo-600 transition">{item.product.name}</Link>
                      </h3>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      {/* Quantity */}
                      <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          className="w-9 h-9 flex items-center justify-center text-sm font-medium hover:bg-gray-50 transition"
                        >−</button>
                        <span className="w-10 text-center text-sm font-semibold">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          className="w-9 h-9 flex items-center justify-center text-sm font-medium hover:bg-gray-50 transition"
                        >+</button>
                      </div>

                      {/* Price + Remove */}
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="font-bold text-gray-900">${(item.product.price * item.quantity).toFixed(2)}</p>
                          {item.quantity > 1 && (
                            <p className="text-xs text-gray-400">${item.product.price.toFixed(2)} each</p>
                          )}
                        </div>
                        <button
                          onClick={() => removeItem(item.product.id)}
                          className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary Sidebar */}
            <div className="lg:col-span-1">
              <div className="card p-6 sticky top-24 animate-fade-in-up delay-2">
                <h3 className="font-semibold text-gray-900 mb-5 text-lg">Order Summary</h3>

                <div className="space-y-3 mb-5">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Subtotal ({totalItems()} items)</span>
                    <span className="font-medium">${totalAmount().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Shipping</span>
                    <span className="font-medium text-green-600">{totalAmount() >= 50 ? "Free" : "$9.99"}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Tax (estimated)</span>
                    <span className="font-medium">${(totalAmount() * 0.08).toFixed(2)}</span>
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-4 mb-6">
                  <div className="flex justify-between">
                    <span className="font-semibold text-gray-900">Total</span>
                    <span className="text-2xl font-bold text-gray-900">
                      ${(totalAmount() + (totalAmount() >= 50 ? 0 : 9.99) + totalAmount() * 0.08).toFixed(2)}
                    </span>
                  </div>
                </div>

                <Link href="/checkout"
                  className="btn-primary block w-full text-center py-4 text-sm rounded-xl" id="checkout-button">
                  Proceed to Checkout
                </Link>

                <Link href="/products"
                  className="block text-center text-sm text-gray-500 hover:text-indigo-600 mt-4 transition">
                  ← Continue Shopping
                </Link>

                {/* Trust */}
                <div className="border-t border-gray-100 mt-6 pt-5">
                  <div className="flex items-center gap-2 text-xs text-gray-400 mb-2">
                    <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Secure SSL checkout
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    30-day money-back guarantee
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </>
  );
}
