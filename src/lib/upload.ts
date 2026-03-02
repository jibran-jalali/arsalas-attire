import { getSupabaseServerClient } from "@/lib/supabase";

export async function uploadToBucket(file: File, bucket: string, prefix = "") {
  if (!file || file.size === 0) return null;
  const safeName = file.name.replace(/[^a-zA-Z0-9_.-]/g, "_").toLowerCase();
  const path = `${prefix}${Date.now()}-${Math.random().toString(36).slice(2)}-${safeName}`;
  const bytes = new Uint8Array(await file.arrayBuffer());

  const supabase = getSupabaseServerClient();
  const { error } = await supabase.storage.from(bucket).upload(path, bytes, {
    contentType: file.type || "image/jpeg",
  });

  if (error) throw new Error(error.message);
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

