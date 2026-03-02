import Link from "next/link";
import { revalidatePath } from "next/cache";
import { Eye, Search, Trash2 } from "lucide-react";
import { redirect } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { getSupabaseServerClient } from "@/lib/supabase";

async function quickMarkPaid(formData: FormData) {
  "use server";
  const id = String(formData.get("id") || "");
  const supabase = getSupabaseServerClient();
  await supabase.from("orders").update({ status: "Paid" }).eq("id", id);
  revalidatePath("/admin/orders");
  revalidatePath("/track");
}

async function quickMarkUnpaid(formData: FormData) {
  "use server";
  const id = String(formData.get("id") || "");
  const supabase = getSupabaseServerClient();
  await supabase.from("orders").update({ status: "Awaiting Payment" }).eq("id", id);
  revalidatePath("/admin/orders");
  revalidatePath("/track");
}

async function deleteCustomerOrder(formData: FormData) {
  "use server";
  const id = String(formData.get("id") || "");
  const supabase = getSupabaseServerClient();
  await supabase.from("orders").delete().eq("id", id);
  revalidatePath("/admin/orders");
  revalidatePath("/track");
  redirect("/admin/orders");
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const supabase = getSupabaseServerClient();

  let query = supabase.from("orders").select("id,order_id,status,email,created_at").order("created_at", { ascending: false });
  if (q) query = query.or(`order_id.ilike.%${q}%,email.ilike.%${q}%`);
  const { data: orders } = await query;

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Orders" subtitle="Track and manage customer order lifecycle." />
      <form className="admin-card max-w-xl p-4">
        <div className="relative">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input name="q" defaultValue={q} placeholder="Search by Order ID or email" className="admin-input w-full bg-slate-50 pl-9" />
        </div>
      </form>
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
                    <form action={quickMarkPaid}>
                      <input type="hidden" name="id" value={order.id} />
                      <button className="admin-btn-soft border-emerald-200 text-emerald-700 hover:bg-emerald-50">Paid</button>
                    </form>
                    <form action={quickMarkUnpaid}>
                      <input type="hidden" name="id" value={order.id} />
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
    </div>
  );
}
