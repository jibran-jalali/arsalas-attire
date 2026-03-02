import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";

export async function GET(_: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const normalizedOrderId = orderId.trim();
  if (!normalizedOrderId) return NextResponse.json({ error: "Order ID is required" }, { status: 400 });

  const supabase = getSupabaseServerClient();
  const { data: order } = await supabase
    .from("orders")
    .select("order_id,status,created_at,shipping_carrier,shipping_tracking,shipping_notes,order_items(title_snapshot,price_snapshot)")
    .ilike("order_id", normalizedOrderId)
    .single();
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  return NextResponse.json({ order });
}
