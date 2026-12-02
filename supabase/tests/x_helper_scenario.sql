-- Сценарий 0008: помощь друга и очки дружбы.
\set ON_ERROR_STOP 1
insert into auth.users values ('00000000-0000-0000-0000-0000000000d1'), ('00000000-0000-0000-0000-0000000000d2'), ('00000000-0000-0000-0000-0000000000d3');
insert into profiles (id, nickname) values
  ('00000000-0000-0000-0000-0000000000d1', 'Помощь1'), ('00000000-0000-0000-0000-0000000000d2', 'Помощь2'), ('00000000-0000-0000-0000-0000000000d3', 'Чужой');
insert into friendships (requester, addressee, status) values
  ('00000000-0000-0000-0000-0000000000d1', '00000000-0000-0000-0000-0000000000d2', 'accepted');
select _stats_row('00000000-0000-0000-0000-0000000000d2');
update player_stats set team = '[{"defId":"rikht","level":10,"stars":2},{"defId":"ardan","level":40,"stars":5,"awaken":1}]'
  where user_id = '00000000-0000-0000-0000-0000000000d2';
set role authenticated;
select t_as('00000000-0000-0000-0000-0000000000d1');
select 'stranger' as step, t_err('select use_helper(''00000000-0000-0000-0000-0000000000d3'')');
select 'use helper (strongest)' as step, use_helper('00000000-0000-0000-0000-0000000000d2') ->> 'defId';
select 'same friend twice' as step, t_err('select use_helper(''00000000-0000-0000-0000-0000000000d2'')');
select 'state' as step, helper_state() -> 'left';
select t_as('00000000-0000-0000-0000-0000000000d2');
select 'friend points' as step, claim_friend_points();
select 'claimed again' as step, claim_friend_points();
reset role;
