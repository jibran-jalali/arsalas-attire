"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    setLoading(true);
    setError(null);
    const formData = new FormData(event.currentTarget);
    const payload = {
      name: String(formData.get("name") || ""),
      email: String(formData.get("email") || ""),
      phone: String(formData.get("phone") || ""),
      address_line1: String(formData.get("address_line1") || ""),
      address_line2: String(formData.get("address_line2") || ""),
      city: String(formData.get("city") || ""),
      state: String(formData.get("state") || ""),
      zip: String(formData.get("zip") || ""),
      items,
      // Stripe placeholder: payment_status and payment link will be added in a future phase.
    };

    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(result.error || "Unable to place order.");
      return;
    }

    clearCart();
    router.push(`/payment?orderId=${encodeURIComponent(result.orderId)}`);
  }

  if (items.length === 0) {
    return (
      <div className="lux-section space-y-8">
        <div className="space-y-4 border-b border-black/10 pb-6">
          <p className="lux-eyebrow">Checkout</p>
          <h1 className="lux-title">Ready to Order</h1>
          <p className="max-w-xl text-sm leading-7 text-black/65">Your cart is currently empty. Add items to continue checkout.</p>
        </div>
        <div className="rounded-xl border border-black/10 bg-[#f7f7f7] p-5">
          <Link href="/products" className="lux-btn">
            Go to Products
          </Link>
        </div>
      </div>
    );
  }

  const total = items.reduce((sum, item) => sum + Number(item.price || 0), 0);

  return (
    <div className="lux-section space-y-10">
      <div className="space-y-4 border-b border-black/10 pb-8">
        <p className="lux-eyebrow">Final Step</p>
        <h1 className="lux-title">Checkout Details</h1>
        <p className="max-w-2xl text-sm leading-7 text-black/70 sm:text-base">
          Enter your shipping details below. After this step, you will see payment instructions and confirm your order.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <form onSubmit={onSubmit} className="grid gap-4 rounded-xl border border-black/10 bg-white p-4 sm:p-6 md:grid-cols-2 md:p-8">
          <p className="text-xs uppercase tracking-[0.18em] text-black/55 md:col-span-2">Shipping Information</p>
          <input required name="name" placeholder="Full name" autoComplete="name" className="lux-field" />
          <input required type="email" name="email" placeholder="Email" autoComplete="email" className="lux-field" />
          <input required type="tel" name="phone" placeholder="Phone" autoComplete="tel" className="lux-field" />
          <input
            required
            name="address_line1"
            placeholder="Address line 1"
            autoComplete="address-line1"
            className="lux-field"
          />
          <input name="address_line2" placeholder="Address line 2 (optional)" autoComplete="address-line2" className="lux-field" />
          <input required name="city" placeholder="City" autoComplete="address-level2" className="lux-field" />
          <input required name="state" placeholder="State" autoComplete="address-level1" className="lux-field" />
          <input required inputMode="numeric" name="zip" placeholder="ZIP" autoComplete="postal-code" className="lux-field" />
          <button
            disabled={loading}
            type="submit"
            className="lux-btn w-full md:col-span-2 disabled:opacity-50"
          >
            {loading ? "Creating Order..." : "Continue to Payment"}
          </button>
          {error ? <p className="md:col-span-2 rounded-md bg-black/5 px-3 py-2 text-sm text-black/70">{error}</p> : null}
        </form>

        <aside className="space-y-4">
          <div className="rounded-xl border border-black bg-black p-5 text-white sm:p-6 lg:sticky lg:top-24">
            <p className="text-xs uppercase tracking-[0.2em] text-white/60">Order Summary</p>
            <div className="mt-4 space-y-3 border-b border-white/15 pb-4 text-sm">
              {items.map((item) => (
                <p key={item.product_id} className="flex items-center justify-between gap-3">
                  <span className="truncate text-white/75">{item.title}</span>
                  <span>${Number(item.price).toFixed(2)}</span>
                </p>
              ))}
            </div>
            <p className="mt-4 flex items-center justify-between gap-3 text-sm">
              <span className="text-white/70">Total</span>
              <span className="text-lg font-semibold">${total.toFixed(2)} USD</span>
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
