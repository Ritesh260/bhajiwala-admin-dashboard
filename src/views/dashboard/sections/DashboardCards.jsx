"use client";

import {
  IconCurrencyRupee,
  IconShoppingCart,
  IconPackage,
  IconUsers,
  IconTrendingUp,
} from "@tabler/icons-react";

const money = (value) =>
  "₹" + Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });
const number = (value) => Number(value || 0).toLocaleString("en-IN");

export default function DashboardCards({ overview = {}, loading = false }) {
  const stats = [
    { id: "revenue", title: "Revenue", value: money(overview.revenue), change: overview.revenueChange, subtitle: "vs previous period", icon: IconCurrencyRupee, bg: "bg-green-100", color: "text-green-600" },
    { id: "orders", title: "Orders", value: number(overview.orders), change: overview.ordersChange, subtitle: "in selected period", icon: IconShoppingCart, bg: "bg-blue-100", color: "text-blue-600" },
    { id: "products", title: "Active Products", value: number(overview.activeProducts), change: null, subtitle: "currently available", icon: IconPackage, bg: "bg-orange-100", color: "text-orange-600" },
    { id: "customers", title: "Customers", value: number(overview.customers), change: overview.customerChange, subtitle: number(overview.newCustomers) + " new in period", icon: IconUsers, bg: "bg-purple-100", color: "text-purple-600" },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((item) => {
        const Icon = item.icon;
        const positive = Number(item.change || 0) >= 0;
        return (
          <article key={item.id} className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-gray-500">{item.title}</p>
                <h2 className="mt-3 text-3xl font-bold text-gray-900">
                  {loading ? <span className="inline-block h-9 w-28 animate-pulse rounded bg-gray-100" /> : item.value}
                </h2>
              </div>
              <div className={"flex h-14 w-14 items-center justify-center rounded-2xl " + item.bg}>
                <Icon size={28} className={item.color} />
              </div>
            </div>
            <div className="mt-7 flex min-h-8 items-center justify-between gap-2">
              {item.change === null ? (
                <span className="text-sm font-semibold text-gray-600">Live inventory</span>
              ) : (
                <span className={"inline-flex items-center gap-1 text-sm font-semibold " + (positive ? "text-green-600" : "text-red-600")}>
                  <IconTrendingUp size={16} className={positive ? "" : "rotate-180"} />
                  {positive ? "+" : ""}{Number(item.change || 0).toFixed(1)}%
                </span>
              )}
              <span className="text-right text-xs text-gray-400">{item.subtitle}</span>
            </div>
          </article>
        );
      })}
    </div>
  );
}