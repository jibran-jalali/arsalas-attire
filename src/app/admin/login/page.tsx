"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    const formData = new FormData(event.currentTarget);

    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: formData.get("username"),
        password: formData.get("password"),
      }),
    });

    setLoading(false);
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Login failed");
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  return (
    <main className="admin-shell flex min-h-screen items-center justify-center px-4">
      <form onSubmit={onSubmit} className="admin-card w-full max-w-md space-y-5 p-7">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Arsala&apos;s Attire</p>
          <h1 className="text-3xl font-semibold tracking-tight">Admin Login</h1>
          <p className="text-sm text-slate-500">Sign in to manage products, orders, and slides.</p>
        </div>
        <label className="space-y-1 text-sm">
          <span className="text-slate-600">Username</span>
          <div className="relative">
            <Mail size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input required name="username" placeholder="arsalas.attire@gmail.com" className="admin-input w-full pl-9" />
          </div>
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-slate-600">Password</span>
          <div className="relative">
            <Lock size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input required type="password" name="password" placeholder="••••••••" className="admin-input w-full pl-9" />
          </div>
        </label>
        <button className="admin-btn w-full" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
        {error ? <p className="text-sm text-rose-600">{error}</p> : null}
      </form>
    </main>
  );
}

