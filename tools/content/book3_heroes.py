"""Герои Книг III–IV: 10 спутников по главам (в призыве) и 4 искупленных босса (сюжетные, тропы Зари).

Генерирует src/content/book3Heroes.ts и английские строки в src/content/en.json.
Запуск: python3 -I tools/content/book3_heroes.py (из корня репозитория).
Множители — как у героев той же редкости: базовый 1,0–2,0, второй навык 1,4–2,2 / поддержка,
ульта 1,15–1,4 по всем или 2,8–3,4 по цели. Фирменные анимации ульт легендарных и мифических —
в render/pixi/battle/signatures.ts (fx: clockwork, broadside, dreamwake, newdawn, winterhush,
dawnshard, moonchains, dragonflame).
"""
import json, os, sys

sys.path.insert(0, os.path.dirname(__file__))
from book3_enemies import D, S, H, SH, TM, CL, DP, AE, AA, SELF, sk, ts_val

RV = lambda pct, to='deadAlly': {'kind': 'revive', 'to': to, 'pct': pct}

HEROES = []


def hero(id, ru, en, title, title_en, faction, element, rarity, role, mod, lore, lore_en, passive, skills, art=None, pool=None):
    HEROES.append(dict(id=id, name=ru, en=en, title=title, title_en=title_en, faction=faction, element=element, rarity=rarity,
                       role=role, art=art or id, mod=mod, lore=lore, lore_en=lore_en, passive=passive, skills=skills, pool=pool))


def pv(kind, ru, en, **k):
    return dict(kind=kind, name={'ru': ru[0], 'en': en[0]}, desc={'ru': ru[1], 'en': en[1]}, **k)


# ═════════ Спутники глав (призыв) ═════════
hero('ingrid', 'Ингрид', 'Ingrid', 'Северная охотница', 'Huntress of the North', 'grove', 'tide', 'epic', 'attacker',
     {'critRate': 0.06, 'spd': 4},
     'Последняя из охотников Ледяного предела. Метель забрала её деревню — Ингрид ушла за метелью, чтобы забрать деревню обратно.',
     'The last hunter of the Frozen Reach. The blizzard took her village — Ingrid followed the blizzard to take it back.',
     pv('vsDebuffed', ['Охотничий глаз', '+20% урона по целям с ослаблениями.'], ['Hunter’s Eye', '+20% damage to debuffed targets.'], value=0.2),
     [sk('ing_spear', 'Ледяное копьё', 'Ice Spear', 'Бросок копья; может замедлить.', 'A spear throw; may slow.', 0, 'enemy', 'arrow', D(1.9), S('slow', 2, 0.35)),
      sk('ing_mark', 'След зверя', 'Beast’s Trail', 'Удар; метка и снижение защиты.', 'A strike; mark and defence-down.', 3, 'enemy', 'arrow', D(1.5), S('mark', 2), S('defDown', 2, 0.6)),
      sk('ing_avalanche', 'Лавина', 'Avalanche', 'Обрушивает снег на врагов: урон всем, сильнее по ослабленным, замедление.', 'Brings snow down on the foes: damage to all, stronger on the debuffed, slow.', 4, 'none', 'tide',
         D(1.2, to=AE, perDebuff=0.12), S('slow', 2, 0.5, to=AE))])

hero('edmund', 'Эдмунд', 'Edmund', 'Хранитель архива', 'Keeper of the Archive', 'order', 'light', 'rare', 'support',
     {'res': 15, 'spd': 3},
     'Старый библиотекарь Ордена. Он прочёл в руинах то, чего не было в летописях, — и теперь носит правду с собой, как фонарь.',
     'An old librarian of the Order. In the ruins he read what the chronicles left out — and now carries the truth with him like a lantern.',
     pv('startStatus', ['Первая страница', 'В начале боя союзники получают защиту на 2 хода.'], ['First Page', 'At the start of battle allies gain defence-up for 2 turns.'],
        status='defUp', turns=2, allies=True),
     [sk('ed_tome', 'Удар фолиантом', 'Tome Strike', 'Удар; может ослабить атаку.', 'A blow; may lower attack.', 0, 'enemy', 'hammer', D(1.2), S('atkDown', 2, 0.3)),
      sk('ed_oath', 'Старая клятва', 'The Old Oath', 'Атака и защита всем союзникам.', 'Attack and defence for all allies.', 3, 'none', 'buff', S('atkUp', 2, to=AA), S('defUp', 2, to=AA)),
      sk('ed_truth', 'Страница истины', 'Page of Truth', 'Очищает союзников и даёт им 20% шкалы хода.', 'Cleanses allies and gives them 20% turn meter.', 4, 'none', 'buff', CL(to=AA), TM(0.2, to=AA))])

