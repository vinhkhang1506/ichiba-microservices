"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Navbar, ProductCard, Footer } from "@/components/shared";
import { PRODUCTS, CATEGORIES, getFeaturedProducts } from "@/data/products";

/* ── Scroll-reveal Section wrapper ── */
function RevealSection({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); obs.unobserve(el); } }, { threshold: 0.12 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={ref} className={className} style={{
      opacity: visible ? 1 : 0,
      transform: visible ? "translateY(0)" : "translateY(48px)",
      transition: `opacity 0.8s cubic-bezier(0.16,1,0.3,1) ${delay}s, transform 0.8s cubic-bezier(0.16,1,0.3,1) ${delay}s`,
    }}>
      {children}
    </div>
  );
}

/* ── Counter animation ── */
function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setStarted(true); obs.unobserve(el); } }, { threshold: 0.5 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    let curr = 0;
    const step = target / 60;
    const timer = setInterval(() => {
      curr += step;
      if (curr >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(curr));
    }, 16);
    return () => clearInterval(timer);
  }, [started, target]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

/* ── Marquee Brand Strip ── */
const BRANDS = ["Sony", "Apple", "Nike", "Samsung", "Dyson", "Canon", "Adidas", "Levi's", "Patagonia", "KitchenAid", "Garmin", "Lululemon", "Tom Ford", "La Mer", "Ray-Ban"];

