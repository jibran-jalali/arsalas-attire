import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ImagePlus, Plus } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { getSupabaseServerClient } from "@/lib/supabase";
import { uploadToBucket } from "@/lib/upload";

async function createProduct(formData: FormData) {
  "use server";
  const supabase = getSupabaseServerClient();
  const { data: product } = await supabase
    .from("products")
    .insert({
      title: String(formData.get("title") || ""),
      price: Number(formData.get("price") || 0),
      description: String(formData.get("description") || ""),
      size: String(formData.get("size") || ""),
      category_id: String(formData.get("category_id") || ""),
      is_active: formData.get("is_active") === "on",
    })
    .select("id")
    .single();

  if (product) {
    const files = formData.getAll("images") as File[];
    let sort = 1;
    for (const file of files.slice(0, 4)) {
      if (file.size > 0) {
        const url = await uploadToBucket(file, "product-images", "products/");
        if (url) {
          await supabase.from("product_images").insert({ product_id: product.id, image_url: url, sort_order: sort });
          sort += 1;
        }
      }
    }
  }

  revalidatePath("/admin/products");
  revalidatePath("/");
  redirect("/admin/products");
}

export default async function NewProductPage() {
  const supabase = getSupabaseServerClient();
  const { data: categories } = await supabase.from("categories").select("id,name").order("name", { ascending: true });
  return (
    <div className="space-y-6">
      <AdminPageHeader title="Create Product" subtitle="Add a new exclusive item to inventory." />
      <form action={createProduct} className="admin-card grid gap-5 p-6">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span className="text-slate-600">Title</span>
            <input required name="title" placeholder="Lawn Embroidered Set" className="admin-input w-full" />
          </label>
          <label className="space-y-1 text-sm">
            <span className="text-slate-600">Price (USD)</span>
            <input required type="number" step="0.01" name="price" placeholder="149.00" className="admin-input w-full" />
          </label>
          <label className="space-y-1 text-sm">
            <span className="text-slate-600">Size</span>
            <input required name="size" placeholder="Unstitched" className="admin-input w-full" />
          </label>
          <label className="space-y-1 text-sm">
            <span className="text-slate-600">Category</span>
            <select required name="category_id" className="admin-select w-full">
              <option value="">Select category</option>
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
          <textarea required name="description" rows={5} placeholder="Product details..." className="admin-textarea w-full" />
        </label>
        <div className="space-y-2">
          <p className="text-sm text-slate-600">Images (1-4)</p>
          <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center">
            <ImagePlus size={18} className="text-slate-500" />
            <span className="text-sm text-slate-600">Drag and drop images here or click to upload</span>
            <input type="file" name="images" multiple accept="image/*" className="hidden" />
          </label>
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" name="is_active" defaultChecked className="h-4 w-4 rounded border-slate-300" /> Active product
        </label>
        <button className="admin-btn w-fit">
          <Plus size={14} />
          Create Product
        </button>
      </form>
    </div>
  );
}

