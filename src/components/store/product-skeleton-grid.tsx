export function ProductSkeletonGrid({ count = 8 }: { count?: number }) {
  return (
    <div className="grid animate-pulse gap-8 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <article key={i} className="space-y-4">
          <div className="aspect-[4/5] w-full bg-[#ececec]" />
          <div className="h-7 w-3/4 bg-[#ececec]" />
          <div className="h-3 w-1/2 bg-[#ececec]" />
          <div className="h-3 w-1/3 bg-[#ececec]" />
        </article>
      ))}
    </div>
  );
}

