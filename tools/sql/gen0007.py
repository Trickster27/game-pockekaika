"""Собирает supabase/migrations/0007_verify.sql: проверка боёв на сервере и пометки подозрительных сейвов.
Функции завершения боёв берутся из 0004/0006 и превращаются во внутренние _*_finish(p_user, ...).
Запуск: python3 -I tools/sql/gen0007.py"""
import os
import re

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'supabase', 'migrations') + '/'


def fn(src: str, name: str) -> str:
    m = re.search(r"create or replace function public\." + name + r"\(.*?\nend \$\$;\n", src, re.S)
    assert m, name
    return m.group(0)


def internal(body: str, name: str, new_sig: str) -> str:
    """public.name(args) → public._name(p_user uuid, args); auth.uid() → p_user."""
    out = re.sub(r"create or replace function public\." + name + r"\([^)]*\)", new_sig, body, count=1)
    assert out != body, name
    return out.replace('auth.uid()', 'p_user')


c4 = open(ROOT + '0004_social.sql').read()
c6 = open(ROOT + '0006_rework.sql').read()

boss = internal(fn(c6, 'boss_finish'), 'boss_finish',
                'create or replace function public._boss_finish(p_user uuid, p_attempt bigint, p_damage bigint)')
war = internal(fn(c6, 'war_finish'), 'war_finish',
               'create or replace function public._war_finish(p_user uuid, p_attempt bigint, p_damage bigint, p_win boolean)')
pvp = fn(c4, 'pvp_finish').replace('me uuid := auth.uid();', 'me uuid := p_user;')
pvp = internal(pvp, 'pvp_finish', 'create or replace function public._pvp_finish(p_user uuid, p_battle bigint, p_won boolean)')
board = fn(c4, 'leaderboard')
old = "    where (jsonb_array_length(ps.team) > 0 or ps.user_id = me)"
assert old in board
board = board.replace(old, old + "\n      and (ps.user_id = me or not _suspect(ps.user_id))")

out = f"""-- Каэлмор: 0007 — проверка боёв на сервере и пометки подозрительных сейвов.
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

{boss}
{war}
{pvp}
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
  select coalesce(sum(value::numeric), 0)::bigint from jsonb_each_text(coalesce(j -> 'campaign' -> 'stars', '{{}}'::jsonb));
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

{board}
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
"""
open(ROOT + '0007_verify.sql', 'w').write(out)
print('ok', len(out))
