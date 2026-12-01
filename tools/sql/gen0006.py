"""Собирает supabase/migrations/0006_rework.sql: часть функций берётся из 0003/0004/0005 и правится точечно,
карта войны кланов повторяет src/content/territory.ts (тест сверяет).
Запуск: python3 -I tools/sql/gen0006.py"""
import re

import os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'supabase', 'migrations') + '/'


def fn(src: str, name: str) -> str:
    m = re.search(r"create or replace function public\." + name + r"\(.*?\nend \$\$;\n", src, re.S)
    if not m:
        m = re.search(r"create or replace function public\." + name + r"\(.*?\n\$\$;\n", src, re.S)
    assert m, name
    return m.group(0)


c3 = open(ROOT + '0003_clans.sql').read()
c4 = open(ROOT + '0004_social.sql').read()
c5 = open(ROOT + '0005_stats_from_saves.sql').read()

state = fn(c3, 'clan_state')
old = "and exists (select 1 from clan_attempts a where a.clan_id = c.id and a.user_id = me and a.boss_level = k.level and a.damage > 0)"
assert old in state
state = state.replace(old, "and exists (select 1 from clan_attempts a where a.clan_id = c.id and a.user_id = me and _attempt_touched(a, k.level))")

claim = fn(c3, 'claim_clan_kill')
old = "or not exists (select 1 from clan_attempts where clan_id = m.clan_id and user_id = m.user_id and boss_level = p_level and damage > 0) then"
assert old in claim
claim = claim.replace(old, "or not exists (select 1 from clan_attempts a where a.clan_id = m.clan_id and a.user_id = m.user_id and _attempt_touched(a, p_level)) then")

clean = fn(c4, '_clean_unit')
old = "    'awakened', coalesce((e->>'awakened')::boolean, false),"
assert old in clean
clean = clean.replace(old, """    'awakened', coalesce((e->>'awakened')::boolean, false) or coalesce((e->>'awaken')::int, 0) > 0,
    'awaken', greatest(0, least(3, coalesce((e->>'awaken')::int, case when coalesce((e->>'awakened')::boolean, false) then 1 else 0 end))),
    'bond', greatest(0, least(5, coalesce((e->>'bond')::int, 0))),""")

submit = fn(c4, 'submit_stats')
assert '150000' in submit
submit = submit.replace('150000', '400000')
old = "begin\n  base := case when r.tower_day = d then r.tower_base else r.tower end;"
assert old in submit
submit = submit.replace(old, """begin
  -- Пока игрок не забрал подарок за обнуление, старый клиент не должен вернуть старый прогресс.
  if exists (select 1 from reset_gifts where user_id = auth.uid()) then return; end if;
  base := case when r.tower_day = d then r.tower_base else r.tower end;""")

fromsave = fn(c5, '_stats_from_save')
old = "           'awakened', coalesce(h->'awakened', 'false'::jsonb))) order by t.ord), '[]')"
assert old in fromsave
fromsave = fromsave.replace(old, """           'awakened', coalesce(h->'awakened', 'false'::jsonb),
           'awaken', coalesce(h->'awaken', '0'::jsonb),
           'bond', coalesce(h->'bond', '0'::jsonb))) order by t.ord), '[]')""")
fromsave = fromsave.replace('least(power, 150000)', 'least(power, 400000)')



# ———————————————————— карта войны (как в src/content/territory.ts) ————————————————————
import math
SECT = ['mist', 'lake', 'forge', 'dusk', 'glass', 'sky']
DIRS = [(1, 0), (1, -1), (0, -1), (-1, 0), (-1, 1), (0, 1)]
cells = []
for q in range(-3, 4):
    for r in range(-3, 4):
        d = (abs(q) + abs(r) + abs(q + r)) // 2
        if d <= 3:
            x, y = math.sqrt(3) * (q + r / 2), 1.5 * r
            region = 'roots'
            if d >= 2:
                ang = (math.atan2(y, x) + math.pi * 2 + math.pi / 6 + 0.01) % (math.pi * 2)
                region = SECT[int(ang // (math.pi / 3)) % 6]
            tier = 4 if d == 0 else 3 if d == 1 else 2 if d == 2 else 1
            cells.append(dict(q=q, r=r, region=region, tier=tier, ang=math.atan2(y, x)))
cells.sort(key=lambda c: (c['tier'], c['ang']))
used = {}
for c in cells:
    used[c['region']] = used.get(c['region'], 0) + 1
    c['id'] = 'heart' if c['tier'] == 4 else f"{c['region']}-{used[c['region']]}"
for c in cells:
    c['near'] = [o['id'] for dq, dr in DIRS for o in cells if o['q'] == c['q'] + dq and o['r'] == c['r'] + dr]
WAR_MAP = ',\n'.join("  ('%s', %d, array[%s]::text[])" % (c['id'], c['tier'], ', '.join("'%s'" % n for n in c['near'])) for c in cells)

out = f"""-- Каэлмор: 0006 — переработка игры (блоки 2–7). Выполните в Supabase → SQL Editor после 0001–0005.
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

{claim}
{state}
{clean}
{submit}
{fromsave}

-- ═════════════ 3) Война кланов за карту мира ═════════════
-- Правила — src/game/war.ts. 37 зон, ярусы 1–4; атаковать можно край карты, свои зоны (защита) и соседние
-- со своими. Урон боя с гарнизоном → очки (ограничены силой: сила × 60, не меньше 60 000; победа +25%).
-- Подсчёт дня ленивый: при первом обращении в новый день. Доход — раз в сутки каждому участнику.

create table if not exists public.war_map (zone text primary key, tier int not null, near text[] not null);
insert into public.war_map (zone, tier, near) values
{WAR_MAP}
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
    'owners', (select coalesce(jsonb_object_agg(w.zone, o.clan_id), '{{}}'::jsonb) from war_map w left join war_owners o on o.zone = w.zone),
    'clans', (select coalesce(jsonb_object_agg(cl.id, jsonb_build_object('id', cl.id, 'name', cl.name, 'tag', cl.tag,
      'color', cl.color, 'emblem', cl.emblem)), '{{}}'::jsonb) from cl),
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
"""
open(ROOT + '0006_rework.sql', 'w').write(out)
print('ok', len(out))
