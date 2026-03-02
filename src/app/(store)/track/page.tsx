"use client";

import { FormEvent, useState } from "react";

type TrackingResult = {
  order_id: string;
  status: string;
  created_at: string;
  shipping_carrier: string | null;
  shipping_tracking: string | null;
  shipping_notes: string | null;
  order_items: { title_snapshot: string; price_snapshot: number }[];
};

export default function TrackPage() {
  const [orderId, setOrderId] = useState("");
  const [result, setResult] = useState<TrackingResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    const res = await fetch(`/api/track/${encodeURIComponent(orderId)}`);
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Order not found.");
      return;
    }
    setResult(data.order);
  }

  return (
    <div className="lux-section space-y-10">
      <div className="space-y-4 border-b border-black/10 pb-8">
        <p className="lux-eyebrow">Support</p>
        <h1 className="lux-title">Track Your Order</h1>
        <p className="max-w-2xl text-sm leading-7 text-black/70 sm:text-base">
          Enter your tracking ID to view the latest order status, timeline, and shipping updates.
        </p>
      </div>

      <section className="rounded-xl border border-black/10 bg-white p-4 sm:p-6">
        <form onSubmit={onSubmit} className="grid w-full max-w-2xl gap-3 sm:grid-cols-[1fr_auto]">
          <input
            suppressHydrationWarning
            required
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="Enter your Order ID"
            className="lux-field flex-1"
          />
          <button suppressHydrationWarning type="submit" disabled={loading} className="lux-btn w-full sm:w-auto disabled:opacity-50">
            {loading ? "Checking..." : "Track"}
          </button>
        </form>
        {error ? <p className="mt-3 rounded-md bg-black/5 px-3 py-2 text-sm text-black/70">{error}</p> : null}
      </section>

      {result ? (
        <section className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="space-y-4 rounded-xl border border-black bg-black p-5 text-white sm:p-6">
            <p className="text-xs uppercase tracking-[0.2em] text-white/60">Order Snapshot</p>
            <p className="flex items-center justify-between gap-3 text-sm">
              <span className="text-white/70">Status</span>
              <span className="font-semibold">{result.status}</span>
            </p>
            <p className="flex items-center justify-between gap-3 text-sm">
              <span className="text-white/70">Order Date</span>
              <span className="text-right">{new Date(result.created_at).toLocaleString()}</span>
            </p>
          </div>

          <div className="space-y-5 rounded-xl border border-black/10 bg-[#f7f7f7] p-5 sm:p-6">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-black/55">Items</p>
              <ul className="mt-3 space-y-2 text-sm">
                {result.order_items.map((item, idx) => (
                  <li key={idx} className="flex items-center justify-between gap-3 border-b border-black/10 pb-2">
                    <span>{item.title_snapshot}</span>
                    <span>${Number(item.price_snapshot).toFixed(2)}</span>
                  </li>
                ))}
              </ul>
            </div>

            {result.shipping_carrier || result.shipping_tracking || result.shipping_notes ? (
              <div className="space-y-2 border-t border-black/10 pt-4 text-sm">
                <p className="text-xs uppercase tracking-[0.16em] text-black/55">Shipping Updates</p>
                <p>
                  <span className="font-semibold">Carrier:</span> {result.shipping_carrier || "-"}
                </p>
                <p>
                  <span className="font-semibold">Tracking:</span> {result.shipping_tracking || "-"}
                </p>
                <p>
                  <span className="font-semibold">Notes:</span> {result.shipping_notes || "-"}
                </p>
              </div>
            ) : (
              <p className="border-t border-black/10 pt-4 text-sm text-black/65">Shipping details will appear here once updated.</p>
            )}
          </div>
        </section>
      ) : (
        <section className="rounded-xl border border-black/10 bg-[#f7f7f7] p-5 sm:p-6">
          <p className="text-sm text-black/65">Enter your order ID above to view live status and shipping updates.</p>
        </section>
      )}
    </div>
  );
}
