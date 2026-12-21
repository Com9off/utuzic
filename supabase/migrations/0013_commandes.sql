-- Commandes (choix de Clement, 21 déc 2026, « version simple d'abord ») :
-- les fichiers passent par des liens (Drive, WeTransfer…), rien n'est stocké chez UTUZIC.
-- Parcours : demande → acceptée (48 h max, sinon remboursée) → livrée → validée par le client
-- (ou 72 h sans réponse) → créateur payé. Retouches comptées, litige tranché par un admin.

alter table public.bookings drop constraint if exists bookings_status_check;
alter table public.bookings add constraint bookings_status_check
  check (status in ('pending_payment', 'requested', 'accepted', 'delivered', 'disputed', 'declined', 'completed', 'cancelled'));

alter table public.bookings
  add column brief_link text check (brief_link is null or brief_link ~ '^https://'),
  add column paid_at timestamptz,
  add column delivered_at timestamptz,
  add column revisions_included integer not null default 2 check (revisions_included between 0 and 10),
  add column revisions_used integer not null default 0 check (revisions_used >= 0);

-- Le fil de la commande : messages, liens de fichiers et étapes.
create table public.booking_events (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings on delete cascade,
  author_id uuid references public.profiles on delete set null,
  kind text not null check (kind in ('brief', 'message', 'accepted', 'declined', 'delivery', 'revision', 'validated', 'dispute', 'auto_release', 'auto_refund', 'resolved')),
  body text check (body is null or char_length(body) <= 2000),
  link text check (link is null or link ~ '^https://'),
  created_at timestamptz not null default now()
);
create index on public.booking_events (booking_id, created_at);
alter table public.booking_events enable row level security;
-- Lecture : le client et le créateur de la commande, et les admins. Écriture : uniquement par le serveur.
create policy "voir le fil de sa commande" on public.booking_events for select using (
  exists (
    select 1 from public.bookings b
    where b.id = booking_id and ((select auth.uid()) in (b.client_id, b.creator_id))
  )
  or public.is_admin()
);
revoke insert, update, delete on public.booking_events from anon, authenticated;

-- Compteur de l'offre de lancement : une commande compte dès qu'elle est acceptée.
create or replace function public.bookings_done_count()
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
  select count(*) from public.bookings where status in ('accepted', 'delivered', 'disputed', 'completed');
$$;
