import { Boxes, CircleDashed, PackageCheck, ReceiptText } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { getSupabaseServerClient } from "@/lib/supabase";

export default async function AdminDashboardPage() {
  const supabase = getSupabaseServerClient();
  const [{ count: ordersCount }, { count: pendingOrders }, { count: deliveredOrders }, { count: activeProducts }] = await Promise.all([
    supabase.from("orders").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("*", { count: "exact", head: true }).eq("status", "Pending"),
    supabase.from("orders").select("*", { count: "exact", head: true }).eq("status", "Delivered"),
    supabase.from("products").select("*", { count: "exact", head: true }).eq("is_active", true),
  ]);

  const cards = [
    { label: "Total Orders", value: ordersCount || 0, icon: ReceiptText },
    { label: "Pending Orders", value: pendingOrders || 0, icon: CircleDashed },
    { label: "Delivered Orders", value: deliveredOrders || 0, icon: PackageCheck },
    { label: "Active Products", value: activeProducts || 0, icon: Boxes },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Dashboard Overview" subtitle="Monitor activity, orders, and inventory at a glance." />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <article key={card.label} className="admin-card p-5">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm text-slate-500">{card.label}</p>
                <div className="rounded-md bg-slate-100 p-2 text-slate-700">
                  <Icon size={16} />
                </div>
              </div>
              <p className="text-4xl font-semibold tracking-tight text-slate-900">{card.value}</p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
