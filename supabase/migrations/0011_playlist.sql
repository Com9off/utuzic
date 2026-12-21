-- « Ma playlist » : freestyles et sons qu'on veut réécouter (aussi téléphone verrouillé).
create table public.playlist_items (
  profile_id uuid not null references public.profiles on delete cascade,
  work_id uuid not null references public.works on delete cascade,
  created_at timestamptz not null default now(),
  primary key (profile_id, work_id)
);
create index on public.playlist_items (profile_id, created_at);
alter table public.playlist_items enable row level security;
create policy "voir sa playlist" on public.playlist_items for select using (profile_id = (select auth.uid()));
create policy "ajouter à sa playlist" on public.playlist_items for insert with check (profile_id = (select auth.uid()));
create policy "retirer de sa playlist" on public.playlist_items for delete using (profile_id = (select auth.uid()));
