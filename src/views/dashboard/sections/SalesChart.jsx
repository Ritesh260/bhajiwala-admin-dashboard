"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const money = (value) => "₹" + Number(value || 0).toLocaleString("en-IN");

export default function SalesChart({ sales = [], period, onPeriodChange, overview = {}, loading = false }) {
  const total = sales.reduce((sum, entry) => sum + Number(entry.sales || 0), 0);
  const change = Number(overview.revenueChange || 0);
  return (
    <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Sales Overview</h2>
          <p className="mt-1 text-sm text-gray-500">Completed sales from live orders</p>
        </div>
        <select value={period} onChange={(event) => onPeriodChange(event.target.value)} className="rounded-xl border border-gray-200 px-4 py-2 outline-none focus:border-green-600">
          <option value="week">This Week</option>
          <option value="month">This Month</option>
          <option value="year">This Year</option>
        </select>
      </div>
      <div className="mt-6 flex items-end gap-3">
        <h3 className="text-4xl font-bold text-gray-900">{loading ? "Loading…" : money(total)}</h3>
        {!loading && (
          <span className={"mb-1 rounded-full px-3 py-1 text-sm font-semibold " + (change >= 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700")}>
            {change >= 0 ? "+" : ""}{change.toFixed(1)}% vs prior period
          </span>
        )}
      </div>
      <div className="mt-8 h-[350px]">
        {sales.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sales}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis dataKey="name" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => "₹" + Number(value).toLocaleString("en-IN")} />
              <Tooltip formatter={(value) => money(value)} />
              <Line type="monotone" dataKey="sales" name="Sales" stroke="#16A34A" strokeWidth={4} dot={{ r: 4, fill: "#16A34A" }} activeDot={{ r: 7 }} />
            </LineChart>
          </ResponsiveContainer>
        ) : <div className="flex h-full items-center justify-center text-gray-500">{loading ? "Loading sales…" : "No sales in this period."}</div>}
      </div>
    </section>
  );
}