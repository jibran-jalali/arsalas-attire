import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Eye, LayoutGrid, List, Search, Trash2 } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { ORDER_STATUSES } from "@/lib/types";
import { getSupabaseServerClient } from "@/lib/supabase";

async function updateOrderStatus(formData: FormData) {
  "use server";
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "Pending");
  if (!id) return;

  const supabase = getSupabaseServerClient();
  await supabase.from("orders").update({ status }).eq("id", id);
  revalidatePath("/admin/orders");
  revalidatePath("/admin/orders/payments");
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/track");
}

async function deleteCustomerOrder(formData: FormData) {
  "use server";
  const id = String(formData.get("id") || "");
  if (!id) return;

  const supabase = getSupabaseServerClient();
  await supabase.from("orders").delete().eq("id", id);
  revalidatePath("/admin/orders");
  revalidatePath("/admin/orders/payments");
  revalidatePath("/track");
  redirect("/admin/orders");
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; view?: "table" | "board" }>;
}) {
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const view = params.view === "board" ? "board" : "table";
  const supabase = getSupabaseServerClient();

  let query = supabase
    .from("orders")
    .select("id,order_id,status,email,created_at,payment_screenshot_url")
    .order("created_at", { ascending: false });
  if (q) query = query.or(`order_id.ilike.%${q}%,email.ilike.%${q}%`);
  const { data: orders } = await query;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Orders"
        subtitle="Track and manage customer order lifecycle."
        actions={
          <>
            <Link href="/admin/orders/payments" className="admin-btn-soft">
              Payment Queue
            </Link>
            <Link href={`/admin/orders?view=${view === "table" ? "board" : "table"}&q=${encodeURIComponent(q)}`} className="admin-btn-soft">
              {view === "table" ? <LayoutGrid size={14} /> : <List size={14} />}
              {view === "table" ? "Board View" : "Table View"}
            </Link>
          </>
        }
      />
      <form className="admin-card max-w-xl p-4">
        <div className="relative">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input name="q" defaultValue={q} placeholder="Search by Order ID or email" className="admin-input w-full bg-slate-50 pl-9" />
          <input type="hidden" name="view" value={view} />
        </div>
      </form>

      {view === "table" ? (
        <div className="admin-card overflow-x-auto">
          <table className="admin-table w-full">
            <thead className="border-b border-slate-100">
              <tr>
                <th className="px-4 py-3 text-left">Order ID</th>
                <th className="px-4 py-3 text-left">Email</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {(orders || []).map((order) => (
                <tr key={order.id} className="border-b border-slate-100">
                  <td className="px-4 py-3 font-medium">{order.order_id}</td>
                  <td className="px-4 py-3 text-slate-600">{order.email}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="px-4 py-3 text-slate-600">{new Date(order.created_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <Link href={`/admin/orders/${order.id}`} className="admin-btn-soft">
                        <Eye size={14} />
                        View
                      </Link>
                      <form action={updateOrderStatus}>
                        <input type="hidden" name="id" value={order.id} />
                        <input type="hidden" name="status" value="Paid" />
                        <button className="admin-btn-soft border-emerald-200 text-emerald-700 hover:bg-emerald-50">Paid</button>
                      </form>
                      <form action={updateOrderStatus}>
                        <input type="hidden" name="id" value={order.id} />
                        <input type="hidden" name="status" value="Awaiting Payment" />
                        <button className="admin-btn-soft border-amber-200 text-amber-700 hover:bg-amber-50">Unpaid</button>
                      </form>
                      <form action={deleteCustomerOrder}>
                        <input type="hidden" name="id" value={order.id} />
                        <button className="admin-btn-soft border-rose-200 text-rose-700 hover:bg-rose-50">
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {ORDER_STATUSES.map((status) => {
            const columnOrders = (orders || []).filter((item) => item.status === status);
            return (
              <section key={status} className="admin-card p-4">
                <div className="mb-3 flex items-center justify-between">
                  <StatusBadge status={status} />
                  <span className="text-xs text-slate-500">{columnOrders.length}</span>
                </div>
                <div className="space-y-2">
                  {columnOrders.length === 0 ? (
                    <p className="text-xs text-slate-500">No orders</p>
                  ) : (
                    columnOrders.map((order) => (
                      <article key={order.id} className="rounded-lg border border-slate-200 bg-white p-3">
                        <p className="text-sm font-semibold text-slate-900">{order.order_id}</p>
                        <p className="mt-1 text-xs text-slate-600">{order.email}</p>
                        <p className="mt-1 text-[11px] text-slate-500">{new Date(order.created_at).toLocaleDateString()}</p>
                        {order.payment_screenshot_url ? (
                          <p className="mt-1 text-[11px] uppercase tracking-[0.1em] text-slate-600">Payment proof attached</p>
                        ) : null}
                        <form action={updateOrderStatus} className="mt-3 grid gap-2">
                          <input type="hidden" name="id" value={order.id} />
                          <select name="status" defaultValue={order.status} className="admin-select">
                            {ORDER_STATUSES.map((nextStatus) => (
                              <option key={nextStatus} value={nextStatus}>
                                {nextStatus}
                              </option>
                            ))}
                          </select>
                          <button className="admin-btn-soft">Update</button>
                        </form>
                        <div className="mt-2 flex gap-2">
                          <Link href={`/admin/orders/${order.id}`} className="admin-btn-soft">
                            <Eye size={14} />
                            Open
                          </Link>
                          <form action={deleteCustomerOrder}>
                            <input type="hidden" name="id" value={order.id} />
                            <button className="admin-btn-soft border-rose-200 text-rose-700 hover:bg-rose-50">Delete</button>
                          </form>
                        </div>
                      </article>
                    ))
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
