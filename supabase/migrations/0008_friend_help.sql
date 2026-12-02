-- Каэлмор: 0008 — герой друга в помощь и очки дружбы.
-- Выполните в Supabase → SQL Editor после 0007. Файл можно выполнять повторно.
--
-- В бою кампании, подземелья или башни можно позвать сильнейшего героя друга (из его защиты арены):
-- до 3 раз в день и не больше одного раза от каждого друга. Друг получает 10 очков дружбы
-- (копятся до 1000), забирает их в игре и тратит в лавке дружбы.

alter table public.player_stats add column if not exists friend_points int not null default 0;

create table if not exists public.helper_uses (
  user_id uuid not null references public.profiles (id) on delete cascade,
  friend_id uuid not null references public.profiles (id) on delete cascade,
  day int not null,
  at timestamptz not null default now(),
  primary key (user_id, friend_id, day)
);
create index if not exists helper_uses_day on public.helper_uses (user_id, day);
alter table public.helper_uses enable row level security;

create or replace function public._day_now() returns int
language sql stable as $$ select floor(extract(epoch from now()) / 86400)::int; $$;

-- Сколько помощи осталось сегодня и чью уже брали.
create or replace function public.helper_state() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'used', coalesce((select jsonb_agg(friend_id) from helper_uses where user_id = auth.uid() and day = _day_now()), '[]'),
    'left', greatest(0, 3 - (select count(*) from helper_uses where user_id = auth.uid() and day = _day_now())),
    'points', coalesce((select friend_points from player_stats where user_id = auth.uid()), 0));
$$;

-- Позвать героя друга: проверка дружбы и лимитов, другу — очки дружбы; ответ — его сильнейший герой.
create or replace function public.use_helper(p_friend uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); d int := _day_now(); n int; t jsonb; best jsonb;
begin
  if p_friend = me then raise exception 'self'; end if;
  if not are_friends(me, p_friend) then raise exception 'not_friends'; end if;
  select count(*) into n from helper_uses where user_id = me and day = d;
  if n >= 3 then raise exception 'helper_limit'; end if;
  select team into t from player_stats where user_id = p_friend;
  select e into best from jsonb_array_elements(coalesce(t, '[]'::jsonb)) e
    order by coalesce((e ->> 'stars')::int, 0) * 100 + coalesce((e ->> 'level')::int, 0)
      + coalesce((e ->> 'awaken')::int, 0) * 60 desc
    limit 1;
  if best is null then raise exception 'not_found'; end if;
  begin
    insert into helper_uses (user_id, friend_id, day) values (me, p_friend, d);
  exception when unique_violation then raise exception 'already';
  end;
  perform _stats_row(p_friend);
  update player_stats set friend_points = least(1000, friend_points + 10) where user_id = p_friend;
  return best;
end $$;

-- Забрать накопленные очки дружбы.
create or replace function public.claim_friend_points() returns int
language plpgsql security definer set search_path = public as $$
declare v int;
begin
  perform _stats_row(auth.uid());
  select friend_points into v from player_stats where user_id = auth.uid() for update;
  update player_stats set friend_points = 0 where user_id = auth.uid();
  return coalesce(v, 0);
end $$;

revoke execute on function public._day_now() from public, anon;
revoke execute on function public.helper_state(), public.use_helper(uuid), public.claim_friend_points() from public, anon;
grant execute on function public.helper_state(), public.use_helper(uuid), public.claim_friend_points() to authenticated;
