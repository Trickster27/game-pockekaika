"""Враги и навыки Книг III–IV (главы 9–18): генерирует src/content/book3Enemies.ts и английские строки.

Запуск: python3 tools/content/book3_enemies.py  (из корня репозитория).
Множители — как у врагов глав 5–8: базовый удар 1,2–1,6, особый 1,8–2,4, по всем 1,0–1,4, ульта босса ~1,9.
"""
import json, os, re

D = lambda mult, **k: {'kind': 'damage', 'mult': mult, **k}
S = lambda status, turns, chance=None, to=None: {k: v for k, v in (('kind', 'status'), ('to', to), ('status', status), ('turns', turns), ('chance', chance)) if v is not None}
H = lambda pct, to=None: {k: v for k, v in (('kind', 'heal'), ('to', to), ('pct', pct)) if v is not None}
SH = lambda pct, turns, to=None: {k: v for k, v in (('kind', 'shield'), ('to', to), ('pct', pct), ('turns', turns)) if v is not None}
TM = lambda amount, to=None: {k: v for k, v in (('kind', 'turnMeter'), ('to', to), ('amount', amount)) if v is not None}
CL = lambda to=None: {k: v for k, v in (('kind', 'cleanse'), ('to', to)) if v is not None}
DP = lambda to=None: {k: v for k, v in (('kind', 'dispel'), ('to', to)) if v is not None}
AE, AA, SELF = 'allEnemies', 'allAllies', 'self'

def sk(id, ru, en, dru, den, cd, target, fx, *eff):
    return dict(id=id, name=ru, en=en, desc=dru, den=den, cooldown=cd, target=target, fx=fx, effects=list(eff))

# (id, ru, en, element, role, art, mod, extra, skills)
E = []
def enemy(id, ru, en, element, role, mod=None, boss=False, thorns=None, skills=()):
    E.append(dict(id=id, name=ru, en=en, element=element, role=role, art=id, mod=mod, boss=boss, thorns=thorns, skills=list(skills)))

# ═════════ Глава 9: Ледяной предел ═════════
enemy('frost_wolf', 'Ледяной волк', 'Frost Wolf', 'tide', 'attacker', {'spd': 8, 'hp': -0.1}, skills=[
    sk('fw_bite', 'Ледяные клыки', 'Ice Fangs', 'Укус; может замедлить.', 'A bite; may slow.', 0, 'enemy', 'slash', D(1.3), S('slow', 2, 0.3)),
    sk('fw_pack', 'Вой стаи', 'Pack Howl', 'Ускоряет союзников.', 'Hastes allies.', 3, 'none', 'buff', S('haste', 2, to=AA), TM(0.15, to=AA)),
])
enemy('rime_archer', 'Инеевая лучница', 'Rime Archer', 'tide', 'attacker', {'critRate': 0.08}, skills=[
    sk('ra_shot', 'Инеевая стрела', 'Rime Arrow', 'Точный выстрел.', 'A precise shot.', 0, 'enemy', 'arrow', D(1.45)),
    sk('ra_volley', 'Град сосулек', 'Icicle Hail', 'Залп по всем героям; может замедлить.', 'A volley at all heroes; may slow.', 3, 'none', 'volley', D(0.95, to=AE), S('slow', 1, 0.35, to=AE)),
])
enemy('frost_troll', 'Снежный тролль', 'Snow Troll', 'stone', 'defender', {'hp': 0.25, 'def': 0.1, 'spd': -6}, skills=[
    sk('ft_club', 'Ледяная дубина', 'Ice Club', 'Тяжёлый удар от здоровья.', 'A heavy blow scaling with HP.', 0, 'enemy', 'hammer', D(0.16, stat='hp')),
    sk('ft_hide', 'Шкура вечной мерзлоты', 'Permafrost Hide', 'Щит себе и провокация.', 'Shields itself and taunts.', 3, 'none', 'shield', SH(0.2, 2, to=SELF), S('taunt', 2, to=SELF)),
])
enemy('ice_maiden', 'Ледяная дева', 'Ice Maiden', 'tide', 'support', {'acc': 25}, skills=[
    sk('im_kiss', 'Холодный поцелуй', 'Cold Kiss', 'Удар; может оглушить.', 'A strike; may stun.', 0, 'enemy', 'ray', D(1.15), S('stun', 1, 0.2)),
    sk('im_veil', 'Морозная вуаль', 'Frost Veil', 'Щит и оберег союзникам.', 'Shield and ward for allies.', 4, 'none', 'shield', SH(0.12, 2, to=AA), S('ward', 1, to=AA)),
])
enemy('morana', 'Морана, Зимняя ведьма', 'Morana, the Winter Witch', 'tide', 'support', {'hp': 0.2, 'atk': 0.12}, boss=True, skills=[
    sk('mo_shard', 'Осколок зимы', 'Winter Shard', 'Удар льдом; замедляет.', 'An ice strike; slows.', 0, 'enemy', 'ray', D(1.6), S('slow', 2, 0.5)),
    sk('mo_blizzard', 'Метель', 'Blizzard', 'Буря по всем героям, сбивает шкалу хода.', 'A storm on all heroes, drains turn meter.', 3, 'none', 'storm', D(1.25, to=AE), TM(-0.15, to=AE)),
    sk('mo_heart', 'Ледяное сердце', 'Heart of Ice', 'Крадёт тепло: лечит союзников и даёт им защиту.', 'Steals warmth: heals allies and raises their defence.', 4, 'none', 'heal', H(0.12, to=AA), S('defUp', 2, to=AA)),
    sk('mo_eternal', 'Вечная зима', 'Eternal Winter', 'Сокрушительный холод: урон всем, может оглушить.', 'Crushing cold: damage to all, may stun.', 5, 'none', 'tide', D(1.8, to=AE), S('stun', 1, 0.3, to=AE)),
])