hero('yagna', 'Ягна', 'Yagna', 'Болотная ведьма', 'Witch of the Mire', 'ash', 'thorn', 'epic', 'healer',
     {'hp': 0.08, 'acc': 15},
     'Жила в топях задолго до гнили и знает каждую травинку. Говорит, что яд и лекарство — одна трава, всё дело в дозе.',
     'She lived in the marshes long before the rot and knows every blade of grass. She says poison and cure are the same herb — it is all in the dose.',
     pv('healBoost', ['Знахарка', 'Лечение сильнее на 20%.'], ['Herbalist', 'Healing is 20% stronger.'], value=0.2),
     [sk('yag_dart', 'Шип болиголова', 'Hemlock Thorn', 'Удар; может отравить.', 'A strike; may poison.', 0, 'enemy', 'poison', D(1.0), S('poison', 2, 0.2)),
      sk('yag_brew', 'Болотный отвар', 'Marsh Brew', 'Лечит союзников и даёт регенерацию.', 'Heals allies and gives regeneration.', 3, 'none', 'heal', H(0.18, to=AA), S('regen', 2, to=AA)),
      sk('yag_three', 'Три травы', 'Three Herbs', 'Очищает и лечит союзников, может отравить врагов.', 'Cleanses and heals allies, may poison the foes.', 5, 'none', 'heal',
         CL(to=AA), H(0.15, to=AA), S('poison', 2, 0.25, to=AE))])

hero('freya', 'Фрея', 'Freya', 'Мастер шестерён', 'Mistress of Gears', 'forge', 'stone', 'legendary', 'support',
     {'spd': 8, 'acc': 20},
     'Гномка, что строила Великий Механизм вместе с отцом. Когда машина ожила, Фрея ушла с последним ключом от её сердца.',
     'A dwarf who built the Grand Engine with her father. When the machine woke, Freya left with the last key to its heart.',
     pv('firstStrike', ['Заведённая пружина', 'Начинает бой с 30% шкалы хода.'], ['Wound Spring', 'Starts battle with 30% turn meter.'], value=0.3),
     [sk('fr_wrench', 'Ключ на восемь', 'Eight Wrench', 'Удар; сбивает шкалу хода.', 'A blow; drains turn meter.', 0, 'enemy', 'hammer', D(1.3), TM(-0.15)),
      sk('fr_tune', 'Тонкая настройка', 'Fine Tuning', 'Ускорение и 25% шкалы хода всем союзникам.', 'Haste and 25% turn meter for all allies.', 3, 'none', 'buff', S('haste', 2, to=AA), TM(0.25, to=AA)),
      sk('fr_engine', 'Малый механизм', 'The Little Engine', 'Механизм бьёт по всем врагам, сбивает их шкалу хода и усиливает союзников.', 'Her engine strikes all foes, drains their turn meter and powers allies.', 4, 'none', 'clockwork',
         D(1.2, to=AE), TM(-0.2, to=AE), S('atkUp', 2, to=AA))])

hero('mirel', 'Мирэль', 'Mirel', 'Серебряная лучница', 'Silver Archer', 'grove', 'light', 'rare', 'attacker',
     {'critRate': 0.05, 'acc': 10},
     'Послушница Лунного храма, сбежавшая, когда жрицы решили усыпить мир. Её стрелы светятся — так её находят друзья.',
     'A novice of the Moon Temple who fled when the priestesses decided to put the world to sleep. Her arrows glow — that is how friends find her.',
     pv('execute', ['Добивающий выстрел', '+25% урона по целям с HP ниже 35%.'], ['Finishing Shot', '+25% damage to targets below 35% HP.'], value=0.25),
     [sk('mir_arrow', 'Серебряная стрела', 'Silver Arrow', 'Точный выстрел.', 'A precise shot.', 0, 'enemy', 'arrow', D(1.9)),
      sk('mir_volley', 'Лунный залп', 'Moon Volley', 'Стрелы по трём случайным врагам.', 'Arrows at three random foes.', 3, 'none', 'volley', D(1.0, to='randomEnemies3')),
      sk('mir_crescent', 'Стрела-полумесяц', 'Crescent Arrow', 'Мощный выстрел, казнит раненых.', 'A powerful shot that executes the wounded.', 4, 'enemy', 'arrow', D(2.8, execute=0.5))])

