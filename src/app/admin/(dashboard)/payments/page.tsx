import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { CreditCard, Save, Trash2 } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { getSupabaseServerClient } from "@/lib/supabase";

async function createPaymentMethod(formData: FormData) {
  "use server";
  const supabase = getSupabaseServerClient();
  const payload = {
    provider: String(formData.get("provider") || ""),
    account_name: String(formData.get("account_name") || "") || null,
    account_number: String(formData.get("account_number") || ""),
    instructions: String(formData.get("instructions") || "") || null,
    sort_order: Number(formData.get("sort_order") || 1),
    is_active: formData.get("is_active") === "on",
  };
  if (!payload.provider || !payload.account_number) {
    redirect("/admin/payments?message=Provider+and+account+number+are+required.&type=error");
  }
  const { error } = await supabase.from("payment_settings").insert(payload);
  if (error) {
    redirect("/admin/payments?message=Unable+to+create+payment+method.&type=error");
  }
  revalidatePath("/admin/payments");
  revalidatePath("/payment");
  redirect("/admin/payments?message=Payment+method+added.&type=success");
}

async function prefillPaymentMethods() {
  "use server";
  const supabase = getSupabaseServerClient();
  const { count } = await supabase.from("payment_settings").select("id", { count: "exact", head: true });
  if ((count || 0) > 0) {
    redirect("/admin/payments?message=Payment+methods+already+exist.&type=error");
  }

  const seedRows = [
    {
      provider: "PayPal",
      account_name: "Arsala's Attire",
      account_number: "arsalas.attire@gmail.com",
      instructions: "Send the exact USD amount and keep your transaction screenshot.",
      sort_order: 1,
      is_active: true,
    },
    {
      provider: "Wise",
      account_name: "Arsala's Attire",
      account_number: "arsalas.attire@gmail.com",
      instructions: "Transfer in USD to this Wise account email.",
      sort_order: 2,
      is_active: true,
    },
    {
      provider: "Bank Transfer",
      account_name: "Arsala's Attire LLC",
      account_number: "US-ACCOUNT-XXXX-REPLACE",
      instructions: "Replace with your real bank details, then customer can pay and upload proof.",
      sort_order: 3,
      is_active: true,
    },
  ];

  const { error } = await supabase.from("payment_settings").insert(seedRows);
  if (error) {
    redirect("/admin/payments?message=Unable+to+prefill+payment+methods.&type=error");
  }
  revalidatePath("/admin/payments");
  revalidatePath("/payment");
  redirect("/admin/payments?message=Default+payment+methods+added.&type=success");
}

async function updatePaymentMethod(formData: FormData) {
  "use server";
  const id = String(formData.get("id") || "");
  const supabase = getSupabaseServerClient();
  const { error } = await supabase
    .from("payment_settings")
    .update({
      provider: String(formData.get("provider") || ""),
      account_name: String(formData.get("account_name") || "") || null,
      account_number: String(formData.get("account_number") || ""),
      instructions: String(formData.get("instructions") || "") || null,
      sort_order: Number(formData.get("sort_order") || 1),
      is_active: formData.get("is_active") === "on",
    })
    .eq("id", id);
  if (error) {
    redirect("/admin/payments?message=Unable+to+save+payment+method.&type=error");
  }
  revalidatePath("/admin/payments");
  revalidatePath("/payment");
  redirect("/admin/payments?message=Payment+method+saved.&type=success");
}

async function deletePaymentMethod(formData: FormData) {
  "use server";
  const id = String(formData.get("id") || "");
  const supabase = getSupabaseServerClient();
  const { error } = await supabase.from("payment_settings").delete().eq("id", id);
  if (error) {
    redirect("/admin/payments?message=Unable+to+delete+payment+method.&type=error");
  }
  revalidatePath("/admin/payments");
  revalidatePath("/payment");
  redirect("/admin/payments?message=Payment+method+deleted.&type=success");
}

