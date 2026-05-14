"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/stores/authStore";

export default function RegisterPage() {
  const router = useRouter();
  const { register, isLoading } = useAuthStore();
  const [form, setForm] = useState({ username: "", email: "", password: "", fullName: "" });
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const passwordStrength = form.password.length === 0 ? 0 :
    form.password.length < 6 ? 1 :
    form.password.length < 10 ? 2 : 3;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await register(form);
      router.push("/");
    } catch (err: any) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    }
  };

  const update = (key: string, value: string) => setForm({ ...form, [key]: value });

  return (
    <div className="min-h-screen flex">
      {/* Left panel — Brand */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden" style={{background: "linear-gradient(135deg, #0c0a09 0%, #1c1917 50%, #292524 100%)"}}>
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200&h=900&fit=crop')] bg-cover bg-center opacity-20" />
        <div className="relative flex flex-col justify-between p-12 w-full">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center">
              <span className="text-white text-xl font-bold">I</span>
            </div>
            <span className="text-2xl font-extrabold text-white">Ichiba</span>
          </Link>

          <div>
            <h2 className="text-4xl font-bold text-white leading-tight mb-4">
              Start your<br />shopping journey
            </h2>
            <p className="text-gray-400 text-lg max-w-md">
              Create an account to unlock exclusive deals, track your orders, and save your favorites.
            </p>
            <div className="flex flex-col gap-3 mt-8">
              {[
                { icon: "🚚", text: "Free shipping on first order" },
                { icon: "🎁", text: "20% welcome discount" },
                { icon: "⚡", text: "Early access to sales" },
              ].map((b) => (
                <div key={b.text} className="flex items-center gap-3">
                  <span className="text-lg">{b.icon}</span>
                  <span className="text-gray-300 text-sm">{b.text}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-gray-500 text-xs">Trusted by 50,000+ customers worldwide</p>
        </div>
      </div>

      {/* Right panel — Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 bg-white">
        <div className="w-full max-w-md animate-fade-in">
          <Link href="/" className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center">
              <span className="text-white text-lg font-bold">I</span>
            </div>
            <span className="text-xl font-extrabold text-gradient">Ichiba</span>
          </Link>

          <h1 className="text-2xl font-bold text-gray-900 mb-1">Create your account</h1>
          <p className="text-gray-500 text-sm mb-8">Join Ichiba and start shopping today</p>

          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 text-sm p-3.5 rounded-xl mb-5 flex items-center gap-2">
              <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
              <input type="text" required id="register-fullname" className="input-field" placeholder="John Doe"
                value={form.fullName} onChange={(e) => update("fullName", e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Username</label>
              <input type="text" required id="register-username" className="input-field" placeholder="johndoe"
                value={form.username} onChange={(e) => update("username", e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <input type="email" required id="register-email" className="input-field" placeholder="john@example.com"
                value={form.email} onChange={(e) => update("email", e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <input type={showPassword ? "text" : "password"} required id="register-password" className="input-field pr-10"
                  placeholder="Min 6 characters" minLength={6}
                  value={form.password} onChange={(e) => update("password", e.target.value)} />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </button>
              </div>
              {/* Password strength */}
              {form.password.length > 0 && (
                <div className="mt-2 flex gap-1.5">
                  {[1, 2, 3].map((level) => (
                    <div key={level} className={`h-1 flex-1 rounded-full transition-all ${
                      passwordStrength >= level
                        ? level === 1 ? "bg-red-400" : level === 2 ? "bg-amber-400" : "bg-green-500"
                        : "bg-gray-200"
                    }`} />
                  ))}
                  <span className="text-[10px] ml-1 text-gray-400">
                    {passwordStrength === 1 ? "Weak" : passwordStrength === 2 ? "Medium" : "Strong"}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-start gap-2 pt-1">
              <input type="checkbox" required id="terms" className="mt-0.5 w-4 h-4 text-indigo-600 border-gray-300 rounded" />
              <label htmlFor="terms" className="text-xs text-gray-500">
                I agree to the <a href="#" className="text-indigo-600 hover:underline">Terms of Service</a> and{" "}
                <a href="#" className="text-indigo-600 hover:underline">Privacy Policy</a>
              </label>
            </div>

            <button type="submit" disabled={isLoading} id="register-submit"
              className="btn-primary w-full py-3.5 text-sm flex items-center justify-center gap-2 mt-2">
              {isLoading ? (
                <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creating account...</>
              ) : "Create Account"}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-8">
            Already have an account?{" "}
            <Link href="/auth/login" className="text-indigo-600 font-semibold hover:underline">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