# ═════════ Глава 10: Город Первых Хранителей ═════════
enemy('warden_ghost', 'Призрак Хранителя', 'Warden’s Ghost', 'light', 'attacker', {'atk': 0.08}, skills=[
    sk('wg_blade', 'Клинок клятвы', 'Oath Blade', 'Удар, игнорирует 25% защиты.', 'A strike that ignores 25% defence.', 0, 'enemy', 'slash', D(1.35, defIgnore=0.25)),
    sk('wg_judgement', 'Суд Ордена', 'Order’s Judgement', 'Мощный удар, сильнее по ослабленным.', 'A heavy blow, stronger against debuffed foes.', 3, 'enemy', 'pillars', D(2.1, perDebuff=0.15)),
])
enemy('gargoyle', 'Горгулья', 'Gargoyle', 'stone', 'defender', {'def': 0.2, 'hp': 0.1}, thorns=0.08, skills=[
    sk('ga_claw', 'Каменные когти', 'Stone Claws', 'Удар от защиты.', 'A strike scaling with defence.', 0, 'enemy', 'slash', D(1.25, stat='def')),
    sk('ga_perch', 'Каменная стража', 'Stone Vigil', 'Защита себе и союзникам.', 'Defence for itself and allies.', 3, 'none', 'shield', S('defUp', 2, to=AA), S('taunt', 1, to=SELF)),
])
enemy('lich_scribe', 'Лич-летописец', 'Lich Scribe', 'dark', 'support', {'acc': 30}, skills=[
    sk('ls_ink', 'Чернила забвения', 'Ink of Oblivion', 'Удар; может наложить немоту.', 'A strike; may silence.', 0, 'enemy', 'debuff', D(1.1), S('silence', 1, 0.3)),
    sk('ls_page', 'Вырванная страница', 'Torn Page', 'Снимает усиления со всех героев и ослабляет их.', 'Strips buffs from all heroes and weakens them.', 4, 'none', 'debuff', DP(to=AE), S('atkDown', 2, 0.5, to=AE)),
])
enemy('oath_knight', 'Клятвенный рыцарь', 'Oathbound Knight', 'light', 'defender', {'hp': 0.15, 'def': 0.12}, skills=[
    sk('ok_strike', 'Удар щитом', 'Shield Strike', 'Удар; может оглушить.', 'A blow; may stun.', 0, 'enemy', 'hammer', D(1.2), S('stun', 1, 0.2)),
    sk('ok_vow', 'Нерушимый обет', 'Unbroken Vow', 'Щит союзникам и провокация.', 'Shields allies and taunts.', 3, 'none', 'shield', SH(0.14, 2, to=AA), S('taunt', 2, to=SELF)),
])
enemy('orvin', 'Орвин, Первый Хранитель', 'Orvin, the First Warden', 'light', 'attacker', {'atk': 0.15, 'hp': 0.2}, boss=True, skills=[
    sk('or_shard', 'Осколок Солнца', 'Sun Shard', 'Удар осколком, поджигает.', 'A strike with a shard; ignites.', 0, 'enemy', 'ray', D(1.6), S('burn', 2, 0.4)),
    sk('or_sentence', 'Приговор', 'The Sentence', 'Огромный урон по цели, казнит раненых.', 'Huge damage to a target, executes the wounded.', 3, 'enemy', 'pillars', D(2.6, execute=0.5)),
    sk('or_oath', 'Клятва первых', 'Oath of the First', 'Поднимает дух: атака и ускорение союзникам.', 'Rallies: attack and haste for allies.', 4, 'none', 'buff', S('atkUp', 2, to=AA), S('haste', 2, to=AA)),
    sk('or_shatter', 'Расколотое Солнце', 'The Shattered Sun', 'Повторяет удар, разбивший Солнце: урон всем и метка.', 'Repeats the blow that shattered the Sun: damage to all and mark.', 5, 'none', 'meteor', D(1.85, to=AE), S('mark', 2, 0.6, to=AE)),
])

