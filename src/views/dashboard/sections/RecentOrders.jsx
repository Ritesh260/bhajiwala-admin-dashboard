"use client";

import Link from "next/link";
import { IconArrowRight, IconEye } from "@tabler/icons-react";

const money = (value) => "₹" + Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });
const statusStyle = (status) => {
  if (status === "Delivered") return "bg-green-100 text-green-700";
  if (["Confirmed", "Preparing", "Ready for Pickup", "Picked Up", "Out for Delivery"].includes(status)) return "bg-blue-100 text-blue-700";
  if (status === "Cancelled") return "bg-red-100 text-red-700";
  return "bg-orange-100 text-orange-700";
};

export default function RecentOrders({ orders = [], loading = false }) {
  return (
    <section className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-gray-100 p-6">
        <div><h2 className="text-xl font-bold text-gray-900">Recent Orders</h2><p className="mt-1 text-sm text-gray-500">Latest orders received</p></div>
        <Link href="/dashboard/orders" className="flex items-center gap-2 font-semibold text-green-600 hover:text-green-700">View All <IconArrowRight size={18} /></Link>
      </div>
      {loading ? <p className="p-8 text-center text-gray-500">Loading orders…</p> : orders.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px]">
            <thead><tr className="border-b border-gray-100 text-left text-sm text-gray-500"><th className="px-5 py-4">Order</th><th className="px-5 py-4">Customer</th><th className="px-5 py-4">Items</th><th className="px-5 py-4">Total</th><th className="px-5 py-4">Payment</th><th className="px-5 py-4">Status</th><th className="px-5 py-4"></th></tr></thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id} className="border-b border-gray-50 text-sm last:border-0 hover:bg-gray-50">
                  <td className="px-5 py-4 font-semibold text-gray-900">{order.orderNumber}</td>
                  <td className="px-5 py-4">{order.user?.name || order.deliveryAddress?.fullName || "Customer"}</td>
                  <td className="px-5 py-4">{order.itemCount || 0}</td>
                  <td className="px-5 py-4 font-semibold">{money(order.totalAmount)}</td>
                  <td className="px-5 py-4">{order.paymentStatus || "Pending"}</td>
                  <td className="px-5 py-4"><span className={"rounded-full px-3 py-1 text-xs font-semibold " + statusStyle(order.orderStatus)}>{order.orderStatus}</span></td>
                  <td className="px-5 py-4"><Link href={"/dashboard/orders/" + order._id} aria-label={"View order " + order.orderNumber} className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 hover:bg-green-50"><IconEye size={18} /></Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="p-8 text-center text-gray-500">No orders have been placed yet.</p>}
    </section>
  );
}