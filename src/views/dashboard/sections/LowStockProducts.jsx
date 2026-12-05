"use client";

import Link from "next/link";
import { IconAlertTriangle, IconArrowRight, IconPackage } from "@tabler/icons-react";

export default function LowStockProducts({ products = [], threshold = 0, loading = false }) {
  return (
    <section className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-gray-100 p-6">
        <div><h2 className="flex items-center gap-2 text-xl font-bold text-gray-900"><IconAlertTriangle className="text-orange-500" size={22} />Low Stock</h2><p className="mt-1 text-sm text-gray-500">At or below {threshold} units</p></div>
        <Link href="/dashboard/products" className="flex items-center gap-2 font-semibold text-green-600 hover:text-green-700">Products <IconArrowRight size={18} /></Link>
      </div>
      {loading ? <p className="p-8 text-center text-gray-500">Checking stock…</p> : products.length ? (
        <div className="space-y-4 p-6">
          {products.map((product) => {
            const stock = Number(product.stock || 0);
            const percent = threshold > 0 ? Math.min(100, stock / threshold * 100) : 0;
            return (
              <article key={product._id} className="flex items-center gap-4 rounded-2xl border border-gray-100 p-4">
                {product.images?.[0] ? <img src={product.images[0]} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" /> : <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-orange-50"><IconPackage className="text-orange-500" /></div>}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2"><div className="min-w-0"><h3 className="truncate font-semibold text-gray-900">{product.name}</h3><p className="text-sm text-gray-500">{product.category?.name || "Uncategorized"}</p></div><span className={stock === 0 ? "text-sm font-bold text-red-600" : "text-sm font-bold text-orange-600"}>{stock} {product.unit}</span></div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-100"><div className={stock === 0 ? "h-full bg-red-500" : "h-full bg-orange-500"} style={{ width: percent + "%" }} /></div>
                </div>
                <Link href={"/dashboard/products/form/" + product._id} className="shrink-0 rounded-xl bg-green-600 px-3 py-2 text-sm font-semibold text-white hover:bg-green-700">Restock</Link>
              </article>
            );
          })}
        </div>
      ) : <p className="p-8 text-center text-gray-500">No products are below the stock threshold.</p>}
    </section>
  );
}