hero('drake', 'Дрейк', 'Drake', 'Капитан бурь', 'Captain of Storms', 'ash', 'tide', 'legendary', 'attacker',
     {'atk': 0.1, 'critDmg': 0.15},
     'Капитан, чей корабль Кракен утащил на дно вместе с командой. Дрейк выплыл — один, с саблей в зубах и счётом к морю.',
     'A captain whose ship the Kraken dragged down with all hands. Drake swam up — alone, with a cutlass in his teeth and a debt to settle with the sea.',
     pv('killRush', ['Абордаж', 'За добивание получает 30% шкалы хода.'], ['Boarding Party', 'Gains 30% turn meter on a kill.'], value=0.3),
     [sk('dr_cutlass', 'Абордажная сабля', 'Boarding Cutlass', 'Два удара; может снизить защиту.', 'Two strikes; may lower defence.', 0, 'enemy', 'slash', D(1.0, hits=2), S('defDown', 2, 0.3)),
      sk('dr_pistol', 'Пистоль', 'Flintlock', 'Выстрел, игнорирует 30% защиты.', 'A shot that ignores 30% defence.', 3, 'enemy', 'arrow', D(2.2, defIgnore=0.3)),
      sk('dr_broadside', 'Бортовой залп', 'Broadside', 'Все пушки разом: урон всем, снижение защиты и шкалы хода.', 'Every cannon at once: damage to all, defence-down and turn-meter drain.', 4, 'none', 'broadside',
         D(1.35, to=AE), S('defDown', 2, 0.6, to=AE), TM(-0.15, to=AE))])

hero('raksar', 'Раксар', 'Raksar', 'Драконий рыцарь', 'Dragon Knight', 'abyss', 'fire', 'epic', 'defender',
     {'def': 0.12, 'hp': 0.08},
     'Рыцарь, что вырос в драконьем гнезде. Игнар звал его сыном — пока пустота не зашептала дракону во сне.',
     'A knight raised in a dragon’s nest. Ignar called him son — until the void began to whisper in the dragon’s sleep.',
     pv('guardian', ['Чешуя гнезда', 'Союзники получают на 15% меньше урона, пока Раксар жив.'], ['Nest Scales', 'Allies take 15% less damage while Raksar lives.'], value=0.15),
     [sk('rk_lance', 'Огненное копьё', 'Fire Lance', 'Удар от защиты; поджигает.', 'A strike scaling with defence; ignites.', 0, 'enemy', 'slash', D(1.4, stat='def'), S('burn', 2, 0.35)),
      sk('rk_scales', 'Драконья чешуя', 'Dragon Scales', 'Провокация, щит себе и защита союзникам.', 'Taunt, a shield for himself and defence for allies.', 3, 'none', 'shield', S('taunt', 2, to=SELF), SH(0.2, 2, to=SELF), S('defUp', 2, to=AA)),
      sk('rk_nest', 'Пламя гнезда', 'Flame of the Nest', 'Огонь по всем врагам от защиты, горение.', 'Fire on all foes scaling with defence, burn.', 4, 'none', 'fire', D(1.1, to=AE, stat='def'), S('burn', 2, 0.5, to=AE))])

