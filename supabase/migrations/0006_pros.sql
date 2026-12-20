-- Professionnel ou particulier : le badge Pro n'est donné qu'après vérification du SIRET.
alter table public.profiles add column is_pro boolean not null default false;
-- is_pro n'est pas dans les colonnes modifiables depuis le navigateur (voir 0001).

-- Demandes de badge Pro : le SIRET reste privé (visible par son auteur seulement).
create table public.pro_requests (
  profile_id uuid primary key references public.profiles on delete cascade,
  siret text not null check (siret ~ '^[0-9]{14}$'),
  status text not null default 'pending' check (status in ('pending', 'approved', 'refused')),
  created_at timestamptz not null default now()
);
alter table public.pro_requests enable row level security;
create policy "voir sa demande" on public.pro_requests for select using (profile_id = auth.uid());
create policy "demander le badge" on public.pro_requests for insert with check (profile_id = auth.uid() and status = 'pending');

-- Valider une demande (dans SQL Editor, après avoir vérifié le SIRET sur annuaire-entreprises.data.gouv.fr) :
--   update public.pro_requests set status = 'approved' where profile_id = '<id>';
--   update public.profiles set is_pro = true where id = '<id>';
