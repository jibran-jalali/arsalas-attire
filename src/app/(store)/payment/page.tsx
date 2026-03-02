import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getSupabaseServerClient } from "@/lib/supabase";
import { uploadToBucket } from "@/lib/upload";

async function confirmPayment(formData: FormData) {
  "use server";
  const orderId = String(formData.get("order_id") || "");
  if (!orderId) {
    redirect("/payment?error=Missing+order+ID");
  }

  const supabase = getSupabaseServerClient();
  const { data: order } = await supabase
    .from("orders")
    .select("id,order_id,status,order_items(product_id)")
    .eq("order_id", orderId)
    .single();

  if (!order) {
    redirect(`/payment?orderId=${encodeURIComponent(orderId)}&error=Order+not+found`);
  }

  if (order.status !== "Awaiting Payment") {
    redirect(`/checkout/success?orderId=${encodeURIComponent(order.order_id)}`);
  }

  const productIds = (order.order_items || []).map((item) => item.product_id);
  if (!productIds.length) {
    redirect(`/payment?orderId=${encodeURIComponent(orderId)}&error=No+items+found+for+this+order`);
  }

  const { data: products } = await supabase.from("products").select("id,is_active").in("id", productIds);
  if (!products || products.length !== productIds.length || products.some((item) => !item.is_active)) {
    redirect(`/payment?orderId=${encodeURIComponent(orderId)}&error=One+or+more+items+are+already+sold`);
  }

  const proof = formData.get("payment_proof") as File;
  let screenshotUrl: string | null = null;
  if (proof?.size) {
    screenshotUrl = await uploadToBucket(proof, "payment-proofs", "payments/");
  }

  const { data: deactivatedProducts } = await supabase
    .from("products")
    .update({ is_active: false })
    .in("id", productIds)
    .eq("is_active", true)
    .select("id");

  if (!deactivatedProducts || deactivatedProducts.length !== productIds.length) {
    redirect(`/payment?orderId=${encodeURIComponent(orderId)}&error=Could+not+reserve+all+items`);
  }

  await supabase
    .from("orders")
    .update({
      status: "Pending",
      payment_screenshot_url: screenshotUrl,
      payment_marked_at: new Date().toISOString(),
    })
    .eq("id", order.id);

  revalidatePath("/admin/orders");
  revalidatePath("/products");
  revalidatePath("/categories");
  revalidatePath("/track");
  revalidatePath("/");
  redirect(`/checkout/success?orderId=${encodeURIComponent(order.order_id)}`);
}

