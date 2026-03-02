import { Search } from "lucide-react";
import { requireAdmin } from "@/lib/admin-auth";
import { AdminSidebar } from "@/components/admin/sidebar";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="admin-shell grid min-h-screen md:grid-cols-[260px_1fr]">
      <AdminSidebar />
      <main className="p-4 md:p-7">
        <div className="mb-5 flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-sm ring-1 ring-slate-200">
          <div className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input suppressHydrationWarning placeholder="Search..." className="admin-input w-full bg-slate-50 pl-9" />
          </div>
          <div className="ml-4 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-sm text-white">A</div>
          </div>
        </div>
        <div className="lux-fade-in">{children}</div>
      </main>
    </div>
  );
}
