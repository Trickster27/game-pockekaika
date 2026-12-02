-- Сценарий 0007: выключатель проверки боёв, *_srv-функции, пометки подозрительных сейвов.
\set ON_ERROR_STOP 1
grant execute on function public.t_err(text) to service_role;
insert into auth.users values ('00000000-0000-0000-0000-0000000000a7');
insert into profiles (id, nickname) values ('00000000-0000-0000-0000-0000000000a7', 'Проверка');
delete from reset_gifts where user_id = '00000000-0000-0000-0000-0000000000a7';
set role authenticated;
select t_as('00000000-0000-0000-0000-0000000000a7');
select 'save insert' as step, t_err($$insert into saves (user_id, data, version, updated_at) values ('00000000-0000-0000-0000-0000000000a7',
  '{"player":{"level":5},"summon":{"total":10},"heroes":[1,2,3],"tower":{"floor":3},"currencies":{"shards":100,"gold":1000},"campaign":{"stars":{"1-1":3}}}', 25, now())$$);
select 'normal update' as step, t_err($$update saves set data = jsonb_set(data, '{player,level}', '6') where user_id = '00000000-0000-0000-0000-0000000000a7'$$);
select 'cheat update' as step, t_err($$update saves set data = jsonb_set(jsonb_set(data, '{player,level}', '90'), '{currencies,shards}', '999999') where user_id = '00000000-0000-0000-0000-0000000000a7'$$);
reset role;
select 'flags' as step, count(*), (select reasons->'why' from save_flags order by id desc limit 1) from save_flags where user_id = '00000000-0000-0000-0000-0000000000a7';
select 'not suspect yet' as step, _suspect('00000000-0000-0000-0000-0000000000a7');
insert into save_flags (user_id, reasons) values ('00000000-0000-0000-0000-0000000000a7', '{}'), ('00000000-0000-0000-0000-0000000000a7', '{}');
select 'suspect' as step, _suspect('00000000-0000-0000-0000-0000000000a7');
set role authenticated;
select t_as('00000000-0000-0000-0000-0000000000a7');
select 'srv denied to players' as step, t_err('select boss_finish_srv(''00000000-0000-0000-0000-0000000000a7'', 1, 5)');
select 'finish without verify (not found)' as step, t_err('select pvp_finish(123456, true)');
reset role;
update game_config set value = 'true' where key = 'verify_battles';
set role authenticated;
select t_as('00000000-0000-0000-0000-0000000000a7');
select 'verify required' as step, t_err('select pvp_finish(123456, true)');
select 'boss verify required' as step, t_err('select boss_finish(1, 5)');
reset role;
set role service_role;
select 'srv as service (not found)' as step, t_err('select pvp_finish_srv(''00000000-0000-0000-0000-0000000000a7'', 123456, true)');
reset role;
update game_config set value = 'false' where key = 'verify_battles';
