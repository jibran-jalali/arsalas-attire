import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const root = process.cwd();
const envPath = path.join(root, ".env.local");
const envRaw = fs.readFileSync(envPath, "utf8");
for (const line of envRaw.split(/\r?\n/)) {
  if (!line || line.trim().startsWith("#")) continue;
  const idx = line.indexOf("=");
  if (idx < 0) continue;
  const key = line.slice(0, idx).trim();
  const value = line.slice(idx + 1).trim();
  process.env[key] = value;
}

const baseUrl = "http://localhost:3000";
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function log(step, detail) {
  console.log(`[${step}] ${detail}`);
}

async function fetchOk(url, options) {
  const res = await fetch(url, options);
  return res;
}

async function verifyTablesAndConstraints() {
  log("PHASE1", "Validating table access + key constraints");
  const tableSelects = {
    categories: "id,name,slug,image_url,created_at",
    products: "id,title,price,description,size,category_id,is_active,created_at",
    product_images: "id,product_id,image_url,sort_order",
    hero_slides: "id,image_url,headline,subheadline,button_text,button_link,is_active,sort_order",
    orders:
      "id,order_id,status,name,email,phone,address_line1,address_line2,city,state,zip,shipping_carrier,shipping_tracking,shipping_notes,created_at,updated_at",
    order_items: "id,order_id_fk,product_id,title_snapshot,price_snapshot",
  };

  for (const [table, select] of Object.entries(tableSelects)) {
    const { error } = await supabase.from(table).select(select).limit(1);
    assert(!error, `Table/column check failed for ${table}: ${error?.message}`);
  }

  const bogusCategory = crypto.randomUUID();
  const fkAttempt = await supabase.from("products").insert({
    title: "FK Test Product",
    price: 1,
    description: "FK Test",
    size: "M",
    category_id: bogusCategory,
    is_active: true,
  });
  assert(fkAttempt.error, "Foreign key check failed: product insert with invalid category_id succeeded");

  const uniqueOrderId = `QA-UNIQUE-${Date.now()}`;
  const first = await supabase
    .from("orders")
    .insert({
      order_id: uniqueOrderId,
      status: "Pending",
      name: "QA User",
      email: "qa@test.com",
      phone: "1111111111",
      address_line1: "123 QA Street",
      address_line2: null,
      city: "Austin",
      state: "TX",
      zip: "73301",
    })
    .select("id")
    .single();
  assert(!first.error, `Unique setup insert failed: ${first.error?.message}`);

  const second = await supabase.from("orders").insert({
    order_id: uniqueOrderId,
    status: "Pending",
    name: "QA User 2",
    email: "qa2@test.com",
    phone: "2222222222",
    address_line1: "124 QA Street",
    address_line2: null,
    city: "Austin",
    state: "TX",
    zip: "73301",
  });
  assert(second.error, "Unique order_id constraint failed: duplicate order_id insert succeeded");
  await supabase.from("orders").delete().eq("id", first.data.id);
}