# ═════════ Глава 11: Чумные топи ═════════
enemy('bog_toad', 'Болотная жаба', 'Bog Toad', 'thorn', 'attacker', {'hp': 0.1}, skills=[
    sk('bt_tongue', 'Липкий язык', 'Sticky Tongue', 'Удар; может отравить.', 'A lash; may poison.', 0, 'enemy', 'slash', D(1.3), S('poison', 2, 0.4)),
    sk('bt_spit', 'Ядовитый плевок', 'Venom Spit', 'Плевок по всем; яд.', 'Spit at all heroes; poison.', 3, 'none', 'poison', D(0.85, to=AE), S('poison', 2, 0.5, to=AE)),
])
enemy('mire_wisp', 'Болотный огонёк', 'Mire Wisp', 'thorn', 'support', {'spd': 10, 'hp': -0.15}, skills=[
    sk('mw_lure', 'Заманивание', 'Lure', 'Удар; сбивает шкалу хода.', 'A strike; drains turn meter.', 0, 'enemy', 'ray', D(1.05), TM(-0.2)),
    sk('mw_glow', 'Гнилой свет', 'Rotten Glow', 'Регенерация и ускорение союзникам.', 'Regeneration and haste for allies.', 3, 'none', 'buff', S('regen', 2, to=AA), S('haste', 1, to=AA)),
])
enemy('rot_golem', 'Гнилой голем', 'Rot Golem', 'thorn', 'defender', {'hp': 0.3, 'spd': -8}, thorns=0.1, skills=[
    sk('rg_slam', 'Удар гнилью', 'Rot Slam', 'Тяжёлый удар от здоровья; яд.', 'A heavy blow scaling with HP; poison.', 0, 'enemy', 'hammer', D(0.15, stat='hp'), S('poison', 2, 0.35)),
    sk('rg_bloat', 'Вздутие', 'Bloat', 'Провокация и регенерация себе.', 'Taunts and regenerates.', 3, 'none', 'shield', S('taunt', 2, to=SELF), S('regen', 3, to=SELF)),
])
enemy('plague_doctor', 'Чумной лекарь', 'Plague Doctor', 'dark', 'healer', {'acc': 20}, skills=[
    sk('pd_lancet', 'Ланцет', 'Lancet', 'Удар; ослабляет защиту.', 'A cut; lowers defence.', 0, 'enemy', 'slash', D(1.1), S('defDown', 2, 0.35)),
    sk('pd_cure', 'Чумное лекарство', 'Plague Cure', 'Лечит союзников и очищает.', 'Heals and cleanses allies.', 3, 'none', 'heal', H(0.16, to=AA), CL(to=AA)),
])
enemy('rot_mother', 'Мать Гнили', 'Mother of Rot', 'thorn', 'support', {'hp': 0.3, 'atk': 0.1}, boss=True, thorns=0.1, skills=[
    sk('rm_lash', 'Гнилая плеть', 'Rotten Lash', 'Удар; два яда.', 'A lash; two poisons.', 0, 'enemy', 'slash', D(1.5), S('poison', 3, 0.6), S('poison', 3, 0.4)),
    sk('rm_swarm', 'Мушиный рой', 'Fly Swarm', 'Рой по всем героям: яд и ослабление атаки.', 'A swarm on all heroes: poison and attack-down.', 3, 'none', 'poison', D(1.05, to=AE), S('poison', 2, 0.6, to=AE), S('atkDown', 2, 0.4, to=AE)),
    sk('rm_brood', 'Выводок', 'The Brood', 'Лечит союзников и даёт им регенерацию.', 'Heals allies and gives them regeneration.', 4, 'none', 'heal', H(0.15, to=AA), S('regen', 2, to=AA)),
    sk('rm_bloom', 'Чумное цветение', 'Plague Bloom', 'Урон всем, сильнее по ослабленным.', 'Damage to all, stronger against debuffed foes.', 5, 'none', 'roots', D(1.6, to=AE, perDebuff=0.12)),
])

# ═════════ Глава 12: Часовой город ═════════
enemy('clock_guard', 'Заводной страж', 'Clockwork Guard', 'stone', 'defender', {'def': 0.2, 'hp': 0.1}, skills=[
    sk('cg_piston', 'Поршневой удар', 'Piston Punch', 'Удар от защиты; сбивает шкалу хода.', 'A punch scaling with defence; drains turn meter.', 0, 'enemy', 'hammer', D(1.0, stat='def'), TM(-0.1)),
    sk('cg_plate', 'Латунные пластины', 'Brass Plates', 'Щит себе и союзникам.', 'Shields itself and allies.', 3, 'none', 'shield', SH(0.15, 2, to=AA), S('taunt', 1, to=SELF)),
])
enemy('steam_spider', 'Паровой паук', 'Steam Spider', 'fire', 'attacker', {'spd': 8}, skills=[
    sk('ss_leg', 'Острые лапы', 'Sharp Legs', 'Два удара.', 'Two hits.', 0, 'enemy', 'slash', D(0.75, hits=2)),
    sk('ss_steam', 'Выброс пара', 'Steam Burst', 'Пар по всем; поджигает.', 'Steam on all; ignites.', 3, 'none', 'fire', D(0.95, to=AE), S('burn', 2, 0.4, to=AE)),
])
enemy('brass_gunner', 'Латунный канонир', 'Brass Gunner', 'fire', 'attacker', {'atk': 0.1, 'critDmg': 0.2}, skills=[
    sk('bg_shot', 'Картечь', 'Grapeshot', 'Выстрел картечью.', 'A grapeshot blast.', 0, 'enemy', 'volley', D(1.35)),
    sk('bg_cannon', 'Пушечный залп', 'Cannon Blast', 'Мощный выстрел, игнорирует 30% защиты.', 'A powerful shot, ignores 30% defence.', 3, 'enemy', 'meteor', D(2.3, defIgnore=0.3)),
])
enemy('gear_tinker', 'Ведун шестерён', 'Gear Tinker', 'stone', 'support', {'spd': 6}, skills=[
    sk('gt_wrench', 'Гаечный ключ', 'Wrench', 'Удар; может оглушить.', 'A whack; may stun.', 0, 'enemy', 'hammer', D(1.1), S('stun', 1, 0.2)),
    sk('gt_wind', 'Подзавод', 'Wind Up', 'Шкала хода и атака союзникам.', 'Turn meter and attack for allies.', 3, 'none', 'buff', TM(0.2, to=AA), S('atkUp', 2, to=AA)),
])
enemy('grand_engine', 'Великий Механизм', 'The Grand Engine', 'stone', 'defender', {'hp': 0.3, 'def': 0.15}, boss=True, thorns=0.05, skills=[
    sk('ge_hammer', 'Паровой молот', 'Steam Hammer', 'Удар от защиты; оглушает.', 'A blow scaling with defence; stuns.', 0, 'enemy', 'hammer', D(1.15, stat='def'), S('stun', 1, 0.25)),
    sk('ge_gears', 'Вращение шестерён', 'Turning Gears', 'Удар по всем; сбивает шкалу хода.', 'Damage to all; drains turn meter.', 3, 'none', 'shockwave', D(0.85, to=AE, stat='def'), TM(-0.15, to=AE)),
    sk('ge_repair', 'Самопочинка', 'Self-Repair', 'Чинит себя, щит и защита.', 'Repairs itself, shield and defence.', 4, 'none', 'shield', H(0.12, to=SELF), SH(0.15, 2, to=SELF), S('defUp', 2, to=SELF)),
    sk('ge_core', 'Перегрузка ядра', 'Core Overload', 'Взрыв котла: огромный урон всем, горение.', 'Boiler blast: huge damage to all, burn.', 5, 'none', 'meteor', D(1.25, to=AE, stat='def'), S('burn', 2, 0.5, to=AE)),
])

