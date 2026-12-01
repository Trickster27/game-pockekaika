-- Каэлмор: 0006 — переработка игры (блоки 2–7). Выполните в Supabase → SQL Editor после 0001–0005.
-- Файл можно выполнять повторно.
--
-- 1) Честный счёт урона по Стражу Разлома: каждая попытка идёт против Стража с полным здоровьем,
--    засчитывается весь урон, а то, что больше остатка общего Стража, уходит в следующего
--    (не больше трёх Стражей за попытку). Награду за убийство получают все, чей урон пришёлся
--    на этот уровень, — в том числе перенесённый.
-- 2) Защитная команда арены знает ступени пробуждения (0–3) и узы героев; потолок силы выше,
--    потому что редкость и пробуждение теперь дают в разы больше.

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

