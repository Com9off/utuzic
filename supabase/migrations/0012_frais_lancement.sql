-- Offre de lancement (choix de Clement, 21 déc 2026) : frais de service à 8 % pour le client,
-- puis 12 % après 1 000 réservations. L'appli lit ce compteur (réservations acceptées ou terminées).
-- Les clients ne voient que leurs propres réservations : la fonction compte pour tout le monde
-- et ne renvoie qu'un nombre.
create or replace function public.bookings_done_count()
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
  select count(*) from public.bookings where status in ('accepted', 'completed');
$$;
revoke execute on function public.bookings_done_count() from public;
grant execute on function public.bookings_done_count() to anon, authenticated;
