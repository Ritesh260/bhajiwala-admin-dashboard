"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import DashboardCards from "./sections/DashboardCards";
import SalesChart from "./sections/SalesChart";
import RevenueChart from "./sections/RevenueChart";
import PieChartCard from "./sections/PieChartCard";
import RecentOrders from "./sections/RecentOrders";
import RecentCustomers from "./sections/RecentCustomers";
import TopProducts from "./sections/TopProducts";
import LowStockProducts from "./sections/LowStockProducts";
import ActivityTimeline from "./sections/ActivityTimeline";
import QuickActions from "./sections/QuickActions";
import Notifications from "./sections/Notifications";
import { getDashboardSummary } from "@/api/dashboard_api";

export default function DashboardPage() {
  const [period, setPeriod] = useState("week");
  const [year, setYear] = useState(new Date().getFullYear());
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await getDashboardSummary({ period, year });
      if (!result.success) throw new Error(result.message || "Could not load dashboard");
      setSummary(result);
    } catch (loadError) {
      setError(loadError.response?.data?.message || loadError.message || "Could not load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, [period, year]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-gray-500">
            Live store performance and activity as of {new Date().toLocaleDateString("en-IN")}.
          </p>
        </div>
        <Link href="/dashboard/products/form" className="rounded-2xl bg-green-600 px-6 py-3 text-center font-semibold text-white transition hover:bg-green-700">
          + Add Product
        </Link>
      </div>

      {error && (
        <div role="alert" className="flex flex-col justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700 sm:flex-row sm:items-center">
          <p>{error}</p>
          <button type="button" onClick={loadDashboard} className="rounded-xl bg-red-600 px-4 py-2 font-semibold text-white">Retry</button>
        </div>
      )}

      <DashboardCards overview={summary?.overview} loading={loading} />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <SalesChart
            sales={summary?.sales || []}
            period={period}
            onPeriodChange={setPeriod}
            overview={summary?.overview}
            loading={loading}
          />
        </div>
        <PieChartCard data={summary?.distribution || []} loading={loading} />
      </div>
      <RevenueChart
        year={year}
        onYearChange={setYear}
        data={summary?.revenueByMonth || []}
        loading={loading}
      />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <RecentOrders orders={summary?.recentOrders || []} loading={loading} />
        <RecentCustomers customers={summary?.recentCustomers || []} loading={loading} />
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <TopProducts products={summary?.topProducts || []} loading={loading} />
        <LowStockProducts
          products={summary?.lowStockProducts || []}
          threshold={summary?.lowStockThreshold || 0}
          loading={loading}
        />
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <ActivityTimeline activities={summary?.activities || []} loading={loading} />
        <Notifications notifications={summary?.notifications || []} loading={loading} />
      </div>
      <QuickActions />
    </div>
  );
}