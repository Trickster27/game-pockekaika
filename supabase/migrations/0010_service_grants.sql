-- Каэлмор 0010: права служебной роли для Edge Function verify-battle (проверка боёв на сервере).
--
-- В новых проектах Supabase таблицам, созданным через SQL, права не выдаются автоматически — даже service_role.
-- Функция читает сейв игрока, запись боя и защиту противника, а без этих прав получала
-- «permission denied for table …» — и арена, Страж клана и война показывали ошибку после боя.
-- Только чтение: итог боя функция записывает через серверные функции *_finish_srv (миграция 0007).
-- Запускать в Supabase → SQL Editor целиком. Повторный запуск ничего не ломает.

grant usage on schema public to service_role;

grant select on public.saves to service_role;
grant select on public.pvp_battles to service_role;
grant select on public.player_stats to service_role;
grant select on public.clan_attempts to service_role;
grant select on public.war_attempts to service_role;