# ═════════ Глава 13: Лунный храм ═════════
enemy('moon_moth', 'Лунная моль', 'Moon Moth', 'dark', 'support', {'spd': 10, 'hp': -0.15}, skills=[
    sk('mm_dust', 'Сонная пыльца', 'Sleep Dust', 'Удар; может оглушить.', 'A strike; may stun.', 0, 'enemy', 'debuff', D(1.0), S('stun', 1, 0.25)),
    sk('mm_wings', 'Серебряные крылья', 'Silver Wings', 'Ослабляет атаку всех героев.', 'Lowers the attack of all heroes.', 3, 'none', 'debuff', S('atkDown', 2, 0.55, to=AE), S('slow', 1, 0.35, to=AE)),
])
enemy('werewolf', 'Оборотень', 'Werewolf', 'dark', 'attacker', {'atk': 0.12, 'spd': 6}, skills=[
    sk('ww_rend', 'Разрывающий удар', 'Rend', 'Удар с вампиризмом.', 'A strike with lifesteal.', 0, 'enemy', 'slash', D(1.4, lifesteal=0.25)),
    sk('ww_frenzy', 'Лунное безумие', 'Moon Frenzy', 'Удары по трём случайным героям.', 'Strikes three random heroes.', 3, 'none', 'slash', D(0.95, to='randomEnemies3')),
])
enemy('silver_sentinel', 'Серебряный страж', 'Silver Sentinel', 'light', 'defender', {'def': 0.18, 'hp': 0.15}, skills=[
    sk('sv_bash', 'Серебряный щит', 'Silver Bash', 'Удар от защиты.', 'A blow scaling with defence.', 0, 'enemy', 'hammer', D(1.25, stat='def')),
    sk('sv_ward', 'Лунный оберег', 'Lunar Ward', 'Оберег и щит союзникам.', 'Ward and shield for allies.', 4, 'none', 'shield', S('ward', 2, to=AA), SH(0.12, 2, to=AA)),
])
enemy('moon_priestess', 'Лунная жрица', 'Moon Priestess', 'light', 'healer', {'acc': 20}, skills=[
    sk('mp_ray', 'Луч луны', 'Moonbeam', 'Удар; немота.', 'A beam; silence.', 0, 'enemy', 'ray', D(1.1), S('silence', 1, 0.3)),
    sk('mp_hymn', 'Колыбельная', 'Lullaby', 'Лечит союзников, сбивает шкалу хода героям.', 'Heals allies and drains heroes’ turn meter.', 3, 'none', 'heal', H(0.15, to=AA), TM(-0.15, to=AE)),
])
enemy('irel', 'Ирэль, Лунная владычица', 'Irel, the Moon Sovereign', 'dark', 'support', {'hp': 0.25, 'atk': 0.05, 'spd': 4}, boss=True, skills=[
    sk('ir_crescent', 'Серп луны', 'Crescent', 'Удар серпом с вампиризмом.', 'A crescent strike with lifesteal.', 0, 'enemy', 'slash', D(1.5, lifesteal=0.2)),
    sk('ir_eclipse', 'Лунное затмение', 'Lunar Eclipse', 'Тьма по всем: немота и метка.', 'Darkness on all: silence and mark.', 3, 'none', 'debuff', D(1.15, to=AE), S('silence', 1, 0.3, to=AE), S('mark', 2, 0.45, to=AE)),
    sk('ir_tide', 'Прилив серебра', 'Silver Tide', 'Лечит союзников, очищает и даёт оберег.', 'Heals allies, cleanses and wards.', 4, 'none', 'heal', H(0.15, to=AA), CL(to=AA), S('ward', 1, to=AA)),
    sk('ir_sleep', 'Вечный сон', 'Eternal Sleep', 'Мир засыпает: урон всем и оглушение.', 'The world falls asleep: damage to all and stun.', 5, 'none', 'tide', D(1.6, to=AE), S('stun', 1, 0.2, to=AE)),
])

