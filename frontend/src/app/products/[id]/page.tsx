"use client";

import { use, useState } from "react";
import Link from "next/link";
import { Navbar, ProductCard, Footer } from "@/components/shared";
import { useCartStore } from "@/stores/cartStore";
import { getProductById, PRODUCTS } from "@/data/products";

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const product = getProductById(id);
  const addItem = useCartStore((s) => s.addItem);
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);

  if (!product) {
    return (
      <>
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-20 text-center">
          <p className="text-6xl mb-6">😕</p>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Product Not Found</h1>
          <Link href="/products" className="btn-primary px-6 py-3 inline-block text-sm">Browse Products</Link>
        </div>
      </>
    );
  }

  const discount = product.compareAtPrice
    ? Math.round((1 - product.price / product.compareAtPrice) * 100)
    : 0;

  const related = PRODUCTS.filter(
    (p) => p.category === product.category && p.id !== product.id && p.active
  ).slice(0, 4);

  const handleAddToCart = () => {
    addItem(product, quantity);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  return (
    <>
      <Navbar />

      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <nav className="flex items-center gap-2 text-sm text-gray-500">
            <Link href="/" className="hover:text-indigo-600 transition">Home</Link>
            <span>/</span>
            <Link href="/products" className="hover:text-indigo-600 transition">Products</Link>
            <span>/</span>
            <Link href={`/products?category=${product.category}`} className="hover:text-indigo-600 transition">{product.category}</Link>
            <span>/</span>
            <span className="text-gray-900 font-medium truncate">{product.name}</span>
          </nav>
        </div>
      </div>

      {/* Product Detail */}
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 animate-fade-in">
          {/* Image */}
          <div className="space-y-4">
            <div className="card overflow-hidden aspect-square">
              <img
                src={product.images?.[0] || product.thumbnailUrl || ""}
                alt={product.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
                onError={(e) => { e.currentTarget.src = ""; e.currentTarget.style.display="none"; if(e.currentTarget.parentElement) e.currentTarget.parentElement.style.background="linear-gradient(135deg,#eef2ff,#f3e8ff)"; }}
              />
            </div>
          </div>

          {/* Info */}
          <div className="flex flex-col">
            {/* Brand */}
            {product.brand && (
              <span className="text-sm font-semibold text-indigo-600 uppercase tracking-wider mb-2">{product.brand}</span>
            )}

            <h1 className="text-3xl font-bold text-gray-900 mb-4">{product.name}</h1>

            {/* Rating */}
            {product.rating && (
              <div className="flex items-center gap-2 mb-4">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <svg key={star} className={`w-5 h-5 ${star <= Math.floor(product.rating!) ? "text-amber-400" : "text-gray-200"}`}
                      fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <span className="font-medium text-gray-900">{product.rating}</span>
                <span className="text-gray-400">·</span>
                <span className="text-sm text-gray-500">{product.reviewCount?.toLocaleString()} reviews</span>
              </div>
            )}

            {/* Price */}
            <div className="flex items-center gap-3 mb-6">
              <span className="text-4xl font-bold text-gray-900">${product.price.toFixed(2)}</span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <>
                  <span className="text-xl text-gray-400 line-through">${product.compareAtPrice.toFixed(2)}</span>
                  <span className="badge bg-red-100 text-red-700">-{discount}% OFF</span>
                </>
              )}
            </div>

            {/* Description */}
            <p className="text-gray-600 leading-relaxed mb-6">{product.description}</p>

            {/* Stock */}
            <div className="flex items-center gap-2 mb-6">
              <span className={`w-2.5 h-2.5 rounded-full ${product.stock > 10 ? "bg-green-500" : product.stock > 0 ? "bg-amber-500" : "bg-red-500"}`} />
              <span className="text-sm font-medium text-gray-700">
                {product.stock > 10 ? "In Stock" : product.stock > 0 ? `Only ${product.stock} left` : "Out of Stock"}
              </span>
            </div>

            {/* Quantity + Add to Cart */}
            <div className="flex items-center gap-4 mb-8">
              <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-11 h-11 flex items-center justify-center text-lg font-medium hover:bg-gray-50 transition"
                >−</button>
                <span className="w-12 text-center font-semibold text-sm">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  className="w-11 h-11 flex items-center justify-center text-lg font-medium hover:bg-gray-50 transition"
                >+</button>
              </div>
              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className={`flex-1 py-3.5 rounded-xl font-semibold text-sm transition-all ${
                  addedToCart
                    ? "bg-green-500 text-white"
                    : "btn-primary"
                }`}
                id="add-to-cart-detail"
              >
                {addedToCart ? "✓ Added to Cart!" : `Add to Cart — $${(product.price * quantity).toFixed(2)}`}
              </button>
            </div>

            {/* Details */}
            <div className="border-t border-gray-100 pt-6 space-y-3">
              {[
                { label: "Category", value: product.category },
                { label: "Brand", value: product.brand || "—" },
                { label: "SKU", value: product.id.toUpperCase() },
              ].map((d) => (
                <div key={d.label} className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">{d.label}</span>
                  <span className="font-medium text-gray-900">{d.value}</span>
                </div>
              ))}
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-3 mt-8">
              {[
                { icon: "🚚", text: "Free Shipping" },
                { icon: "🔄", text: "30-Day Returns" },
                { icon: "🛡️", text: "2-Year Warranty" },
              ].map((b) => (
                <div key={b.text} className="text-center p-3 bg-gray-50 rounded-xl">
                  <span className="text-xl block mb-1">{b.icon}</span>
                  <span className="text-xs font-medium text-gray-600">{b.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-20">
            <h2 className="text-2xl font-bold text-gray-900 mb-8">You Might Also Like</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {related.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          </section>
        )}
      </div>

      <Footer />
    </>
  );
}
