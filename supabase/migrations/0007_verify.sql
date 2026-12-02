-- Каэлмор: 0007 — проверка боёв на сервере и пометки подозрительных сейвов.
-- Выполните в Supabase → SQL Editor после 0006. Файл можно выполнять повторно.
--
-- 1) Бои, которые засчитывает сервер (Страж Разлома, война за зоны, PvP-арена), теперь можно проверять:
--    Edge Function verify-battle переигрывает бой по записанным ходам и сама вызывает *_srv-функции.
--    Пока проверка выключена (game_config.verify_battles = false), всё работает как раньше.
--    Включить после развёртывания функции:
--      update public.game_config set value = 'true' where key = 'verify_battles';
-- 2) Сейв, который меняется неправдоподобно быстро (уровни, призывы, башня, осколки, звёзды), помечается
--    в save_flags. Игроки с 3+ пометками за неделю не попадают в таблицы лидеров.
--    Посмотреть: select * from public.save_flags order by at desc limit 100;

create table if not exists public.game_config (key text primary key, value jsonb not null);
alter table public.game_config enable row level security;
insert into public.game_config (key, value) values ('verify_battles', 'false') on conflict (key) do nothing;

create or replace function public._verify_on() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select value = 'true'::jsonb from game_config where key = 'verify_battles'), false);
$$;

-- ———————————————————— 1. Завершение боёв ————————————————————

create or replace function public._boss_finish(p_user uuid, p_attempt bigint, p_damage bigint) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a clan_attempts; c clans; pw int; dmg bigint; rest bigint; kills int := 0; v_from int;
  killed boolean := false; in_clan boolean;
begin
  select * into a from clan_attempts where id = p_attempt and user_id = p_user for update;
  if a.id is null then raise exception 'not_found'; end if;
  if a.damage is not null then raise exception 'already'; end if;
  if now() - a.started_at > interval '30 minutes' then
    update clan_attempts set damage = 0 where id = a.id;
    raise exception 'expired';
  end if;
  select power into pw from profiles where id = p_user;
  -- Урон попытки: не больше силы × 60 (не меньше 60 000) и не больше полного здоровья Стража её уровня.
  dmg := greatest(0, least(p_damage, greatest(60000, coalesce(pw, 0)::bigint * 60), _boss_hp(a.boss_level)));
  update clan_attempts set damage = dmg where id = a.id;
  select * into c from clans where id = a.clan_id for update;
  if c.id is null then
    return jsonb_build_object('damage', dmg, 'level', a.boss_level, 'killed', false, 'boss_level', 0, 'boss_hp', 0);
  end if;
  in_clan := exists (select 1 from clan_members where user_id = p_user and clan_id = c.id);
  perform _week_bump(c.id, _clan_week(a.day), 1, 0, 0);
  perform _clan_add_xp(c.id, case when in_clan then p_user else null end, 5);
  rest := dmg;
  v_from := c.boss_level;
  while rest > 0 and rest >= c.boss_hp and kills < 3 loop
    rest := rest - c.boss_hp;
    kills := kills + 1;
    killed := true;
    insert into clan_kills (clan_id, level, killer) values (c.id, c.boss_level, p_user) on conflict do nothing;
    perform _clan_sys(c.id, jsonb_build_object('k', 'kill', 'a', jsonb_build_object('level', c.boss_level, 'name', _nick(p_user))));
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

