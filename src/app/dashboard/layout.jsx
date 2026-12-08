"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/views/dashboard/sections/sidebar";
import Topbar from "@/views/dashboard/sections/Topbar";
import MobileNavigation from "@/views/dashboard/sections/MobileNavigation";
import { IconX } from "@tabler/icons-react";

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      router.replace("/login");
      return;
    }
    setCheckingAuth(false);
  }, [router]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAF5]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-green-200 border-t-green-600" />
          <p className="text-sm font-medium text-gray-500">Checking authentication...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAF5]">
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-72 border-r border-gray-200 bg-white lg:block">
        <Sidebar />
      </aside>

      {menuOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="presentation">
          <button type="button" aria-label="Close navigation menu" onClick={() => setMenuOpen(false)} className="absolute inset-0 bg-gray-950/40" />
          <aside role="dialog" aria-modal="true" aria-label="Admin navigation" className="absolute inset-y-0 left-0 w-[min(21rem,88vw)] bg-white shadow-2xl">
            <div className="absolute right-3 top-4 z-10">
              <button type="button" aria-label="Close navigation menu" onClick={() => setMenuOpen(false)} className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600">
                <IconX size={20} />
              </button>
            </div>
            <Sidebar onNavigate={() => setMenuOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-h-screen flex-col lg:ml-72">
        <header className="sticky top-0 z-30 border-b border-gray-200 bg-[#F8FAF5]/90 backdrop-blur-md">
          <Topbar onMenuClick={() => setMenuOpen(true)} />
        </header>
        <main className="min-w-0 flex-1 px-3 pt-4 pb-28 sm:px-6 sm:pt-6 sm:pb-28 lg:p-8">
          {children}
        </main>
      </div>

      <MobileNavigation onMoreClick={() => setMenuOpen(true)} />
    </div>
  );
}
