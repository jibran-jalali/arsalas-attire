"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import type { AddItemResult } from "@/lib/cart";

export function AddToCartButton({
  product,
}: {
  product: { id: string; title: string; price: number; image_url?: string; is_active?: boolean };
}) {
  const { addItem } = useCart();
  const [modalState, setModalState] = useState<AddItemResult | null>(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (!modalState) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") setModalState(null);
    };
    window.addEventListener("keydown", onEsc);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onEsc);
    };
  }, [modalState]);

  async function onAddToCart() {
    if (checking) return;
    setChecking(true);
    let isActive = product.is_active ?? true;

    try {
      const response = await fetch(`/api/products/${encodeURIComponent(product.id)}/availability`, { cache: "no-store" });
      if (response.ok) {
        const payload = await response.json();
        isActive = Boolean(payload.isActive);
      }
    } catch {
      // Use initial page state if availability check fails.
    } finally {
      const result = addItem(
        {
          product_id: product.id,
          title: product.title,
          price: product.price,
          image_url: product.image_url,
        },
        isActive,
      );
      setModalState(result);
      setChecking(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className="lux-btn w-full sm:w-auto disabled:opacity-60"
        onClick={onAddToCart}
        disabled={checking}
      >
        {checking ? "Adding..." : "Add to Cart"}
      </button>
      {modalState ? (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 px-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) setModalState(null);
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Cart status"
        >
          <div className="lux-cart-modal relative w-full max-w-md rounded-xl bg-white p-6 text-black shadow-2xl">
            <button
              type="button"
              onClick={() => setModalState(null)}
              className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-black/15 text-lg leading-none hover:bg-black hover:text-white"
              aria-label="Close modal"
            >
              ×
            </button>
            <p className="pr-8 text-sm uppercase tracking-[0.18em] text-black/55">
              {modalState === "added" ? "Added to cart" : modalState === "exists" ? "Already in cart" : "Unavailable"}
            </p>
            <h3 className="mt-2 pr-8 font-serif text-3xl leading-tight">
              {modalState === "inactive" ? "This item is no longer available." : product.title}
            </h3>
            <p className="mt-2 text-sm text-black/65">
              {modalState === "inactive"
                ? "This exclusive piece has already been sold."
                : "Your item has been saved in your cart."}
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href="/cart" className="lux-btn flex-1" onClick={() => setModalState(null)}>
                View Cart
              </Link>
              <button type="button" className="lux-btn lux-btn-light flex-1" onClick={() => setModalState(null)}>
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
