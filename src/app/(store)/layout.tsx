import { StoreFooter } from "@/components/store/footer";
import { StoreHeader } from "@/components/store/header";
import { CartProvider } from "@/lib/cart";

export const dynamic = "force-dynamic";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <StoreHeader />
      <main className="lux-container min-h-[72vh] w-full lux-fade-in">{children}</main>
      <StoreFooter />
    </CartProvider>
  );
}
