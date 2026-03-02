import Link from "next/link";

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="lux-section space-y-6 text-center">
      <p className="lux-eyebrow">Order Confirmed</p>
      <h1 className="lux-title">Order Placed Successfully</h1>
      <p className="text-lg text-black/75">
        Your Tracking / Order ID: <span className="font-semibold">{params.orderId || "N/A"}</span>
      </p>
      <div className="flex flex-col justify-center gap-3 sm:flex-row sm:gap-4">
        <Link href="/track" className="lux-btn">
          Track Order
        </Link>
        <Link href="/products" className="lux-btn">
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
