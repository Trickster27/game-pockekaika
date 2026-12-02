-- Сценарий войны кланов (миграция 0006). Выполняется после кланов и соцфункций.
\set ON_ERROR_STOP 1
insert into auth.users values ('00000000-0000-0000-0000-00000000000d'), ('00000000-0000-0000-0000-00000000000e');
insert into profiles (id, nickname, level, power) values
  ('00000000-0000-0000-0000-00000000000d', 'Дельта', 10, 10000),
  ('00000000-0000-0000-0000-00000000000e', 'Эхо', 10, 10000);
select (select n from war_map, unnest(near) n where zone = 'mist-1' and n in (select zone from war_map where tier = 2) limit 1) as inner_zone \gset
set role authenticated;
select t_as('00000000-0000-0000-0000-00000000000d');
select 'd no clan' as step, t_err('select war_state()');
select 'd create' as step, t_err($$select create_clan('Север','СЕВ','sun','#d9a94a','','open',1)$$);
select 'd attacks left' as step, war_state()->'attacks_left';
select 'd heart (not reachable)' as step, t_err($$select war_begin('heart')$$);
select 'd inner (not reachable)' as step, t_err('select war_begin(''' || :'inner_zone' || ''')');
select (war_begin('mist-1')->>'attempt_id') as w1 \gset
select 'd finish capped (600000 * 1.25)' as step, war_finish(:w1, 999999999, true);
select 'd finish twice' as step, t_err('select war_finish(' || :w1 || ', 5, false)');
select t_as('00000000-0000-0000-0000-00000000000e');
select 'e create' as step, t_err($$select create_clan('Южане','ЮГ','moon','#4fb3d9','','open',1)$$);
select (war_begin('mist-1')->>'attempt_id') as w2 \gset
select 'e finish' as step, war_finish(:w2, 50000, false);
select 'e sees rows' as step, jsonb_array_length(war_state()->'today');
select 'e direct write' as step, t_err($$insert into war_owners values ('mist-2', null)$$);
select 'e internal fn' as step, t_err('select _war_resolve()');
reset role;
-- Наступил новый день: сегодняшние очки становятся вчерашними.
update war_meta set resolved = resolved - 1;
update war_points set day = day - 1;
update war_used set day = day - 1;
update war_attempts set day = day - 1;
set role authenticated;
select t_as('00000000-0000-0000-0000-00000000000d');
select 'owner mist-1 is d' as step, (war_state()->'owners'->>'mist-1') = (select id::text from clans where tag = 'СЕВ');
select 'd income' as step, claim_war_income();
select 'd income twice' as step, coalesce(claim_war_income()::text, 'null');
select 'd attacks reset' as step, war_state()->'attacks_left';
select 'd inner now reachable' as step, (war_begin(:'inner_zone')->>'zone') = :'inner_zone';
select t_as('00000000-0000-0000-0000-00000000000e');
select 'e income (no zones)' as step, coalesce(claim_war_income()::text, 'null');
reset role;
-- Новости клана (миграция 0009): штурм и захват зоны.
select 'news: attack' as step, count(*) > 0 from clan_messages
  where kind = 'system' and body::jsonb ->> 'k' = 'warAtk' and clan_id = (select id from clans where tag = 'СЕВ');
select 'news: zone taken' as step, count(*) > 0 from clan_messages
  where kind = 'system' and body::jsonb ->> 'k' = 'zoneTaken' and clan_id = (select id from clans where tag = 'СЕВ');
