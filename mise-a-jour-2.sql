-- EvilReborn ZCD : mise à jour 2
-- Votes, codes, boîte à avis, bannissements, profils publics, statistiques et annonces Discord.
-- À lancer une fois dans Supabase > SQL Editor (après supabase.sql et permissions.sql).

-- 0. Extension pour envoyer des messages à Discord
create extension if not exists pg_net with schema extensions;

-- 1. Profils publics : nom et avatar Discord visibles de tous (pour les pages joueur)
drop policy if exists "profil: soi ou admin" on public.profiles;
drop policy if exists "profil: lecture pour tous" on public.profiles;
create policy "profil: lecture pour tous" on public.profiles for select using (true);
grant select on public.profiles to anon, authenticated;

-- 2. Nouvelles permissions : codes, avis, bannissements
alter table public.admins alter column perms
  set default array['builds_delete','reports','announce','log','codes','feedback','ban'];
create or replace function public.my_perms() returns text[]
language sql stable security definer set search_path = public as $$
  select case when role = 'owner'
    then array['builds_delete','reports','announce','log','codes','feedback','ban']
    else perms end
  from admins where user_id = auth.uid()
$$;

-- 3. Bannissements
create table if not exists public.bans (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  reason text,
  by uuid default auth.uid(),
  t timestamptz not null default now()
);
alter table public.bans enable row level security;

create or replace function public.is_banned() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from bans where user_id = auth.uid())
$$;
grant execute on function public.is_banned() to anon, authenticated;

drop policy if exists "bans: lecture" on public.bans;
create policy "bans: lecture" on public.bans for select using (public.has_perm('ban') or user_id = auth.uid());
drop policy if exists "bans: ajout" on public.bans;
create policy "bans: ajout" on public.bans for insert
  with check (public.has_perm('ban') and not exists (select 1 from public.admins a where a.user_id = bans.user_id));
drop policy if exists "bans: retrait" on public.bans;
create policy "bans: retrait" on public.bans for delete using (public.has_perm('ban'));
grant select, insert, delete on public.bans to authenticated;

-- Un joueur banni ne peut plus publier
drop policy if exists "builds: publier connecté" on public.builds;
create policy "builds: publier connecté" on public.builds for insert to authenticated
  with check (user_id = auth.uid() and not public.is_banned());

-- Un joueur banni ne peut plus signaler
create or replace function public.report_build(bid text) returns void
language sql security definer set search_path = public as $$
  update builds set reports = reports + 1 where id = bid and not public.is_banned()
$$;

-- 4. Votes sur les builds (un vote par joueur et par build)
create table if not exists public.votes (
  build_id text references public.builds(id) on delete cascade,
  user_id uuid default auth.uid() references public.profiles(id) on delete cascade,
  t timestamptz not null default now(),
  primary key (build_id, user_id)
);
alter table public.votes enable row level security;
drop policy if exists "votes: lecture" on public.votes;
create policy "votes: lecture" on public.votes for select using (true);
drop policy if exists "votes: voter" on public.votes;
create policy "votes: voter" on public.votes for insert to authenticated
  with check (user_id = auth.uid() and not public.is_banned());
drop policy if exists "votes: retirer" on public.votes;
create policy "votes: retirer" on public.votes for delete using (user_id = auth.uid());
grant select on public.votes to anon, authenticated;
grant insert, delete on public.votes to authenticated;

-- 5. Codes du jeu
create table if not exists public.codes (
  id bigint generated always as identity primary key,
  code text not null check (char_length(code) between 1 and 60),
  reward text check (char_length(reward) <= 120),
  expired boolean not null default false,
  t timestamptz not null default now()
);
alter table public.codes enable row level security;
drop policy if exists "codes: lecture" on public.codes;
create policy "codes: lecture" on public.codes for select using (true);
drop policy if exists "codes: ajout" on public.codes;
create policy "codes: ajout" on public.codes for insert with check (public.has_perm('codes'));
drop policy if exists "codes: modif" on public.codes;
create policy "codes: modif" on public.codes for update using (public.has_perm('codes')) with check (public.has_perm('codes'));
drop policy if exists "codes: suppression" on public.codes;
create policy "codes: suppression" on public.codes for delete using (public.has_perm('codes'));
grant select on public.codes to anon, authenticated;
grant insert, update, delete on public.codes to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- 6. Boîte à avis
create table if not exists public.feedback (
  id bigint generated always as identity primary key,
  user_id uuid default auth.uid() references public.profiles(id) on delete set null,
  kind text not null default 'idee' check (kind in ('bug', 'idee', 'autre')),
  message text not null check (char_length(message) between 3 and 1000),
  status text not null default 'new' check (status in ('new', 'done')),
  t timestamptz not null default now()
);
alter table public.feedback enable row level security;
drop policy if exists "avis: envoyer" on public.feedback;
create policy "avis: envoyer" on public.feedback for insert to authenticated
  with check (user_id = auth.uid() and status = 'new' and not public.is_banned());