hero('somnia', 'Сомния', 'Somnia', 'Хранительница снов', 'Keeper of Dreams', 'order', 'dark', 'legendary', 'healer',
     {'hp': 0.1, 'spd': 5},
     'Она стережёт сны детей Каэлмора с тех пор, как погасло Солнце. Когда в сны пришёл Король Кошмаров, Сомния впервые проснулась.',
     'She has guarded the dreams of Kaelmor’s children since the Sun went out. When the Nightmare King came into the dreams, Somnia woke for the first time.',
     pv('healBoost', ['Колыбельная', 'Лечение сильнее на 25%.'], ['Lullaby', 'Healing is 25% stronger.'], value=0.25),
     [sk('so_touch', 'Касание сна', 'Touch of Sleep', 'Удар; может усыпить (оглушение).', 'A strike; may put to sleep (stun).', 0, 'enemy', 'ray', D(1.1), S('stun', 1, 0.25)),
      sk('so_lull', 'Тихая колыбельная', 'Quiet Lullaby', 'Лечит союзников и даёт регенерацию.', 'Heals allies and gives regeneration.', 3, 'none', 'heal', H(0.2, to=AA), S('regen', 2, to=AA)),
      sk('so_wake', 'Пробуждение', 'Awakening', 'Будит павшего союзника, лечит и очищает всех.', 'Wakes a fallen ally, heals and cleanses everyone.', 5, 'none', 'dreamwake',
         RV(0.4), H(0.2, to=AA), CL(to=AA))])

hero('kain', 'Каин', 'Kain', 'Пустотный клинок', 'Void Blade', 'abyss', 'dark', 'epic', 'attacker',
     {'atk': 0.1, 'critRate': 0.04},
     'Бывший придворный Пустотного двора, которого пустота выплюнула — слишком горек. Теперь он режет тех, кто его когда-то съел.',
     'A former courtier of the Void Court whom the void spat out — too bitter to swallow. Now he cuts down those who once ate him.',
     pv('lifesteal', ['Голод клинка', 'Атаки лечат на 15% нанесённого урона.'], ['Hungry Blade', 'Attacks heal for 15% of damage dealt.'], value=0.15),
     [sk('kn_slash', 'Пустой разрез', 'Hollow Cut', 'Удар с вампиризмом.', 'A strike with lifesteal.', 0, 'enemy', 'slash', D(1.9, lifesteal=0.15)),
      sk('kn_devour', 'Пожрать свет', 'Devour Light', 'Пустота проходит сквозь врагов: снимает с них усиления и ранит всех.', 'The void passes through the foes: strips their buffs and wounds them all.', 3, 'none', 'slash', DP(to=AE), D(1.05, to=AE)),
      sk('kn_inside', 'Пустота внутри', 'The Void Within', 'Огромный удар: сильнее по ослабленным, казнит раненых.', 'A huge blow: stronger on the debuffed, executes the wounded.', 4, 'enemy', 'slash',
         D(2.9, perDebuff=0.12, execute=0.4))])

hero('astrea', 'Астрея', 'Astrea', 'Дочь звёзд', 'Daughter of the Stars', 'order', 'light', 'mythic', 'healer',
     {'hp': 0.12, 'spd': 6, 'res': 20},
     'Звезда, проглоченная Пожирателем и не согласившаяся погаснуть. В его сердце она светила сто лет — ждала, когда за ней придут.',
     'A star swallowed by the Devourer that refused to go out. In its heart she shone for a century — waiting for someone to come for her.',
     pv('startStatus', ['Свет изнутри', 'В начале боя союзники получают регенерацию на 2 хода.'], ['Light Within', 'At the start of battle allies gain regeneration for 2 turns.'],
        status='regen', turns=2, allies=True),
     [sk('as_ray', 'Звёздный луч', 'Starbeam', 'Удар и лечение самого раненого союзника.', 'A strike that heals the most wounded ally.', 0, 'enemy', 'ray', D(1.3), H(0.12, to='lowestAlly')),
      sk('as_const', 'Созвездие', 'Constellation', 'Щит и атака всем союзникам.', 'A shield and attack-up for all allies.', 3, 'none', 'shield', SH(0.18, 2, to=AA), S('atkUp', 2, to=AA)),
      sk('as_dawn', 'Новая заря', 'A New Dawn', 'Свет рождающейся звезды: воскрешает, лечит и очищает союзников, ранит врагов.', 'The light of a newborn star: revives, heals and cleanses allies, wounds the foes.', 5, 'none', 'newdawn',
         RV(0.5), H(0.3, to=AA), CL(to=AA), D(1.15, to=AE))],
     pool='gold')

