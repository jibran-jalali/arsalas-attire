import { revalidatePath } from "next/cache";
import { getSupabaseServerClient } from "@/lib/supabase";

async function submitContact(formData: FormData) {
  "use server";
  const name = String(formData.get("name") || "");
  const email = String(formData.get("email") || "");
  const message = String(formData.get("message") || "");
  if (!name || !email || !message) return;
  const supabase = getSupabaseServerClient();
  await supabase.from("contact_messages").insert({ name, email, message });
  revalidatePath("/contact");
}

export default function ContactPage() {
  return (
    <div className="lux-section space-y-8">
      <div className="space-y-4">
        <p className="lux-eyebrow">Support</p>
        <h1 className="lux-title">Contact</h1>
        <div className="lux-divider" />
      </div>
      <p>
        Email us at{" "}
        <a className="underline decoration-black/40 underline-offset-4" href="mailto:arsalas.attire@gmail.com">
          arsalas.attire@gmail.com
        </a>
      </p>
      <form action={submitContact} className="grid max-w-2xl gap-3 rounded-lg bg-[#f5f5f5] p-4 sm:p-6 md:p-8">
        <input required name="name" autoComplete="name" placeholder="Your name" className="lux-field" />
        <input required type="email" name="email" autoComplete="email" placeholder="Your email" className="lux-field" />
        <textarea
          required
          name="message"
          rows={6}
          placeholder="Message"
          className="min-h-32 rounded-[0.25rem] border border-[#d8d8d8] bg-white px-3 py-3 text-sm"
        />
        <button className="lux-btn w-full sm:w-fit">Send</button>
      </form>
    </div>
  );
}
