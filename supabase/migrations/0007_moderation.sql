-- Signalements et modération.

-- Administrateurs (à donner à la main : update profiles set is_admin = true where handle = '...').
alter table public.profiles add column is_admin boolean not null default false;
-- is_admin n'est pas dans les colonnes modifiables depuis le navigateur (voir 0001).

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from profiles where id = auth.uid()), false);
$$;

-- Publications masquées par la modération : invisibles pour tous sauf leur auteur.
alter table public.works add column hidden boolean not null default false;
drop policy "portfolio visible par tous" on public.works;
create policy "portfolio visible par tous" on public.works for select using (not hidden or creator_id = auth.uid() or public.is_admin());

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles on delete cascade,
  target_type text not null check (target_type in ('work', 'profile', 'comment')),
  target_id uuid not null,
  reason text not null check (reason in ('choquant', 'harcelement', 'arnaque', 'droits', 'spam', 'autre')),
  details text check (char_length(details) <= 500),
  status text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz not null default now(),
  unique (reporter_id, target_type, target_id)
);
create index on public.reports (status, created_at desc);

alter table public.reports enable row level security;
create policy "signaler" on public.reports for insert with check (reporter_id = auth.uid() and status = 'open');
create policy "voir ses signalements, ou tous pour un admin" on public.reports for select using (reporter_id = auth.uid() or public.is_admin());
