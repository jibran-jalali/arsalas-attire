import { revalidatePath } from "next/cache";
import Image from "next/image";
import { ImagePlus, Save } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { getSupabaseServerClient } from "@/lib/supabase";
import { uploadToBucket } from "@/lib/upload";

async function saveSlide(formData: FormData) {
  "use server";
  const id = String(formData.get("id") || "");
  const supabase = getSupabaseServerClient();
  const payload = {
    headline: String(formData.get("headline") || ""),
    subheadline: String(formData.get("subheadline") || ""),
    button_text: String(formData.get("button_text") || "") || null,
    button_link: String(formData.get("button_link") || "") || null,
    sort_order: Number(formData.get("sort_order") || 1),
    is_active: formData.get("is_active") === "on",
  };

  const image = formData.get("image") as File;
  const imageUrl = image?.size ? await uploadToBucket(image, "hero-images", "hero/") : null;

  if (id) {
    await supabase.from("hero_slides").update({ ...payload, ...(imageUrl ? { image_url: imageUrl } : {}) }).eq("id", id);
  } else {
    await supabase.from("hero_slides").insert({ ...payload, image_url: imageUrl });
  }

  revalidatePath("/admin/slides");
  revalidatePath("/");
}

export default async function AdminSlidesPage() {
  const supabase = getSupabaseServerClient();
  const { data: slides } = await supabase
    .from("hero_slides")
    .select("id,image_url,headline,subheadline,button_text,button_link,is_active,sort_order")
    .order("sort_order", { ascending: true });

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Hero Slides" subtitle="Manage the 3 rotating hero slides on storefront." />
      <form action={saveSlide} className="admin-card grid gap-4 p-5 md:grid-cols-2">
        <label className="space-y-1 text-sm">
          <span className="text-slate-600">Headline</span>
          <input required name="headline" placeholder="Timeless Pakistani Elegance" className="admin-input w-full" />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-slate-600">Sort Order</span>
          <input required type="number" name="sort_order" defaultValue={1} className="admin-input w-full" />
        </label>
        <label className="space-y-1 text-sm md:col-span-2">
          <span className="text-slate-600">Subheadline</span>
          <textarea required name="subheadline" rows={3} className="admin-textarea w-full" />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-slate-600">Button Text</span>
          <input name="button_text" placeholder="Shop Now (optional)" className="admin-input w-full" />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-slate-600">Button Link</span>
          <input name="button_link" placeholder="/products (optional)" className="admin-input w-full" />
        </label>
        <label className="space-y-1 text-sm md:col-span-2">
          <span className="text-slate-600">Slide Image</span>
          <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center">
            <ImagePlus size={18} className="text-slate-500" />
            <span className="text-sm text-slate-600">Drop image here or click to upload</span>
            <input required type="file" name="image" accept="image/*" className="hidden" />
          </label>
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-700 md:col-span-2">
          <input type="checkbox" name="is_active" defaultChecked className="h-4 w-4 rounded border-slate-300" /> Active slide
        </label>
        <button className="admin-btn w-fit md:col-span-2">
          <Save size={14} />
          Save Slide
        </button>
      </form>

      <div className="grid gap-4">
        {(slides || []).map((slide) => (
          <form key={slide.id} action={saveSlide} className="admin-card grid gap-3 p-4 md:grid-cols-2">
            <input type="hidden" name="id" value={slide.id} />
            <Image src={slide.image_url} alt={slide.headline} width={1200} height={500} className="h-44 w-full rounded-md object-cover md:col-span-2" />
            <label className="space-y-1 text-sm">
              <span className="text-slate-600">Headline</span>
              <input required name="headline" defaultValue={slide.headline} className="admin-input w-full" />
            </label>
            <label className="space-y-1 text-sm">
              <span className="text-slate-600">Sort Order</span>
              <input required type="number" name="sort_order" defaultValue={slide.sort_order} className="admin-input w-full" />
            </label>
            <label className="space-y-1 text-sm md:col-span-2">
              <span className="text-slate-600">Subheadline</span>
              <textarea required name="subheadline" defaultValue={slide.subheadline} rows={3} className="admin-textarea w-full" />
            </label>
            <label className="space-y-1 text-sm">
              <span className="text-slate-600">Button Text</span>
              <input name="button_text" defaultValue={slide.button_text || ""} className="admin-input w-full" />
            </label>
            <label className="space-y-1 text-sm">
              <span className="text-slate-600">Button Link</span>
              <input name="button_link" defaultValue={slide.button_link || ""} className="admin-input w-full" />
            </label>
            <label className="space-y-1 text-sm md:col-span-2">
              <span className="text-slate-600">Replace Image</span>
              <input type="file" name="image" accept="image/*" className="admin-input w-full pt-2" />
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700 md:col-span-2">
              <input type="checkbox" name="is_active" defaultChecked={slide.is_active} className="h-4 w-4 rounded border-slate-300" /> Active slide
            </label>
            <button className="admin-btn w-fit md:col-span-2">
              <Save size={14} />
              Update Slide
            </button>
          </form>
        ))}
      </div>
    </div>
  );
}
