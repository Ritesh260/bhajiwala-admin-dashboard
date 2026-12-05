"use client";

import Link from "next/link";
import { IconArrowRight, IconEye, IconUserCircle } from "@tabler/icons-react";

const money = (value) => "₹" + Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });

export default function RecentCustomers({ customers = [], loading = false }) {
  return (
    <section className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-gray-100 p-6">
        <div><h2 className="text-xl font-bold text-gray-900">Recent Customers</h2><p className="mt-1 text-sm text-gray-500">Newest customer accounts</p></div>
        <Link href="/dashboard/customers" className="flex items-center gap-2 font-semibold text-green-600 hover:text-green-700">View All <IconArrowRight size={18} /></Link>
      </div>
      {loading ? <p className="p-8 text-center text-gray-500">Loading customers…</p> : customers.length ? (
        <div className="divide-y divide-gray-100">
          {customers.map((customer) => (
            <div key={customer._id} className="flex items-center justify-between gap-4 p-5 hover:bg-gray-50">
              <div className="flex min-w-0 items-center gap-4">
                {customer.profileImage ? <img src={customer.profileImage} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover" /> : <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-700"><IconUserCircle size={26} /></span>}
                <div className="min-w-0"><h3 className="truncate font-semibold text-gray-900">{customer.name}</h3><p className="truncate text-sm text-gray-500">{customer.email}</p><p className="text-xs text-gray-400">{customer.phone || "No phone listed"}</p></div>
              </div>
              <div className="hidden items-center gap-5 sm:flex">
                <div className="text-center"><p className="text-xs text-gray-400">Orders</p><p className="font-semibold">{customer.orders || 0}</p></div>
                <div className="text-center"><p className="text-xs text-gray-400">Spent</p><p className="font-semibold">{money(customer.spent)}</p></div>
                <Link href={"/dashboard/customers/" + customer._id} aria-label={"View customer " + customer.name} className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 hover:bg-green-50"><IconEye size={18} /></Link>
              </div>
            </div>
          ))}
        </div>
      ) : <p className="p-8 text-center text-gray-500">No customer accounts yet.</p>}
    </section>
  );
}