# ═════════ Глава 14: Море бурь ═════════
enemy('corsair', 'Корсар-утопленник', 'Drowned Corsair', 'tide', 'attacker', {'atk': 0.1, 'critRate': 0.06}, skills=[
    sk('co_cutlass', 'Абордажная сабля', 'Cutlass', 'Удар; ослабляет защиту.', 'A slash; lowers defence.', 0, 'enemy', 'slash', D(1.4), S('defDown', 2, 0.3)),
    sk('co_pistol', 'Залп пистолей', 'Pistol Volley', 'Выстрелы по случайным героям.', 'Shots at random heroes.', 3, 'none', 'volley', D(1.1, to='randomEnemies3')),
])
enemy('sharkman', 'Акулолюд', 'Shark Brute', 'tide', 'attacker', {'atk': 0.15, 'hp': 0.1}, skills=[
    sk('sm_bite', 'Кровавый укус', 'Blood Bite', 'Укус с вампиризмом; казнит раненых.', 'A bite with lifesteal; executes the wounded.', 0, 'enemy', 'slash', D(1.45, lifesteal=0.2, execute=0.4)),
    sk('sm_frenzy', 'Запах крови', 'Scent of Blood', 'Усиливает себя и ускоряется.', 'Powers itself up and hastes.', 3, 'none', 'buff', S('atkUp', 3, to=SELF), S('haste', 2, to=SELF)),
])
enemy('reef_golem', 'Рифовый голем', 'Reef Golem', 'stone', 'defender', {'hp': 0.3, 'def': 0.15, 'spd': -8}, thorns=0.12, skills=[
    sk('rf_slam', 'Коралловый кулак', 'Coral Fist', 'Удар от здоровья.', 'A blow scaling with HP.', 0, 'enemy', 'hammer', D(0.15, stat='hp')),
    sk('rf_shell', 'Коралловый панцирь', 'Coral Shell', 'Щит себе и провокация.', 'Shields itself and taunts.', 3, 'none', 'shield', SH(0.22, 2, to=SELF), S('taunt', 2, to=SELF)),
])
enemy('sea_witch', 'Морская ведьма', 'Sea Witch', 'tide', 'support', {'acc': 25}, skills=[
    sk('sw_hex', 'Проклятье глубин', 'Curse of the Deep', 'Удар; замедление.', 'A strike; slow.', 0, 'enemy', 'tide', D(1.1), S('slow', 2, 0.4)),
    sk('sw_storm', 'Зов шторма', 'Storm Call', 'Сбивает шкалу хода героям, ускоряет своих.', 'Drains heroes’ turn meter and hastes allies.', 4, 'none', 'storm', TM(-0.2, to=AE), S('haste', 2, to=AA)),
])
enemy('kraken', 'Кракен', 'The Kraken', 'tide', 'attacker', {'hp': 0.4, 'atk': 0.15}, boss=True, skills=[
    sk('kr_tentacle', 'Щупальце', 'Tentacle', 'Удар; оглушает.', 'A strike; stuns.', 0, 'enemy', 'slash', D(1.6), S('stun', 1, 0.3)),
    sk('kr_whirl', 'Водоворот', 'Whirlpool', 'Урон всем, сбивает шкалу хода и замедляет.', 'Damage to all, drains turn meter and slows.', 3, 'none', 'tide', D(1.25, to=AE), TM(-0.2, to=AE), S('slow', 2, 0.5, to=AE)),
    sk('kr_ink', 'Чернильное облако', 'Ink Cloud', 'Ослабляет атаку и меткость героев, лечит себя.', 'Weakens heroes and heals itself.', 4, 'none', 'debuff', S('atkDown', 2, 0.6, to=AE), H(0.1, to=SELF)),
    sk('kr_deep', 'Из глубины', 'From the Deep', 'Утягивает на дно: огромный урон всем.', 'Drags to the bottom: huge damage to all.', 5, 'none', 'meteor', D(1.95, to=AE)),
])

