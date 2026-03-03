import { Search } from "lucide-react";
import { requireAdmin } from "@/lib/admin-auth";
import { AdminSidebar } from "@/components/admin/sidebar";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="admin-shell grid min-h-screen md:grid-cols-[260px_1fr]">
      <AdminSidebar />
      <main className="p-4 md:p-8">
        <div className="mb-8 flex items-center justify-between rounded-xl border border-slate-200 bg-white/90 px-4 py-3 shadow-sm backdrop-blur-sm">
          <div className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input suppressHydrationWarning placeholder="Search..." className="admin-input w-full pl-9" />
          </div>
          <div className="ml-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-slate-900 text-sm font-medium text-white shadow-sm">A</div>
          </div>
        </div>
        <div className="lux-fade-in">{children}</div>
      </main>
    </div>
  );
}
