import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";

function createOrderId() {
  return `AA-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const required = ["name", "email", "phone", "address_line1", "city", "state", "zip"];
    for (const key of required) {
      if (!body[key]) return NextResponse.json({ error: `Missing ${key}` }, { status: 400 });
    }

    const items = Array.isArray(body.items) ? body.items : [];
    if (!items.length) return NextResponse.json({ error: "No items in cart" }, { status: 400 });

    const productIds = items.map((item: { product_id: string }) => item.product_id);
    const supabase = getSupabaseServerClient();

    const { data: products, error: productsError } = await supabase.from("products").select("id,title,price,is_active").in("id", productIds);
    if (productsError || !products || products.length !== productIds.length) {
      return NextResponse.json({ error: "Some products no longer exist" }, { status: 400 });
    }

    const inactive = products.find((p) => !p.is_active);
    if (inactive) return NextResponse.json({ error: `Product already sold: ${inactive.title}` }, { status: 400 });

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        order_id: createOrderId(),
        status: "Awaiting Payment",
        name: body.name,
        email: body.email,
        phone: body.phone,
        address_line1: body.address_line1,
        address_line2: body.address_line2 || null,
        city: body.city,
        state: body.state,
        zip: body.zip,
      })
      .select("id,order_id")
      .single();
    if (orderError || !order) return NextResponse.json({ error: "Could not create order" }, { status: 500 });

    const orderItems = products.map((product) => ({
      order_id_fk: order.id,
      product_id: product.id,
      title_snapshot: product.title,
      price_snapshot: product.price,
    }));
    const { error: itemError } = await supabase.from("order_items").insert(orderItems);
    if (itemError) return NextResponse.json({ error: "Could not save order items" }, { status: 500 });

    // Stripe placeholder: create payment intent + payment_status update in future.
    return NextResponse.json({ orderId: order.order_id });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
