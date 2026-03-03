import Link from "next/link";
import { Boxes, CircleDashed, ListChecks, PackageCheck, ReceiptText } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { getSupabaseServerClient } from "@/lib/supabase";

export default async function AdminDashboardPage() {
  const supabase = getSupabaseServerClient();
  const now = new Date();
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(now.getDate() - 7);

  const [
    { count: ordersCount },
    { count: pendingOrders },
    { count: deliveredOrders },
    { count: activeProducts },
    { count: weekOrders },
    { data: openTasks },
    { data: packingOrders },
  ] = await Promise.all([
    supabase.from("orders").select("id", { count: "exact", head: true }),
    supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "Pending"),
    supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "Delivered"),
    supabase.from("products").select("id", { count: "exact", head: true }).eq("is_active", true),
    supabase.from("orders").select("id", { count: "exact", head: true }).gte("created_at", sevenDaysAgo.toISOString()),
    supabase.from("admin_tasks").select("id,title,due_date,is_done").eq("is_done", false).order("created_at", { ascending: true }).limit(5),
    supabase.from("orders").select("id,order_id,name,status,created_at").in("status", ["Paid", "Processing"]).order("created_at", { ascending: true }).limit(6),
  ]);

  const cards = [
    { label: "Total Orders", value: ordersCount || 0, icon: ReceiptText },
    { label: "Pending Orders", value: pendingOrders || 0, icon: CircleDashed },
    { label: "Delivered Orders", value: deliveredOrders || 0, icon: PackageCheck },
    { label: "Active Products", value: activeProducts || 0, icon: Boxes },
  ];

  return (
    <div className="space-y-10">
      <AdminPageHeader title="Dashboard Overview" subtitle="Monitor activity, orders, and inventory at a glance." />
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <article key={card.label} className="admin-card p-6">
              <div className="mb-5 flex items-center justify-between">
                <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-slate-500">{card.label}</p>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-2 text-slate-700">
                  <Icon size={16} />
                </div>
              </div>
              <p className="text-4xl font-bold tracking-tight text-slate-900">{card.value}</p>
            </article>
          );
        })}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="admin-card p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-slate-500">Weekly Snapshot</p>
              <h2 className="mt-1 text-xl font-semibold text-slate-900">Last 7 Days</h2>
            </div>
            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700">{weekOrders || 0} orders</span>
          </div>
          <p className="text-sm leading-7 text-slate-600">
            You received <span className="font-semibold text-slate-900">{weekOrders || 0}</span> orders this week. Keep focusing on paid and processing orders to speed up delivery.
          </p>
        </section>

        <section className="admin-card p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-slate-500">Today Checklist</p>
              <h2 className="mt-1 text-xl font-semibold text-slate-900">Top Tasks</h2>
            </div>
            <Link href="/admin/tasks" className="admin-btn-soft">
              <ListChecks size={14} />
              Open Tasks
            </Link>
          </div>
          {!openTasks?.length ? (
            <p className="text-sm text-slate-600">No open tasks. Add a few in the Tasks page.</p>
          ) : (
            <ul className="space-y-3">
              {openTasks.map((task) => (
                <li key={task.id} className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700">
                  {task.title}
                  {task.due_date ? <span className="ml-2 text-xs text-slate-500">(Due {task.due_date})</span> : null}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="admin-card p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-slate-500">Ready to Pack</p>
            <h2 className="mt-1 text-xl font-semibold text-slate-900">Priority Queue</h2>
          </div>
          <Link href="/admin/orders/packing" className="admin-btn-soft">
            Open Packing Queue
          </Link>
        </div>
        {!packingOrders?.length ? (
          <p className="text-sm text-slate-600">No paid/processing orders waiting right now.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {packingOrders.map((order) => (
              <article key={order.id} className="rounded-lg border border-slate-200 bg-white p-3.5">
                <p className="text-sm font-semibold text-slate-900">{order.order_id}</p>
                <p className="text-xs text-slate-600">{order.name}</p>
                <p className="mt-1 text-xs text-slate-500">{new Date(order.created_at).toLocaleDateString()}</p>
                <span className="mt-2 inline-flex rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">{order.status}</span>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
