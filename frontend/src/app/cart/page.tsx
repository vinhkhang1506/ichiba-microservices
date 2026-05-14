"use client";

import Link from "next/link";
import { Navbar } from "@/components/shared";
import { useCartStore } from "@/stores/cartStore";

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart, totalAmount } = useCartStore();

  if (items.length === 0) {
    return (
      <>
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-20 text-center">
          <p className="text-6xl mb-6">🛒</p>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Your cart is empty</h1>
          <p className="text-gray-500 mb-8">Add some products to get started!</p>
          <Link href="/products" className="bg-indigo-600 text-white font-medium px-8 py-3 rounded-xl hover:bg-indigo-700 transition">
            Browse Products
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-10 animate-fade-in">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Shopping Cart</h1>
          <button onClick={clearCart} className="text-sm text-red-500 hover:underline" id="clear-cart">
            Clear All
          </button>
        </div>

        <div className="space-y-4 mb-8">
          {items.map((item) => (
            <div key={item.product.id} className="bg-white rounded-2xl p-4 flex items-center gap-4 shadow-sm border border-gray-100">
              <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center text-3xl shrink-0">
                🛍️
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 truncate">{item.product.name}</h3>
                <p className="text-indigo-600 font-bold">${item.product.price.toFixed(2)}</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                  className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold transition">−</button>
                <span className="w-10 text-center font-medium">{item.quantity}</span>
                <button onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                  className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold transition">+</button>
              </div>
              <p className="font-bold text-gray-900 w-24 text-right">
                ${(item.product.price * item.quantity).toFixed(2)}
              </p>
              <button onClick={() => removeItem(item.product.id)} className="text-red-400 hover:text-red-600 transition p-1">
                ✕
              </button>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <span className="text-lg font-medium text-gray-600">Total</span>
            <span className="text-3xl font-bold text-gray-900">${totalAmount().toFixed(2)}</span>
          </div>
          <Link href="/checkout"
            className="block w-full bg-indigo-600 text-white text-center font-semibold py-4 rounded-xl hover:bg-indigo-700 transition text-lg" id="checkout-button">
            Proceed to Checkout →
          </Link>
        </div>
      </div>
    </>
  );
}
