-- Republier : mettre en avant la publication d'un autre créateur sur son profil.

create table public.reposts (
  profile_id uuid not null references public.profiles on delete cascade,
  work_id uuid not null references public.works on delete cascade,
  created_at timestamptz not null default now(),
  primary key (profile_id, work_id)
);

create index reposts_work_idx on public.reposts (work_id);

alter table public.works add column repost_count integer not null default 0;

create or replace function public.on_repost_change() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    update works set repost_count = repost_count + 1 where id = new.work_id;
  else
    update works set repost_count = greatest(repost_count - 1, 0) where id = old.work_id;
  end if;
  return null;
end;
$$;

create trigger reposts_count after insert or delete on public.reposts
  for each row execute function public.on_repost_change();

alter table public.reposts enable row level security;

create policy "republications visibles" on public.reposts for select using (true);
-- On ne republie pas sa propre publication.
create policy "republier" on public.reposts for insert with check (
  profile_id = auth.uid()
  and not exists (select 1 from public.works w where w.id = work_id and w.creator_id = auth.uid())
);
create policy "annuler une republication" on public.reposts for delete using (profile_id = auth.uid());
