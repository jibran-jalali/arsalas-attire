import Link from "next/link";
import Image from "next/image";

type Product = {
  id: string;
  title: string;
  price: number;
  size: string;
  product_images: { image_url: string; sort_order: number }[] | null;
};

export function ProductCard({ product }: { product: Product }) {
  const firstImage = product.product_images?.sort((a, b) => a.sort_order - b.sort_order)[0]?.image_url;

  return (
    <article className="group lux-soft-lift space-y-4">
      <Link href={`/product/${product.id}`} className="relative block overflow-hidden bg-[#f5f5f5]">
        <Image
          src={
            firstImage ||
            "https://images.unsplash.com/photo-1614251056216-f748f76cd228?auto=format&fit=crop&w=800&q=80"
          }
          alt={product.title}
          width={800}
          height={1000}
          className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-black/0 transition-colors duration-500 group-hover:bg-black/28" />
        <div className="absolute inset-x-0 bottom-0 translate-y-4 px-6 pb-6 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          <span className="text-xs uppercase tracking-[0.2em] text-white">View Product</span>
        </div>
      </Link>
      <div className="space-y-1 px-1">
        <h3 className="font-serif text-2xl leading-tight">{product.title}</h3>
        <p className="text-xs uppercase tracking-[0.18em] text-black/50">{product.size}</p>
        <p className="text-sm tracking-[0.08em]">${Number(product.price).toFixed(2)} USD</p>
      </div>
    </article>
  );
}
