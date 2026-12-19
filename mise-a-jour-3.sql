-- EvilReborn ZCD : mise à jour 3
-- Builds liés au compte, commentaires, compteur de visites, signalements uniques et anti-spam.
-- À lancer une fois dans Supabase > SQL Editor (après mise-a-jour-2.sql).

-- 1. « Mes builds » enregistrés dans le compte (chacun ne voit que les siens)
create table if not exists public.my_builds (
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  id text not null check (char_length(id) <= 40),
  name text check (char_length(name) <= 40),
  data jsonb not null,
  t timestamptz not null default now(),
  primary key (user_id, id)
);
alter table public.my_builds enable row level security;
drop policy if exists "mes builds: lecture" on public.my_builds;
create policy "mes builds: lecture" on public.my_builds for select using (user_id = auth.uid());
drop policy if exists "mes builds: ajout" on public.my_builds;
create policy "mes builds: ajout" on public.my_builds for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "mes builds: modif" on public.my_builds;
create policy "mes builds: modif" on public.my_builds for update using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "mes builds: suppression" on public.my_builds;
create policy "mes builds: suppression" on public.my_builds for delete using (user_id = auth.uid());
grant select, insert, update, delete on public.my_builds to authenticated;

-- Au plus 30 builds par compte
create or replace function public.limit_my_builds() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from my_builds where user_id = new.user_id) >= 30 then
    raise exception 'rate_limit: 30 builds au maximum';
  end if;
  return new;
end $$;
drop trigger if exists limit_my_builds on public.my_builds;
create trigger limit_my_builds before insert on public.my_builds for each row execute function public.limit_my_builds();

-- 2. Commentaires sur les builds publiés
create table if not exists public.comments (
  id bigint generated always as identity primary key,
  build_id text not null references public.builds(id) on delete cascade,
  user_id uuid default auth.uid() references public.profiles(id) on delete set null,
  text text not null check (char_length(text) between 1 and 500),
  t timestamptz not null default now()
);
alter table public.comments enable row level security;
drop policy if exists "commentaires: lecture" on public.comments;
create policy "commentaires: lecture" on public.comments for select using (true);
drop policy if exists "commentaires: écrire" on public.comments;
create policy "commentaires: écrire" on public.comments for insert to authenticated
  with check (user_id = auth.uid() and not public.is_banned());
drop policy if exists "commentaires: supprimer" on public.comments;
create policy "commentaires: supprimer" on public.comments for delete
  using (user_id = auth.uid() or public.has_perm('builds_delete'));
grant select on public.comments to anon, authenticated;
grant insert, delete on public.comments to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- 3. Signalements : un seul par joueur connecté et par build
create table if not exists public.build_reports (
  build_id text references public.builds(id) on delete cascade,
  user_id uuid default auth.uid() references public.profiles(id) on delete cascade,
  t timestamptz not null default now(),
  primary key (build_id, user_id)
);
alter table public.build_reports enable row level security;
create or replace function public.report_build(bid text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or public.is_banned() then return; end if;
  insert into build_reports (build_id, user_id) values (bid, auth.uid()) on conflict do nothing;
  if found then update builds set reports = reports + 1 where id = bid; end if;
end $$;
revoke execute on function public.report_build(text) from anon;
grant execute on function public.report_build(text) to authenticated;

-- 4. Anti-spam : limites de publications, commentaires et avis
create or replace function public.limit_builds() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from builds where user_id = auth.uid() and created_at > now() - interval '10 minutes') >= 5
     or (select count(*) from builds where user_id = auth.uid() and created_at > now() - interval '1 day') >= 30 then
    raise exception 'rate_limit: trop de publications';
  end if;
  return new;
end $$;
drop trigger if exists limit_builds on public.builds;
create trigger limit_builds before insert on public.builds for each row execute function public.limit_builds();

create or replace function public.limit_comments() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from comments where user_id = auth.uid() and t > now() - interval '1 minute') >= 5
     or (select count(*) from comments where user_id = auth.uid() and t > now() - interval '1 day') >= 60 then
    raise exception 'rate_limit: trop de commentaires';
  end if;
  return new;
end $$;
drop trigger if exists limit_comments on public.comments;
create trigger limit_comments before insert on public.comments for each row execute function public.limit_comments();

create or replace function public.limit_feedback() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from feedback where user_id = auth.uid() and t > now() - interval '10 minutes') >= 3
     or (select count(*) from feedback where user_id = auth.uid() and t > now() - interval '1 day') >= 15 then
    raise exception 'rate_limit: trop d''avis';
  end if;
  return new;
end $$;
drop trigger if exists limit_feedback on public.feedback;
create trigger limit_feedback before insert on public.feedback for each row execute function public.limit_feedback();

-- 5. Compteur de visites (un visiteur anonyme compté une fois par jour)
create table if not exists public.visits (
  day date not null default current_date,
  vid text not null check (char_length(vid) between 8 and 40),
  primary key (day, vid)
);
alter table public.visits enable row level security;
create or replace function public.track_visit(v text) returns void
language sql security definer set search_path = public as $$
  insert into visits (day, vid) values (current_date, left(v, 40)) on conflict do nothing
$$;
grant execute on function public.track_visit(text) to anon, authenticated;

create or replace function public.visits_by_day(days int default 14) returns table (day date, n bigint)
language sql stable security definer set search_path = public as $$
  select d::date, (select count(*) from visits v where v.day = d::date)
  from generate_series(current_date - (least(days, 60) - 1), current_date, interval '1 day') d
  where public.is_admin()
  order by 1
$$;
grant execute on function public.visits_by_day(int) to authenticated;

-- Statistiques : ajout des visites et des commentaires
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
    'codes',        (select count(*) from codes where not expired),
    'comments',     (select count(*) from comments),
    'visits_today', (select count(*) from visits where day = current_date),
    'visits_week',  (select count(distinct vid) from visits where day > current_date - 7),
    'visits_total', (select count(distinct vid) from visits)
  ) end
$$;

-- 6. Mises à jour en direct des commentaires
do $$ begin
  begin alter publication supabase_realtime add table public.comments; exception when duplicate_object then null; end;
end $$;
