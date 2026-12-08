"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getDashboardSummary } from "@/api/dashboard_api";

import {
  IconMenu2,
  IconSearch,
  IconBell,
  IconMoon,
  IconSun,
  IconMaximize,
  IconChevronDown,
  IconUserCircle,
  IconSettings,
  IconLogout,
} from "@tabler/icons-react";
export default function Topbar({ onMenuClick }) {
  const router = useRouter();

  const [darkMode, setDarkMode] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [admin, setAdmin] = useState({ name: "Admin", role: "Administrator", profileImage: "" });

  useEffect(() => {
    const loadAdmin = () => {
      try {
        const saved = JSON.parse(localStorage.getItem("adminData") || "{}");
        setAdmin({
          name: saved.name || "Admin",
          role: saved.role || "Administrator",
          profileImage: saved.profileImage || "",
        });
      } catch {
        setAdmin({ name: "Admin", role: "Administrator", profileImage: "" });
      }
    };
    const timer = window.setTimeout(loadAdmin, 0);
    window.addEventListener("adminProfileUpdated", loadAdmin);
    return () => { window.clearTimeout(timer); window.removeEventListener("adminProfileUpdated", loadAdmin); };
  }, []);

  useEffect(() => {
    let active = true;
    const loadNotifications = async () => {
      try {
        const summary = await getDashboardSummary();
        if (active) setNotifications(summary.notifications || []);
      } catch {
        if (active) setNotifications([]);
      }
    };
    loadNotifications();
    const interval = window.setInterval(loadNotifications, 60_000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  const handleLogout = () => {
  localStorage.removeItem("adminToken");
  localStorage.removeItem("adminData");

  setProfileOpen(false);

  router.replace("/login");
};

  return (
    <header className="flex h-16 items-center justify-between bg-[#F8FAF5]/90 px-3 backdrop-blur-xl sm:h-20 sm:px-4 lg:px-8">

      {/* Left */}

      <div className="flex items-center gap-4">

        {/* Mobile Menu */}

        <button type="button" onClick={onMenuClick} aria-label="Open navigation menu" className="lg:hidden flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white transition hover:bg-gray-50">

          <IconMenu2 size={22} />

        </button>

        {/* Search */}

        <div className="hidden md:flex items-center w-80 bg-white border border-gray-200 rounded-2xl px-4 py-3">

          <IconSearch
            size={20}
            className="text-gray-400"
          />

          <input
            type="text"
            placeholder="Search anything..."
            className="ml-3 w-full bg-transparent outline-none text-sm"
          />

        </div>

      </div>

      {/* Right */}

      <div className="flex items-center gap-3">

        {/* Theme */}

        <button
          onClick={() => setDarkMode(!darkMode)}
          className="hidden sm:flex w-11 h-11 rounded-xl bg-white border border-gray-200 hover:bg-green-50 transition items-center justify-center"
        >

          {darkMode ? (
            <IconSun size={21} />
          ) : (
            <IconMoon size={21} />
          )}

        </button>

        {/* Full Screen */}

        <button
          className="hidden sm:flex w-11 h-11 rounded-xl bg-white border border-gray-200 hover:bg-green-50 transition items-center justify-center"
        >

          <IconMaximize size={20} />

        </button>

        {/* Notifications */}

        <div className="relative">
          <button
            type="button"
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
            onClick={() => setNotificationsOpen((open) => !open)}
            className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-gray-200 bg-white transition hover:bg-green-50"
          >
            <IconBell size={20} />
            {notifications.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                {notifications.length > 9 ? "9+" : notifications.length}
              </span>
            )}
          </button>
          {notificationsOpen && (
            <div className="absolute right-0 z-50 mt-3 w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                <h3 className="font-bold text-gray-900">Live Alerts</h3>
                <span className="text-xs text-gray-500">{notifications.length} active</span>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {notifications.length ? notifications.map((item) => (
                  <Link key={item.id} href={item.href || "/dashboard"} onClick={() => setNotificationsOpen(false)} className="block border-b border-gray-50 px-5 py-4 transition hover:bg-gray-50">
                    <p className="text-sm font-semibold text-gray-900">{item.title}</p>
                    <p className="mt-1 text-sm text-gray-500">{item.description}</p>
                    <time className="mt-1 block text-xs text-gray-400">{item.createdAt ? new Date(item.createdAt).toLocaleString("en-IN") : ""}</time>
                  </Link>
                )) : <p className="p-6 text-center text-sm text-gray-500">No active alerts.</p>}
              </div>
            </div>
          )}
        </div>
        {/* Profile */}

        <div className="relative">

          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-3 bg-white border border-gray-200 rounded-2xl px-3 py-2 hover:bg-green-50 transition"
          >

            <img
              src={admin.profileImage || "https://placehold.co/100x100?text=Admin"}
              alt="Admin"
              className="w-11 h-11 rounded-full object-cover"
            />

            <div className="hidden md:block text-left">

              <h4 className="font-semibold text-sm">
                {admin.name}
              </h4>

              <p className="text-xs text-gray-500">
                {admin.role}
              </p>

            </div>

            <IconChevronDown size={18} />

          </button>

          {profileOpen && (

            <div className="absolute right-0 mt-3 w-60 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50">

              <button onClick={() => { setProfileOpen(false); router.push("/dashboard/settings"); }} className="w-full flex items-center gap-3 px-5 py-4 hover:bg-gray-50">

                <IconUserCircle size={20} />

                My Profile

              </button>

              <button onClick={() => { setProfileOpen(false); router.push("/dashboard/settings"); }} className="w-full flex items-center gap-3 px-5 py-4 hover:bg-gray-50">

                <IconSettings size={20} />

                Settings

              </button>

             <button
  onClick={handleLogout}
  className="w-full flex items-center gap-3 px-5 py-4 text-red-500 hover:bg-red-50 transition"
>
  <IconLogout size={20} />

  Logout
</button>

            </div>

          )}

        </div>

      </div>

    </header>
  );
}
