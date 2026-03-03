import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import Image from "next/image";
import { ORDER_STATUSES } from "@/lib/types";
import { AdminPageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { getSupabaseServerClient } from "@/lib/supabase";

async function updateOrder(formData: FormData) {
  "use server";
  const id = String(formData.get("id") || "");
  const supabase = getSupabaseServerClient();

  await supabase
    .from("orders")
    .update({
      status: String(formData.get("status") || "Pending"),
      shipping_carrier: String(formData.get("shipping_carrier") || "") || null,
      shipping_tracking: String(formData.get("shipping_tracking") || "") || null,
      shipping_notes: String(formData.get("shipping_notes") || "") || null,
      admin_notes: String(formData.get("admin_notes") || "") || null,
    })
    .eq("id", id);

  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/admin/orders");
  revalidatePath("/admin/orders/payments");
  revalidatePath("/track");
  redirect(`/admin/orders/${id}`);
}

async function quickStatusUpdate(formData: FormData) {
  "use server";
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "Pending");
  const supabase = getSupabaseServerClient();
  await supabase.from("orders").update({ status }).eq("id", id);
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/admin/orders");
  revalidatePath("/admin/orders/payments");
  revalidatePath("/track");
  redirect(`/admin/orders/${id}`);
}

async function deleteCustomerOrder(formData: FormData) {
  "use server";
  const id = String(formData.get("id") || "");
  const supabase = getSupabaseServerClient();
  await supabase.from("orders").delete().eq("id", id);
  revalidatePath("/admin/orders");
  revalidatePath("/admin/orders/payments");
  revalidatePath("/track");
  redirect("/admin/orders");
}

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = getSupabaseServerClient();
  const { data: order } = await supabase
    .from("orders")
    .select("id,order_id,status,name,email,phone,address_line1,address_line2,city,state,zip,admin_notes,payment_screenshot_url,payment_marked_at,shipping_carrier,shipping_tracking,shipping_notes,order_items(title_snapshot,price_snapshot)")
    .eq("id", id)
    .single();

  if (!order) return notFound();

  return (
    <div className="space-y-6">
      <AdminPageHeader title={`Order ${order.order_id}`} subtitle="Review details and update fulfillment status." />
      <section className="admin-card space-y-2 p-5 text-sm">
        <p>
          <span className="font-semibold">Current Status:</span> <StatusBadge status={order.status} />
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <form action={quickStatusUpdate}>
            <input type="hidden" name="id" value={order.id} />
            <input type="hidden" name="status" value="Paid" />
            <button className="admin-btn-soft border-emerald-200 text-emerald-700 hover:bg-emerald-50">Mark Paid</button>
          </form>
          <form action={quickStatusUpdate}>
            <input type="hidden" name="id" value={order.id} />
            <input type="hidden" name="status" value="Awaiting Payment" />
            <button className="admin-btn-soft border-amber-200 text-amber-700 hover:bg-amber-50">Mark Unpaid</button>
          </form>
          <form action={deleteCustomerOrder}>
            <input type="hidden" name="id" value={order.id} />
            <button className="admin-btn-soft border-rose-200 text-rose-700 hover:bg-rose-50">Delete Customer</button>
          </form>
        </div>
        <p>
          <span className="font-semibold">Customer:</span> {order.name}
        </p>
        <p>
          <span className="font-semibold">Email:</span> {order.email}
        </p>
        <p>
          <span className="font-semibold">Phone:</span> {order.phone}
        </p>
        <p>
          <span className="font-semibold">Address:</span> {order.address_line1}, {order.address_line2 || ""} {order.city}, {order.state} {order.zip}
        </p>
      </section>
      <section className="admin-card space-y-2 p-5 text-sm">
        <p className="font-semibold">Items</p>
        <ul className="space-y-1">
          {(order.order_items || []).map((item, idx) => (
            <li key={idx}>
              {item.title_snapshot} - ${Number(item.price_snapshot).toFixed(2)}
            </li>
          ))}
        </ul>
      </section>
      {order.payment_screenshot_url ? (
        <section className="admin-card space-y-3 p-5 text-sm">
          <p className="font-semibold">Payment Proof</p>
          <Image src={order.payment_screenshot_url} alt="Payment proof" width={500} height={360} className="max-h-72 w-auto rounded-md border border-slate-200 object-contain" />
          {order.payment_marked_at ? <p className="text-slate-600">Submitted: {new Date(order.payment_marked_at).toLocaleString()}</p> : null}
        </section>
      ) : null}

      <form action={updateOrder} className="admin-card grid gap-3 p-5">
        <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Shipping & Status</p>
        <input type="hidden" name="id" value={order.id} />
        <label className="space-y-1 text-sm">
          <span className="text-slate-600">Status</span>
          <select name="status" defaultValue={order.status} className="admin-select w-full">
            {ORDER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-slate-600">Carrier</span>
          <input name="shipping_carrier" defaultValue={order.shipping_carrier || ""} placeholder="Carrier (optional)" className="admin-input w-full" />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-slate-600">Tracking</span>
          <input
            name="shipping_tracking"
            defaultValue={order.shipping_tracking || ""}
            placeholder="Tracking link/code (optional)"
            className="admin-input w-full"
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-slate-600">Shipping Notes</span>
          <textarea name="shipping_notes" defaultValue={order.shipping_notes || ""} rows={4} placeholder="Shipping notes" className="admin-textarea w-full" />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-slate-600">Internal Admin Notes</span>
          <textarea
            name="admin_notes"
            defaultValue={order.admin_notes || ""}
            rows={4}
            placeholder="Private notes for team use only."
            className="admin-textarea w-full"
          />
        </label>
        <button className="admin-btn w-fit">Save</button>
      </form>
    </div>
  );
}
