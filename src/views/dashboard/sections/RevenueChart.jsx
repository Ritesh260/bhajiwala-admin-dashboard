"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { IconCurrencyRupee } from "@tabler/icons-react";

const money = (value) => "₹" + Number(value || 0).toLocaleString("en-IN");

export default function RevenueChart({ year, onYearChange, data = [], loading = false }) {
  const total = data.reduce((sum, month) => sum + Number(month.revenue || 0), 0);
  const monthsWithSales = data.filter((month) => Number(month.revenue) > 0).length;
  const monthAverage = total / 12;
  const currentYear = new Date().getFullYear();
  return (
    <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Revenue Analytics</h2>
          <p className="mt-1 text-gray-500">Order revenue recorded in the selected year</p>
        </div>
        <select value={year} onChange={(event) => onYearChange(Number(event.target.value))} className="w-fit rounded-xl border border-gray-200 px-4 py-2 outline-none focus:border-green-600">
          {Array.from({ length: 6 }, (_, index) => currentYear - index).map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
      </div>
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-2xl bg-green-50 p-5">
          <div><p className="text-sm text-gray-500">Annual Revenue</p><h3 className="mt-2 text-2xl font-bold">{loading ? "Loading…" : money(total)}</h3></div>
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-600"><IconCurrencyRupee className="text-white" size={24} /></span>
        </div>
        <div className="rounded-2xl bg-blue-50 p-5"><p className="text-sm text-gray-500">Monthly Average</p><h3 className="mt-2 text-2xl font-bold">{money(monthAverage)}</h3></div>
        <div className="rounded-2xl bg-orange-50 p-5"><p className="text-sm text-gray-500">Months With Sales</p><h3 className="mt-2 text-2xl font-bold">{monthsWithSales} / 12</h3></div>
      </div>
      <div className="mt-10 h-[360px]">
        {data.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs><linearGradient id="dashboardRevenueGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#16A34A" stopOpacity={0.35} /><stop offset="95%" stopColor="#16A34A" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis dataKey="name" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => "₹" + Number(value).toLocaleString("en-IN")} />
              <Tooltip formatter={(value) => money(value)} />
              <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#16A34A" strokeWidth={3} fill="url(#dashboardRevenueGradient)" />
            </AreaChart>
          </ResponsiveContainer>
        ) : <div className="flex h-full items-center justify-center text-gray-500">No revenue recorded for {year}.</div>}
      </div>
    </section>
  );
}