async function clearAndSeedData() {
  log("PHASE2", "Clearing existing data and inserting test fixtures");

  const noZero = "00000000-0000-0000-0000-000000000000";
  await supabase.from("order_items").delete().neq("id", noZero);
  await supabase.from("orders").delete().neq("id", noZero);
  await supabase.from("product_images").delete().neq("id", noZero);
  await supabase.from("products").delete().neq("id", noZero);
  await supabase.from("hero_slides").delete().neq("id", noZero);
  await supabase.from("categories").delete().neq("id", noZero);

  const categories = [
    {
      name: "Luxury Pret",
      slug: "luxury-pret",
      image_url: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&q=80",
    },
    {
      name: "Festive Collection",
      slug: "festive-collection",
      image_url: "https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=900&q=80",
    },
    {
      name: "Casual Wear",
      slug: "casual-wear",
      image_url: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=80",
    },
  ];
  const catInsert = await supabase.from("categories").insert(categories).select("id,name,slug");
  assert(!catInsert.error, `Category insert failed: ${catInsert.error?.message}`);
  const categoryBySlug = Object.fromEntries(catInsert.data.map((c) => [c.slug, c.id]));

  const products = [
    {
      title: "Ivory Embroidered Lawn Suit",
      price: 145,
      description: "Elegant hand-embroidered lawn suit.",
      size: "Medium",
      category_id: categoryBySlug["luxury-pret"],
      is_active: true,
    },
    {
      title: "Midnight Silk Formal",
      price: 220,
      description: "Premium silk formal wear.",
      size: "Small",
      category_id: categoryBySlug["festive-collection"],
      is_active: true,
    },
    {
      title: "Everyday Printed Kurta",
      price: 75,
      description: "Lightweight casual wear.",
      size: "Large",
      category_id: categoryBySlug["casual-wear"],
      is_active: true,
    },
  ];
  const productInsert = await supabase.from("products").insert(products).select("id,title");
  assert(!productInsert.error, `Product insert failed: ${productInsert.error?.message}`);
  const productByTitle = Object.fromEntries(productInsert.data.map((p) => [p.title, p.id]));

  const imageRows = [
    {
      product_id: productByTitle["Ivory Embroidered Lawn Suit"],
      image_url: "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=900&q=80",
      sort_order: 1,
    },
    {
      product_id: productByTitle["Ivory Embroidered Lawn Suit"],
      image_url: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80",
      sort_order: 2,
    },
    {
      product_id: productByTitle["Ivory Embroidered Lawn Suit"],
      image_url: "https://images.unsplash.com/photo-1594633313593-bab3825d0caf?auto=format&fit=crop&w=900&q=80",
      sort_order: 3,
    },
    {
      product_id: productByTitle["Midnight Silk Formal"],
      image_url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80",
      sort_order: 1,
    },
    {
      product_id: productByTitle["Midnight Silk Formal"],
      image_url: "https://images.unsplash.com/photo-1581044777550-4cfa60707c03?auto=format&fit=crop&w=900&q=80",
      sort_order: 2,
    },
    {
      product_id: productByTitle["Everyday Printed Kurta"],
      image_url: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80",
      sort_order: 1,
    },
  ];
  const imageInsert = await supabase.from("product_images").insert(imageRows);
  assert(!imageInsert.error, `Product image insert failed: ${imageInsert.error?.message}`);

  const slides = [
    {
      image_url: "https://images.unsplash.com/photo-1610189012637-59db6ef50ea3?auto=format&fit=crop&w=1600&q=80",
      headline: "Timeless Pakistani Elegance",
      subheadline: "Premium curated collections for women in the US.",
      button_text: "Shop Now",
      button_link: "/products",
      is_active: true,
      sort_order: 1,
    },
    {
      image_url: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1600&q=80",
      headline: "Exclusive One-Piece Collections",
      subheadline: "Every item is unique and sold once.",
      button_text: "Explore Categories",
      button_link: "/categories",
      is_active: true,
      sort_order: 2,
    },
    {
      image_url: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1600&q=80",
      headline: "Simple Checkout, Instant Tracking",
      subheadline: "Minimal shopping flow built for clarity.",
      button_text: "Track Order",
      button_link: "/track",
      is_active: true,
      sort_order: 3,
    },
  ];
  const slideInsert = await supabase.from("hero_slides").insert(slides);
  assert(!slideInsert.error, `Hero slide insert failed: ${slideInsert.error?.message}`);

  return { categoryBySlug, productByTitle };
}

async function verifyPublicRoutes(productId) {
  log("PHASE3", "Checking route availability + public rendering");
  const routes = ["/", "/categories", "/products", "/track", "/contact", "/cart", "/checkout", `/product/${productId}`];
  for (const route of routes) {
    const res = await fetchOk(`${baseUrl}${route}`);
    assert(res.status === 200, `Route failed (${route}): ${res.status}`);
  }
}

