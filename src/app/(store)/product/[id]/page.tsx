import { notFound } from "next/navigation";
import Image from "next/image";
import { AddToCartButton } from "@/components/store/add-to-cart-button";
import { getSupabaseServerClient } from "@/lib/supabase";

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = getSupabaseServerClient();
  const { data: product } = await supabase
    .from("products")
    .select("id,title,price,description,size,is_active,product_images(image_url,sort_order)")
    .eq("id", id)
    .single();

  if (!product || !product.is_active) return notFound();

  const gallery = (product.product_images || []).sort((a, b) => a.sort_order - b.sort_order).slice(0, 4);

  return (
    <div className="lux-section grid gap-8 md:grid-cols-2 md:gap-10">
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
        {(gallery.length
          ? gallery
          : [{ image_url: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=800&q=80", sort_order: 1 }]
        ).map((img, idx) => (
          <Image key={idx} src={img.image_url} alt={product.title} width={800} height={1000} className="aspect-[4/5] w-full object-cover" />
        ))}
      </div>
      <div className="space-y-6">
        <p className="lux-eyebrow">Exclusive Piece</p>
        <h1 className="text-[clamp(2rem,7vw,4.8rem)]">{product.title}</h1>
        <p className="text-lg tracking-[0.1em] sm:text-xl">${Number(product.price).toFixed(2)} USD</p>
        <p>
          <span className="text-xs uppercase tracking-[0.18em] text-black/60">Size</span>
          <br />
          <span className="text-lg">{product.size}</span>
        </p>
        <div className="lux-divider" />
        <p className="max-w-xl text-sm leading-7 text-black/75 sm:text-[15px] sm:leading-8">{product.description}</p>
        <AddToCartButton
          product={{
            id: product.id,
            title: product.title,
            price: Number(product.price),
            image_url: gallery[0]?.image_url,
            is_active: product.is_active,
          }}
        />
      </div>
    </div>
  );
}
