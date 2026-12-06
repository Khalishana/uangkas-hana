create extension if not exists pgcrypto;

create table if not exists public.cash_transactions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  account text not null,
  amount bigint not null check (amount > 0),
  type text not null check (type in ('in', 'out')),
  date_iso date not null,
  created_at timestamptz not null default now()
);

alter table public.cash_transactions enable row level security;

create policy "Allow read cash transactions"
  on public.cash_transactions
  for select
  to anon, authenticated
  using (true);

create policy "Allow insert cash transactions"
  on public.cash_transactions
  for insert
  to anon, authenticated
  with check (true);
