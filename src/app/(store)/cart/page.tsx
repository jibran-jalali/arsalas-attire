"use client";

import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/lib/cart";

export default function CartPage() {
  const { items, removeItem } = useCart();

  return (
    <div className="lux-section space-y-10 pb-24 md:pb-10">
      <div className="space-y-4">
        <p className="lux-eyebrow">Bag</p>
        <h1 className="lux-title">Your Cart</h1>
        <div className="lux-divider" />
      </div>
      {items.length === 0 ? (
        <div className="space-y-4 py-10">
          <p className="text-sm tracking-[0.12em] text-black/60">Your cart is empty.</p>
          <Link href="/products" className="lux-btn">
            Continue shopping
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {items.map((item) => (
              <article key={item.product_id} className="flex flex-col gap-3 border-b border-[#e7e7e7] py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                  <Image
                    src={
                      item.image_url ||
                      "https://images.unsplash.com/photo-1614251056216-f748f76cd228?auto=format&fit=crop&w=400&q=80"
                    }
                    alt={item.title}
                    width={120}
                    height={144}
                    className="h-24 w-20 object-cover"
                  />
                  <div className="min-w-0">
                    <p className="break-words font-serif text-xl sm:text-2xl">{item.title}</p>
                    <p className="text-xs uppercase tracking-[0.2em] text-black/55">Quantity: 1</p>
                    <p className="text-sm tracking-[0.1em]">${item.price.toFixed(2)} USD</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.product_id)}
                  className="h-11 self-start text-xs uppercase tracking-[0.18em] text-black/55 hover:text-black sm:self-auto"
                >
                  Remove
                </button>
              </article>
            ))}
          </div>
          <Link href="/checkout" className="hidden w-fit md:inline-flex lux-btn">
            Proceed to Checkout
          </Link>
          <div className="fixed inset-x-0 bottom-0 z-20 border-t border-black/10 bg-white/95 p-3 backdrop-blur md:hidden">
            <Link href="/checkout" className="lux-btn flex w-full">
              Proceed to Checkout
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
