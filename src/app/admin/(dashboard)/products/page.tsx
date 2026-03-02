import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import Image from "next/image";
import { Eye, Plus, Search, Trash2 } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { getSupabaseServerClient } from "@/lib/supabase";

async function deleteProduct(formData: FormData) {
  "use server";
  const id = String(formData.get("id") || "");
  if (!id) redirect("/admin/products?message=Unable+to+delete+product.&type=error");
  const supabase = getSupabaseServerClient();
  // Force delete: remove dependent order rows first so product deletion cannot be blocked.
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

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; message?: string; type?: string }>;
}) {
  const params = await searchParams;
  const status = params.status || "all";
  const q = params.q?.trim() || "";
  const supabase = getSupabaseServerClient();

  let query = supabase
    .from("products")
    .select("id,title,price,size,is_active,categories(name),product_images(image_url,sort_order)")
    .order("created_at", { ascending: false });
  if (q) query = query.ilike("title", `%${q}%`);
  if (status === "active") query = query.eq("is_active", true);
  if (status === "inactive") query = query.eq("is_active", false);
  const { data: products } = await query;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Products"
        subtitle="Manage inventory, statuses, and one-piece availability."
        actions={
          <Link href="/admin/products/new" className="admin-btn">
            <Plus size={14} />
            Add Product
          </Link>
        }
      />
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
      <form className="admin-card grid gap-3 p-4 md:grid-cols-[1fr_170px_auto]">
        <div className="relative">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input name="q" defaultValue={q} placeholder="Search products..." className="admin-input w-full bg-slate-50 pl-9" />
        </div>
        <select name="status" defaultValue={status} className="admin-select bg-slate-50">
          <option value="all">All</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <button className="admin-btn">Apply</button>
      </form>
      <div className="admin-card overflow-x-auto">
        <table className="admin-table w-full">
          <thead className="border-b border-slate-100">
            <tr>
              <th className="px-4 py-3 text-left">Product</th>
              <th className="px-4 py-3 text-left">Category</th>
              <th className="px-4 py-3 text-left">Price</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Action</th>
            </tr>
          </thead>
          <tbody>
            {(products || []).map((item) => {
              const image = (item.product_images || []).sort((a, b) => a.sort_order - b.sort_order)[0]?.image_url;
              return (
                <tr key={item.id} className="border-b border-slate-100">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Image
                        src={image || "https://images.unsplash.com/photo-1614251056216-f748f76cd228?auto=format&fit=crop&w=220&q=80"}
                        alt={item.title}
                        width={40}
                        height={48}
                        className="h-12 w-10 rounded-md object-cover"
                      />
                      <div>
                        <p className="font-medium">{item.title}</p>
                        <p className="text-xs uppercase tracking-[0.12em] text-slate-500">{item.size}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{item.categories?.[0]?.name || "-"}</td>
                  <td className="px-4 py-3">${Number(item.price).toFixed(2)}</td>
                  <td className="px-4 py-3">
                    {item.is_active ? (
                      <span className="admin-badge bg-emerald-100 text-emerald-700">ACTIVE</span>
                    ) : (
                      <span className="admin-badge bg-rose-100 text-rose-700">SOLD</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <Link className="admin-btn-soft" href={`/admin/products/${item.id}`}>
                        <Eye size={14} />
                        Edit
                      </Link>
                      <form action={deleteProduct}>
                        <input type="hidden" name="id" value={item.id} />
                        <button
                          type="submit"
                          className="admin-btn-soft border-rose-200 text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 size={14} />
                          Delete Permanently
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
