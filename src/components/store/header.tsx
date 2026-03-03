"use client";

import Link from "next/link";
import { Logo } from "@/components/store/logo";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";

const links = [
  { href: "/", label: "Home" },
  { href: "/categories", label: "Categories" },
  { href: "/products", label: "Products" },
  { href: "/track", label: "Track Order" },
  { href: "/contact", label: "Contact" },
  { href: "/cart", label: "Cart" },
];

export function StoreHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { items } = useCart();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = menuOpen ? "hidden" : previousOverflow;
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

  return (
    <header
      className={`sticky top-0 z-50 border-b border-black/10 transition-all ${
        scrolled ? "bg-white/85 shadow-[0_10px_28px_rgba(0,0,0,0.08)] backdrop-blur-md" : "bg-white/95"
      }`}
    >
      <div className="lux-container flex items-center justify-between gap-3 py-3">
        <Logo />
        <nav className="hidden items-center gap-7 text-[11px] uppercase tracking-[0.2em] md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="relative pb-1 after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-black after:transition-all hover:text-black/65 hover:after:w-full"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/cart"
            className="relative flex h-11 min-w-11 items-center justify-center rounded-md border border-black/15 px-3 text-xs uppercase tracking-[0.12em]"
            aria-label="Cart"
          >
            Cart
            {items.length > 0 ? (
              <span className="absolute -right-1 -top-1 rounded-full bg-black px-1.5 py-0.5 text-[10px] text-white">
                {items.length}
              </span>
            ) : null}
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex h-11 w-11 items-center justify-center rounded-md border border-black/15"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            <span className="relative block h-4 w-5">
              <span className={`absolute left-0 top-0 block h-px w-5 bg-black transition-transform ${menuOpen ? "translate-y-[7px] rotate-45" : ""}`} />
              <span className={`absolute left-0 top-[7px] block h-px w-5 bg-black transition-opacity ${menuOpen ? "opacity-0" : "opacity-100"}`} />
              <span className={`absolute left-0 top-[14px] block h-px w-5 bg-black transition-transform ${menuOpen ? "-translate-y-[7px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </div>
      <div
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-200 md:hidden ${
          menuOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setMenuOpen(false)}
      />
      <aside
        className={`fixed right-0 top-0 z-50 h-full w-[84%] max-w-sm border-l border-black/10 bg-white p-6 transition-transform duration-300 md:hidden ${
          menuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="mb-8 flex items-center justify-between">
          <span className="font-serif text-3xl">Menu</span>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            className="flex h-10 w-10 items-center justify-center rounded-md border border-black/15 text-xl"
            aria-label="Close menu"
          >
            x
          </button>
        </div>
        <nav className="space-y-2">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="block rounded-md px-3 py-3 text-sm uppercase tracking-[0.16em] text-black/80 hover:bg-[#f5f5f5] hover:text-black"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </aside>
    </header>
  );
}