# ═════════ Искупленные боссы (сюжетные, тропы Зари) ═════════
hero('morana_dawn', 'Морана', 'Morana', 'Оттаявшая зима', 'Winter Thawed', 'grove', 'tide', 'legendary', 'support',
     {'res': 25, 'hp': 0.08},
     'Она крала тепло у костров, потому что сама замерзала сто лет. Хранитель отдал ей своё — и Морана впервые заплакала тёплыми слезами.',
     'She stole warmth from the fires because she herself had been freezing for a century. The Warden gave her his — and Morana wept warm tears for the first time.',
     pv('onHit', ['Иней', 'Обычная атака с шансом 35% замедляет цель.'], ['Hoarfrost', 'Basic attack has a 35% chance to slow the target.'], status='slow', turns=2, chance=0.35),
     [sk('mor_touch', 'Касание инея', 'Touch of Rime', 'Удар; замедляет.', 'A strike; slows.', 0, 'enemy', 'ray', D(1.3), S('slow', 2, 0.45)),
      sk('mor_cover', 'Снежный покров', 'Snow Cover', 'Щит и защита всем союзникам.', 'A shield and defence for all allies.', 3, 'none', 'shield', SH(0.16, 2, to=AA), S('defUp', 2, to=AA)),
      sk('mor_hush', 'Тихая метель', 'Hushed Blizzard', 'Метель по врагам: урон, сбив шкалы хода и замедление.', 'A blizzard on the foes: damage, turn-meter drain and slow.', 4, 'none', 'winterhush',
         D(1.15, to=AE), TM(-0.25, to=AE), S('slow', 2, 0.6, to=AE))],
     art='morana', pool='story')

hero('orvin_dawn', 'Орвин', 'Orvin', 'Последний из Первых', 'Last of the First', 'order', 'light', 'legendary', 'attacker',
     {'atk': 0.1, 'critRate': 0.05},
     'Тот, кто разбил Солнце, чтобы спрятать мир. Сто лет он охранял руины своей правды. Теперь он идёт исправлять её — с тем, кто её простил.',
     'The one who shattered the Sun to hide the world. For a century he guarded the ruins of his truth. Now he walks to mend it — beside the one who forgave it.',
     pv('vsDebuffed', ['Приговор Ордена', '+20% урона по целям с ослаблениями.'], ['Order’s Verdict', '+20% damage to debuffed targets.'], value=0.2),
     [sk('orv_blade', 'Клинок присяги', 'Blade of Fealty', 'Удар, игнорирует 25% защиты.', 'A strike that ignores 25% defence.', 0, 'enemy', 'slash', D(1.9, defIgnore=0.25)),
      sk('orv_oath', 'Последняя клятва', 'The Last Oath', 'Метка на цель и атака себе.', 'Marks the target and raises his attack.', 3, 'enemy', 'slash', D(1.4), S('mark', 2), S('atkUp', 2, to=SELF)),
      sk('orv_shard', 'Осколок рассвета', 'Shard of Dawn', 'Удар осколком Солнца: огромный урон, поджигает.', 'A strike with a shard of the Sun: huge damage, ignites.', 4, 'enemy', 'dawnshard',
         D(3.2, defIgnore=0.2), S('burn', 2, 0.6))],
     art='orvin', pool='story')

hero('irel_dawn', 'Ирэль', 'Irel', 'Лунная сестра', 'Sister of the Moon', 'order', 'dark', 'legendary', 'support',
     {'spd': 6, 'acc': 25},
     'Сестра Солнца, державшая цепи Пожирателя. Она хотела усыпить мир, чтобы цепи не порвались. Хранитель показал ей, что мир можно держать и проснувшимся.',
     'The Sun’s sister who held the Devourer’s chains. She wanted the world asleep so the chains would hold. The Warden showed her the world can be held awake.',
     pv('onHit', ['Лунный холод', 'Обычная атака с шансом 30% ослабляет атаку цели.'], ['Moon Chill', 'Basic attack has a 30% chance to lower the target’s attack.'], status='atkDown', turns=2, chance=0.3),
     [sk('ire_crescent', 'Серп сестры', 'Sister’s Crescent', 'Удар с вампиризмом.', 'A strike with lifesteal.', 0, 'enemy', 'slash', D(1.3, lifesteal=0.2)),
      sk('ire_tide', 'Серебряный прилив', 'Silver Tide', 'Лечит союзников и даёт оберег.', 'Heals allies and gives a ward.', 3, 'none', 'heal', H(0.15, to=AA), S('ward', 1, to=AA)),
      sk('ire_chains', 'Цепи Луны', 'Chains of the Moon', 'Цепи сковывают врагов: урон, оглушение и немота.', 'Chains bind the foes: damage, stun and silence.', 4, 'none', 'moonchains',
         D(1.1, to=AE), S('stun', 1, 0.35, to=AE), S('silence', 1, 0.45, to=AE))],
     art='irel', pool='story')

