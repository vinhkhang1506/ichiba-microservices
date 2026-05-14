"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Navbar, Footer } from "@/components/shared";
import { useCartStore } from "@/stores/cartStore";
import { useAuthStore } from "@/stores/authStore";
import api from "@/services/api";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, totalAmount, totalItems, clearCart } = useCartStore();
  const { user, isAuthenticated } = useAuthStore();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    customerName: user?.fullName || "",
    customerEmail: user?.email || "",
    shippingAddress: "",
    city: "",
    zipCode: "",
    phone: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const shipping = totalAmount() >= 50 ? 0 : 9.99;
  const tax = totalAmount() * 0.08;
  const total = totalAmount() + shipping + tax;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) { router.push("/auth/login"); return; }
    setIsSubmitting(true);
    setError("");
    try {
      await api.post("/orders", {
        items: items.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
        shippingAddress: `${form.shippingAddress}, ${form.city} ${form.zipCode}`,
        customerEmail: form.customerEmail,
        customerName: form.customerName,
      });
      clearCart();
      router.push("/checkout/success");
    } catch (err: any) {
      setError(err.response?.data?.message || "Order failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Redirect if cart is empty
  useEffect(() => {
    if (items.length === 0) {
      router.push("/cart");
    }
  }, [items.length, router]);

  if (items.length === 0) return null;

  return (
    <>
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-10 animate-fade-in">
        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-4 mb-12">
          {["Shipping", "Payment", "Review"].map((s, i) => (
            <div key={s} className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${
                step > i + 1 ? "bg-green-500 text-white" :
                step === i + 1 ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200" :
                "bg-gray-100 text-gray-400"
              }`}>
                {step > i + 1 ? "✓" : i + 1}
              </div>
              <span className={`text-sm font-medium hidden sm:block ${step === i + 1 ? "text-gray-900" : "text-gray-400"}`}>{s}</span>
              {i < 2 && <div className={`w-12 h-0.5 ${step > i + 1 ? "bg-green-500" : "bg-gray-200"}`} />}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
          {/* Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-3 space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-100 text-red-600 text-sm p-4 rounded-xl flex items-center gap-2">
                <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                {error}
              </div>
            )}

            {/* Contact */}
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 mb-5 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold">1</span>
                Contact Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                  <input type="text" required id="checkout-name" className="input-field"
                    value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                  <input type="email" required id="checkout-email" className="input-field"
                    value={form.customerEmail} onChange={(e) => setForm({ ...form, customerEmail: e.target.value })} />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone</label>
                  <input type="tel" id="checkout-phone" className="input-field" placeholder="+1 (555) 000-0000"
                    value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
              </div>
            </div>

            {/* Shipping */}
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 mb-5 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold">2</span>
                Shipping Address
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Street Address</label>
                  <input type="text" required id="checkout-address" className="input-field" placeholder="123 Main Street, Apt 4"
                    value={form.shippingAddress} onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">City</label>
                    <input type="text" required className="input-field" placeholder="San Francisco"
                      value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Zip Code</label>
                    <input type="text" required className="input-field" placeholder="94102"
                      value={form.zipCode} onChange={(e) => setForm({ ...form, zipCode: e.target.value })} />
                  </div>
                </div>
              </div>
            </div>

            <button type="submit" disabled={isSubmitting} id="place-order-button"
              className="btn-primary w-full py-4 text-base rounded-xl flex items-center justify-center gap-2">
              {isSubmitting ? (
                <><span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Processing...</>
              ) : (
                <>🔒 Place Order — ${total.toFixed(2)}</>
              )}
            </button>
          </form>

          {/* Summary */}
          <div className="lg:col-span-2">
            <div className="card p-6 sticky top-24">
              <h3 className="font-semibold text-gray-900 mb-5">Order Summary</h3>
              <div className="space-y-4 mb-5 max-h-64 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div key={item.product.id} className="flex gap-3">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-50 shrink-0">
                      <img src={item.product.thumbnailUrl || item.product.images?.[0] || ""} alt={item.product.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" onError={(e)=>{e.currentTarget.style.display="none";}} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{item.product.name}</p>
                      <p className="text-xs text-gray-400 mt-0.5">Qty: {item.quantity}</p>
                    </div>
                    <span className="text-sm font-semibold shrink-0">${(item.product.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-100 pt-4 space-y-2.5 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span>${totalAmount().toFixed(2)}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Shipping</span><span className={shipping === 0 ? "text-green-600 font-medium" : ""}>{shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Tax</span><span>${tax.toFixed(2)}</span></div>
              </div>
              <div className="border-t border-gray-100 mt-4 pt-4 flex justify-between">
                <span className="font-semibold text-gray-900">Total</span>
                <span className="text-xl font-bold text-gray-900">${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
