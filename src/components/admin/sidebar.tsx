"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Boxes, CreditCard, FolderTree, Gauge, Images, Mail, PackageSearch } from "lucide-react";
import { AdminLogoutButton } from "@/components/admin/logout-button";

const links = [
  { href: "/admin", label: "Dashboard", icon: Gauge },
  { href: "/admin/orders", label: "Orders", icon: PackageSearch },
  { href: "/admin/products", label: "Products", icon: Boxes },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/slides", label: "Hero Slides", icon: Images },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 flex h-screen flex-col bg-[#111827] px-4 py-5 text-white">
      <div className="mb-8 px-3">
        <p className="text-xs uppercase tracking-[0.2em] text-white/45">Arsala&apos;s Attire</p>
        <h2 className="mt-2 text-xl font-semibold">Admin</h2>
      </div>
      <nav className="space-y-1.5">
        {links.map((link) => {
          const Icon = link.icon;
          const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`group flex items-center gap-2 rounded-lg border-l-2 px-3 py-2.5 text-sm transition-all ${
                active
                  ? "border-white bg-white/10 text-white"
                  : "border-transparent text-white/70 hover:bg-white/6 hover:text-white"
              }`}
            >
              <Icon size={16} />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto border-t border-white/10 pt-4">
        <AdminLogoutButton />
      </div>
    </aside>
  );
}
