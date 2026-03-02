import Link from "next/link";

export function StoreFooter() {
  return (
    <footer className="mt-20 bg-black text-white">
      <div className="lux-container grid gap-10 py-16 md:grid-cols-4">
        <div className="space-y-3 md:col-span-1">
          <h3 className="text-3xl">Arsala&apos;s Attire</h3>
          <p className="text-sm text-white/75">Pakistani women&apos;s fashion, curated for the US market.</p>
        </div>
        <div className="space-y-3 border-t border-white/20 pt-5 md:border-t-0 md:pt-0">
          <p className="text-xs uppercase tracking-[0.2em] text-white/60">Shop</p>
          <div className="space-y-2 text-sm">
            <Link href="/products" className="block hover:text-white/70">
              New Arrivals
            </Link>
            <Link href="/categories" className="block hover:text-white/70">
              Categories
            </Link>
          </div>
        </div>
        <div className="space-y-3 border-t border-white/20 pt-5 md:border-t-0 md:pt-0">
          <p className="text-xs uppercase tracking-[0.2em] text-white/60">Help</p>
          <div className="space-y-2 text-sm">
            <Link href="/track" className="block hover:text-white/70">
              Track Order
            </Link>
            <Link href="/contact" className="block hover:text-white/70">
              Contact
            </Link>
          </div>
        </div>
        <div className="space-y-3 border-t border-white/20 pt-5 md:border-t-0 md:pt-0">
          <p className="text-xs uppercase tracking-[0.2em] text-white/60">Contact</p>
          <div className="space-y-2 text-sm text-white/80">
            <p>arsalas.attire@gmail.com</p>
            <p>United States</p>
          </div>
        </div>
      </div>
      <div className="border-t border-white/15 py-5 text-center text-xs tracking-[0.18em] text-white/55">
        Copyright {new Date().getFullYear()} Arsala&apos;s Attire
      </div>
    </footer>
  );
}

