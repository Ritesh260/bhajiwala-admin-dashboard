"use client";

import Link from "next/link";
import { IconBell, IconShoppingCart, IconPackage } from "@tabler/icons-react";

export default function Notifications({ notifications = [], loading = false }) {
  return (
    <section className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-gray-100 p-6"><IconBell className="text-green-600" /><div><h2 className="text-xl font-bold">Notifications</h2><p className="mt-1 text-sm text-gray-500">Open orders and low-stock alerts</p></div><span className="ml-auto rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-700">{loading ? "…" : notifications.length}</span></div>
      {loading ? <p className="p-8 text-center text-gray-500">Checking for alerts…</p> : notifications.length ? (
        <div className="divide-y divide-gray-100">
          {notifications.map((item) => {
            const Icon = item.type === "order" ? IconShoppingCart : IconPackage;
            return (
              <Link key={item.id} href={item.href || "/dashboard"} className="flex gap-4 p-5 transition hover:bg-gray-50">
                <span className={"flex h-11 w-11 shrink-0 items-center justify-center rounded-xl " + (item.type === "order" ? "bg-blue-100 text-blue-600" : "bg-orange-100 text-orange-600")}><Icon size={21} /></span>
                <span className="min-w-0 flex-1"><span className="block font-semibold text-gray-900">{item.title}</span><span className="mt-1 block text-sm text-gray-500">{item.description}</span></span>
                <time className="whitespace-nowrap text-xs text-gray-400">{item.createdAt ? new Date(item.createdAt).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" }) : ""}</time>
              </Link>
            );
          })}
        </div>
      ) : <p className="p-8 text-center text-gray-500">You’re all caught up. No active alerts.</p>}
    </section>
  );
}