function BrandMarquee() {
  return (
    <div className="overflow-hidden bg-white/50 backdrop-blur-sm border-y border-gray-100 py-5">
      <div className="animate-marquee flex items-center gap-16 whitespace-nowrap">
        {[...BRANDS, ...BRANDS].map((b, i) => (
          <span key={i} className="text-lg font-bold text-gray-300 tracking-wide uppercase select-none">{b}</span>
        ))}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
   HOMEPAGE
   ════════════════════════════════════════════════════════════════ */
export default function HomePage() {
  const featured = getFeaturedProducts();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Parallax mouse tracking for hero blobs
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      setMousePos({ x: (e.clientX / window.innerWidth - 0.5) * 30, y: (e.clientY / window.innerHeight - 0.5) * 30 });
    };
    window.addEventListener("mousemove", handler);
    return () => window.removeEventListener("mousemove", handler);
  }, []);

  return (
    <>
      <Navbar />

      {/* ===== HERO with animated blobs ===== */}
      <section className="relative overflow-hidden gradient-hero text-white noise min-h-[92vh] flex items-center">
        {/* Animated gradient blobs */}
        <div className="absolute top-20 -left-20 w-72 h-72 bg-purple-500/30 rounded-full blur-[80px] animate-blob"
          style={{ transform: `translate(${mousePos.x}px, ${mousePos.y}px)` }} />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-indigo-400/20 rounded-full blur-[100px] animate-blob"
          style={{ animationDelay: "2s", transform: `translate(${-mousePos.x}px, ${-mousePos.y}px)` }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[120px] animate-blob"
          style={{ animationDelay: "4s" }} />

        {/* Floating particles */}
        {[...Array(6)].map((_, i) => (
          <div key={i} className="absolute w-1 h-1 bg-white/20 rounded-full animate-float"
            style={{ left: `${15 + i * 15}%`, top: `${20 + (i % 3) * 25}%`, animationDelay: `${i * 0.8}s`, animationDuration: `${4 + i}s` }} />
        ))}

        <div className="relative z-10 max-w-7xl mx-auto px-4 py-20 md:py-28 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left: Text */}
            <div>
              <div className="animate-fade-in-up">
                <span className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-sm font-medium px-4 py-2 rounded-full mb-6 border border-white/10">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  Free shipping on orders over $50
                </span>
              </div>
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold leading-[1.08] mb-6 animate-fade-in-up delay-1">
                Discover
                <span className="block mt-2" style={{background: "linear-gradient(135deg, #fbbf24, #f59e0b, #fb923c)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent"}}>
                  Premium Products
                </span>
              </h1>
              <p className="text-lg text-indigo-200 mb-8 leading-relaxed max-w-lg animate-fade-in-up delay-2">
                Curated collection of the finest brands. From tech to fashion — 
                find everything you love at prices you&apos;ll adore.
              </p>
              <div className="flex flex-wrap gap-4 animate-fade-in-up delay-3">
                <Link href="/products"
                  className="group bg-white text-indigo-700 font-semibold px-8 py-4 rounded-2xl hover:shadow-2xl transition-all text-base flex items-center gap-2">
                  Shop Now
                  <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
                <Link href="/auth/register"
                  className="border-2 border-white/30 text-white font-semibold px-8 py-4 rounded-2xl hover:bg-white/10 backdrop-blur-sm transition-all text-base">
                  Create Account
                </Link>
              </div>

              {/* Stats with count-up */}
              <div className="grid grid-cols-3 gap-6 mt-14 max-w-md animate-fade-in-up delay-4">
                <div className="text-center">
                  <p className="text-2xl md:text-3xl font-bold text-white"><AnimatedCounter target={10} suffix="K+" /></p>
                  <p className="text-xs text-indigo-300 mt-1">Products</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl md:text-3xl font-bold text-white"><AnimatedCounter target={50} suffix="K+" /></p>
                  <p className="text-xs text-indigo-300 mt-1">Customers</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl md:text-3xl font-bold text-white">4.9★</p>
                  <p className="text-xs text-indigo-300 mt-1">Rating</p>
                </div>
              </div>
            </div>

            {/* Right: Floating product showcase */}
            <div className="hidden lg:block relative h-[500px]">
              {featured.slice(0, 3).map((p, i) => (
                <Link key={p.id} href={`/products/${p.id}`}
                  className={`absolute group animate-float`}
                  style={{
                    top: i === 0 ? "0" : i === 1 ? "30%" : "55%",
                    left: i === 0 ? "15%" : i === 1 ? "45%" : "10%",
                    animationDelay: `${i * 1.2}s`,
                    animationDuration: `${5 + i}s`,
                    zIndex: 3 - i,
                  }}>
                  <div className="w-44 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 overflow-hidden group-hover:bg-white/20 transition-all group-hover:scale-105 shadow-2xl">
                    <img src={p.thumbnailUrl || p.images?.[0] || ""} alt={p.name} referrerPolicy="no-referrer" className="w-full aspect-square object-cover" onError={(e)=>{e.currentTarget.style.display="none";}} />
                    <div className="p-3">
                      <p className="text-xs font-medium text-white/80 truncate">{p.name}</p>
                      <p className="text-sm font-bold text-white mt-0.5">${p.price}</p>
                    </div>
                  </div>
                </Link>
              ))}
              {/* Decorative ring */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 border border-white/5 rounded-full animate-spin-slow" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 border border-white/[0.03] rounded-full animate-spin-slow" style={{animationDirection: "reverse", animationDuration: "30s"}} />
            </div>
          </div>
        </div>

        {/* Wave */}
        <svg className="absolute bottom-0 w-full" viewBox="0 0 1440 80" fill="none">
          <path d="M0 80L60 68C120 56 240 32 360 24C480 16 600 24 720 32C840 40 960 48 1080 44C1200 40 1320 24 1380 16L1440 8V80H0Z" fill="#f8fafc" />
        </svg>
      </section>

      {/* ===== Brand Marquee ===== */}
      <BrandMarquee />

      {/* ===== CATEGORIES ===== */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <RevealSection>
          <div className="text-center mb-12">
            <span className="badge badge-info mb-3">Browse Collections</span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">Shop by Category</h2>
            <p className="text-gray-500 max-w-md mx-auto">Explore our carefully curated collections across every style and need</p>
          </div>
        </RevealSection>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {CATEGORIES.map((cat, i) => (
            <RevealSection key={cat.name} delay={i * 0.08}>
              <Link href={`/products?category=${cat.name}`}
                className="group relative overflow-hidden rounded-2xl aspect-[3/4]">
                <img src={cat.image} alt={cat.name} referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent group-hover:from-black/80 transition-all" />
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <p className="text-white font-semibold text-sm group-hover:translate-y-0 transition-transform">{cat.name}</p>
                  <p className="text-white/60 text-xs">{cat.count} items</p>
                </div>
              </Link>
            </RevealSection>
          ))}
        </div>
      </section>

      {/* ===== FEATURED PRODUCTS ===== */}
      <section className="max-w-7xl mx-auto px-4 pb-20">
        <RevealSection>
          <div className="flex items-end justify-between mb-10">
            <div>
              <span className="badge badge-purple mb-3">Handpicked</span>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Featured Products</h2>
              <p className="text-gray-500">The best of the best, chosen by our editors</p>
            </div>
            <Link href="/products" className="text-indigo-600 text-sm font-semibold hover:underline hidden sm:flex items-center gap-1">
              View All
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </Link>
          </div>
        </RevealSection>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featured.slice(0, 8).map((product, i) => (
            <RevealSection key={product.id} delay={i * 0.06}>
              <ProductCard product={product} index={i} />
            </RevealSection>
          ))}
        </div>
      </section>

      {/* ===== PROMO BANNER ===== */}
      <RevealSection className="max-w-7xl mx-auto px-4 pb-20">
        <div className="relative overflow-hidden rounded-3xl gradient-primary p-10 md:p-16 noise">
          <div className="absolute -top-20 -right-20 w-80 h-80 bg-white/10 rounded-full blur-3xl animate-blob" />
          <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-purple-300/10 rounded-full blur-3xl animate-blob" style={{animationDelay: "3s"}} />
          <div className="relative z-10 max-w-lg">
            <span className="badge bg-white/20 text-white mb-4 animate-glow">Limited Offer</span>
            <h3 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Get 20% Off Your First Order
            </h3>
            <p className="text-indigo-200 mb-6">
              Sign up today and receive an exclusive discount. No minimum order required.
            </p>
            <Link href="/auth/register" className="inline-flex items-center gap-2 bg-white text-indigo-700 font-semibold px-8 py-3.5 rounded-xl hover:bg-indigo-50 hover:shadow-xl transition-all group">
              Claim Offer
              <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
            </Link>
          </div>
        </div>
      </RevealSection>

      {/* ===== NEW ARRIVALS ===== */}
      <section className="max-w-7xl mx-auto px-4 pb-20">
        <RevealSection>
          <div className="flex items-end justify-between mb-10">
            <div>
              <span className="badge badge-success mb-3">Just In</span>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">New Arrivals</h2>
              <p className="text-gray-500">Latest additions to our growing catalog</p>
            </div>
            <Link href="/products" className="text-indigo-600 text-sm font-semibold hover:underline hidden sm:flex items-center gap-1">
              View All <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </Link>
          </div>
        </RevealSection>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PRODUCTS.filter(p => !p.featured).slice(0, 4).map((product, i) => (
            <RevealSection key={product.id} delay={i * 0.06}>
              <ProductCard product={product} index={i} />
            </RevealSection>
          ))}
        </div>
      </section>

      {/* ===== TRUST SECTION ===== */}
      <RevealSection className="max-w-7xl mx-auto px-4 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: "🚚", title: "Free Shipping", desc: "On all orders over $50. Fast 2-day delivery available." },
            { icon: "🔄", title: "30-Day Returns", desc: "Not satisfied? Return within 30 days for a full refund." },
            { icon: "🛡️", title: "Secure Payments", desc: "Your data is protected with 256-bit SSL encryption." },
          ].map((item, i) => (
            <div key={item.title} className="card p-8 text-center hover-lift group" style={{ transitionDelay: `${i * 0.1}s` }}>
              <span className="text-4xl block mb-4 group-hover:scale-110 transition-transform">{item.icon}</span>
              <h4 className="font-semibold text-gray-900 mb-2">{item.title}</h4>
              <p className="text-sm text-gray-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </RevealSection>

      <Footer />
    </>
  );
}
