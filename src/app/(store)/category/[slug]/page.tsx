import { notFound } from "next/navigation";
import { ProductCard } from "@/components/store/product-card";
import { SectionTitle } from "@/components/store/section-title";
import { getSupabaseServerClient } from "@/lib/supabase";

export default async function CategoryProductsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = getSupabaseServerClient();

  const { data: category } = await supabase.from("categories").select("id,name").eq("slug", slug).single();
  if (!category) return notFound();

  const { data: products } = await supabase
    .from("products")
    .select("id,title,price,size,is_active,product_images(image_url,sort_order)")
    .eq("category_id", category.id)
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  return (
    <div className="lux-section space-y-10">
      <SectionTitle eyebrow="Category" title={category.name} subtitle="Exclusive active pieces in this collection." />
      {!products?.length ? (
        <p className="py-10 text-center text-sm tracking-[0.12em] text-black/55">No active products in this category.</p>
      ) : (
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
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
