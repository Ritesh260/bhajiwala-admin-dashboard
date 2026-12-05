"use client";

import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";

const COLORS = ["#16A34A", "#22C55E", "#84CC16", "#F59E0B", "#0EA5E9", "#8B5CF6", "#F97316", "#14B8A6"];

export default function PieChartCard({ data = [], loading = false }) {
  const total = data.reduce((sum, item) => sum + Number(item.value || 0), 0);
  return (
    <section className="h-full rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-bold text-gray-900">Product Distribution</h2>
      <p className="mt-1 text-sm text-gray-500">Active products by category</p>
      {data.length ? (
        <>
          <div className="mt-5 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data} innerRadius={60} outerRadius={95} paddingAngle={3} dataKey="value" nameKey="name">
                  {data.map((entry, index) => <Cell key={entry._id || entry.name} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(value, name) => [value, name]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="max-h-48 space-y-3 overflow-y-auto">
            {data.map((item, index) => (
              <div key={item._id || item.name} className="flex items-center justify-between gap-3">
                <span className="flex min-w-0 items-center gap-2 text-sm text-gray-700"><i className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} /> <span className="truncate">{item.name}</span></span>
                <span className="text-sm font-semibold text-gray-900">{item.value} <span className="font-normal text-gray-400">({total ? Math.round(item.value / total * 100) : 0}%)</span></span>
              </div>
            ))}
          </div>
        </>
      ) : <div className="flex h-72 items-center justify-center text-center text-gray-500">{loading ? "Loading categories…" : "No active products in categories."}</div>}
    </section>
  );
}