hero('ignar_dawn', 'Игнар', 'Ignar', 'Древний дракон', 'The Ancient Dragon', 'abyss', 'fire', 'legendary', 'attacker',
     {'hp': 0.1, 'atk': 0.08},
     'Последний из великих драконов. Пустота шептала ему, что он одинок, — Хранитель пришёл и доказал обратное. Раксар снова зовёт его отцом.',
     'The last of the great dragons. The void whispered that he was alone — the Warden came and proved otherwise. Raksar calls him father again.',
     pv('lastStand', ['Драконья кровь', 'Впервые упав ниже 35% здоровья, получает щит 25% и атаку.'], ['Dragon Blood', 'The first time below 35% HP, gains a 25% shield and attack-up.'], value=0.25),
     [sk('ign_bite', 'Клыки древних', 'Ancient Fangs', 'Укус; поджигает.', 'A bite; ignites.', 0, 'enemy', 'slash', D(1.9), S('burn', 2, 0.45)),
      sk('ign_scales', 'Раскалённая чешуя', 'Molten Scales', 'Щит себе и провокация.', 'A shield for himself and taunt.', 3, 'none', 'shield', SH(0.22, 2, to=SELF), S('taunt', 2, to=SELF)),
      sk('ign_flame', 'Пламя древних', 'Flame of the Ancients', 'Дыхание дракона: огромный урон всем, горение.', 'Dragon breath: huge damage to all, burn.', 4, 'none', 'dragonflame',
         D(1.35, to=AE), S('burn', 2, 0.6, to=AE))],
     art='ignar', pool='story')


def main():
    root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    out = ['// Сгенерировано tools/content/book3_heroes.py — править генератор, не файл.',
           "import type { HeroDef, SkillDef } from '@/core/content';",
           "import type { PassiveDef } from './passives';", '',
           '/** Герои Книг III–IV: спутники глав 9–18 и искупленные боссы. */', 'export const HEROES_B3: HeroDef[] = [']
    skills, passives, en = [], {}, {}
    for h in HEROES:
        o = {k: h[k] for k in ('id', 'name', 'title', 'faction', 'element', 'rarity', 'role', 'art')}
        if h['pool']:
            o['pool'] = h['pool']
        o['skills'] = [s['id'] for s in h['skills']]
        o['mod'] = h['mod']
        o['lore'] = h['lore']
        out.append('  ' + ts_val(o) + ',')
        en[f"hero.{h['id']}.name"] = h['en']
        en[f"hero.{h['id']}.title"] = h['title_en']
        en[f"hero.{h['id']}.lore"] = h['lore_en']
        passives[h['id']] = h['passive']
        for s in h['skills']:
            skills.append(s)
            en[f"skill.{s['id']}.name"] = s['en']
            en[f"skill.{s['id']}.desc"] = s['den']
    out += ['];', '', '/** Навыки героев Книг III–IV. */', 'export const HERO_SKILLS_B3: SkillDef[] = [']
    for s in skills:
        out.append('  ' + ts_val({k: s[k] for k in ('id', 'name', 'desc', 'cooldown', 'target', 'fx', 'effects')}) + ',')
    out += ['];', '', '/** Пассивки героев Книг III–IV. */', 'export const PASSIVES_B3: Record<string, PassiveDef> = {']
    for k, v in passives.items():
        out.append(f'  {k}: {ts_val(v)},')
    out.append('};')
    open(os.path.join(root, 'src/content/book3Heroes.ts'), 'w').write('\n'.join(out) + '\n')
    p = os.path.join(root, 'src/content/en.json')
    d = json.load(open(p))
    d.update(en)
    open(p, 'w').write(json.dumps(d, ensure_ascii=False, indent=2) + '\n')
    print(len(HEROES), 'героев,', len(skills), 'навыков')


if __name__ == '__main__':
    main()
