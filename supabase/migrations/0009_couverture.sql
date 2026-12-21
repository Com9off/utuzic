-- Photo de couverture des profils (photo de profil : avatar_url, déjà là).
alter table public.profiles add column cover_url text;
grant update (cover_url) on public.profiles to authenticated;