async function placeOrder(order) {
  const res = await fetchOk(`${baseUrl}/api/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(order),
  });
  const json = await res.json();
  assert(res.status === 200, `Checkout failed: ${JSON.stringify(json)}`);
  assert(json.orderId, "Checkout did not return orderId");
  return json.orderId;
}

async function phase4Orders(productByTitle) {
  log("PHASE4", "Placing two checkout orders and verifying inventory deactivation");
  assert(productByTitle["Ivory Embroidered Lawn Suit"], "Missing seeded product mapping for order flow");
  assert(productByTitle["Everyday Printed Kurta"], "Missing seeded product mapping for order flow");
  const { data: products } = await supabase.from("products").select("id,title,is_active");
  const byTitle = Object.fromEntries(products.map((p) => [p.title, p]));

  const orderId1 = await placeOrder({
    name: "Sarah Ahmed",
    email: "sarah@test.com",
    phone: "5551112222",
    address_line1: "123 Main Street",
    address_line2: "Apt 2",
    city: "Houston",
    state: "TX",
    zip: "77001",
    items: [{ product_id: byTitle["Ivory Embroidered Lawn Suit"].id, title: "Ivory Embroidered Lawn Suit", price: 145 }],
  });

  const p1 = await supabase.from("products").select("is_active").eq("id", byTitle["Ivory Embroidered Lawn Suit"].id).single();
  assert(p1.data && p1.data.is_active === false, "Product 1 was not set inactive after order");

  const orderId2 = await placeOrder({
    name: "Aisha Khan",
    email: "aisha@test.com",
    phone: "5553334444",
    address_line1: "456 Lake Road",
    address_line2: "",
    city: "Dallas",
    state: "TX",
    zip: "75201",
    items: [{ product_id: byTitle["Everyday Printed Kurta"].id, title: "Everyday Printed Kurta", price: 75 }],
  });

  const p3 = await supabase.from("products").select("is_active").eq("id", byTitle["Everyday Printed Kurta"].id).single();
  assert(p3.data && p3.data.is_active === false, "Product 3 was not set inactive after order");

  const activeNow = await supabase.from("products").select("id,title").eq("is_active", true);
  assert(activeNow.data.length === 1, `Expected 1 active product after orders, found ${activeNow.data.length}`);
  assert(activeNow.data[0].title === "Midnight Silk Formal", "Unexpected remaining active product");

  const orderLookup = await supabase
    .from("orders")
    .select("id,order_id,status,email")
    .in("email", ["sarah@test.com", "aisha@test.com"]);
  assert(orderLookup.data.length === 2, "Orders not found in admin data store");
  assert(orderLookup.data.every((o) => o.status === "Pending"), "Initial order status is not Pending");

  return { orderId1, orderId2 };
}

async function phase5AdminAndTracking(orderId1, orderId2) {
  log("PHASE5", "Updating order status/shipping and validating tracking output");

  const order1 = await supabase.from("orders").select("id").eq("order_id", orderId1).single();
  assert(order1.data, "Order 1 not found for admin update");

  const update = await supabase
    .from("orders")
    .update({
      status: "Processing",
      shipping_carrier: "USPS",
      shipping_tracking: "TEST12345",
      shipping_notes: "On its way",
    })
    .eq("id", order1.data.id);
  assert(!update.error, `Order update failed: ${update.error?.message}`);

  const validTrack = await fetchOk(`${baseUrl}/api/track/${encodeURIComponent(orderId1)}`);
  const validJson = await validTrack.json();
  assert(validTrack.status === 200, "Tracking API failed for valid order");
  assert(validJson.order.status === "Processing", "Updated status not visible in tracking");
  assert(validJson.order.shipping_carrier === "USPS", "Carrier not visible in tracking");
  assert(validJson.order.shipping_tracking === "TEST12345", "Tracking code not visible in tracking");
  assert(validJson.order.shipping_notes === "On its way", "Shipping notes not visible in tracking");
  assert(!("email" in validJson.order), "Tracking API exposed restricted admin/customer fields");

  const invalidTrack = await fetchOk(`${baseUrl}/api/track/NOT-A-REAL-ID`);
  assert(invalidTrack.status === 404, "Invalid order tracking should return 404");

  const caseTrack = await fetchOk(`${baseUrl}/api/track/${encodeURIComponent(orderId1.toLowerCase())}`);
  assert(caseTrack.status === 200, "Case-insensitive tracking failed");

  const secondTrack = await fetchOk(`${baseUrl}/api/track/${encodeURIComponent(orderId2)}`);
  assert(secondTrack.status === 200, "Second test order is not trackable");
}

async function phase7EdgeCases() {
  log("PHASE7", "Testing edge cases and failures");

  const emptyCheckout = await fetchOk(`${baseUrl}/api/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "",
      email: "",
      phone: "",
      address_line1: "",
      city: "",
      state: "",
      zip: "",
      items: [],
    }),
  });
  assert(emptyCheckout.status === 400, "Checkout required-field validation failed");

  const inactive = await supabase.from("products").select("id,title").eq("is_active", false).limit(1).single();
  assert(inactive.data, "No inactive product found for inactive-checkout test");
  const inactiveCheckout = await fetchOk(`${baseUrl}/api/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Inactive Test",
      email: "inactive@test.com",
      phone: "5550001111",
      address_line1: "789 Test Ave",
      city: "Austin",
      state: "TX",
      zip: "73301",
      items: [{ product_id: inactive.data.id, title: inactive.data.title, price: 1 }],
    }),
  });
  assert(inactiveCheckout.status === 400, "Inactive product checkout should be rejected");

  const brokenImages = await supabase.from("product_images").select("id").or("image_url.is.null,image_url.eq.");
  assert((brokenImages.data || []).length === 0, "Broken/empty product image URLs found");
}

async function phase8UiSmoke() {
  log("PHASE8", "UI smoke checks for empty states and key pages");
  const pages = ["/admin/login", "/admin/orders", "/admin/products", "/admin/categories", "/admin/slides"];
  for (const page of pages) {
    const res = await fetchOk(`${baseUrl}${page}`);
    assert(res.status === 200 || res.status === 307, `Admin page unavailable: ${page} (${res.status})`);
  }
}

async function summarizeFinalState() {
  const [cats, products, orders] = await Promise.all([
    supabase.from("categories").select("id", { count: "exact", head: true }),
    supabase.from("products").select("id,is_active,title"),
    supabase.from("orders").select("id,order_id,email,status"),
  ]);

  const activeCount = products.data.filter((p) => p.is_active).length;
  const inactiveCount = products.data.filter((p) => !p.is_active).length;

  log("FINAL", `Categories: ${cats.count}, Products: ${products.data.length}, Orders: ${orders.data.length}`);
  log("FINAL", `Active products: ${activeCount}, Inactive products: ${inactiveCount}`);

  assert(cats.count === 3, `Expected 3 categories, found ${cats.count}`);
  assert(products.data.length === 3, `Expected 3 products, found ${products.data.length}`);
  assert(orders.data.length === 2, `Expected 2 orders, found ${orders.data.length}`);
  assert(activeCount === 1 && inactiveCount === 2, "Final active/inactive product state mismatch");
}

async function main() {
  await verifyTablesAndConstraints();
  const { productByTitle } = await clearAndSeedData();
  await verifyPublicRoutes(productByTitle["Ivory Embroidered Lawn Suit"]);
  const { orderId1, orderId2 } = await phase4Orders(productByTitle);
  await phase5AdminAndTracking(orderId1, orderId2);
  await phase7EdgeCases();
  await phase8UiSmoke();
  await summarizeFinalState();
  log("DONE", "E2E QA completed successfully.");
}

main().catch((err) => {
  console.error("QA FAILED:", err.message);
  process.exit(1);
});
