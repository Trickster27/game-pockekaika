-- Каэлмор: 0006 — переработка игры (блоки 2–7). Выполните в Supabase → SQL Editor после 0001–0005.
-- Файл можно выполнять повторно.
--
-- 1) Честный счёт урона по Стражу Разлома: каждая попытка идёт против Стража с полным здоровьем,
--    засчитывается весь урон, а то, что больше остатка общего Стража, уходит в следующего
--    (не больше трёх Стражей за попытку). Награду за убийство получают все, чей урон пришёлся
--    на этот уровень, — в том числе перенесённый.
-- 3) Война кланов за карту мира (раздел 3 ниже).
-- 4) Обнуление прогресса всех игроков (раздел 4 в конце): аккаунты, ники, друзья и кланы остаются,
--    игровой прогресс начинается заново; каждому — письмо с извинением и подарком (выдаёт игра).
-- 2) Защитная команда арены знает ступени пробуждения (0–3) и узы героев; потолок силы выше,
--    потому что редкость и пробуждение теперь дают в разы больше.

-- Подарки за обнуление (раздел 4): пока строка есть, сервер не принимает сейв и статистику игрока.
create table if not exists public.reset_gifts (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  reset_id text not null
);
alter table public.reset_gifts enable row level security;

alter table public.clan_attempts add column if not exists from_level int;
alter table public.clan_attempts add column if not exists to_level int;

-- Попытка задела этот уровень Стража (с учётом переноса урона).
create or replace function public._attempt_touched(a public.clan_attempts, lvl int) returns boolean
language sql immutable as $$
  select coalesce(a.damage, 0) > 0 and lvl between coalesce(a.from_level, a.boss_level) and coalesce(a.to_level, a.boss_level);
$$;

create or replace function public.boss_finish(p_attempt bigint, p_damage bigint) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a clan_attempts; c clans; pw int; dmg bigint; rest bigint; kills int := 0; v_from int;
  killed boolean := false; in_clan boolean;
begin
  select * into a from clan_attempts where id = p_attempt and user_id = auth.uid() for update;
  if a.id is null then raise exception 'not_found'; end if;
  if a.damage is not null then raise exception 'already'; end if;
  if now() - a.started_at > interval '30 minutes' then
    update clan_attempts set damage = 0 where id = a.id;
    raise exception 'expired';
  end if;
  select power into pw from profiles where id = auth.uid();
  -- Урон попытки: не больше силы × 60 (не меньше 60 000) и не больше полного здоровья Стража её уровня.
  dmg := greatest(0, least(p_damage, greatest(60000, coalesce(pw, 0)::bigint * 60), _boss_hp(a.boss_level)));
  update clan_attempts set damage = dmg where id = a.id;
  select * into c from clans where id = a.clan_id for update;
  if c.id is null then
    return jsonb_build_object('damage', dmg, 'level', a.boss_level, 'killed', false, 'boss_level', 0, 'boss_hp', 0);
  end if;
  in_clan := exists (select 1 from clan_members where user_id = auth.uid() and clan_id = c.id);
  perform _week_bump(c.id, _clan_week(a.day), 1, 0, 0);
  perform _clan_add_xp(c.id, case when in_clan then auth.uid() else null end, 5);
  rest := dmg;
  v_from := c.boss_level;
  while rest > 0 and rest >= c.boss_hp and kills < 3 loop
    rest := rest - c.boss_hp;
    kills := kills + 1;
    killed := true;
    insert into clan_kills (clan_id, level, killer) values (c.id, c.boss_level, auth.uid()) on conflict do nothing;
    perform _clan_sys(c.id, jsonb_build_object('k', 'kill', 'a', jsonb_build_object('level', c.boss_level, 'name', _nick(auth.uid()))));
    c.boss_level := c.boss_level + 1;
    c.boss_hp := _boss_hp(c.boss_level);
    c.boss_kills := c.boss_kills + 1;
    perform _week_bump(c.id, _clan_week(a.day), 0, 0, 1);
    perform _clan_add_xp(c.id, null, 100);
  end loop;
  if rest > 0 then c.boss_hp := greatest(1, c.boss_hp - rest); end if;
  update clan_attempts set from_level = v_from,
    to_level = case when rest > 0 then c.boss_level else c.boss_level - 1 end where id = a.id;
  update clans set boss_hp = c.boss_hp, boss_level = c.boss_level, boss_kills = c.boss_kills where id = c.id;
  return jsonb_build_object('damage', dmg, 'level', a.boss_level, 'killed', killed, 'boss_level', c.boss_level, 'boss_hp', c.boss_hp);
