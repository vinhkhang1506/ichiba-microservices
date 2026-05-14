"use client";

import Link from "next/link";
import { useAuthStore } from "@/stores/authStore";

const STATS = [
  { label: "Total Revenue", value: "$45,231", change: "+12.5%", icon: "💰" },
  { label: "Total Orders", value: "1,234", change: "+8.2%", icon: "📦" },
  { label: "Products", value: "356", change: "+3.1%", icon: "🛍️" },
  { label: "Customers", value: "2,847", change: "+15.3%", icon: "👥" },
];

const RECENT_ORDERS = [
  { id: "ORD-001", customer: "John Doe", total: "$234.50", status: "PAID", date: "2024-12-15" },
  { id: "ORD-002", customer: "Jane Smith", total: "$89.99", status: "SHIPPED", date: "2024-12-15" },
  { id: "ORD-003", customer: "Bob Wilson", total: "$567.00", status: "PENDING", date: "2024-12-14" },
  { id: "ORD-004", customer: "Alice Brown", total: "$124.50", status: "DELIVERED", date: "2024-12-14" },
  { id: "ORD-005", customer: "Charlie Davis", total: "$345.00", status: "PAID", date: "2024-12-13" },
];

export default function AdminDashboard() {
  const { user, logout } = useAuthStore();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin Sidebar */}
      <aside className="fixed left-0 top-0 w-64 h-full bg-gray-900 text-white p-6 z-40">
        <div className="mb-10">
          <h1 className="text-xl font-bold">🏯 Ichiba Admin</h1>
          <p className="text-gray-400 text-sm mt-1">{user?.fullName || "Admin"}</p>
        </div>
        <nav className="space-y-2">
          {[
            { label: "Dashboard", href: "/admin/dashboard", icon: "📊" },
            { label: "Products", href: "/admin/products", icon: "🛍️" },
            { label: "Orders", href: "/admin/orders", icon: "📦" },
            { label: "Customers", href: "/admin/customers", icon: "👥" },
          ].map((item) => (
            <Link key={item.href} href={item.href}
              className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/10 transition text-sm font-medium">
              <span>{item.icon}</span> {item.label}
            </Link>
          ))}
        </nav>
        <div className="absolute bottom-6 left-6 right-6">
          <Link href="/" className="block text-center text-sm text-gray-400 hover:text-white transition mb-3">
            ← Back to Store
          </Link>
          <button onClick={logout} className="w-full text-sm text-red-400 hover:text-red-300 transition">
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-64 p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-8">Dashboard Overview</h2>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {STATS.map((stat, i) => (
            <div key={stat.label} className={`bg-white rounded-2xl p-6 shadow-sm border border-gray-100 animate-slide-up stagger-${i + 1}`}
                 style={{ opacity: 0 }}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-3xl">{stat.icon}</span>
                <span className="text-sm font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                  {stat.change}
                </span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Recent Orders Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">Recent Orders</h3>
          </div>
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {RECENT_ORDERS.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 text-sm font-medium text-indigo-600">{order.id}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{order.customer}</td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{order.total}</td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                      order.status === "PAID" ? "bg-green-100 text-green-700" :
                      order.status === "SHIPPED" ? "bg-blue-100 text-blue-700" :
                      order.status === "DELIVERED" ? "bg-purple-100 text-purple-700" :
                      "bg-amber-100 text-amber-700"
                    }`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{order.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
