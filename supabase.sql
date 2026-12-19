-- EvilReborn ZCD : base de données Supabase.
-- À coller en entier dans Supabase > SQL Editor > New query, puis "Run".

-- 1. Profils : créés automatiquement à la première connexion Discord
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text,
  avatar text,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name, avatar)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->'custom_claims'->>'global_name',
             new.raw_user_meta_data->>'full_name',
             new.raw_user_meta_data->>'name', 'Joueur'),
    new.raw_user_meta_data->>'avatar_url')
  on conflict (id) do update set name = excluded.name, avatar = excluded.avatar;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert or update of raw_user_meta_data on auth.users
  for each row execute function public.handle_new_user();

-- 2. Admins : le propriétaire et les admins qu'il nomme
create table if not exists public.admins (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  role text not null default 'admin' check (role in ('owner', 'admin')),
  added_by uuid,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where user_id = auth.uid())
$$;
create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where user_id = auth.uid() and role = 'owner')
$$;

-- 3. Builds publiés
create table if not exists public.builds (
  id text primary key,
  data jsonb not null,
  reports int not null default 0,
  user_id uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- Signaler un build (possible sans compte, ne change que le compteur)
create or replace function public.report_build(bid text) returns void
language sql security definer set search_path = public as $$
  update builds set reports = reports + 1 where id = bid
$$;
grant execute on function public.report_build(text) to anon, authenticated;

-- 4. Réglages du site (annonces de l'accueil)
create table if not exists public.site (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- 5. Journal des actions d'admin
create table if not exists public.adminlog (
  id bigint generated always as identity primary key,
  by uuid default auth.uid(),
  what text not null,
  t timestamptz not null default now()
);

-- 6. Règles d'accès (Row Level Security)
alter table public.profiles enable row level security;
alter table public.admins   enable row level security;
alter table public.builds   enable row level security;
alter table public.site     enable row level security;
alter table public.adminlog enable row level security;

drop policy if exists "profil: soi ou admin" on public.profiles;
create policy "profil: soi ou admin" on public.profiles for select using (id = auth.uid() or public.is_admin());

drop policy if exists "admins: lecture admin" on public.admins;
create policy "admins: lecture admin" on public.admins for select using (public.is_admin());
drop policy if exists "admins: ajout par le proprio" on public.admins;
create policy "admins: ajout par le proprio" on public.admins for insert with check (public.is_owner() and role = 'admin');
drop policy if exists "admins: retrait par le proprio" on public.admins;
create policy "admins: retrait par le proprio" on public.admins for delete using (public.is_owner() and role = 'admin');

drop policy if exists "builds: lecture pour tous" on public.builds;
create policy "builds: lecture pour tous" on public.builds for select using (true);
drop policy if exists "builds: publier connecté" on public.builds;
create policy "builds: publier connecté" on public.builds for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "builds: supprimer auteur ou admin" on public.builds;
create policy "builds: supprimer auteur ou admin" on public.builds for delete using (user_id = auth.uid() or public.is_admin());
drop policy if exists "builds: modifier admin" on public.builds;
create policy "builds: modifier admin" on public.builds for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "site: lecture pour tous" on public.site;
create policy "site: lecture pour tous" on public.site for select using (true);
drop policy if exists "site: ajout admin" on public.site;
create policy "site: ajout admin" on public.site for insert with check (public.is_admin());
drop policy if exists "site: modif admin" on public.site;
create policy "site: modif admin" on public.site for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "journal: lecture admin" on public.adminlog;
create policy "journal: lecture admin" on public.adminlog for select using (public.is_admin());
drop policy if exists "journal: ajout admin" on public.adminlog;
create policy "journal: ajout admin" on public.adminlog for insert with check (public.is_admin() and by = auth.uid());

-- 7. Mises à jour en direct sur le site
do $$ begin
  begin alter publication supabase_realtime add table public.builds; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.site;   exception when duplicate_object then null; end;
end $$;

-- 8. Droits d'accès pour le site (nécessaire sur les projets Supabase récents)
grant usage on schema public to anon, authenticated;
grant select on public.builds, public.site to anon, authenticated;
grant insert, update, delete on public.builds to authenticated;
grant insert, update on public.site to authenticated;
grant select, insert, delete on public.admins to authenticated;
grant select on public.profiles to authenticated;
grant select, insert on public.adminlog to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.is_admin(), public.is_owner() to anon, authenticated;

-- 9. TE NOMMER PROPRIÉTAIRE (à faire une seule fois, APRÈS t'être connecté une fois sur le site avec Discord)
-- Remplace TonPseudoDiscord par ton nom affiché sur Discord, puis lance seulement ces deux lignes :
--
-- insert into public.admins (user_id, role)
-- select id, 'owner' from public.profiles where name = 'TonPseudoDiscord';
