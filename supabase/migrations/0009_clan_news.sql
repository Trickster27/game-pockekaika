-- Каэлмор: 0009 — новости клана в чате: штурмы и оборона зон, захват и потеря земель, мощные удары по Стражу.
-- Выполните в Supabase → SQL Editor после 0008. Файл можно выполнять повторно.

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
        perform _clan_sys(b.clan_id, jsonb_build_object('k', 'zoneTaken', 'a', jsonb_build_object('zone', z.zone)));
        if v_owner is not null then
          perform _clan_sys(v_owner, jsonb_build_object('k', 'zoneLost', 'a',
            jsonb_build_object('zone', z.zone, 'tag', (select tag from clans where id = b.clan_id))));
        end if;
      elsif b.clan_id is not null and v_owner is not null then
        perform _clan_sys(v_owner, jsonb_build_object('k', 'zoneHeld', 'a',
          jsonb_build_object('zone', z.zone, 'tag', (select tag from clans where id = b.clan_id))));
      end if;
    end loop;
    update war_meta set resolved = r where id = 1;
  end loop;
  delete from war_points where day < today - 2;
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
  perform _clan_sys(a.clan_id, jsonb_build_object('k', case when k = 'def' then 'warDef' else 'warAtk' end, 'a',
    jsonb_build_object('name', _nick(p_user), 'zone', a.zone, 'points', pts)));
  return jsonb_build_object('points', pts, 'kind', k);
end $$;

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
  -- Мощный удар (больше 20% здоровья Стража) — в чат клана.
  if dmg >= _boss_hp(a.boss_level) * 0.2 then
    perform _clan_sys(a.clan_id, jsonb_build_object('k', 'bossHit', 'a', jsonb_build_object('name', _nick(p_user), 'damage', dmg)));
  end if;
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
