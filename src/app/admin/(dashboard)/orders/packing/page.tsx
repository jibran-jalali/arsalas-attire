import Link from "next/link";
import { revalidatePath } from "next/cache";
import { Box, Eye, Truck } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { getSupabaseServerClient } from "@/lib/supabase";

async function updateOrderStatus(formData: FormData) {
  "use server";
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "Processing");
  if (!id) return;

  const supabase = getSupabaseServerClient();
  await supabase.from("orders").update({ status }).eq("id", id);
  revalidatePath("/admin/orders/packing");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/track");
}

export default async function AdminPackingQueuePage() {
  const supabase = getSupabaseServerClient();
  const { data: orders } = await supabase
    .from("orders")
    .select("id,order_id,status,name,email,created_at")
    .in("status", ["Paid", "Processing"])
    .order("created_at", { ascending: true });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Ready to Pack Queue"
        subtitle="Orders that need packing and shipping updates."
        actions={
          <Link href="/admin/orders" className="admin-btn-soft">
            Back to Orders
          </Link>
        }
      />

      {!orders?.length ? (
        <div className="admin-card p-6 text-sm text-slate-600">No orders waiting for packing right now.</div>
      ) : (
        <div className="grid gap-3">
          {orders.map((order) => (
            <article key={order.id} className="admin-card flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="font-semibold text-slate-900">{order.order_id}</p>
                <p className="text-sm text-slate-600">{order.name} - {order.email}</p>
                <p className="text-xs text-slate-500">Placed: {new Date(order.created_at).toLocaleString()}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={order.status} />
                <form action={updateOrderStatus}>
                  <input type="hidden" name="id" value={order.id} />
                  <input type="hidden" name="status" value="Processing" />
                  <button className="admin-btn-soft border-slate-200 text-slate-700 hover:bg-slate-50">
                    <Box size={14} />
                    Mark Packing
                  </button>
                </form>
                <form action={updateOrderStatus}>
                  <input type="hidden" name="id" value={order.id} />
                  <input type="hidden" name="status" value="Shipped" />
                  <button className="admin-btn-soft border-violet-200 text-violet-700 hover:bg-violet-50">
                    <Truck size={14} />
                    Mark Shipped
                  </button>
                </form>
                <Link href={`/admin/orders/${order.id}`} className="admin-btn-soft">
                  <Eye size={14} />
                  Open
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