end $$;

create or replace function public.claim_clan_kill(p_level int) returns void
language plpgsql security definer set search_path = public as $$
declare m clan_members := _my_member(); k text := 'kill:' || m.clan_id || ':' || p_level;
begin
  if not exists (select 1 from clan_kills where clan_id = m.clan_id and level = p_level)
    or not exists (select 1 from clan_attempts a where a.clan_id = m.clan_id and a.user_id = m.user_id and _attempt_touched(a, p_level)) then
    raise exception 'not_found';
  end if;
  insert into clan_claims (user_id, key) values (m.user_id, k);
exception when unique_violation then raise exception 'already';
end $$;

create or replace function public.clan_state() returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  m clan_members;
  c clans;
  d int := _clan_day();
  w int := _clan_week(_clan_day());
  wk clan_week;
  y jsonb;
begin
  select * into m from clan_members where user_id = me;
  if m.user_id is null then return null; end if;
  select * into c from clans where id = m.clan_id;
  select * into wk from clan_week where clan_id = c.id and week = w;

  with sums as (
    select user_id, sum(damage) dmg from clan_attempts
    where clan_id = c.id and day = d - 1 and damage > 0 group by user_id
  ), ranked as (
    select user_id, dmg, rank() over (order by dmg desc) r, count(*) over () n from sums
  )
  select jsonb_build_object('rank', r, 'damage', dmg, 'of', n) into y from ranked
  where user_id = me and not exists (select 1 from clan_claims where user_id = me and key = 'rank:' || (d - 1));

  return jsonb_build_object(
    'clan', _clan_json(c),
    'me', jsonb_build_object('role', m.role, 'joined_at', m.joined_at, 'today', (
      select jsonb_build_object('keys', coalesce(cd.keys, 0), 'checkin', coalesce(cd.checkin, false),
        'donations', coalesce(to_jsonb(cd.donations), '[]'::jsonb),
        'damage', (select coalesce(sum(damage), 0) from clan_attempts a where a.user_id = me and a.clan_id = c.id and a.day = d))
      from (select 1) x left join clan_daily cd on cd.user_id = me and cd.day = d)),
    'members', (select coalesce(jsonb_agg(jsonb_build_object(
        'profile', _profile_json(p), 'role', cm.role, 'joined_at', cm.joined_at, 'contribution', cm.contribution,
        'today', jsonb_build_object('keys', coalesce(cd.keys, 0), 'checkin', coalesce(cd.checkin, false),
          'donations', coalesce(to_jsonb(cd.donations), '[]'::jsonb),
          'damage', (select coalesce(sum(damage), 0) from clan_attempts a where a.user_id = cm.user_id and a.clan_id = c.id and a.day = d)))), '[]'::jsonb)
      from clan_members cm join profiles p on p.id = cm.user_id
      left join clan_daily cd on cd.user_id = cm.user_id and cd.day = d
      where cm.clan_id = c.id),
    'boss', jsonb_build_object('level', c.boss_level, 'hp', c.boss_hp, 'hp_max', _boss_hp(c.boss_level), 'kills', c.boss_kills, 'day', d),
    'requests', case when m.role = 'member' then '[]'::jsonb else (
      select coalesce(jsonb_agg(jsonb_build_object('profile', _profile_json(p), 'at', r.created_at)), '[]'::jsonb)
      from clan_requests r join profiles p on p.id = r.user_id where r.clan_id = c.id) end,
    'week', jsonb_build_object('week', w, 'attacks', coalesce(wk.attacks, 0), 'checkins', coalesce(wk.checkins, 0),
      'kills', coalesce(wk.kills, 0),
      'claimed', (select coalesce(jsonb_agg(split_part(key, ':', 4) || ':' || split_part(key, ':', 5)), '[]'::jsonb)
        from clan_claims where user_id = me and key like 'week:' || c.id || ':' || w || ':%')),
    'pending_kills', (select coalesce(jsonb_agg(k.level order by k.level), '[]'::jsonb) from clan_kills k
      where k.clan_id = c.id
        and exists (select 1 from clan_attempts a where a.clan_id = c.id and a.user_id = me and _attempt_touched(a, k.level))
        and not exists (select 1 from clan_claims cl where cl.user_id = me and cl.key = 'kill:' || c.id || ':' || k.level)),
    'yesterday', y
  );
