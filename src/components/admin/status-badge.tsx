const statusStyles: Record<string, string> = {
  "Awaiting Payment": "bg-zinc-100 text-zinc-700",
  Pending: "bg-slate-100 text-slate-700",
  Paid: "bg-blue-100 text-blue-700",
  Processing: "bg-amber-100 text-amber-700",
  Shipped: "bg-violet-100 text-violet-700",
  Delivered: "bg-emerald-100 text-emerald-700",
  Cancelled: "bg-rose-100 text-rose-700",
  Refunded: "bg-zinc-300 text-zinc-800",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={`admin-badge ${statusStyles[status] || "bg-slate-100 text-slate-700"}`}>{status}</span>;
}
