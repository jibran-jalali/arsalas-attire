import { revalidatePath } from "next/cache";
import { Check, ClipboardList, Trash2 } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { getSupabaseServerClient } from "@/lib/supabase";

async function createTask(formData: FormData) {
  "use server";
  const title = String(formData.get("title") || "").trim();
  const dueDate = String(formData.get("due_date") || "").trim();
  if (!title) return;

  const supabase = getSupabaseServerClient();
  const { count } = await supabase.from("admin_tasks").select("id", { count: "exact", head: true });
  await supabase.from("admin_tasks").insert({
    title,
    due_date: dueDate || null,
    sort_order: (count || 0) + 1,
  });
  revalidatePath("/admin/tasks");
  revalidatePath("/admin");
}

async function toggleTask(formData: FormData) {
  "use server";
  const id = String(formData.get("id") || "");
  const done = String(formData.get("done") || "") === "true";
  if (!id) return;
  const supabase = getSupabaseServerClient();
  await supabase.from("admin_tasks").update({ is_done: done }).eq("id", id);
  revalidatePath("/admin/tasks");
  revalidatePath("/admin");
}

async function deleteTask(formData: FormData) {
  "use server";
  const id = String(formData.get("id") || "");
  if (!id) return;
  const supabase = getSupabaseServerClient();
  await supabase.from("admin_tasks").delete().eq("id", id);
  revalidatePath("/admin/tasks");
  revalidatePath("/admin");
}

export default async function AdminTasksPage() {
  const supabase = getSupabaseServerClient();
  const { data: tasks } = await supabase
    .from("admin_tasks")
    .select("id,title,due_date,is_done,sort_order")
    .order("is_done", { ascending: true })
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Today Checklist" subtitle="Simple task tracking for your daily workflow." />
      <form action={createTask} className="admin-card grid gap-3 p-4 md:grid-cols-[1fr_190px_auto]">
        <input name="title" required placeholder="Add a task (e.g., Pack order AA-1234)" className="admin-input w-full" />
        <input type="date" name="due_date" className="admin-input w-full" />
        <button className="admin-btn">
          <ClipboardList size={14} />
          Add Task
        </button>
      </form>

      {!tasks?.length ? (
        <div className="admin-card p-6 text-sm text-slate-600">No tasks yet. Add your first checklist item above.</div>
      ) : (
        <div className="grid gap-3">
          {tasks.map((task) => (
            <article key={task.id} className="admin-card flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="space-y-1">
                <p className={`text-sm ${task.is_done ? "text-slate-400 line-through" : "text-slate-800"}`}>{task.title}</p>
                <p className="text-xs text-slate-500">{task.due_date ? `Due: ${task.due_date}` : "No due date"}</p>
              </div>
              <div className="flex gap-2">
                <form action={toggleTask}>
                  <input type="hidden" name="id" value={task.id} />
                  <input type="hidden" name="done" value={task.is_done ? "false" : "true"} />
                  <button className={`admin-btn-soft ${task.is_done ? "" : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"}`}>
                    <Check size={14} />
                    {task.is_done ? "Undo" : "Done"}
                  </button>
                </form>
                <form action={deleteTask}>
                  <input type="hidden" name="id" value={task.id} />
                  <button className="admin-btn-soft border-rose-200 text-rose-700 hover:bg-rose-50">
                    <Trash2 size={14} />
                    Delete
                  </button>
                </form>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