export default async function AdminPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string; type?: string }>;
}) {
  const params = await searchParams;
  const supabase = getSupabaseServerClient();
  const { data: paymentMethods } = await supabase
    .from("payment_settings")
    .select("id,provider,account_name,account_number,instructions,is_active,sort_order")
    .order("sort_order", { ascending: true });

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Payments" subtitle="Manage transfer details shown to customers during checkout." />
      {params.message ? (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            params.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {params.message}
        </div>
      ) : null}
      <form action={prefillPaymentMethods}>
        <button className="admin-btn-soft">Prefill Default Methods</button>
      </form>
      <form action={createPaymentMethod} className="admin-card grid gap-4 p-5 md:grid-cols-2">
        <label className="space-y-1 text-sm">
          <span className="text-slate-600">Provider</span>
          <input required name="provider" placeholder="PayPal / Wise / Bank Transfer" className="admin-input w-full" />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-slate-600">Account Name (optional)</span>
          <input name="account_name" placeholder="Arsala's Attire LLC" className="admin-input w-full" />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-slate-600">Account Number / Email</span>
          <input required name="account_number" placeholder="example@paypal.com" className="admin-input w-full" />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-slate-600">Sort Order</span>
          <input type="number" name="sort_order" defaultValue={1} className="admin-input w-full" />
        </label>
        <label className="space-y-1 text-sm md:col-span-2">
          <span className="text-slate-600">Instructions (optional)</span>
          <textarea name="instructions" rows={3} placeholder="Transfer exact amount and click I Have Paid." className="admin-textarea w-full" />
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-700 md:col-span-2">
          <input type="checkbox" name="is_active" defaultChecked className="h-4 w-4 rounded border-slate-300" /> Active
        </label>
        <button className="admin-btn w-fit md:col-span-2">
          <CreditCard size={14} />
          Add Payment Method
        </button>
      </form>

      <div className="grid gap-3">
        {(paymentMethods || []).map((method) => (
          <article key={method.id} className="admin-card p-4">
            <form action={updatePaymentMethod} className="grid gap-3 md:grid-cols-2">
              <input type="hidden" name="id" value={method.id} />
              <label className="space-y-1 text-sm">
                <span className="text-slate-600">Provider</span>
                <input name="provider" defaultValue={method.provider} className="admin-input w-full" />
              </label>
              <label className="space-y-1 text-sm">
                <span className="text-slate-600">Account Name</span>
                <input name="account_name" defaultValue={method.account_name || ""} className="admin-input w-full" />
              </label>
              <label className="space-y-1 text-sm">
                <span className="text-slate-600">Account Number / Email</span>
                <input name="account_number" defaultValue={method.account_number} className="admin-input w-full" />
              </label>
              <label className="space-y-1 text-sm">
                <span className="text-slate-600">Sort Order</span>
                <input type="number" name="sort_order" defaultValue={method.sort_order} className="admin-input w-full" />
              </label>
              <label className="space-y-1 text-sm md:col-span-2">
                <span className="text-slate-600">Instructions</span>
                <textarea name="instructions" rows={3} defaultValue={method.instructions || ""} className="admin-textarea w-full" />
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-700 md:col-span-2">
                <input type="checkbox" name="is_active" defaultChecked={method.is_active} className="h-4 w-4 rounded border-slate-300" /> Active
              </label>
              <div className="flex flex-wrap gap-2 md:col-span-2">
                <button className="admin-btn-soft">
                  <Save size={14} />
                  Save
                </button>
              </div>
            </form>
            <form action={deletePaymentMethod} className="mt-3">
              <input type="hidden" name="id" value={method.id} />
              <button className="admin-btn-soft border-rose-200 text-rose-700 hover:bg-rose-50">
                <Trash2 size={14} />
                Delete Permanently
              </button>
            </form>
          </article>
        ))}
      </div>
    </div>
  );
}
