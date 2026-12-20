-- UTUZIC : réactions, boutique d'instrus, séances à l'heure

-- J'aime et commentaires sur les publications
create table public.likes (
  work_id uuid not null references public.works on delete cascade,
  profile_id uuid not null references public.profiles on delete cascade,
  created_at timestamptz not null default now(),
  primary key (work_id, profile_id)
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works on delete cascade,
  author_id uuid not null references public.profiles on delete cascade,
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now()
);
create index on public.comments (work_id, created_at);

alter table public.works add column like_count integer not null default 0;

create or replace function public.on_like_change() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    update works set like_count = like_count + 1 where id = new.work_id;
  else
    update works set like_count = greatest(like_count - 1, 0) where id = old.work_id;
  end if;
  return null;
end $$;
create trigger likes_count after insert or delete on public.likes
  for each row execute function public.on_like_change();

alter table public.likes enable row level security;
alter table public.comments enable row level security;
create policy "likes visibles" on public.likes for select using (true);
create policy "aimer" on public.likes for insert with check (profile_id = auth.uid());
create policy "ne plus aimer" on public.likes for delete using (profile_id = auth.uid());
create policy "commentaires visibles" on public.comments for select using (true);
create policy "commenter" on public.comments for insert with check (author_id = auth.uid());
create policy "supprimer son commentaire ou ceux de ses publications" on public.comments for delete using (
  author_id = auth.uid() or exists (select 1 from public.works w where w.id = work_id and w.creator_id = auth.uid())
);
revoke update on public.works from authenticated, anon;
grant update (kind, title, genre, caption, file_url) on public.works to authenticated;

-- Boutique d'instrus : extrait public, fichier complet privé livré après paiement
create table public.beats (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.profiles on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  genre text not null default '',
  bpm integer check (bpm between 40 and 220),
  musical_key text not null default '',
  preview_url text,
  file_path text not null,
  lease_cents integer not null check (lease_cents >= 500),
  exclusive_cents integer not null check (exclusive_cents >= lease_cents),
  exclusive_sold boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.beats (creator_id);

create table public.beat_purchases (
  id uuid primary key default gen_random_uuid(),
  beat_id uuid not null references public.beats on delete restrict,
  buyer_id uuid not null references public.profiles on delete restrict,
  license text not null check (license in ('lease', 'exclusive')),
  price_cents integer not null,
  fee_cents integer not null,
  status text not null default 'pending_payment' check (status in ('pending_payment', 'paid', 'refunded')),
  stripe_checkout_id text,
  stripe_payment_intent text,
  transferred boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.beat_purchases (buyer_id);

alter table public.beats enable row level security;
alter table public.beat_purchases enable row level security;
create policy "instrus visibles" on public.beats for select using (true);
create policy "gérer ses instrus" on public.beats for all using (creator_id = auth.uid()) with check (creator_id = auth.uid());
revoke update on public.beats from authenticated, anon;
grant update (title, genre, bpm, musical_key, preview_url, file_path, lease_cents, exclusive_cents) on public.beats to authenticated;
-- Achats : écrits uniquement côté serveur (clé service)
create policy "voir ses achats ou ses ventes" on public.beat_purchases for select using (
  buyer_id = auth.uid() or exists (select 1 from public.beats b where b.id = beat_id and b.creator_id = auth.uid())
);

-- Fichiers complets des instrus : bucket privé, lien de téléchargement signé côté serveur
insert into storage.buckets (id, name, public, file_size_limit)
values ('beats', 'beats', false, 157286400)
on conflict (id) do nothing;
create policy "déposer ses instrus" on storage.objects for insert to authenticated
  with check (bucket_id = 'beats' and (storage.foldername(name))[1] = auth.uid()::text);

-- Séances à l'heure
alter table public.bookings add column hours integer not null default 1 check (hours between 1 and 12);

-- Créneaux déjà réservés d'un créateur, sans exposer qui a réservé
create or replace function public.taken_slots(creator uuid)
returns table (scheduled_at timestamptz, hours integer)
language sql security definer set search_path = public stable as $$
  select scheduled_at, hours from bookings
  where creator_id = creator and status in ('requested', 'accepted') and scheduled_at > now();
$$;
