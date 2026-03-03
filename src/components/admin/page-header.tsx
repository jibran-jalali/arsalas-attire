type AdminPageHeaderProps = {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
};

export function AdminPageHeader({ title, subtitle, actions }: AdminPageHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-5">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold leading-tight tracking-[-0.02em] text-slate-900">{title}</h1>
        {subtitle ? <p className="max-w-2xl text-sm leading-7 text-slate-600">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
    </div>
  );
}
