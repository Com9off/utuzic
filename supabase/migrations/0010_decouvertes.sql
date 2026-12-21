-- Badge découvreur permanent (règle de Clement) : on garde le palier de la PREMIÈRE découverte.
-- Désabonné puis réabonné, on retrouve son badge d'origine (« découvert à 100 abonnés »), pas le
-- nombre d'abonnés du jour. Le badge reste masqué tant qu'on n'est pas abonné.

create table public.discoveries (
  discoverer_id uuid not null references public.profiles on delete cascade,
  creator_id uuid not null references public.profiles on delete cascade,
  followers_at integer not null,
  created_at timestamptz not null default now(),
  primary key (discoverer_id, creator_id)
);
alter table public.discoveries enable row level security;
create policy "voir ses découvertes" on public.discoveries for select using (discoverer_id = auth.uid());
-- Pas d'écriture depuis le navigateur : seul le trigger d'abonnement remplit cette table.

-- On garde les abonnements déjà là comme premières découvertes.
insert into public.discoveries (discoverer_id, creator_id, followers_at, created_at)
  select follower_id, creator_id, followers_at_follow, created_at from public.follows
  on conflict do nothing;

create or replace function public.on_follow_insert() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  first_seen integer;
begin
  update profiles set followers_count = followers_count + 1
    where id = new.creator_id
    returning followers_count into new.followers_at_follow;
  insert into discoveries (discoverer_id, creator_id, followers_at)
    values (new.follower_id, new.creator_id, new.followers_at_follow)
    on conflict do nothing;
  select followers_at into first_seen from discoveries
    where discoverer_id = new.follower_id and creator_id = new.creator_id;
  new.followers_at_follow := coalesce(first_seen, new.followers_at_follow);
  return new;
end $$;
