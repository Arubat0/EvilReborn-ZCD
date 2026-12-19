-- EvilReborn ZCD : permissions des admins.
-- À lancer une fois dans Supabase > SQL Editor (si tu as déjà installé supabase.sql).

-- Liste des permissions de chaque admin (par défaut : toutes)
alter table public.admins add column if not exists perms text[] not null
  default array['builds_delete','reports','announce','log'];

-- Vrai si l'utilisateur est le propriétaire ou s'il a cette permission
create or replace function public.has_perm(p text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where user_id = auth.uid() and (role = 'owner' or p = any(perms)))
$$;

-- Permissions de l'utilisateur connecté
create or replace function public.my_perms() returns text[]
language sql stable security definer set search_path = public as $$
  select case when role = 'owner' then array['builds_delete','reports','announce','log'] else perms end
  from admins where user_id = auth.uid()
$$;
grant execute on function public.has_perm(text), public.my_perms() to anon, authenticated;

-- Supprimer des builds : l'auteur, ou un admin qui a « Supprimer des builds »
drop policy if exists "builds: supprimer auteur ou admin" on public.builds;
create policy "builds: supprimer auteur ou admin" on public.builds for delete
  using (user_id = auth.uid() or public.has_perm('builds_delete'));

-- Remettre les signalements à zéro : « Gérer les signalements » (et seulement la colonne reports)
drop policy if exists "builds: modifier admin" on public.builds;
create policy "builds: modifier admin" on public.builds for update
  using (public.has_perm('reports')) with check (public.has_perm('reports'));
revoke update on public.builds from authenticated;
grant update (reports) on public.builds to authenticated;

-- Annonces : « Modifier les annonces »
drop policy if exists "site: ajout admin" on public.site;
create policy "site: ajout admin" on public.site for insert with check (public.has_perm('announce'));
drop policy if exists "site: modif admin" on public.site;
create policy "site: modif admin" on public.site for update
  using (public.has_perm('announce')) with check (public.has_perm('announce'));

-- Journal : lecture avec « Voir le journal » (tous les admins y écrivent leurs actions)
drop policy if exists "journal: lecture admin" on public.adminlog;
create policy "journal: lecture admin" on public.adminlog for select using (public.has_perm('log'));

-- Le propriétaire peut changer les permissions des admins
drop policy if exists "admins: permissions par le proprio" on public.admins;
create policy "admins: permissions par le proprio" on public.admins for update
  using (public.is_owner() and role = 'admin') with check (public.is_owner() and role = 'admin');
grant update (perms) on public.admins to authenticated;