export default async function PaymentPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string; error?: string }>;
}) {
  const params = await searchParams;
  const orderId = params.orderId?.trim() || "";

  if (!orderId) {
    return (
      <div className="lux-section space-y-6">
        <h1 className="lux-title">Payment</h1>
        <p className="text-sm tracking-[0.12em] text-black/60">Missing order ID.</p>
        <Link href="/checkout" className="lux-btn">
          Back to Checkout
        </Link>
      </div>
    );
  }

  const supabase = getSupabaseServerClient();
  const { data: order } = await supabase
    .from("orders")
    .select("order_id,status,order_items(title_snapshot,price_snapshot)")
    .eq("order_id", orderId)
    .single();

  if (!order) {
    return (
      <div className="lux-section space-y-6">
        <h1 className="lux-title">Payment</h1>
        <p className="text-sm tracking-[0.12em] text-black/60">Order not found.</p>
        <Link href="/track" className="lux-btn">
          Track Order
        </Link>
      </div>
    );
  }

  const total = (order.order_items || []).reduce((sum, item) => sum + Number(item.price_snapshot || 0), 0);
  const { data: paymentSettings } = await supabase
    .from("payment_settings")
    .select("id,provider,account_name,account_number,instructions,sort_order")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  return (
    <div className="lux-section space-y-10">
      <div className="space-y-4 border-b border-black/10 pb-8">
        <p className="lux-eyebrow">Secure Transfer</p>
        <h1 className="lux-title">Complete Payment</h1>
        <p className="max-w-2xl text-sm leading-7 text-black/70 sm:text-base">
          Transfer the exact amount using any method below, optionally upload payment proof, then click{" "}
          <span className="font-semibold">I Have Paid</span> to place your order.
        </p>
      </div>

      {params.error ? (
        <p className="rounded-md border border-black/15 bg-black/5 px-4 py-3 text-sm text-black/80">{params.error}</p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="space-y-6">
          <div className="rounded-xl border border-black/10 bg-white p-5 sm:p-6">
            <p className="text-xs uppercase tracking-[0.2em] text-black/55">Payment Methods</p>
            {!paymentSettings?.length ? (
              <div className="mt-4 space-y-3 rounded-lg bg-[#f5f5f5] p-5">
                <p className="text-sm tracking-[0.08em] text-black/70">Payment details are not available yet.</p>
                <Link href="/contact" className="lux-btn">
                  Contact Support
                </Link>
              </div>
            ) : (
              <div className="mt-4 grid gap-4">
                {paymentSettings.map((item) => (
                  <article key={item.id} className="group rounded-lg border border-black/10 bg-[#f8f8f8] p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-xs uppercase tracking-[0.22em] text-black/55">{item.provider}</p>
                      <span className="text-[10px] uppercase tracking-[0.2em] text-black/40">Active</span>
                    </div>
                    {item.account_name ? <p className="mt-2 text-lg">{item.account_name}</p> : null}
                    <p className="mt-2 break-all rounded-md border border-black/10 bg-white px-3 py-2 font-mono text-sm">
                      {item.account_number}
                    </p>
                    {item.instructions ? <p className="mt-3 text-sm leading-6 text-black/65">{item.instructions}</p> : null}
                  </article>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-black/10 bg-white p-5 sm:p-6">
            <p className="text-xs uppercase tracking-[0.2em] text-black/55">Steps</p>
            <ol className="mt-4 space-y-2 text-sm text-black/75">
              <li>1. Transfer total amount to your preferred payment method above.</li>
              <li>2. Upload screenshot (optional) as payment proof.</li>
              <li>3. Click &quot;I Have Paid&quot; to submit and place order.</li>
            </ol>
          </div>
        </section>

        <aside className="space-y-4">
          <div className="rounded-xl border border-black bg-black p-5 text-white sm:p-6 lg:sticky lg:top-24">
            <p className="text-xs uppercase tracking-[0.2em] text-white/60">Order Summary</p>
            <div className="mt-4 space-y-3 border-b border-white/15 pb-4 text-sm">
              <p className="flex items-center justify-between gap-3">
                <span className="text-white/75">Order ID</span>
                <span className="font-semibold">{order.order_id}</span>
              </p>
              <p className="flex items-center justify-between gap-3">
                <span className="text-white/75">Status</span>
                <span className="font-semibold">{order.status}</span>
              </p>
              <p className="flex items-center justify-between gap-3">
                <span className="text-white/75">Total Due</span>
                <span className="text-lg font-semibold">${total.toFixed(2)} USD</span>
              </p>
            </div>

            <form action={confirmPayment} className="mt-5 grid gap-4">
              <input type="hidden" name="order_id" value={order.order_id} />
              <label className="space-y-2 text-sm">
                <span className="text-white/75">Payment screenshot (optional)</span>
                <input
                  type="file"
                  name="payment_proof"
                  accept="image/*"
                  className="lux-field flex h-auto items-center border-white/30 bg-white px-3 py-3 text-black"
                />
              </label>
              <button className="lux-btn lux-btn-light w-full">I Have Paid</button>
              <p className="text-xs leading-5 tracking-[0.05em] text-white/65">
                Your order is placed after confirmation. We will review and update status in tracking.
              </p>
            </form>
          </div>
        </aside>
      </div>
    </div>
  );
}
