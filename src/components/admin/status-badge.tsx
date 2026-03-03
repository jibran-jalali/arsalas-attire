const statusStyles: Record<string, string> = {
  "Awaiting Payment": "border-zinc-200 bg-zinc-100 text-zinc-700",
  Pending: "border-slate-200 bg-slate-100 text-slate-700",
  Paid: "border-blue-200 bg-blue-100 text-blue-700",
  Processing: "border-amber-200 bg-amber-100 text-amber-700",
  Shipped: "border-violet-200 bg-violet-100 text-violet-700",
  Delivered: "border-emerald-200 bg-emerald-100 text-emerald-700",
  Cancelled: "border-rose-200 bg-rose-100 text-rose-700",
  Refunded: "border-zinc-300 bg-zinc-200 text-zinc-800",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={`admin-badge ${statusStyles[status] || "bg-slate-100 text-slate-700"}`}>{status}</span>;
}
