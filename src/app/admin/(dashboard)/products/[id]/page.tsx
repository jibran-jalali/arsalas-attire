import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import Image from "next/image";
import { ImagePlus, Save, Trash2 } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { getSupabaseServerClient } from "@/lib/supabase";
import { uploadToBucket } from "@/lib/upload";

async function updateProduct(formData: FormData) {
  "use server";
  const id = String(formData.get("id") || "");
  const supabase = getSupabaseServerClient();

  await supabase
    .from("products")
    .update({
      title: String(formData.get("title") || ""),
      price: Number(formData.get("price") || 0),
      description: String(formData.get("description") || ""),
      size: String(formData.get("size") || ""),
      category_id: String(formData.get("category_id") || ""),
      is_active: formData.get("is_active") === "on",
    })
    .eq("id", id);

  const files = formData.getAll("images") as File[];
  let existingCount = Number(formData.get("existingCount") || 0);
  for (const file of files) {
    if (file.size > 0 && existingCount < 4) {
      const url = await uploadToBucket(file, "product-images", "products/");
      if (url) {
        existingCount += 1;
        await supabase.from("product_images").insert({ product_id: id, image_url: url, sort_order: existingCount });
      }
    }
  }

  revalidatePath("/admin/products");
  redirect("/admin/products");
}

async function deleteProductImage(formData: FormData) {
  "use server";
  const productId = String(formData.get("id") || "");
  const imageId = String(formData.get("image_id") || "");
  if (!productId || !imageId) {
    redirect(`/admin/products/${productId}`);
  }

  const supabase = getSupabaseServerClient();
  await supabase.from("product_images").delete().eq("id", imageId).eq("product_id", productId);

  const { data: remainingImages } = await supabase
    .from("product_images")
    .select("id,sort_order")
    .eq("product_id", productId)
    .order("sort_order", { ascending: true });

  if (remainingImages?.length) {
    for (let i = 0; i < remainingImages.length; i += 1) {
      const img = remainingImages[i];
      const nextOrder = i + 1;
      if (img.sort_order !== nextOrder) {
        await supabase.from("product_images").update({ sort_order: nextOrder }).eq("id", img.id);
      }
    }
  }

  revalidatePath(`/admin/products/${productId}`);
  revalidatePath("/admin/products");
  revalidatePath("/products");
  revalidatePath("/");
  redirect(`/admin/products/${productId}`);
}

async function deleteProduct(formData: FormData) {
  "use server";
  const id = String(formData.get("id") || "");
  if (!id) {
    redirect("/admin/products?message=Unable+to+delete+product.&type=error");
  }
  const supabase = getSupabaseServerClient();
  const { error: orderItemDeleteError } = await supabase.from("order_items").delete().eq("product_id", id);
  if (orderItemDeleteError) {
    redirect("/admin/products?message=Unable+to+delete+linked+order+items.&type=error");
  }

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) {
    redirect("/admin/products?message=Product+delete+failed.&type=error");
  }
  revalidatePath("/admin/products");
  revalidatePath("/admin/orders");
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories");
  revalidatePath("/track");
  redirect("/admin/products?message=Product+deleted+permanently.&type=success");
}

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = getSupabaseServerClient();
  const { data: product } = await supabase
    .from("products")
    .select("id,title,price,description,size,category_id,is_active,product_images(id,image_url,sort_order)")
    .eq("id", id)
    .single();
  if (!product) return notFound();

  const { data: categories } = await supabase.from("categories").select("id,name").order("name", { ascending: true });

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Edit Product" subtitle="Update details, images, and sale status." />
      <form action={updateProduct} className="admin-card grid gap-5 p-6">
        <input suppressHydrationWarning type="hidden" name="id" value={product.id} />
        <input suppressHydrationWarning type="hidden" name="existingCount" value={product.product_images?.length || 0} />
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span className="text-slate-600">Title</span>
            <input suppressHydrationWarning required name="title" defaultValue={product.title} className="admin-input w-full" />
          </label>
          <label className="space-y-1 text-sm">
            <span className="text-slate-600">Price (USD)</span>
            <input suppressHydrationWarning required type="number" step="0.01" name="price" defaultValue={product.price} className="admin-input w-full" />
          </label>
          <label className="space-y-1 text-sm">
            <span className="text-slate-600">Size</span>
            <input suppressHydrationWarning required name="size" defaultValue={product.size} className="admin-input w-full" />
          </label>
          <label className="space-y-1 text-sm">
            <span className="text-slate-600">Category</span>
            <select suppressHydrationWarning required name="category_id" defaultValue={product.category_id} className="admin-select w-full">
              {(categories || []).map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="space-y-1 text-sm">
          <span className="text-slate-600">Description</span>
          <textarea suppressHydrationWarning required name="description" rows={5} defaultValue={product.description} className="admin-textarea w-full" />
        </label>
        <div className="space-y-2">
          <p className="text-sm text-slate-600">Upload more images</p>
          <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center">
            <ImagePlus size={18} className="text-slate-500" />
            <span className="text-sm text-slate-600">Drop images here or click to upload</span>
            <input suppressHydrationWarning type="file" name="images" multiple accept="image/*" className="hidden" />
          </label>
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input suppressHydrationWarning type="checkbox" name="is_active" defaultChecked={product.is_active} className="h-4 w-4 rounded border-slate-300" /> Active product
        </label>
        <div className="flex flex-wrap gap-2">
          <button suppressHydrationWarning className="admin-btn w-fit">
            <Save size={14} />
            Save Changes
          </button>
        </div>
      </form>
      <section className="admin-card space-y-2 p-5">
        <p className="text-sm text-slate-600">Current images ({product.product_images?.length || 0}/4)</p>
        <div className="grid gap-2 sm:grid-cols-4">
          {(product.product_images || []).map((img) => (
            <div key={img.id} className="relative">
              <Image src={img.image_url} alt="Product" width={300} height={200} className="h-24 w-full rounded-md object-cover" />
              <form action={deleteProductImage} className="absolute right-1 top-1">
                <input suppressHydrationWarning type="hidden" name="id" value={product.id} />
                <input suppressHydrationWarning type="hidden" name="image_id" value={img.id} />
                <button
                  suppressHydrationWarning
                  type="submit"
                  className="rounded-md bg-white/90 p-1 text-rose-700 shadow-sm hover:bg-rose-50"
                  title="Delete image"
                >
                  <Trash2 size={14} />
                </button>
              </form>
            </div>
          ))}
        </div>
      </section>
      <form action={deleteProduct} className="admin-card p-5">
        <input suppressHydrationWarning type="hidden" name="id" value={product.id} />
        <button suppressHydrationWarning type="submit" className="admin-btn-soft border-rose-200 text-rose-700 hover:bg-rose-50">
          <Trash2 size={14} />
          Delete Permanently
        </button>
      </form>
    </div>
  );
}