end $$;

create or replace function public._clean_unit(e jsonb) returns jsonb language sql immutable as $$
  select jsonb_build_object(
    'defId', left(coalesce(e->>'defId', ''), 40),
    'level', greatest(1, least(60, coalesce((e->>'level')::int, 1))),
    'stars', greatest(1, least(6, coalesce((e->>'stars')::int, 1))),
    'awakened', coalesce((e->>'awakened')::boolean, false) or coalesce((e->>'awaken')::int, 0) > 0,
    'awaken', greatest(0, least(3, coalesce((e->>'awaken')::int, case when coalesce((e->>'awakened')::boolean, false) then 1 else 0 end))),
    'bond', greatest(0, least(5, coalesce((e->>'bond')::int, 0))),
    'bonus', coalesce((select jsonb_object_agg(k, least(greatest((v #>> '{}')::numeric, 0), 6000))
      from jsonb_each(case when jsonb_typeof(e->'bonus') = 'object' then e->'bonus' else '{}' end) as b(k, v)
      where jsonb_typeof(v) = 'number'), '{}'),
    'bonusPct', coalesce((select jsonb_object_agg(k, least(greatest((v #>> '{}')::numeric, 0), 1.5))
      from jsonb_each(case when jsonb_typeof(e->'bonusPct') = 'object' then e->'bonusPct' else '{}' end) as b(k, v)
      where jsonb_typeof(v) = 'number'), '{}'));
$$;

-- Прогресс игрока. Сервер проверяет правдоподобие: сила не выше 150 000,
-- башня растёт не больше чем на 30 этажей за сутки, команда — до 5 бойцов с допустимыми уровнями.
create or replace function public.submit_stats(p_power int, p_level int, p_tower int, p_collection int, p_team jsonb, p_team_power int)
returns void language plpgsql security definer set search_path = public as $$
declare r player_stats := _stats_row(auth.uid()); d int := floor(extract(epoch from now()) / 86400)::int; base int; pw int;
begin
  base := case when r.tower_day = d then r.tower_base else r.tower end;
  pw := greatest(0, least(p_power, 150000));
  update player_stats set
    power = pw,
    level = greatest(1, least(200, p_level)),
    tower = greatest(r.tower, least(p_tower, base + 30)),
    tower_base = base,
    tower_day = d,
    collection = greatest(0, least(p_collection, 200)),
    team = (select coalesce(jsonb_agg(_clean_unit(e)), '[]') from (
      select e from jsonb_array_elements(case when jsonb_typeof(p_team) = 'array' then p_team else '[]' end) e limit 5) t),
    team_power = greatest(0, least(p_team_power, pw)),
    updated_at = now()
  where user_id = auth.uid();
end $$;

create or replace function public.submit_stats(p_power int, p_level int, p_tower int, p_collection int, p_team jsonb, p_team_power int)
returns void language plpgsql security definer set search_path = public as $$
declare r player_stats := _stats_row(auth.uid()); d int := floor(extract(epoch from now()) / 86400)::int; base int; pw int;
begin
  -- Пока игрок не забрал подарок за обнуление, старый клиент не должен вернуть старый прогресс.
  if exists (select 1 from reset_gifts where user_id = auth.uid()) then return; end if;
  base := case when r.tower_day = d then r.tower_base else r.tower end;
  pw := greatest(0, least(p_power, 400000));
  update player_stats set
    power = pw,
    level = greatest(1, least(200, p_level)),
    tower = greatest(r.tower, least(p_tower, base + 30)),
    tower_base = base,
    tower_day = d,
    collection = greatest(0, least(p_collection, 200)),
    team = (select coalesce(jsonb_agg(_clean_unit(e)), '[]') from (
      select e from jsonb_array_elements(case when jsonb_typeof(p_team) = 'array' then p_team else '[]' end) e limit 5) t),
    team_power = greatest(0, least(p_team_power, pw)),
    updated_at = now()
  where user_id = auth.uid();
end $$;

create or replace function public._stats_from_save(p_user uuid, p_force boolean default false)
returns void language plpgsql security definer set search_path = public as $$
declare
  d jsonb;
  st player_stats;
  v_team jsonb;
  v_collection int;
  v_tower int;
  v_level int;
  v_power int;
begin
  select data into d from saves where user_id = p_user;
  if d is null or not exists (select 1 from profiles where id = p_user) then return; end if;
  select * into st from player_stats where user_id = p_user;
  -- Игра недавно прислала статистику сама — её данные точнее (учитывают снаряжение).
  if not p_force and st.user_id is not null and jsonb_array_length(st.team) > 0
     and st.updated_at > now() - interval '10 minutes' then
    return;
  end if;

  -- Боевая команда: uid из save.team → герои из save.heroes (порядок команды сохраняется).
  select coalesce(jsonb_agg(_clean_unit(jsonb_build_object(
           'defId', h->>'heroId',
           'level', h->'level',
           'stars', h->'stars',
           'awakened', coalesce(h->'awakened', 'false'::jsonb),
           'awaken', coalesce(h->'awaken', '0'::jsonb),
           'bond', coalesce(h->'bond', '0'::jsonb))) order by t.ord), '[]')
    into v_team
    from jsonb_array_elements_text(case when jsonb_typeof(d->'team') = 'array' then d->'team' else '[]' end)
         with ordinality as t(uid, ord)
    join lateral (
      select h from jsonb_array_elements(case when jsonb_typeof(d->'heroes') = 'array' then d->'heroes' else '[]' end) h
      where h->>'uid' = t.uid limit 1) hh on true
   where t.ord <= 5;

  select count(distinct h->>'heroId')::int into v_collection
    from jsonb_array_elements(case when jsonb_typeof(d->'heroes') = 'array' then d->'heroes' else '[]' end) h;
  v_tower := greatest(0, least(coalesce((d->'tower'->>'floor')::numeric, 0), 10000))::int;
  v_level := greatest(1, least(coalesce((d->'player'->>'level')::numeric, 1), 200))::int;
  select greatest(0, least(power, 400000)) into v_power from profiles where id = p_user;

  insert into player_stats (user_id, power, level, tower, collection, team, team_power, updated_at)
  values (p_user, coalesce(v_power, 0), v_level, v_tower, least(v_collection, 200), v_team, coalesce(v_power, 0),
          now() - interval '10 minutes')
  on conflict (user_id) do update set
    level = greatest(player_stats.level, excluded.level),
    tower = greatest(player_stats.tower, excluded.tower),
    collection = greatest(player_stats.collection, excluded.collection),
    power = case when player_stats.power > 0 then player_stats.power else excluded.power end,
    team = case when jsonb_array_length(excluded.team) > 0 then excluded.team else player_stats.team end,
    team_power = case when player_stats.team_power > 0 then player_stats.team_power else excluded.team_power end,
    -- Метка «собрано сервером»: следующее сохранение снова обновит данные, пока игра молчит.
    updated_at = least(player_stats.updated_at, now() - interval '10 minutes');
end $$;


-- ═════════════ 3) Война кланов за карту мира ═════════════
-- Правила — src/game/war.ts. 37 зон, ярусы 1–4; атаковать можно край карты, свои зоны (защита) и соседние
-- со своими. Урон боя с гарнизоном → очки (ограничены силой: сила × 60, не меньше 60 000; победа +25%).
-- Подсчёт дня ленивый: при первом обращении в новый день. Доход — раз в сутки каждому участнику.

create table if not exists public.war_map (zone text primary key, tier int not null, near text[] not null);
insert into public.war_map (zone, tier, near) values
  ('dusk-1', 1, array['glass-4', 'glass-1', 'dusk-3', 'dusk-5']::text[]),
  ('glass-1', 1, array['glass-5', 'glass-2', 'dusk-1', 'glass-4']::text[]),
  ('glass-2', 1, array['glass-3', 'glass-1', 'glass-5']::text[]),
  ('glass-3', 1, array['sky-1', 'glass-2', 'glass-5', 'sky-4']::text[]),
  ('sky-1', 1, array['sky-2', 'glass-3', 'sky-4', 'sky-5']::text[]),
  ('sky-2', 1, array['sky-1', 'sky-5', 'sky-3']::text[]),
  ('sky-3', 1, array['sky-2', 'sky-5', 'mist-4', 'mist-1']::text[]),
  ('mist-1', 1, array['sky-3', 'mist-4', 'mist-5', 'mist-2']::text[]),
  ('mist-2', 1, array['mist-1', 'mist-5', 'mist-3']::text[]),
  ('mist-3', 1, array['mist-2', 'mist-5', 'lake-4', 'lake-1']::text[]),
  ('lake-1', 1, array['mist-3', 'lake-4', 'lake-5', 'lake-2']::text[]),
  ('lake-2', 1, array['lake-1', 'lake-5', 'lake-3']::text[]),
  ('lake-3', 1, array['lake-2', 'lake-5', 'forge-4', 'forge-1']::text[]),
  ('forge-1', 1, array['lake-3', 'forge-4', 'forge-5', 'forge-2']::text[]),
  ('forge-2', 1, array['forge-1', 'forge-5', 'forge-3']::text[]),
  ('forge-3', 1, array['forge-5', 'dusk-4', 'dusk-2', 'forge-2']::text[]),
  ('dusk-2', 1, array['dusk-4', 'dusk-5', 'dusk-3', 'forge-3']::text[]),
  ('dusk-3', 1, array['dusk-5', 'dusk-1', 'dusk-2']::text[]),
  ('glass-4', 2, array['roots-1', 'glass-5', 'glass-1', 'dusk-1', 'dusk-5', 'roots-6']::text[]),
  ('glass-5', 2, array['sky-4', 'glass-3', 'glass-2', 'glass-1', 'glass-4', 'roots-1']::text[]),
  ('sky-4', 2, array['sky-5', 'sky-1', 'glass-3', 'glass-5', 'roots-1', 'roots-2']::text[]),
  ('sky-5', 2, array['sky-3', 'sky-2', 'sky-1', 'sky-4', 'roots-2', 'mist-4']::text[]),
  ('mist-4', 2, array['mist-1', 'sky-3', 'sky-5', 'roots-2', 'roots-3', 'mist-5']::text[]),
  ('mist-5', 2, array['mist-2', 'mist-1', 'mist-4', 'roots-3', 'lake-4', 'mist-3']::text[]),
  ('lake-4', 2, array['mist-3', 'mist-5', 'roots-3', 'roots-4', 'lake-5', 'lake-1']::text[]),
  ('lake-5', 2, array['lake-1', 'lake-4', 'roots-4', 'forge-4', 'lake-3', 'lake-2']::text[]),
  ('forge-4', 2, array['lake-5', 'roots-4', 'roots-5', 'forge-5', 'forge-1', 'lake-3']::text[]),
  ('forge-5', 2, array['forge-4', 'roots-5', 'dusk-4', 'forge-3', 'forge-2', 'forge-1']::text[]),
  ('dusk-4', 2, array['roots-5', 'roots-6', 'dusk-5', 'dusk-2', 'forge-3', 'forge-5']::text[]),
  ('dusk-5', 2, array['roots-6', 'glass-4', 'dusk-1', 'dusk-3', 'dusk-2', 'dusk-4']::text[]),
  ('roots-1', 3, array['roots-2', 'sky-4', 'glass-5', 'glass-4', 'roots-6', 'heart']::text[]),
  ('roots-2', 3, array['mist-4', 'sky-5', 'sky-4', 'roots-1', 'heart', 'roots-3']::text[]),
  ('roots-3', 3, array['mist-5', 'mist-4', 'roots-2', 'heart', 'roots-4', 'lake-4']::text[]),
  ('roots-4', 3, array['lake-4', 'roots-3', 'heart', 'roots-5', 'forge-4', 'lake-5']::text[]),
  ('roots-5', 3, array['roots-4', 'heart', 'roots-6', 'dusk-4', 'forge-5', 'forge-4']::text[]),
  ('roots-6', 3, array['heart', 'roots-1', 'glass-4', 'dusk-5', 'dusk-4', 'roots-5']::text[]),
  ('heart', 4, array['roots-3', 'roots-2', 'roots-1', 'roots-6', 'roots-5', 'roots-4']::text[])
on conflict (zone) do update set tier = excluded.tier, near = excluded.near;

create table if not exists public.war_owners (
  zone text primary key references public.war_map (zone) on delete cascade,
  clan_id uuid references public.clans (id) on delete set null
);
create table if not exists public.war_points (
  day int not null, zone text not null, clan_id uuid not null references public.clans (id) on delete cascade,
  atk bigint not null default 0, def bigint not null default 0,
  primary key (day, zone, clan_id)
);
create table if not exists public.war_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  clan_id uuid not null references public.clans (id) on delete cascade,
  day int not null, zone text not null, seed bigint not null,
  started_at timestamptz not null default now(), done boolean not null default false
);
create table if not exists public.war_used (user_id uuid not null, day int not null, used int not null default 0, primary key (user_id, day));
create table if not exists public.war_meta (id int primary key default 1, resolved int not null);
alter table public.war_map enable row level security;
alter table public.war_owners enable row level security;
alter table public.war_points enable row level security;
alter table public.war_attempts enable row level security;
alter table public.war_used enable row level security;
alter table public.war_meta enable row level security;
revoke all on public.war_map, public.war_owners, public.war_points, public.war_attempts, public.war_used, public.war_meta from anon, authenticated;

create or replace function public._war_garrison(t int) returns bigint language sql immutable as $$
  select case t when 1 then 30000 when 2 then 90000 when 3 then 220000 else 500000 end::bigint;
$$;

-- Подвести все дни до вчерашнего включительно.
create or replace function public._war_resolve() returns void
language plpgsql security definer set search_path = public as $$
declare today int := _clan_day(); r int; z record; v_owner uuid; v_def bigint; b record;
begin
  insert into war_meta (id, resolved) values (1, today - 1) on conflict do nothing;
  select resolved into r from war_meta where id = 1 for update;
  while r < today - 1 loop
    r := r + 1;
    for z in select * from war_map loop
      select clan_id into v_owner from war_owners where zone = z.zone;
      select _war_garrison(z.tier) + coalesce(sum(def), 0) into v_def from war_points
        where day = r and zone = z.zone and clan_id = v_owner;
      select clan_id, atk into b from war_points
        where day = r and zone = z.zone and clan_id is distinct from v_owner and atk > 0
        order by atk desc, clan_id limit 1;
      if b.clan_id is not null and b.atk > v_def then
        insert into war_owners (zone, clan_id) values (z.zone, b.clan_id)
          on conflict (zone) do update set clan_id = excluded.clan_id;
      end if;
    end loop;
    update war_meta set resolved = r where id = 1;
  end loop;
  delete from war_points where day < today - 2;
end $$;

create or replace function public._war_can(p_zone text, p_clan uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from war_map m where m.zone = p_zone and (
    m.tier = 1
    or exists (select 1 from war_owners o where o.zone = p_zone and o.clan_id = p_clan)
    or exists (select 1 from war_owners o where o.zone = any (m.near) and o.clan_id = p_clan)));
$$;

create or replace function public.war_state() returns jsonb
language plpgsql security definer set search_path = public as $$
declare m clan_members := _my_member(); d int := _clan_day(); res jsonb;
begin
  perform _war_resolve();
  -- По каждой зоне: строка моего клана и строка самого сильного соперника.
  with pts as (
    select zone, clan_id, atk, def,
      row_number() over (partition by zone, (clan_id = m.clan_id) order by atk + def desc, clan_id) rn
    from war_points where day = d
  ), shown as (
    select * from pts where rn = 1
  ), cl as (
    select distinct c.* from clans c
    where c.id = m.clan_id or c.id in (select clan_id from war_owners) or c.id in (select clan_id from shown)
  )
  select jsonb_build_object(
    'day', d,
    'owners', (select coalesce(jsonb_object_agg(w.zone, o.clan_id), '{}'::jsonb) from war_map w left join war_owners o on o.zone = w.zone),
    'clans', (select coalesce(jsonb_object_agg(cl.id, jsonb_build_object('id', cl.id, 'name', cl.name, 'tag', cl.tag,
      'color', cl.color, 'emblem', cl.emblem)), '{}'::jsonb) from cl),
    'today', (select coalesce(jsonb_agg(jsonb_build_object('zone', zone, 'clan', clan_id, 'atk', atk, 'def', def)), '[]'::jsonb) from shown),
    'attacks_left', greatest(0, 2 - coalesce((select used from war_used where user_id = m.user_id and day = d), 0)),
    'income_claimed', exists (select 1 from clan_claims where user_id = m.user_id and key = 'war:' || d),
    'my_clan', m.clan_id) into res;
  return res;
end $$;

create or replace function public.war_begin(p_zone text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare m clan_members := _my_member(); d int := _clan_day(); n int; s bigint; att_id bigint;
begin
  perform _war_resolve();
  if not exists (select 1 from war_map where zone = p_zone) then raise exception 'not_found'; end if;
  select coalesce(used, 0) into n from war_used where user_id = m.user_id and day = d;
  if coalesce(n, 0) >= 2 then raise exception 'no_keys'; end if;
  if not _war_can(p_zone, m.clan_id) then raise exception 'invalid'; end if;
  insert into war_used (user_id, day, used) values (m.user_id, d, 1)
    on conflict (user_id, day) do update set used = war_used.used + 1;
  s := floor(random() * 2147483647)::bigint;
  insert into war_attempts (user_id, clan_id, day, zone, seed) values (m.user_id, m.clan_id, d, p_zone, s) returning id into att_id;
  return jsonb_build_object('attempt_id', att_id, 'seed', s, 'zone', p_zone, 'day', d);
end $$;

create or replace function public.war_finish(p_attempt bigint, p_damage bigint, p_win boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a war_attempts; pw int; pts bigint; k text; v_owner uuid;
begin
  select * into a from war_attempts where id = p_attempt and user_id = auth.uid() for update;
  if a.id is null then raise exception 'not_found'; end if;
  if a.done then raise exception 'already'; end if;
  update war_attempts set done = true where id = a.id;
  if now() - a.started_at > interval '30 minutes' or a.day <> _clan_day() then raise exception 'expired'; end if;
  select power into pw from profiles where id = auth.uid();
  pts := floor(least(greatest(p_damage, 0), greatest(60000, coalesce(pw, 0)::bigint * 60)) * case when p_win then 1.25 else 1 end);
  select clan_id into v_owner from war_owners where zone = a.zone;
  k := case when v_owner = a.clan_id then 'def' else 'atk' end;
  insert into war_points (day, zone, clan_id, atk, def)
    values (a.day, a.zone, a.clan_id, case when k = 'atk' then pts else 0 end, case when k = 'def' then pts else 0 end)
    on conflict (day, zone, clan_id) do update set atk = war_points.atk + excluded.atk, def = war_points.def + excluded.def;
  return jsonb_build_object('points', pts, 'kind', k);
end $$;

create or replace function public.claim_war_income() returns jsonb
language plpgsql security definer set search_path = public as $$
declare m clan_members := _my_member(); d int := _clan_day(); g bigint := 0; c bigint := 0; e bigint := 0; s bigint := 0; z record; n int := 0;
begin
  perform _war_resolve();
  if not exists (select 1 from war_owners where clan_id = m.clan_id) then return null; end if;
  begin
    insert into clan_claims (user_id, key) values (m.user_id, 'war:' || d);
  exception when unique_violation then return null;
  end;
  for z in select w.tier from war_owners o join war_map w on w.zone = o.zone where o.clan_id = m.clan_id order by w.tier desc limit 10 loop
    g := g + case z.tier when 1 then 3000 when 2 then 6000 when 3 then 10000 else 20000 end;
    c := c + case z.tier when 1 then 10 when 2 then 20 when 3 then 35 else 60 end;
    e := e + case z.tier when 1 then 0 when 2 then 10 when 3 then 25 else 50 end;
    s := s + case z.tier when 4 then 1 else 0 end;
  end loop;
  return jsonb_build_object('gold', g, 'coins', c, 'materials',
    jsonb_strip_nulls(jsonb_build_object('soulEssence', nullif(e, 0), 'awakenSigil', nullif(s, 0))));
end $$;

-- Права: внутренние функции закрыты, наружу — только RPC.
revoke execute on function public._attempt_touched(public.clan_attempts, int), public._war_garrison(int),
  public._war_resolve(), public._war_can(text, uuid) from public, anon, authenticated;
revoke execute on function public.war_state(), public.war_begin(text), public.war_finish(bigint, bigint, boolean),
  public.claim_war_income() from public, anon;
grant execute on function public.war_state(), public.war_begin(text), public.war_finish(bigint, bigint, boolean),
  public.claim_war_income() to authenticated;

-- ———————————————————— 4. Обнуление прогресса ————————————————————
-- Выполняется один раз (метка в game_resets): повторный запуск файла ничего не обнулит.
-- Аккаунты, ники, коды друзей, друзья, переписка, кланы и состав кланов остаются.
-- Сейвы, статистика, арена, прогресс кланов (уровень, Страж, недели, награды) и карта войны — с нуля.

create table if not exists public.game_resets (id text primary key, at timestamptz not null default now());
alter table public.game_resets enable row level security;

do $$
begin
  if exists (select 1 from game_resets where id = '2026-12') then return; end if;
  insert into game_resets (id) values ('2026-12');
  -- Сначала профили: после выдачи подарков защита профиля не даст их менять.
  update profiles set level = 1, power = 0, arena_rating = 1000;
  insert into reset_gifts (user_id, reset_id) select id, '2026-12' from profiles on conflict (user_id) do update set reset_id = excluded.reset_id;
  delete from saves;
  delete from player_stats;
  delete from pvp_battles;
  delete from clan_attempts;
  delete from clan_kills;
  delete from clan_week;
  delete from clan_claims;
  delete from clan_daily;
  delete from clan_requests;
  update clan_members set contribution = 0;
  update clans set xp = 0, boss_level = 1, boss_hp = _boss_hp(1), boss_kills = 0;
  delete from war_points;
  delete from war_attempts;
  delete from war_used;
  delete from war_owners;
  delete from war_meta;
end $$;

-- Забрать подарок: вернёт id обнуления один раз. Игра после этого начинает с чистого сейва и кладёт письмо.
create or replace function public.claim_reset_gift() returns text
language plpgsql security definer set search_path = public as $$
declare r text;
begin
  delete from reset_gifts where user_id = auth.uid() returning reset_id into r;
  return r;
end $$;

-- Сейв старой версии игры (до переработки) или до получения подарка не принимается.
create or replace function public._saves_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.version < 20 then raise exception 'outdated' using errcode = 'P0001'; end if;
  if exists (select 1 from reset_gifts where user_id = new.user_id) then
    raise exception 'reset_pending' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists saves_guard on public.saves;
create trigger saves_guard before insert or update on public.saves
  for each row execute function public._saves_guard();

-- Профиль: до получения подарка уровень, сила и рейтинг не меняются (старый клиент не вернёт старые цифры).
create or replace function public._profiles_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from reset_gifts where user_id = new.id) then
    new.level := old.level;
    new.power := old.power;
    new.arena_rating := old.arena_rating;
  end if;
  return new;
end $$;
drop trigger if exists profiles_guard on public.profiles;
create trigger profiles_guard before update on public.profiles
  for each row execute function public._profiles_guard();

revoke execute on function public._saves_guard(), public._profiles_guard() from public, anon, authenticated;
revoke execute on function public.claim_reset_gift() from public, anon;
grant execute on function public.claim_reset_gift() to authenticated;
