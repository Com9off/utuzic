-- UTUZIC : schéma de la V1
-- À exécuter dans l'éditeur SQL de Supabase (ou avec `supabase db push`).

create extension if not exists pgcrypto;

-- Profils : un par compte (créateur ou découvreur)
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  handle text not null unique check (handle ~ '^[a-z0-9-]{2,40}$'),
  display_name text not null check (char_length(display_name) between 1 and 60),
  account_type text not null check (account_type in ('creator', 'discoverer')),
  category text check (category in ('artiste', 'beatmaker', 'studio', 'clippeur', 'graphiste', 'manager')),
  city text not null default '',
  bio text not null default '' check (char_length(bio) <= 600),
  remote boolean not null default false,
  avatar_url text,
  followers_count integer not null default 0,
  stripe_account_id text,
  created_at timestamptz not null default now(),
  check (account_type = 'discoverer' or category is not null)
);

-- Services proposés par les créateurs, avec leur prix
create table public.services (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.profiles on delete cascade,
  title text not null check (char_length(title) between 2 and 80),
  price_cents integer not null check (price_cents >= 500),
  unit text,
  remote_ok boolean not null default false,
  created_at timestamptz not null default now()
);

-- Portfolio : sons, vidéos, images
create table public.works (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.profiles on delete cascade,
  kind text not null check (kind in ('audio', 'video', 'image')),
  title text not null check (char_length(title) between 1 and 80),
  genre text,
  file_url text,
  created_at timestamptz not null default now()
);

-- Abonnements. followers_at_follow sert au badge « découvert à X abonnés ».
create table public.follows (
  follower_id uuid not null references public.profiles on delete cascade,
  creator_id uuid not null references public.profiles on delete cascade,
  followers_at_follow integer not null default 0,
  created_at timestamptz not null default now(),
  primary key (follower_id, creator_id),
  check (follower_id <> creator_id)
);

create or replace function public.on_follow_insert() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update profiles set followers_count = followers_count + 1
    where id = new.creator_id
    returning followers_count into new.followers_at_follow;
  return new;
end $$;

create or replace function public.on_follow_delete() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update profiles set followers_count = greatest(followers_count - 1, 0) where id = old.creator_id;
  return old;
end $$;

create trigger follows_before_insert before insert on public.follows
  for each row execute function public.on_follow_insert();
create trigger follows_after_delete after delete on public.follows
  for each row execute function public.on_follow_delete();

-- Réservations. Écrites uniquement côté serveur (clé service) pour que le prix
-- et le statut ne puissent pas être modifiés depuis le navigateur.
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles on delete restrict,
  creator_id uuid not null references public.profiles on delete restrict,
  service_id uuid references public.services on delete set null,
  service_title text not null,
  scheduled_at timestamptz not null,
  mode text not null check (mode in ('remote', 'onsite')),
  price_cents integer not null,
  fee_cents integer not null,
  status text not null default 'pending_payment'
    check (status in ('pending_payment', 'requested', 'accepted', 'declined', 'completed', 'cancelled')),
  note text,
  stripe_checkout_id text,
  stripe_payment_intent text,
  transferred boolean not null default false,
  created_at timestamptz not null default now()
);

-- Messagerie : une conversation par paire de comptes
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_a uuid not null references public.profiles on delete cascade,
  user_b uuid not null references public.profiles on delete cascade,
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  check (user_a < user_b),
  unique (user_a, user_b)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations on delete cascade,
  sender_id uuid not null references public.profiles on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

create or replace function public.on_message_insert() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update conversations set last_message_at = new.created_at where id = new.conversation_id;
  return new;
end $$;

create trigger messages_after_insert after insert on public.messages
  for each row execute function public.on_message_insert();

create index on public.services (creator_id);
create index on public.works (creator_id);
create index on public.follows (creator_id);
create index on public.bookings (client_id);
create index on public.bookings (creator_id);
create index on public.messages (conversation_id, created_at);
create index on public.profiles (category) where account_type = 'creator';

-- Règles d'accès (RLS)
alter table public.profiles enable row level security;
alter table public.services enable row level security;
alter table public.works enable row level security;
alter table public.follows enable row level security;
alter table public.bookings enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;

create policy "profils visibles par tous" on public.profiles for select using (true);
create policy "créer son profil" on public.profiles for insert with check (id = auth.uid() and followers_count = 0 and stripe_account_id is null);
create policy "modifier son profil" on public.profiles for update using (id = auth.uid());

-- followers_count et stripe_account_id ne se modifient pas depuis le navigateur
revoke update on public.profiles from authenticated, anon;
grant update (handle, display_name, account_type, category, city, bio, remote, avatar_url) on public.profiles to authenticated;

create policy "services visibles par tous" on public.services for select using (true);
create policy "gérer ses services" on public.services for all
  using (creator_id = auth.uid()) with check (creator_id = auth.uid());

create policy "portfolio visible par tous" on public.works for select using (true);
create policy "gérer son portfolio" on public.works for all
  using (creator_id = auth.uid()) with check (creator_id = auth.uid());

create policy "abonnements visibles par tous" on public.follows for select using (true);
create policy "suivre" on public.follows for insert with check (follower_id = auth.uid());
create policy "ne plus suivre" on public.follows for delete using (follower_id = auth.uid());

create policy "voir ses réservations" on public.bookings for select
  using (client_id = auth.uid() or creator_id = auth.uid());

create policy "voir ses conversations" on public.conversations for select
  using (auth.uid() in (user_a, user_b));
create policy "ouvrir une conversation" on public.conversations for insert
  with check (auth.uid() in (user_a, user_b));

create policy "lire ses messages" on public.messages for select using (
  exists (select 1 from public.conversations c where c.id = conversation_id and auth.uid() in (c.user_a, c.user_b))
);
create policy "envoyer un message" on public.messages for insert with check (
  sender_id = auth.uid()
  and exists (select 1 from public.conversations c where c.id = conversation_id and auth.uid() in (c.user_a, c.user_b))
);

-- Stockage des fichiers du portfolio (lecture publique, écriture dans son dossier)
insert into storage.buckets (id, name, public, file_size_limit)
values ('works', 'works', true, 52428800)
on conflict (id) do nothing;

create policy "déposer dans son dossier" on storage.objects for insert to authenticated
  with check (bucket_id = 'works' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "supprimer ses fichiers" on storage.objects for delete to authenticated
  using (bucket_id = 'works' and (storage.foldername(name))[1] = auth.uid()::text);

-- Publications : chaque son, vidéo ou freestyle peut créditer les autres
-- créateurs qui ont participé (prod, studio, mix, clip, cover, feat).
alter table public.works add column caption text check (char_length(caption) <= 500);

create table public.credits (
  work_id uuid not null references public.works on delete cascade,
  profile_id uuid not null references public.profiles on delete cascade,
  role text not null check (role in ('prod', 'studio', 'mix', 'clip', 'cover', 'feat')),
  primary key (work_id, profile_id, role)
);
create index on public.credits (profile_id);
create index on public.works (created_at desc);

alter table public.credits enable row level security;
create policy "crédits visibles par tous" on public.credits for select using (true);
create policy "créditer sur ses publications" on public.credits for insert with check (
  exists (select 1 from public.works w where w.id = work_id and w.creator_id = auth.uid())
);
create policy "retirer un crédit de ses publications" on public.credits for delete using (
  exists (select 1 from public.works w where w.id = work_id and w.creator_id = auth.uid())
);
