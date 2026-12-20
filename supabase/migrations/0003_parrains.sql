-- Programme « Parrains UTUZIC » : 30 pros sur invitation.
-- Ajouter un parrain (dans SQL Editor) :
--   insert into public.sponsors (profile_id, code)
--   select id, 'DLX' from public.profiles where handle = 'dlx-beats';

create table public.sponsors (
  profile_id uuid primary key references public.profiles on delete cascade,
  code text not null unique check (code ~ '^[A-Z0-9-]{3,20}$'),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.sponsors enable row level security;
create policy "codes parrains visibles" on public.sponsors for select using (active);

-- Le parrain est fixé à la création du profil et ne peut plus changer
-- (la colonne n'est pas dans la liste des colonnes modifiables).
alter table public.profiles add column referred_by uuid references public.profiles on delete set null;

-- Inscrits du parrain connecté : vérifiés = e-mail confirmé et profil complété (ville renseignée).
create or replace function public.sponsor_stats()
returns table (code text, verified bigint, pending bigint)
language sql stable security definer set search_path = public, auth as $$
  select s.code,
    count(p.id) filter (where u.email_confirmed_at is not null and p.city <> ''),
    count(p.id) filter (where not (u.email_confirmed_at is not null and p.city <> ''))
  from public.sponsors s
  left join public.profiles p on p.referred_by = s.profile_id
  left join auth.users u on u.id = p.id
  where s.profile_id = auth.uid()
  group by s.code;
$$;

revoke execute on function public.sponsor_stats() from public, anon;
grant execute on function public.sponsor_stats() to authenticated;