create or replace function public._war_finish(p_user uuid, p_attempt bigint, p_damage bigint, p_win boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a war_attempts; pw int; pts bigint; k text; v_owner uuid;
begin
  select * into a from war_attempts where id = p_attempt and user_id = p_user for update;
  if a.id is null then raise exception 'not_found'; end if;
  if a.done then raise exception 'already'; end if;
  update war_attempts set done = true where id = a.id;
  if now() - a.started_at > interval '30 minutes' or a.day <> _clan_day() then raise exception 'expired'; end if;
  select power into pw from profiles where id = p_user;
  pts := floor(least(greatest(p_damage, 0), greatest(60000, coalesce(pw, 0)::bigint * 60)) * case when p_win then 1.25 else 1 end);
  select clan_id into v_owner from war_owners where zone = a.zone;
  k := case when v_owner = a.clan_id then 'def' else 'atk' end;
  insert into war_points (day, zone, clan_id, atk, def)
    values (a.day, a.zone, a.clan_id, case when k = 'atk' then pts else 0 end, case when k = 'def' then pts else 0 end)
    on conflict (day, zone, clan_id) do update set atk = war_points.atk + excluded.atk, def = war_points.def + excluded.def;
  return jsonb_build_object('points', pts, 'kind', k);
end $$;

create or replace function public._pvp_finish(p_user uuid, p_battle bigint, p_won boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me uuid := p_user; b pvp_battles; a player_stats; d player_stats; v_won boolean := p_won; da int; dd int;
begin
  select * into b from pvp_battles where id = p_battle and attacker = me for update;
  if b.id is null then raise exception 'not_found'; end if;
  if b.won is not null then raise exception 'already'; end if;
  if now() - b.started_at > interval '15 minutes' then v_won := false; end if;
  select * into a from player_stats where user_id = b.attacker for update;
  select * into d from player_stats where user_id = b.defender for update;
  da := _elo(a.pvp_rating, d.pvp_rating, v_won);
  dd := _jsround(_elo(d.pvp_rating, a.pvp_rating, not v_won) * 0.6);
  update pvp_battles set won = v_won, delta_att = da, delta_def = dd where id = b.id;
  update player_stats set pvp_rating = greatest(0, pvp_rating + da) where user_id = b.attacker;
  update player_stats set pvp_rating = greatest(0, pvp_rating + dd) where user_id = b.defender;
  update pvp_battles set revenge_taken = true where id = (
    select id from pvp_battles where attacker = b.defender and defender = me and won = true and not revenge_taken
    order by started_at desc limit 1);
  return jsonb_build_object('delta', da, 'rating', greatest(0, a.pvp_rating + da));
end $$;

-- Для игры: пока проверка выключена — как раньше; включена — только через verify-battle.
create or replace function public.boss_finish(p_attempt bigint, p_damage bigint) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if _verify_on() then raise exception 'verify_required'; end if;
  return _boss_finish(auth.uid(), p_attempt, p_damage);
end $$;
create or replace function public.war_finish(p_attempt bigint, p_damage bigint, p_win boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if _verify_on() then raise exception 'verify_required'; end if;
  return _war_finish(auth.uid(), p_attempt, p_damage, p_win);
end $$;
create or replace function public.pvp_finish(p_battle bigint, p_won boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if _verify_on() then raise exception 'verify_required'; end if;
  return _pvp_finish(auth.uid(), p_battle, p_won);
end $$;

-- Для Edge Function verify-battle (ключ service_role есть только у неё на сервере Supabase).
create or replace function public.boss_finish_srv(p_user uuid, p_attempt bigint, p_damage bigint) returns jsonb
language sql security definer set search_path = public as $$ select _boss_finish(p_user, p_attempt, p_damage); $$;
create or replace function public.war_finish_srv(p_user uuid, p_attempt bigint, p_damage bigint, p_win boolean) returns jsonb
language sql security definer set search_path = public as $$ select _war_finish(p_user, p_attempt, p_damage, p_win); $$;
create or replace function public.pvp_finish_srv(p_user uuid, p_battle bigint, p_won boolean) returns jsonb
language sql security definer set search_path = public as $$ select _pvp_finish(p_user, p_battle, p_won); $$;

-- ———————————————————— 2. Пометки подозрительных сейвов ————————————————————

alter table public.saves add column if not exists server_at timestamptz not null default now();

create table if not exists public.save_flags (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  at timestamptz not null default now(),
  reasons jsonb not null
);
create index if not exists save_flags_user on public.save_flags (user_id, at);
alter table public.save_flags enable row level security;

create or replace function public._suspect(p_user uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select count(*) >= 3 from save_flags where user_id = p_user and at > now() - interval '7 days';
$$;

create or replace function public._jint(j jsonb, variadic p text[]) returns bigint
language sql immutable as $$ select coalesce((j #>> p)::numeric, 0)::bigint; $$;

create or replace function public._stars(j jsonb) returns bigint
language sql immutable as $$
  select coalesce(sum(value::numeric), 0)::bigint from jsonb_each_text(coalesce(j -> 'campaign' -> 'stars', '{}'::jsonb));
$$;

-- Сравнить новый сейв со старым: что выросло быстрее, чем возможно за прошедшее время.
create or replace function public._saves_sanity() returns trigger
language plpgsql security definer set search_path = public as $$
declare h numeric; r jsonb := '[]'::jsonb; o jsonb; n jsonb; dsum bigint;
begin
  new.server_at := now();
  if tg_op <> 'UPDATE' then return new; end if;
  o := old.data; n := new.data;
  h := greatest(0.05, extract(epoch from (now() - old.server_at)) / 3600.0);
  if _jint(n, 'player', 'level') - _jint(o, 'player', 'level') > 3 + h * 2 then r := r || '"level"'; end if;
  dsum := _jint(n, 'summon', 'total') - _jint(o, 'summon', 'total');
  if dsum > 300 + h * 200 then r := r || '"summons"'; end if;
  if jsonb_array_length(coalesce(n -> 'heroes', '[]')) - jsonb_array_length(coalesce(o -> 'heroes', '[]')) > greatest(dsum, 0) + 10
    then r := r || '"heroes"'; end if;
  if _jint(n, 'tower', 'floor') - _jint(o, 'tower', 'floor') > 10 + h * 15 then r := r || '"tower"'; end if;
  if _jint(n, 'currencies', 'shards') - _jint(o, 'currencies', 'shards') > 6000 + h * 1500 then r := r || '"shards"'; end if;
  if _jint(n, 'currencies', 'gold') - _jint(o, 'currencies', 'gold') > 3000000 + h * 600000 then r := r || '"gold"'; end if;
  if _stars(n) - _stars(o) > 30 + h * 40 then r := r || '"stars"'; end if;
  if jsonb_array_length(r) > 0 then
    insert into save_flags (user_id, reasons) values (new.user_id, jsonb_build_object('why', r, 'hours', round(h, 2)));
  end if;
  return new;
end $$;
drop trigger if exists saves_sanity on public.saves;
create trigger saves_sanity before insert or update on public.saves
  for each row execute function public._saves_sanity();

create or replace function public.leaderboard(p_kind text, p_scope text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare me uuid := auth.uid(); w int := floor((floor(extract(epoch from now()) / 86400) + 3) / 7.0)::int; res jsonb;
begin
  with cand as (
    select ps.*, p from player_stats ps join profiles p on p.id = ps.user_id
    where (jsonb_array_length(ps.team) > 0 or ps.user_id = me)
      and (ps.user_id = me or not _suspect(ps.user_id))
      and (p_scope <> 'friends' or ps.user_id = me or are_friends(me, ps.user_id))
      and (p_scope <> 'clan' or ps.user_id = me or exists (
        select 1 from clan_members a join clan_members b on a.clan_id = b.clan_id where a.user_id = me and b.user_id = ps.user_id))
  ), val as (
    select user_id, p, case p_kind
      when 'power' then power when 'level' then level when 'tower' then tower when 'pvp' then pvp_rating
      when 'collection' then collection
      when 'boss' then (select coalesce(sum(damage), 0)::bigint from clan_attempts a
        where a.user_id = cand.user_id and floor((a.day + 3) / 7.0)::int = w)
      else 0 end::bigint as v
    from cand
  ), ranked as (
    select row_number() over (order by v desc, user_id) as rank, user_id, p, v from val
  )
  select jsonb_build_object(
    'rows', (select coalesce(jsonb_agg(jsonb_build_object('rank', rank, 'profile', _profile_json(p), 'value', v,
      'clan_tag', _clan_tag(user_id)) order by rank), '[]') from (select * from ranked order by rank limit 50) t),
    'me', (select jsonb_build_object('rank', rank, 'profile', _profile_json(p), 'value', v, 'clan_tag', _clan_tag(user_id))
      from ranked where user_id = me)) into res;
  return res;
end $$;

-- Права.
revoke execute on function public._verify_on(), public._suspect(uuid), public._saves_sanity(),
  public._boss_finish(uuid, bigint, bigint), public._war_finish(uuid, bigint, bigint, boolean),
  public._pvp_finish(uuid, bigint, boolean) from public, anon, authenticated;
revoke execute on function public.boss_finish_srv(uuid, bigint, bigint), public.war_finish_srv(uuid, bigint, bigint, boolean),
  public.pvp_finish_srv(uuid, bigint, boolean) from public, anon, authenticated;
grant execute on function public.boss_finish_srv(uuid, bigint, bigint), public.war_finish_srv(uuid, bigint, bigint, boolean),
  public.pvp_finish_srv(uuid, bigint, boolean) to service_role;
grant execute on function public.boss_finish(bigint, bigint), public.war_finish(bigint, bigint, boolean),
  public.pvp_finish(bigint, boolean) to authenticated;
