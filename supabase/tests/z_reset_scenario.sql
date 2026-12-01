-- Сценарий обнуления прогресса (миграция 0006, раздел 4). Идёт последним: имитирует «старый мир»
-- с прогрессом, снимает метку обнуления и заново применяет 0006.
\set ON_ERROR_STOP 1
insert into auth.users values ('00000000-0000-0000-0000-0000000000f1');
insert into profiles (id, nickname, level, power, arena_rating) values
  ('00000000-0000-0000-0000-0000000000f1', 'Фокстрот', 55, 90000, 1800);
alter table saves disable trigger saves_guard;
insert into saves (user_id, data, version, updated_at) values
  ('00000000-0000-0000-0000-0000000000f1', '{"player":{"level":55}}', 19, now());
alter table saves enable trigger saves_guard;
delete from game_resets;
delete from reset_gifts;
\i migrations/0006_rework.sql
select 'saves wiped' as step, count(*) from saves;
select 'stats wiped' as step, count(*) from player_stats;
select 'profile reset' as step, level, power, arena_rating from profiles where nickname = 'Фокстрот';
select 'clans reset' as step, bool_and(xp = 0 and boss_level = 1 and boss_kills = 0) from clans;
select 'war map free' as step, count(*) from war_owners;
select 'gifts for everyone' as step, (select count(*) from reset_gifts) = (select count(*) from profiles);
set role authenticated;
select t_as('00000000-0000-0000-0000-0000000000f1');
select 'push before gift' as step, t_err($$insert into saves (user_id, data, version, updated_at) values ('00000000-0000-0000-0000-0000000000f1', '{}', 20, now())$$);
update profiles set power = 99999, level = 60 where id = '00000000-0000-0000-0000-0000000000f1';
select 'profile frozen' as step, level, power from profiles where id = '00000000-0000-0000-0000-0000000000f1';
select 'claim gift' as step, claim_reset_gift();
select 'claim twice' as step, coalesce(claim_reset_gift(), 'null');
select 'push old version' as step, t_err($$insert into saves (user_id, data, version, updated_at) values ('00000000-0000-0000-0000-0000000000f1', '{}', 19, now())$$);
select 'push new save' as step, t_err($$insert into saves (user_id, data, version, updated_at) values ('00000000-0000-0000-0000-0000000000f1', '{}', 20, now())$$);
update profiles set power = 1234 where id = '00000000-0000-0000-0000-0000000000f1';
select 'profile updates again' as step, power from profiles where id = '00000000-0000-0000-0000-0000000000f1';
reset role;
\i migrations/0006_rework.sql
select 'rerun keeps progress' as step, count(*) from saves;
select 'no new gifts' as step, count(*) from reset_gifts where user_id = '00000000-0000-0000-0000-0000000000f1';
