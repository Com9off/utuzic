-- Classement « En feu » : nombre de lectures par publication.

alter table public.works add column view_count integer not null default 0;
-- view_count n'est pas dans les colonnes modifiables depuis le navigateur : on passe par add_view().

-- +1 lecture. L'appli n'appelle cette fonction qu'une fois par publication et par session.
create or replace function public.add_view(work uuid) returns void
language sql security definer set search_path = public as $$
  update works set view_count = view_count + 1 where id = work and not hidden;
$$;
revoke execute on function public.add_view(uuid) from public;
grant execute on function public.add_view(uuid) to anon, authenticated;

-- Une nouvelle publication part de zéro : on ne peut pas se donner des j'aime, des lectures
-- ou se démasquer en les écrivant soi-même à la création.
create or replace function public.works_reset_counters() returns trigger
language plpgsql set search_path = public as $$
begin
  new.like_count := 0;
  new.repost_count := 0;
  new.view_count := 0;
  new.hidden := false;
  return new;
end $$;
revoke execute on function public.works_reset_counters() from public, anon, authenticated;
create trigger works_reset_counters before insert on public.works
  for each row execute function public.works_reset_counters();
