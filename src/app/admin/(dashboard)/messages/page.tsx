import { revalidatePath } from "next/cache";
import { Search, Trash2 } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { getSupabaseServerClient } from "@/lib/supabase";

async function deleteMessage(formData: FormData) {
  "use server";
  const id = String(formData.get("id") || "");
  if (!id) return;
  const supabase = getSupabaseServerClient();
  await supabase.from("contact_messages").delete().eq("id", id);
  revalidatePath("/admin/messages");
}

export default async function AdminMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const supabase = getSupabaseServerClient();

  let query = supabase
    .from("contact_messages")
    .select("id,name,email,message,created_at")
    .order("created_at", { ascending: false });

  if (q) {
    query = query.or(`name.ilike.%${q}%,email.ilike.%${q}%,message.ilike.%${q}%`);
  }

  const { data: messages } = await query;

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Messages" subtitle="Customer contact requests submitted from the website." />
      <form className="admin-card max-w-xl p-4">
        <div className="relative">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input name="q" defaultValue={q} placeholder="Search by name, email or message" className="admin-input w-full bg-slate-50 pl-9" />
        </div>
      </form>

      {!messages?.length ? (
        <div className="admin-card p-6 text-sm text-slate-600">No messages found.</div>
      ) : (
        <div className="grid gap-3">
          {messages.map((message) => (
            <article key={message.id} className="admin-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-[0.14em] text-slate-500">
                    {new Date(message.created_at).toLocaleString()}
                  </p>
                  <p className="text-lg font-semibold text-slate-900">{message.name}</p>
                  <p className="text-sm text-slate-600">{message.email}</p>
                </div>
                <form action={deleteMessage}>
                  <input type="hidden" name="id" value={message.id} />
                  <button className="admin-btn-soft border-rose-200 text-rose-700 hover:bg-rose-50">
                    <Trash2 size={14} />
                    Delete
                  </button>
                </form>
              </div>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-700">{message.message}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
