import Link from "next/link";
import { revalidatePath } from "next/cache";
import Image from "next/image";
import { Eye } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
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

export default async function AdminPaymentQueuePage() {
  const supabase = getSupabaseServerClient();
  const { data: orders } = await supabase
    .from("orders")
    .select("id,order_id,email,status,created_at,payment_marked_at,payment_screenshot_url")
    .not("payment_screenshot_url", "is", null)
    .order("payment_marked_at", { ascending: false })
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Payment Proof Queue"
        subtitle="Review payment screenshots and quickly update payment status."
        actions={
          <Link href="/admin/orders" className="admin-btn-soft">
            Back to Orders
          </Link>
        }
      />

      {!orders?.length ? (
        <div className="admin-card p-6 text-sm text-slate-600">No payment screenshots submitted yet.</div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {orders.map((order) => (
            <article key={order.id} className="admin-card p-5">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-base font-semibold text-slate-900">{order.order_id}</p>
                  <p className="text-xs text-slate-600">{order.email}</p>
                </div>
                <StatusBadge status={order.status} />
              </div>
              <p className="mb-3 text-xs text-slate-500">
                Submitted: {order.payment_marked_at ? new Date(order.payment_marked_at).toLocaleString() : new Date(order.created_at).toLocaleString()}
              </p>
              {order.payment_screenshot_url ? (
                <Image
                  src={order.payment_screenshot_url}
                  alt={`Payment proof for ${order.order_id}`}
                  width={700}
                  height={480}
                  className="h-52 w-full rounded-lg border border-slate-200 object-contain"
                />
              ) : null}
              <div className="mt-4 flex flex-wrap gap-2">
                <form action={updateOrderStatus}>
                  <input type="hidden" name="id" value={order.id} />
                  <input type="hidden" name="status" value="Paid" />
                  <button className="admin-btn-soft border-emerald-200 text-emerald-700 hover:bg-emerald-50">Approve Paid</button>
                </form>
                <form action={updateOrderStatus}>
                  <input type="hidden" name="id" value={order.id} />
                  <input type="hidden" name="status" value="Awaiting Payment" />
                  <button className="admin-btn-soft border-amber-200 text-amber-700 hover:bg-amber-50">Mark Unpaid</button>
                </form>
                <form action={updateOrderStatus}>
                  <input type="hidden" name="id" value={order.id} />
                  <input type="hidden" name="status" value="Cancelled" />
                  <button className="admin-btn-soft border-rose-200 text-rose-700 hover:bg-rose-50">Reject</button>
                </form>
                <Link href={`/admin/orders/${order.id}`} className="admin-btn-soft">
                  <Eye size={14} />
                  Open Order
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