drop policy if exists "avis: lecture" on public.feedback;
create policy "avis: lecture" on public.feedback for select using (public.has_perm('feedback') or user_id = auth.uid());
drop policy if exists "avis: traiter" on public.feedback;
create policy "avis: traiter" on public.feedback for update using (public.has_perm('feedback')) with check (public.has_perm('feedback'));
drop policy if exists "avis: supprimer" on public.feedback;
create policy "avis: supprimer" on public.feedback for delete using (public.has_perm('feedback'));
grant select, insert, delete on public.feedback to authenticated;
grant update (status) on public.feedback to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- 7. Statistiques (pour les admins)
create or replace function public.site_stats() returns json
language sql stable security definer set search_path = public as $$
  select case when public.is_admin() then json_build_object(
    'members',      (select count(*) from profiles),
    'members_week', (select count(*) from profiles where created_at > now() - interval '7 days'),
    'builds',       (select count(*) from builds),
    'builds_week',  (select count(*) from builds where created_at > now() - interval '7 days'),
    'votes',        (select count(*) from votes),
    'banned',       (select count(*) from bans),
    'feedback_new', (select count(*) from feedback where status = 'new'),
    'codes',        (select count(*) from codes where not expired)
  ) end
$$;
grant execute on function public.site_stats() to authenticated;

-- 8. Annonces automatiques sur Discord
-- L'adresse du webhook est rangée ici ; seul le propriétaire peut la lire ou la changer.
create table if not exists public.secrets (key text primary key, value text not null);
alter table public.secrets enable row level security;
drop policy if exists "secrets: proprio" on public.secrets;
create policy "secrets: proprio" on public.secrets for all using (public.is_owner()) with check (public.is_owner());
grant select, insert, update, delete on public.secrets to authenticated;

create or replace function public.fmt_big(n double precision) returns text
language plpgsql immutable as $$
declare u text[] := array['', 'K', 'M', 'B', 'T', 'Qa', 'Qi']; i int := 1;
begin
  if n is null or n <= 0 then return '0'; end if;
  while n >= 1000 and i < array_length(u, 1) loop n := n / 1000; i := i + 1; end loop;
  return trim(to_char(n, 'FM999990.00')) || case when u[i] = '' then '' else ' ' || u[i] end;
end $$;

create or replace function public.discord_send(payload jsonb) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare url text;
begin
  select value into url from secrets where key = 'discord_webhook';
  if url is null or url !~ '^https://(ptb\.|canary\.)?(discord|discordapp)\.com/api/webhooks/' then return; end if;
  perform net.http_post(url := url, body := payload, headers := '{"Content-Type": "application/json"}'::jsonb);
exception when others then null;
end $$;
revoke execute on function public.discord_send(jsonb) from public, anon, authenticated;

create or replace function public.discord_on_build() returns trigger
language plpgsql security definer set search_path = public as $$
declare site text; d jsonb := new.data;
begin
  select value into site from secrets where key = 'site_url';
  perform public.discord_send(jsonb_build_object('embeds', jsonb_build_array(jsonb_build_object(
    'title', 'Nouveau build : ' || trim(coalesce(d->>'skin', '') || ' ' || coalesce(d->>'weapon', '')),
    'url', site,
    'color', 11740191,
    'fields', jsonb_build_array(
      jsonb_build_object('name', 'Joueur', 'value', coalesce(nullif(d->>'pseudo', ''), 'anonyme'), 'inline', true),
      jsonb_build_object('name', 'Rareté', 'value', coalesce(d->>'rarity', '?'), 'inline', true),
      jsonb_build_object('name', 'DPS boss', 'value', public.fmt_big((d->>'boss')::double precision), 'inline', true)),
    'footer', jsonb_build_object('text', 'EvilReborn ZCD')))));
  return new;
exception when others then return new;
end $$;
drop trigger if exists discord_build on public.builds;
create trigger discord_build after insert on public.builds for each row execute function public.discord_on_build();

create or replace function public.discord_on_announce() returns trigger
language plpgsql security definer set search_path = public as $$
declare site text; v jsonb := new.value; items text;
begin
  if new.key <> 'announce' then return new; end if;
  select value into site from secrets where key = 'site_url';
  select string_agg('• ' || x, E'\n') into items from jsonb_array_elements_text(coalesce(v->'items', '[]'::jsonb)) x;
  perform public.discord_send(jsonb_build_object('embeds', jsonb_build_array(jsonb_build_object(
    'title', '📢 ' || coalesce(nullif(v->>'title', ''), 'Nouvelle annonce'),
    'description', left(coalesce(items, ''), 3500),
    'url', site,
    'color', 9429066,
    'footer', jsonb_build_object('text', 'EvilReborn ZCD · ' || trim(coalesce(v->>'ver', '') || ' ' || coalesce(v->>'date', '')))))));
  return new;
exception when others then return new;
end $$;
drop trigger if exists discord_announce on public.site;
create trigger discord_announce after insert or update on public.site for each row execute function public.discord_on_announce();

-- Message d'essai (bouton « Tester » du panel)
create or replace function public.discord_test() returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_owner() then raise exception 'réservé au propriétaire'; end if;
  perform public.discord_send(jsonb_build_object('content', '✅ EvilReborn ZCD est bien relié à ce salon.'));
end $$;
grant execute on function public.discord_test() to authenticated;

-- 9. Mises à jour en direct
do $$ begin
  begin alter publication supabase_realtime add table public.votes; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.codes; exception when duplicate_object then null; end;
end $$;
