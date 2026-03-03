"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Boxes, CreditCard, FolderTree, Gauge, Images, ListChecks, Mail, PackageSearch, Receipt } from "lucide-react";
import { AdminLogoutButton } from "@/components/admin/logout-button";

const links = [
  { href: "/admin", label: "Dashboard", icon: Gauge },
  { href: "/admin/orders", label: "Orders", icon: PackageSearch },
  { href: "/admin/orders/packing", label: "Packing Queue", icon: ListChecks },
  { href: "/admin/products", label: "Products", icon: Boxes },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/orders/payments", label: "Payment Queue", icon: Receipt },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/slides", label: "Hero Slides", icon: Images },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 flex h-screen flex-col border-r border-slate-800/80 bg-[#111827] px-4 py-6 text-white">
      <div className="mb-10 px-3">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-white/45">Arsala&apos;s Attire</p>
        <h2 className="mt-2 text-xl font-semibold tracking-tight text-white">Admin Panel</h2>
      </div>
      <nav className="space-y-2">
        {links.map((link) => {
          const Icon = link.icon;
          const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`group relative flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium tracking-[0.01em] transition-all ${
                active
                  ? "bg-white/12 text-white shadow-[inset_3px_0_0_#ffffff]"
                  : "text-white/72 hover:bg-white/8 hover:text-white"
              }`}
            >
              <Icon size={16} />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto border-t border-white/10 pt-5">
        <AdminLogoutButton />
      </div>
    </aside>
  );
}
