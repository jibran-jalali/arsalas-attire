create table if not exists admin_tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  due_date date,
  is_done boolean not null default false,
  sort_order int not null default 1,
  created_at timestamptz not null default now()
);
