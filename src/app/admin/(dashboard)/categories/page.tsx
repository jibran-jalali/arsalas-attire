import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import Image from "next/image";
import { FolderPlus, Save, Trash2 } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { getSupabaseServerClient } from "@/lib/supabase";
import { uploadToBucket } from "@/lib/upload";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

async function createCategory(formData: FormData) {
  "use server";
  const supabase = getSupabaseServerClient();
  const name = String(formData.get("name") || "");
  const image = formData.get("image") as File;
  const imageUrl = image?.size ? await uploadToBucket(image, "category-images", "categories/") : null;
  await supabase.from("categories").insert({ name, slug: slugify(name), image_url: imageUrl });
  revalidatePath("/admin/categories");
  revalidatePath("/categories");
}

async function deleteCategory(formData: FormData) {
  "use server";
  const id = String(formData.get("id") || "");
  if (!id) {
    redirect("/admin/categories?message=Unable+to+delete+category.&type=error");
  }
  const supabase = getSupabaseServerClient();
  const { data: categoryProducts, error: productsError } = await supabase
    .from("products")
    .select("id")
    .eq("category_id", id);
  if (productsError) {
    redirect("/admin/categories?message=Unable+to+check+category+products.&type=error");
  }

  const productIds = (categoryProducts || []).map((item) => item.id);
  if (productIds.length > 0) {
    const { error: orderItemsDeleteError } = await supabase
      .from("order_items")
      .delete()
      .in("product_id", productIds);

    if (orderItemsDeleteError) {
      redirect("/admin/categories?message=Unable+to+delete+linked+order+items.&type=error");
    }
    const { error: deleteProductsError } = await supabase.from("products").delete().in("id", productIds);
    if (deleteProductsError) {
      redirect("/admin/categories?message=Unable+to+delete+products+in+this+category.&type=error");
    }
  }

  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) {
    redirect("/admin/categories?message=Delete+failed.+Try+again.&type=error");
  }
  revalidatePath("/admin/categories");
  revalidatePath("/admin/products");
  revalidatePath("/admin/orders");
  revalidatePath("/");
  revalidatePath("/categories");
  revalidatePath("/products");
  revalidatePath("/track");
  redirect("/admin/categories?message=Category+deleted+permanently.&type=success");
}

async function updateCategory(formData: FormData) {
  "use server";
  const id = String(formData.get("id") || "");
  const name = String(formData.get("name") || "");
  const slug = String(formData.get("slug") || "");
  const image = formData.get("image") as File;
  const supabase = getSupabaseServerClient();

  const updates = {
    name,
    slug: slugify(slug || name),
  };

  if (image?.size) {
    const imageUrl = await uploadToBucket(image, "category-images", "categories/");
    await supabase.from("categories").update({ ...updates, image_url: imageUrl }).eq("id", id);
  } else {
    await supabase.from("categories").update(updates).eq("id", id);
  }

  revalidatePath("/admin/categories");
  revalidatePath("/categories");
}

async function deleteCategoryImage(formData: FormData) {
  "use server";
  const id = String(formData.get("id") || "");
  if (!id) return;
  const supabase = getSupabaseServerClient();
  await supabase.from("categories").update({ image_url: null }).eq("id", id);
  revalidatePath("/admin/categories");
  revalidatePath("/categories");
  revalidatePath("/");
}

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string; type?: string }>;
}) {
  const params = await searchParams;
  const supabase = getSupabaseServerClient();
  const { data: categories } = await supabase.from("categories").select("id,name,slug,image_url").order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Categories" subtitle="Organize products into clear, discoverable collections." />
      {params.message ? (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            params.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {params.message}
        </div>
      ) : null}
      <form action={createCategory} className="admin-card grid max-w-2xl gap-4 p-5 md:grid-cols-2">
        <label className="space-y-1 text-sm md:col-span-2">
          <span className="text-slate-600">Category Name</span>
          <input suppressHydrationWarning required name="name" placeholder="Luxury Lawn" className="admin-input w-full" />
        </label>
        <label className="space-y-1 text-sm md:col-span-2">
          <span className="text-slate-600">Category Image</span>
          <input suppressHydrationWarning type="file" name="image" accept="image/*" className="admin-input w-full pt-2" />
        </label>
        <button suppressHydrationWarning className="admin-btn w-fit md:col-span-2">
          <FolderPlus size={14} />
          Create Category
        </button>
      </form>
      <div className="grid gap-3">
        {(categories || []).map((category) => (
          <article key={category.id} className="admin-card p-4">
            <div className="grid gap-3 md:grid-cols-[64px_1fr_auto] md:items-center">
              <Image
                src={category.image_url || "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=300&q=80"}
                alt={category.name}
                width={64}
                height={64}
                className="h-16 w-16 rounded-md object-cover"
              />
              <form action={updateCategory} className="grid gap-2 md:grid-cols-3">
                <input suppressHydrationWarning type="hidden" name="id" value={category.id} />
                <input suppressHydrationWarning name="name" defaultValue={category.name} className="admin-input w-full" />
                <input suppressHydrationWarning name="slug" defaultValue={category.slug} className="admin-input w-full" />
                <input suppressHydrationWarning type="file" name="image" accept="image/*" className="admin-input w-full pt-2" />
                <div className="flex flex-wrap gap-2 md:col-span-3">
                  <button suppressHydrationWarning className="admin-btn-soft w-fit">
                    <Save size={14} />
                    Save
                  </button>
                  <button
                    suppressHydrationWarning
                    type="submit"
                    formAction={deleteCategoryImage}
                    className="admin-btn-soft w-fit border-rose-200 text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 size={14} />
                    Delete Image
                  </button>
                </div>
              </form>
              <div>
                <form action={deleteCategory}>
                  <input suppressHydrationWarning type="hidden" name="id" value={category.id} />
                  <button suppressHydrationWarning type="submit" className="admin-btn-soft border-rose-200 text-rose-700 hover:bg-rose-50">
                    <Trash2 size={14} />
                    Delete Permanently
                  </button>
                </form>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