# ═════════ Глава 15: Драконий хребет ═════════
enemy('drakonid', 'Драконид', 'Drakonid', 'fire', 'attacker', {'atk': 0.12, 'def': 0.05}, skills=[
    sk('dk_claw', 'Огненные когти', 'Fire Claws', 'Удар; поджигает.', 'A strike; ignites.', 0, 'enemy', 'slash', D(1.4), S('burn', 2, 0.35)),
    sk('dk_roar', 'Рык', 'Roar', 'Удар по всем; ослабляет защиту.', 'Damage to all; lowers defence.', 3, 'none', 'shockwave', D(0.95, to=AE), S('defDown', 2, 0.45, to=AE)),
])
enemy('wyvern', 'Виверна', 'Wyvern', 'fire', 'attacker', {'spd': 10, 'hp': -0.05}, skills=[
    sk('wv_dive', 'Пикирование', 'Dive', 'Удар, игнорирует 30% защиты.', 'A strike that ignores 30% defence.', 0, 'enemy', 'slash', D(1.35, defIgnore=0.3)),
    sk('wv_sting', 'Жало', 'Sting', 'Яд и горение.', 'Poison and burn.', 3, 'enemy', 'poison', D(1.6), S('poison', 2, 0.6), S('burn', 2, 0.5)),
])
enemy('dragon_guard', 'Страж гнезда', 'Nest Guardian', 'stone', 'defender', {'hp': 0.25, 'def': 0.18}, thorns=0.08, skills=[
    sk('dg_tail', 'Удар хвостом', 'Tail Sweep', 'Удар от защиты.', 'A blow scaling with defence.', 0, 'enemy', 'hammer', D(1.15, stat='def')),
    sk('dg_scale', 'Чешуйчатая стена', 'Scale Wall', 'Защита и щит союзникам; провокация.', 'Defence and shield for allies; taunt.', 3, 'none', 'shield', S('defUp', 2, to=AA), SH(0.1, 2, to=AA), S('taunt', 1, to=SELF)),
])
enemy('ash_shaman', 'Шаман пепла', 'Ash Shaman', 'fire', 'healer', {'acc': 20}, skills=[
    sk('as_ember', 'Тлеющий уголь', 'Smouldering Ember', 'Удар; горение.', 'A strike; burn.', 0, 'enemy', 'fire', D(1.15), S('burn', 2, 0.4)),
    sk('as_rite', 'Огненный обряд', 'Fire Rite', 'Лечит союзников и усиливает атаку.', 'Heals allies and raises their attack.', 3, 'none', 'heal', H(0.15, to=AA), S('atkUp', 2, to=AA)),
])
enemy('ignar', 'Игнар, Древний дракон', 'Ignar, the Ancient Dragon', 'fire', 'attacker', {'hp': 0.3, 'atk': 0.12}, boss=True, thorns=0.05, skills=[
    sk('ig_bite', 'Драконья пасть', 'Dragon Maw', 'Укус; поджигает.', 'A bite; ignites.', 0, 'enemy', 'slash', D(1.7), S('burn', 2, 0.6)),
    sk('ig_wings', 'Буря крыльев', 'Wing Storm', 'Удар по всем, сбивает шкалу хода.', 'Damage to all, drains turn meter.', 3, 'none', 'storm', D(1.25, to=AE), TM(-0.15, to=AE)),
    sk('ig_scales', 'Раскалённая чешуя', 'Molten Scales', 'Очищается, щит и атака себе.', 'Cleanses, shields and powers itself.', 4, 'none', 'shield', CL(to=SELF), SH(0.18, 2, to=SELF), S('atkUp', 2, to=SELF)),
    sk('ig_inferno', 'Великое пламя', 'Great Inferno', 'Огонь древних: огромный урон всем, горение.', 'The fire of the ancients: huge damage to all, burn.', 5, 'none', 'fire', D(1.75, to=AE), S('burn', 2, 0.55, to=AE)),
])

# ═════════ Глава 16: Чертоги Сна ═════════
enemy('sleep_wisp', 'Дрёма', 'Drowse', 'light', 'support', {'spd': 10, 'hp': -0.15}, skills=[
    sk('sl_yawn', 'Зевота', 'Yawn', 'Удар; сбивает шкалу хода.', 'A strike; drains turn meter.', 0, 'enemy', 'ray', D(1.0), TM(-0.25)),
    sk('sl_lull', 'Убаюкивание', 'Lulling', 'Замедляет всех героев.', 'Slows all heroes.', 3, 'none', 'debuff', S('slow', 2, 0.6, to=AE)),
])
enemy('nightmare', 'Кошмар', 'Nightmare', 'dark', 'attacker', {'spd': 8, 'atk': 0.1}, skills=[
    sk('nm_trample', 'Копыта ужаса', 'Hooves of Dread', 'Удар; ослабляет атаку.', 'A strike; lowers attack.', 0, 'enemy', 'slash', D(1.4), S('atkDown', 2, 0.35)),
    sk('nm_gallop', 'Бешеный галоп', 'Mad Gallop', 'Удар по всем, сильнее по ослабленным.', 'Damage to all, stronger against debuffed foes.', 3, 'none', 'shockwave', D(1.0, to=AE, perDebuff=0.12)),
])
enemy('dream_keeper', 'Страж снов', 'Dream Keeper', 'light', 'defender', {'hp': 0.2, 'def': 0.15}, skills=[
    sk('dkp_bash', 'Удар подушкой-щитом', 'Pillow-Shield Bash', 'Удар от защиты; оглушает.', 'A blow scaling with defence; stuns.', 0, 'enemy', 'hammer', D(1.2, stat='def'), S('stun', 1, 0.2)),
    sk('dkp_lull', 'Сладкий сон', 'Sweet Slumber', 'Лечит и регенерация союзникам.', 'Heals and regenerates allies.', 3, 'none', 'heal', H(0.12, to=AA), S('regen', 2, to=AA)),
])
enemy('faceless', 'Безликий', 'The Faceless', 'dark', 'attacker', {'atk': 0.15, 'critRate': 0.08}, skills=[
    sk('fl_mirror', 'Чужое лицо', 'Borrowed Face', 'Удар, игнорирует 35% защиты.', 'A strike that ignores 35% defence.', 0, 'enemy', 'slash', D(1.45, defIgnore=0.35)),
    sk('fl_erase', 'Стирание', 'Erasure', 'Снимает усиления и бьёт.', 'Strips buffs and strikes.', 3, 'enemy', 'debuff', DP(), D(2.0)),
])
enemy('nightmare_king', 'Король Кошмаров', 'The Nightmare King', 'dark', 'support', {'hp': 0.35, 'atk': 0.18, 'spd': 6}, boss=True, skills=[
    sk('nk_terror', 'Ужас', 'Terror', 'Удар; немота.', 'A strike; silence.', 0, 'enemy', 'debuff', D(1.6), S('silence', 1, 0.45)),
    sk('nk_maze', 'Лабиринт снов', 'Dream Maze', 'Урон всем, замедляет и сбивает шкалу хода.', 'Damage to all, slows and drains turn meter.', 3, 'none', 'shockwave', D(1.2, to=AE), S('slow', 2, 0.5, to=AE), TM(-0.15, to=AE)),
    sk('nk_crown', 'Корона кошмаров', 'Crown of Nightmares', 'Ускоряет и усиливает союзников, очищает их.', 'Hastes, powers up and cleanses allies.', 4, 'none', 'buff', CL(to=AA), S('haste', 2, to=AA), S('atkUp', 2, to=AA)),
    sk('nk_endless', 'Бесконечная ночь', 'Endless Night', 'Кошмар наяву: огромный урон всем и оглушение.', 'A waking nightmare: huge damage to all and stun.', 5, 'none', 'meteor', D(1.85, to=AE), S('stun', 1, 0.3, to=AE)),
])

