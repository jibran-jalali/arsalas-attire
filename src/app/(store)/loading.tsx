import { ProductSkeletonGrid } from "@/components/store/product-skeleton-grid";

export default function StoreLoading() {
  return (
    <div className="lux-section space-y-10">
      <div className="h-[62vh] animate-pulse bg-[#efefef]" />
      <ProductSkeletonGrid count={8} />
    </div>
  );
}

