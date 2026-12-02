"""Собирает supabase/migrations/0009_clan_news.sql: системные сообщения войны и Стража в чате клана.
Функции берутся из 0006/0007 и дополняются сообщениями. Запуск: python3 -I tools/sql/gen0009.py"""
import os
import re

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'supabase', 'migrations') + '/'


def fn(src: str, name: str) -> str:
    m = re.search(r"create or replace function public\." + name + r"\(.*?\nend \$\$;\n", src, re.S)
    assert m, name
    return m.group(0)


c6 = open(ROOT + '0006_rework.sql').read()
c7 = open(ROOT + '0007_verify.sql').read()

resolve = fn(c6, '_war_resolve')
old = """        insert into war_owners (zone, clan_id) values (z.zone, b.clan_id)
          on conflict (zone) do update set clan_id = excluded.clan_id;
      end if;"""
assert old in resolve
resolve = resolve.replace(old, """        insert into war_owners (zone, clan_id) values (z.zone, b.clan_id)
          on conflict (zone) do update set clan_id = excluded.clan_id;
        perform _clan_sys(b.clan_id, jsonb_build_object('k', 'zoneTaken', 'a', jsonb_build_object('zone', z.zone)));
        if v_owner is not null then
          perform _clan_sys(v_owner, jsonb_build_object('k', 'zoneLost', 'a',
            jsonb_build_object('zone', z.zone, 'tag', (select tag from clans where id = b.clan_id))));
        end if;
      elsif b.clan_id is not null and v_owner is not null then
        perform _clan_sys(v_owner, jsonb_build_object('k', 'zoneHeld', 'a',
          jsonb_build_object('zone', z.zone, 'tag', (select tag from clans where id = b.clan_id))));
      end if;""")

war = fn(c7, '_war_finish')
old = "  return jsonb_build_object('points', pts, 'kind', k);"
assert old in war
war = war.replace(old, """  perform _clan_sys(a.clan_id, jsonb_build_object('k', case when k = 'def' then 'warDef' else 'warAtk' end, 'a',
    jsonb_build_object('name', _nick(p_user), 'zone', a.zone, 'points', pts)));
  return jsonb_build_object('points', pts, 'kind', k);""")

boss = fn(c7, '_boss_finish')
old = "  update clan_attempts set damage = dmg where id = a.id;"
assert old in boss
boss = boss.replace(old, old + """
  -- Мощный удар (больше 20% здоровья Стража) — в чат клана.
  if dmg >= _boss_hp(a.boss_level) * 0.2 then
    perform _clan_sys(a.clan_id, jsonb_build_object('k', 'bossHit', 'a', jsonb_build_object('name', _nick(p_user), 'damage', dmg)));
  end if;""", 1)

out = f"""-- Каэлмор: 0009 — новости клана в чате: штурмы и оборона зон, захват и потеря земель, мощные удары по Стражу.
-- Выполните в Supabase → SQL Editor после 0008. Файл можно выполнять повторно.

{resolve}
{war}
{boss}"""
open(ROOT + '0009_clan_news.sql', 'w').write(out)
print('ok', len(out))
