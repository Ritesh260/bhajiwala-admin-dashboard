"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconBox, IconLayoutDashboard, IconMenu2, IconShoppingCart } from "@tabler/icons-react";

const items = [
  { label: "Home", href: "/dashboard", icon: IconLayoutDashboard },
  { label: "Orders", href: "/dashboard/orders", icon: IconShoppingCart },
  { label: "Products", href: "/dashboard/products", icon: IconBox },
];

function MobileNavigationContent({ onMoreClick }) {
  const pathname = usePathname();
  const isActive = (href) => href === "/dashboard" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav aria-label="Main navigation" className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-4 border-t border-gray-100 bg-white px-2 pt-2 shadow-[0_-5px_20px_rgba(0,0,0,0.06)] pb-[max(env(safe-area-inset-bottom),8px)] lg:hidden">
      {items.map(({ label, href, icon: Icon }) => {
        const active = isActive(href);
        return (
          <Link key={href} href={href} className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-semibold ${active ? "text-green-700" : "text-gray-500"}`}>
            <span className={`flex h-8 w-12 items-center justify-center rounded-full ${active ? "bg-green-50" : ""}`}><Icon size={20} stroke={active ? 2.4 : 1.8} /></span>
            {label}
          </Link>
        );
      })}
      <button type="button" onClick={onMoreClick} aria-label="Open all admin sections" className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-semibold text-gray-500">
        <span className="flex h-8 w-12 items-center justify-center rounded-full"><IconMenu2 size={20} /></span>
        More
      </button>
    </nav>
  );
}

export default function MobileNavigation(props) {
  return <Suspense fallback={null}><MobileNavigationContent {...props} /></Suspense>;
}
