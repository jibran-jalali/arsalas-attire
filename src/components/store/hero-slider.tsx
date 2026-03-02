"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

type Slide = {
  id: string;
  image_url: string;
  headline: string;
  subheadline: string;
  button_text: string | null;
  button_link: string | null;
};

const placeholders: Slide[] = [
  {
    id: "p1",
    image_url: "https://images.unsplash.com/photo-1610189012637-59db6ef50ea3?auto=format&fit=crop&w=1400&q=80",
    headline: "Timeless Pakistani Elegance",
    subheadline: "Premium pieces curated for women in the US.",
    button_text: "Shop Now",
    button_link: "/products",
  },
  {
    id: "p2",
    image_url: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1400&q=80",
    headline: "Exclusive One-Piece Collections",
    subheadline: "Each design is unique and sold once.",
    button_text: "View Categories",
    button_link: "/categories",
  },
  {
    id: "p3",
    image_url: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1400&q=80",
    headline: "Minimal Shopping, Easy Ordering",
    subheadline: "Simple checkout and instant tracking ID.",
    button_text: "Track Order",
    button_link: "/track",
  },
];

export function HeroSlider({ slides }: { slides: Slide[] }) {
  const safeSlides = useMemo(() => {
    if (slides.length >= 3) return slides.slice(0, 3);
    return [...slides, ...placeholders].slice(0, 3);
  }, [slides]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((v) => (v + 1) % safeSlides.length);
    }, 5000);
    return () => clearInterval(id);
  }, [safeSlides.length]);

  return (
    <section className="relative -mx-4 overflow-hidden md:-mx-6">
      <div className="relative h-[72vh] min-h-[460px] md:min-h-[540px]">
        {safeSlides.map((slide, i) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 ${i === index ? "opacity-100" : "pointer-events-none opacity-0"}`}
          >
            <Image
              src={slide.image_url}
              alt={slide.headline}
              fill
              sizes="100vw"
              className={`h-full w-full object-cover ${i === index ? "lux-hero-zoom" : ""}`}
            />
            <div className="absolute inset-0 bg-black/60" />
          </div>
        ))}
        <div className="absolute inset-0 flex items-center justify-center px-4 text-center text-white md:px-6">
          <div className="max-w-4xl space-y-5 lux-fade-in md:space-y-6">
            <p className="text-xs uppercase tracking-[0.24em] text-white/75">Arsala&apos;s Attire</p>
            <h1 className="font-serif text-[clamp(2.5rem,6.7vw,6.2rem)] leading-[0.95]">
              {safeSlides[index].headline}
            </h1>
            <p className="mx-auto max-w-2xl text-sm text-white/85 md:text-lg">{safeSlides[index].subheadline}</p>
            {safeSlides[index].button_text && safeSlides[index].button_link ? (
              <Link href={safeSlides[index].button_link || "#"} className="lux-btn lux-btn-ghost">
                {safeSlides[index].button_text}
              </Link>
            ) : null}
          </div>
        </div>
      </div>
      <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-2 md:bottom-8">
        {safeSlides.map((slide, i) => (
          <button
            key={slide.id}
            type="button"
            aria-label={`Go to slide ${i + 1}`}
            onClick={() => setIndex(i)}
            className={`h-[2px] w-8 bg-white/40 md:w-10 ${i === index ? "bg-white" : ""}`}
          />
        ))}
      </div>
    </section>
  );
}
