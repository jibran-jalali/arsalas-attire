import Link from "next/link";
import Image from "next/image";
import { HeroSlider } from "@/components/store/hero-slider";
import { ProductCard } from "@/components/store/product-card";
import { SectionTitle } from "@/components/store/section-title";
import { getActiveCategories, getActiveProducts, getHeroSlides } from "@/lib/data";

export default async function HomePage() {
  const [slides, categories, products] = await Promise.all([getHeroSlides(), getActiveCategories(), getActiveProducts(8)]);

  return (
    <div className="pb-20">
      <HeroSlider slides={slides} />

      <section className="lux-section space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionTitle
            eyebrow="Our Collection"
            title="Featured Categories"
            subtitle="Discover curated collections designed for timeless elegance."
          />
          <Link href="/categories" className="text-xs uppercase tracking-[0.2em] text-black/70 hover:text-black">
            View All
          </Link>
        </div>
        {categories.length === 0 ? (
          <p className="py-10 text-center text-sm tracking-[0.12em] text-black/55">Categories are being curated. Check back soon.</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {categories.map((category, idx) => (
              <div key={category.id} className="lux-stagger-in" style={{ animationDelay: `${idx * 90}ms` }}>
                <Link href={`/category/${category.slug}`} className="group relative block overflow-hidden">
                  <Image
                    src={
                      category.image_url ||
                      "https://images.unsplash.com/photo-1571513722275-4b41940f54b8?auto=format&fit=crop&w=800&q=80"
                    }
                    alt={category.name}
                    width={900}
                    height={1200}
                    className="h-[360px] w-full object-cover transition-transform duration-700 group-hover:scale-105 sm:h-[420px] md:h-[460px]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent transition-colors duration-500 group-hover:from-black/80" />
                  <div className="absolute inset-x-0 bottom-0 space-y-1 p-6 text-white">
                    <h3 className="text-3xl">{category.name}</h3>
                    <p className="translate-y-2 text-xs uppercase tracking-[0.2em] opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                      Explore
                    </p>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="lux-section space-y-10 bg-[#f5f5f5] px-4 py-20 md:px-8">
        <SectionTitle
          eyebrow="Editorial Picks"
          title="Featured Products"
          subtitle="One-piece exclusives. Once sold, they are gone."
        />
        {products.length === 0 ? (
          <p className="py-10 text-center text-sm tracking-[0.12em] text-black/55">No active products yet.</p>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product, idx) => (
              <div key={product.id} className="lux-stagger-in" style={{ animationDelay: `${idx * 80}ms` }}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
