import { ProductCard } from "@/components/store/product-card";
import { SectionTitle } from "@/components/store/section-title";
import { getSupabaseServerClient } from "@/lib/supabase";

type Props = {
  searchParams: Promise<{ q?: string; category?: string }>;
};

export default async function ProductsPage({ searchParams }: Props) {
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const category = params.category || "";
  const supabase = getSupabaseServerClient();

  const { data: categories } = await supabase.from("categories").select("id,name").order("name", { ascending: true });

  let query = supabase
    .from("products")
    .select("id,title,price,size,is_active,category_id,product_images(image_url,sort_order)")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (q) query = query.ilike("title", `%${q}%`);
  if (category) query = query.eq("category_id", category);

  const { data: products } = await query;

  return (
    <div className="lux-section space-y-10">
      <SectionTitle eyebrow="Shop" title="Products" subtitle="Elegant one-piece designs ready for immediate order." />
      <form className="grid gap-3 rounded-lg bg-[#f5f5f5] p-4 sm:p-5 md:grid-cols-3">
        <input type="text" name="q" defaultValue={q} placeholder="Search by title" className="lux-field" />
        <select name="category" defaultValue={category} className="lux-field">
          <option value="">All Categories</option>
          {(categories || []).map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        <button type="submit" className="lux-btn w-full md:w-auto">
          Apply
        </button>
      </form>

      {!products?.length ? (
        <p className="py-10 text-center text-sm tracking-[0.12em] text-black/55">No active products found.</p>
      ) : (
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product, idx) => (
            <div key={product.id} className="lux-stagger-in" style={{ animationDelay: `${idx * 80}ms` }}>
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
