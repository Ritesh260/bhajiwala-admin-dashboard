"use client";

import Link from "next/link";
import { IconArrowRight, IconTrendingUp } from "@tabler/icons-react";

const money = (value) => "₹" + Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });

export default function TopProducts({ products = [], loading = false }) {
  const maxSales = Math.max(1, ...products.map((product) => Number(product.sales || 0)));
  return (
    <section className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-gray-100 p-6">
        <div><h2 className="text-xl font-bold text-gray-900">Top Products</h2><p className="mt-1 text-sm text-gray-500">Best sellers in the selected period</p></div>
        <Link href="/dashboard/products" className="flex items-center gap-2 font-semibold text-green-600 hover:text-green-700">View All <IconArrowRight size={18} /></Link>
      </div>
      {loading ? <p className="p-8 text-center text-gray-500">Loading product sales…</p> : products.length ? (
        <div className="space-y-5 p-6">
          {products.map((product) => (
            <article key={product._id} className="flex min-w-0 gap-4">
              {product.image ? <img src={product.image} alt="" className="h-16 w-16 shrink-0 rounded-xl border border-gray-100 object-cover" /> : <div className="h-16 w-16 shrink-0 rounded-xl bg-green-50" />}
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="truncate font-semibold text-gray-900">{product.name}</h3><p className="text-sm text-gray-500">{product.category}</p></div><span className="whitespace-nowrap text-sm font-semibold text-gray-700">{product.sales} sold</span></div>
                <div className="mt-2 flex items-center justify-between text-sm"><span className="text-gray-500">Revenue</span><span className="font-semibold">{money(product.revenue)}</span></div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-100"><div className="h-full rounded-full bg-green-600" style={{ width: Math.min(100, Number(product.sales || 0) / maxSales * 100) + "%" }} /></div>
              </div>
            </article>
          ))}
        </div>
      ) : <p className="p-8 text-center text-gray-500">No product sales recorded in this period.</p>}
    </section>
  );
}