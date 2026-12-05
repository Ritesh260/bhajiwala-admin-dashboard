"use client";

import Link from "next/link";

export default function ActivityTimeline({ activities = [], loading = false }) {
  return (
    <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
      <h2 className="mb-7 text-xl font-bold text-gray-900">Recent Activity</h2>
      {loading ? <p className="py-8 text-center text-gray-500">Loading activity…</p> : activities.length ? (
        <div className="space-y-5">
          {activities.map((item, index) => (
            <div key={item.id} className="flex gap-4">
              <div className="flex flex-col items-center"><span className={"mt-1 h-3 w-3 rounded-full " + (item.type === "order" ? "bg-blue-500" : item.type === "product" ? "bg-green-500" : "bg-purple-500")} />{index < activities.length - 1 && <span className="mt-2 w-px flex-1 bg-gray-200" />}</div>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-gray-900">{item.title}</h3>
                {item.href ? <Link href={item.href} className="mt-1 block truncate text-sm text-gray-600 hover:text-green-700">{item.description}</Link> : <p className="mt-1 text-sm text-gray-600">{item.description}</p>}
                <time className="mt-1 block text-xs text-gray-400" dateTime={item.createdAt}>{item.createdAt ? new Date(item.createdAt).toLocaleString("en-IN") : ""}</time>
              </div>
            </div>
          ))}
        </div>
      ) : <p className="py-8 text-center text-gray-500">No recent store activity.</p>}
    </section>
  );
}