# ═════════ Глава 17: Пустотный двор ═════════
enemy('soul_eater', 'Душеед', 'Soul Eater', 'dark', 'attacker', {'atk': 0.15}, skills=[
    sk('se_drain', 'Глоток души', 'Soul Sip', 'Удар с вампиризмом.', 'A strike with lifesteal.', 0, 'enemy', 'slash', D(1.5, lifesteal=0.3)),
    sk('se_feast', 'Пир', 'Feast', 'Огромный удар, казнит раненых.', 'A huge blow, executes the wounded.', 3, 'enemy', 'slash', D(2.3, execute=0.6)),
])
enemy('void_jester', 'Шут пустоты', 'Void Jester', 'dark', 'support', {'spd': 10, 'acc': 30}, skills=[
    sk('vj_trick', 'Злая шутка', 'Cruel Joke', 'Удар; снимает усиление.', 'A strike; strips buffs.', 0, 'enemy', 'debuff', D(1.1), DP()),
    sk('vj_laugh', 'Безумный смех', 'Mad Laughter', 'Немота и метка всем героям.', 'Silence and mark on all heroes.', 4, 'none', 'debuff', S('silence', 1, 0.4, to=AE), S('mark', 2, 0.5, to=AE)),
])
enemy('void_knight', 'Рыцарь пустоты', 'Void Knight', 'dark', 'defender', {'hp': 0.25, 'def': 0.2}, thorns=0.1, skills=[
    sk('vk_blade', 'Пустой клинок', 'Hollow Blade', 'Удар от защиты, игнорирует 20% защиты.', 'A strike scaling with defence, ignores 20% defence.', 0, 'enemy', 'slash', D(1.3, stat='def', defIgnore=0.2)),
    sk('vk_oath', 'Обет пустоты', 'Void Oath', 'Провокация, щит и защита союзникам.', 'Taunt, shield and defence for allies.', 3, 'none', 'shield', S('taunt', 2, to=SELF), SH(0.12, 2, to=AA), S('defUp', 2, to=AA)),
])
enemy('void_prince', 'Князь Пустоты', 'The Void Prince', 'dark', 'attacker', {'hp': 0.4, 'atk': 0.22}, boss=True, thorns=0.1, skills=[
    sk('vp_grasp', 'Хватка пустоты', 'Void Grasp', 'Удар с вампиризмом; снимает усиления.', 'A strike with lifesteal; strips buffs.', 0, 'enemy', 'slash', D(1.7, lifesteal=0.25), DP()),
    sk('vp_court', 'Суд двора', 'Court’s Verdict', 'Урон всем и метка.', 'Damage to all and mark.', 3, 'none', 'pillars', D(1.3, to=AE), S('mark', 2, 0.6, to=AE)),
    sk('vp_crown', 'Корона голода', 'Crown of Hunger', 'Щит, атака и ускорение себе.', 'Shield, attack and haste for itself.', 4, 'none', 'buff', SH(0.2, 2, to=SELF), S('atkUp', 2, to=SELF), S('haste', 2, to=SELF)),
    sk('vp_devour', 'Пожрать', 'Devour', 'Пасть пустоты: огромный урон всем, сильнее по ослабленным.', 'The void’s maw: huge damage to all, stronger against debuffed.', 5, 'none', 'meteor', D(1.8, to=AE, perDebuff=0.1)),
])

