import Link from "next/link";
import Image from "next/image";
import { SectionTitle } from "@/components/store/section-title";
import { getActiveCategories } from "@/lib/data";

export default async function CategoriesPage() {
  const categories = await getActiveCategories();

  return (
    <div className="lux-section space-y-10">
      <SectionTitle
        eyebrow="Browse"
        title="Categories"
        subtitle="Refined collections designed with premium simplicity."
      />
      {categories.length === 0 ? (
        <p className="py-12 text-center text-sm tracking-[0.12em] text-black/55">No categories available right now.</p>
      ) : (
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category, idx) => (
            <div key={category.id} className="lux-stagger-in" style={{ animationDelay: `${idx * 90}ms` }}>
              <Link href={`/category/${category.slug}`} className="group relative block overflow-hidden">
                <Image
                  src={
                    category.image_url ||
                    "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80"
                  }
                  alt={category.name}
                  width={900}
                  height={1200}
                  className="h-[360px] w-full object-cover transition-transform duration-700 group-hover:scale-105 sm:h-[420px] md:h-[470px]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent transition-colors duration-500 group-hover:from-black/80" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <h2 className="text-3xl">{category.name}</h2>
                  <p className="mt-2 translate-y-2 text-xs uppercase tracking-[0.2em] opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                    Explore
                  </p>
                </div>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
