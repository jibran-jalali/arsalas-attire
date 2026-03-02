import { getSupabaseServerClient } from "@/lib/supabase";

export async function getActiveCategories() {
  const supabase = getSupabaseServerClient();
  const { data } = await supabase
    .from("categories")
    .select("id,name,slug,image_url")
    .order("created_at", { ascending: false });
  return data || [];
}

export async function getActiveProducts(limit?: number) {
  const supabase = getSupabaseServerClient();
  let query = supabase
    .from("products")
    .select("id,title,price,size,is_active,product_images(image_url,sort_order)")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (limit) query = query.limit(limit);

  const { data } = await query;
  return data || [];
}

export async function getHeroSlides() {
  const supabase = getSupabaseServerClient();
  const { data } = await supabase
    .from("hero_slides")
    .select("id,image_url,headline,subheadline,button_text,button_link,is_active,sort_order")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .limit(3);
  return data || [];
}