# ═════════ Глава 18: Сердце Пожирателя ═════════
enemy('void_maw', 'Пасть пустоты', 'Void Maw', 'dark', 'attacker', {'atk': 0.18, 'hp': 0.1}, skills=[
    sk('vm2_bite', 'Бездонный укус', 'Bottomless Bite', 'Тяжёлый укус с вампиризмом.', 'A heavy bite with lifesteal.', 0, 'enemy', 'slash', D(1.6, lifesteal=0.2)),
    sk('vm2_gulp', 'Глоток', 'Gulp', 'Удар по всем, сбивает шкалу хода.', 'Damage to all, drains turn meter.', 3, 'none', 'shockwave', D(1.05, to=AE), TM(-0.15, to=AE)),
])
enemy('star_shepherd', 'Пастырь мёртвых звёзд', 'Shepherd of Dead Stars', 'light', 'healer', {'acc': 25, 'hp': 0.1}, skills=[
    sk('sh_crook', 'Посох пастыря', 'Shepherd’s Crook', 'Удар; немота.', 'A strike; silence.', 0, 'enemy', 'ray', D(1.15), S('silence', 1, 0.3)),
    sk('sh_flock', 'Стадо звёзд', 'Flock of Stars', 'Лечит союзников, щит и очищение.', 'Heals allies, shields and cleanses.', 3, 'none', 'heal', H(0.15, to=AA), SH(0.1, 2, to=AA), CL(to=AA)),
])
enemy('devourer', 'Пожиратель звёзд', 'The Star Devourer', 'dark', 'attacker', {'hp': 0.5, 'atk': 0.25, 'spd': 6}, boss=True, thorns=0.12, skills=[
    sk('dv_maw', 'Пасть бога', 'Maw of a God', 'Укус; снижает защиту, вампиризм.', 'A bite; lowers defence, lifesteal.', 0, 'enemy', 'slash', D(1.8, lifesteal=0.2), S('defDown', 2, 0.6)),
    sk('dv_starfall', 'Звездопад', 'Starfall', 'Падают проглоченные звёзды: урон всем, горение и метка.', 'Swallowed stars fall: damage to all, burn and mark.', 3, 'none', 'meteor', D(1.35, to=AE), S('burn', 2, 0.5, to=AE), S('mark', 2, 0.5, to=AE)),
    sk('dv_hunger', 'Вечный голод', 'Eternal Hunger', 'Снимает усиления со всех героев и лечится.', 'Strips buffs from all heroes and heals.', 4, 'none', 'debuff', DP(to=AE), H(0.12, to=SELF), S('atkUp', 2, to=SELF)),
    sk('dv_end', 'Конец света', 'The End of Light', 'Последний вздох вселенной: сокрушительный урон всем.', 'The universe’s last breath: crushing damage to all.', 5, 'none', 'meteor', D(2.05, to=AE)),
])


def ts_val(v):
    if isinstance(v, str):
        return "'" + v.replace("\\", "\\\\").replace("'", "\\'") + "'"
    if isinstance(v, bool):
        return 'true' if v else 'false'
    if isinstance(v, (int, float)):
        return repr(v)
    if isinstance(v, list):
        return '[' + ', '.join(ts_val(x) for x in v) + ']'
    if isinstance(v, dict):
        return '{ ' + ', '.join(f"{k}: {ts_val(x)}" for k, x in v.items()) + ' }'
    raise TypeError(v)


def main():
    root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    out = ['// Сгенерировано tools/content/book3_enemies.py — править генератор, не файл.',
           "import type { EnemyDef, SkillDef } from '@/core/content';", '',
           '/** Враги Книг III–IV (главы 9–18). */', 'export const ENEMIES_B3: EnemyDef[] = [']
    skills, en = [], {}
    for e in E:
        o = {'id': e['id'], 'name': e['name'], 'element': e['element'], 'role': e['role'], 'art': e['art'],
             'skills': [s['id'] for s in e['skills']]}
        if e['mod']: o['mod'] = e['mod']
        if e['boss']: o['boss'] = True
        if e['thorns']: o['thorns'] = e['thorns']
        out.append('  ' + ts_val(o) + ',')
        en[f"enemy.{e['id']}.name"] = e['en']
        for s in e['skills']:
            skills.append(s)
            en[f"skill.{s['id']}.name"] = s['en']
            en[f"skill.{s['id']}.desc"] = s['den']
    out += ['];', '', '/** Навыки врагов Книг III–IV. */', 'export const SKILLS_B3: SkillDef[] = [']
    for s in skills:
        o = {k: s[k] for k in ('id', 'name', 'desc', 'cooldown', 'target', 'fx', 'effects')}
        out.append('  ' + ts_val(o) + ',')
    out.append('];')
    open(os.path.join(root, 'src/content/book3Enemies.ts'), 'w').write('\n'.join(out) + '\n')
    # Английские строки — в общий словарь контента (добавляем или обновляем ключи).
    p = os.path.join(root, 'src/content/en.json')
    d = json.load(open(p))
    d.update(en)
    open(p, 'w').write(json.dumps(d, ensure_ascii=False, indent=2) + '\n')
    ids = [s['id'] for s in skills]
    assert len(ids) == len(set(ids)), 'повтор id навыка'
    print(len(E), 'врагов,', len(skills), 'навыков')


if __name__ == '__main__':
    main()
