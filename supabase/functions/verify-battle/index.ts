// @ts-nocheck
// Сгенерировано tools/edge/build.mjs — не править вручную. Edge Function verify-battle (Каэлмор).
// fingerprint: 302fd4a9 (66 файлов исходников)
import { createClient as e } from "npm:@supabase/supabase-js@2";
// src/content/book3Heroes.ts
var t = [
	{
		id: "ingrid",
		name: "Ингрид",
		title: "Северная охотница",
		faction: "grove",
		element: "tide",
		rarity: "epic",
		role: "attacker",
		art: "ingrid",
		skills: [
			"ing_spear",
			"ing_mark",
			"ing_avalanche"
		],
		mod: {
			critRate: .06,
			spd: 4
		},
		lore: "Последняя из охотников Ледяного предела. Метель забрала её деревню — Ингрид ушла за метелью, чтобы забрать деревню обратно."
	},
	{
		id: "edmund",
		name: "Эдмунд",
		title: "Хранитель архива",
		faction: "order",
		element: "light",
		rarity: "rare",
		role: "support",
		art: "edmund",
		skills: [
			"ed_tome",
			"ed_oath",
			"ed_truth"
		],
		mod: {
			res: 15,
			spd: 3
		},
		lore: "Старый библиотекарь Ордена. Он прочёл в руинах то, чего не было в летописях, — и теперь носит правду с собой, как фонарь."
	},
	{
		id: "yagna",
		name: "Ягна",
		title: "Болотная ведьма",
		faction: "ash",
		element: "thorn",
		rarity: "epic",
		role: "healer",
		art: "yagna",
		skills: [
			"yag_dart",
			"yag_brew",
			"yag_three"
		],
		mod: {
			hp: .08,
			acc: 15
		},
		lore: "Жила в топях задолго до гнили и знает каждую травинку. Говорит, что яд и лекарство — одна трава, всё дело в дозе."
	},
	{
		id: "freya",
		name: "Фрея",
		title: "Мастер шестерён",
		faction: "forge",
		element: "stone",
		rarity: "legendary",
		role: "support",
		art: "freya",
		skills: [
			"fr_wrench",
			"fr_tune",
			"fr_engine"
		],
		mod: {
			spd: 8,
			acc: 20
		},
		lore: "Гномка, что строила Великий Механизм вместе с отцом. Когда машина ожила, Фрея ушла с последним ключом от её сердца."
	},
	{
		id: "mirel",
		name: "Мирэль",
		title: "Серебряная лучница",
		faction: "grove",
		element: "light",
		rarity: "rare",
		role: "attacker",
		art: "mirel",
		skills: [
			"mir_arrow",
			"mir_volley",
			"mir_crescent"
		],
		mod: {
			critRate: .05,
			acc: 10
		},
		lore: "Послушница Лунного храма, сбежавшая, когда жрицы решили усыпить мир. Её стрелы светятся — так её находят друзья."
	},
	{
		id: "drake",
		name: "Дрейк",
		title: "Капитан бурь",
		faction: "ash",
		element: "tide",
		rarity: "legendary",
		role: "attacker",
		art: "drake",
		skills: [
			"dr_cutlass",
			"dr_pistol",
			"dr_broadside"
		],
		mod: {
			atk: .1,
			critDmg: .15
		},
		lore: "Капитан, чей корабль Кракен утащил на дно вместе с командой. Дрейк выплыл — один, с саблей в зубах и счётом к морю."
	},
	{
		id: "raksar",
		name: "Раксар",
		title: "Драконий рыцарь",
		faction: "abyss",
		element: "fire",
		rarity: "epic",
		role: "defender",
		art: "raksar",
		skills: [
			"rk_lance",
			"rk_scales",
			"rk_nest"
		],
		mod: {
			def: .12,
			hp: .08
		},
		lore: "Рыцарь, что вырос в драконьем гнезде. Игнар звал его сыном — пока пустота не зашептала дракону во сне."
	},
	{
		id: "somnia",
		name: "Сомния",
		title: "Хранительница снов",
		faction: "order",
		element: "dark",
		rarity: "legendary",
		role: "healer",
		art: "somnia",
		skills: [
			"so_touch",
			"so_lull",
			"so_wake"
		],
		mod: {
			hp: .1,
			spd: 5
		},
		lore: "Она стережёт сны детей Каэлмора с тех пор, как погасло Солнце. Когда в сны пришёл Король Кошмаров, Сомния впервые проснулась."
	},
	{
		id: "kain",
		name: "Каин",
		title: "Пустотный клинок",
		faction: "abyss",
		element: "dark",
		rarity: "epic",
		role: "attacker",
		art: "kain",
		skills: [
			"kn_slash",
			"kn_devour",
			"kn_inside"
		],
		mod: {
			atk: .1,
			critRate: .04
		},
		lore: "Бывший придворный Пустотного двора, которого пустота выплюнула — слишком горек. Теперь он режет тех, кто его когда-то съел."
	},
	{
		id: "astrea",
		name: "Астрея",
		title: "Дочь звёзд",
		faction: "order",
		element: "light",
		rarity: "mythic",
		role: "healer",
		art: "astrea",
		pool: "gold",
		skills: [
			"as_ray",
			"as_const",
			"as_dawn"
		],
		mod: {
			hp: .12,
			spd: 6,
			res: 20
		},
		lore: "Звезда, проглоченная Пожирателем и не согласившаяся погаснуть. В его сердце она светила сто лет — ждала, когда за ней придут."
	},
	{
		id: "morana_dawn",
		name: "Морана",
		title: "Оттаявшая зима",
		faction: "grove",
		element: "tide",
		rarity: "legendary",
		role: "support",
		art: "morana",
		pool: "story",
		skills: [
			"mor_touch",
			"mor_cover",
			"mor_hush"
		],
		mod: {
			res: 25,
			hp: .08
		},
		lore: "Она крала тепло у костров, потому что сама замерзала сто лет. Хранитель отдал ей своё — и Морана впервые заплакала тёплыми слезами."
	},
	{
		id: "orvin_dawn",
		name: "Орвин",
		title: "Последний из Первых",
		faction: "order",
		element: "light",
		rarity: "legendary",
		role: "attacker",
		art: "orvin",
		pool: "story",
		skills: [
			"orv_blade",
			"orv_oath",
			"orv_shard"
		],
		mod: {
			atk: .1,
			critRate: .05
		},
		lore: "Тот, кто разбил Солнце, чтобы спрятать мир. Сто лет он охранял руины своей правды. Теперь он идёт исправлять её — с тем, кто её простил."
	},
	{
		id: "irel_dawn",
		name: "Ирэль",
		title: "Лунная сестра",
		faction: "order",
		element: "dark",
		rarity: "legendary",
		role: "support",
		art: "irel",
		pool: "story",
		skills: [
			"ire_crescent",
			"ire_tide",
			"ire_chains"
		],
		mod: {
			spd: 6,
			acc: 25
		},
		lore: "Сестра Солнца, державшая цепи Пожирателя. Она хотела усыпить мир, чтобы цепи не порвались. Хранитель показал ей, что мир можно держать и проснувшимся."
	},
	{
		id: "ignar_dawn",
		name: "Игнар",
		title: "Древний дракон",
		faction: "abyss",
		element: "fire",
		rarity: "legendary",
		role: "attacker",
		art: "ignar",
		pool: "story",
		skills: [
			"ign_bite",
			"ign_scales",
			"ign_flame"
		],
		mod: {
			hp: .1,
			atk: .08
		},
		lore: "Последний из великих драконов. Пустота шептала ему, что он одинок, — Хранитель пришёл и доказал обратное. Раксар снова зовёт его отцом."
	}
], n = [
	{
		id: "ing_spear",
		name: "Ледяное копьё",
		desc: "Бросок копья; может замедлить.",
		cooldown: 0,
		target: "enemy",
		fx: "arrow",
		effects: [{
			kind: "damage",
			mult: 1.9
		}, {
			kind: "status",
			status: "slow",
			turns: 2,
			chance: .35
		}]
	},
	{
		id: "ing_mark",
		name: "След зверя",
		desc: "Удар; метка и снижение защиты.",
		cooldown: 3,
		target: "enemy",
		fx: "arrow",
		effects: [
			{
				kind: "damage",
				mult: 1.5
			},
			{
				kind: "status",
				status: "mark",
				turns: 2
			},
			{
				kind: "status",
				status: "defDown",
				turns: 2,
				chance: .6
			}
		]
	},
	{
		id: "ing_avalanche",
		name: "Лавина",
		desc: "Обрушивает снег на врагов: урон всем, сильнее по ослабленным, замедление.",
		cooldown: 4,
		target: "none",
		fx: "tide",
		effects: [{
			kind: "damage",
			mult: 1.2,
			to: "allEnemies",
			perDebuff: .12
		}, {
			kind: "status",
			to: "allEnemies",
			status: "slow",
			turns: 2,
			chance: .5
		}]
	},
	{
		id: "ed_tome",
		name: "Удар фолиантом",
		desc: "Удар; может ослабить атаку.",
		cooldown: 0,
		target: "enemy",
		fx: "hammer",
		effects: [{
			kind: "damage",
			mult: 1.2
		}, {
			kind: "status",
			status: "atkDown",
			turns: 2,
			chance: .3
		}]
	},
	{
		id: "ed_oath",
		name: "Старая клятва",
		desc: "Атака и защита всем союзникам.",
		cooldown: 3,
		target: "none",
		fx: "buff",
		effects: [{
			kind: "status",
			to: "allAllies",
			status: "atkUp",
			turns: 2
		}, {
			kind: "status",
			to: "allAllies",
			status: "defUp",
			turns: 2
		}]
	},
	{
		id: "ed_truth",
		name: "Страница истины",
		desc: "Очищает союзников и даёт им 20% шкалы хода.",
		cooldown: 4,
		target: "none",
		fx: "buff",
		effects: [{
			kind: "cleanse",
			to: "allAllies"
		}, {
			kind: "turnMeter",
			to: "allAllies",
			amount: .2
		}]
	},
	{
		id: "yag_dart",
		name: "Шип болиголова",
		desc: "Удар; может отравить.",
		cooldown: 0,
		target: "enemy",
		fx: "poison",
		effects: [{
			kind: "damage",
			mult: 1
		}, {
			kind: "status",
			status: "poison",
			turns: 2,
			chance: .2
		}]
	},
	{
		id: "yag_brew",
		name: "Болотный отвар",
		desc: "Лечит союзников и даёт регенерацию.",
		cooldown: 3,
		target: "none",
		fx: "heal",
		effects: [{
			kind: "heal",
			to: "allAllies",
			pct: .18
		}, {
			kind: "status",
			to: "allAllies",
			status: "regen",
			turns: 2
		}]
	},
	{
		id: "yag_three",
		name: "Три травы",
		desc: "Очищает и лечит союзников, может отравить врагов.",
		cooldown: 5,
		target: "none",
		fx: "heal",
		effects: [
			{
				kind: "cleanse",
				to: "allAllies"
			},
			{
				kind: "heal",
				to: "allAllies",
				pct: .15
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "poison",
				turns: 2,
				chance: .25
			}
		]
	},
	{
		id: "fr_wrench",
		name: "Ключ на восемь",
		desc: "Удар; сбивает шкалу хода.",
		cooldown: 0,
		target: "enemy",
		fx: "hammer",
		effects: [{
			kind: "damage",
			mult: 1.3
		}, {
			kind: "turnMeter",
			amount: -.15
		}]
	},
	{
		id: "fr_tune",
		name: "Тонкая настройка",
		desc: "Ускорение и 25% шкалы хода всем союзникам.",
		cooldown: 3,
		target: "none",
		fx: "buff",
		effects: [{
			kind: "status",
			to: "allAllies",
			status: "haste",
			turns: 2
		}, {
			kind: "turnMeter",
			to: "allAllies",
			amount: .25
		}]
	},
	{
		id: "fr_engine",
		name: "Малый механизм",
		desc: "Механизм бьёт по всем врагам, сбивает их шкалу хода и усиливает союзников.",
		cooldown: 4,
		target: "none",
		fx: "clockwork",
		effects: [
			{
				kind: "damage",
				mult: 1.2,
				to: "allEnemies"
			},
			{
				kind: "turnMeter",
				to: "allEnemies",
				amount: -.2
			},
			{
				kind: "status",
				to: "allAllies",
				status: "atkUp",
				turns: 2
			}
		]
	},
	{
		id: "mir_arrow",
		name: "Серебряная стрела",
		desc: "Точный выстрел.",
		cooldown: 0,
		target: "enemy",
		fx: "arrow",
		effects: [{
			kind: "damage",
			mult: 1.9
		}]
	},
	{
		id: "mir_volley",
		name: "Лунный залп",
		desc: "Стрелы по трём случайным врагам.",
		cooldown: 3,
		target: "none",
		fx: "volley",
		effects: [{
			kind: "damage",
			mult: 1,
			to: "randomEnemies3"
		}]
	},
	{
		id: "mir_crescent",
		name: "Стрела-полумесяц",
		desc: "Мощный выстрел, казнит раненых.",
		cooldown: 4,
		target: "enemy",
		fx: "arrow",
		effects: [{
			kind: "damage",
			mult: 2.8,
			execute: .5
		}]
	},
	{
		id: "dr_cutlass",
		name: "Абордажная сабля",
		desc: "Два удара; может снизить защиту.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1,
			hits: 2
		}, {
			kind: "status",
			status: "defDown",
			turns: 2,
			chance: .3
		}]
	},
	{
		id: "dr_pistol",
		name: "Пистоль",
		desc: "Выстрел, игнорирует 30% защиты.",
		cooldown: 3,
		target: "enemy",
		fx: "arrow",
		effects: [{
			kind: "damage",
			mult: 2.2,
			defIgnore: .3
		}]
	},
	{
		id: "dr_broadside",
		name: "Бортовой залп",
		desc: "Все пушки разом: урон всем, снижение защиты и шкалы хода.",
		cooldown: 4,
		target: "none",
		fx: "broadside",
		effects: [
			{
				kind: "damage",
				mult: 1.35,
				to: "allEnemies"
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "defDown",
				turns: 2,
				chance: .6
			},
			{
				kind: "turnMeter",
				to: "allEnemies",
				amount: -.15
			}
		]
	},
	{
		id: "rk_lance",
		name: "Огненное копьё",
		desc: "Удар от защиты; поджигает.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.4,
			stat: "def"
		}, {
			kind: "status",
			status: "burn",
			turns: 2,
			chance: .35
		}]
	},
	{
		id: "rk_scales",
		name: "Драконья чешуя",
		desc: "Провокация, щит себе и защита союзникам.",
		cooldown: 3,
		target: "none",
		fx: "shield",
		effects: [
			{
				kind: "status",
				to: "self",
				status: "taunt",
				turns: 2
			},
			{
				kind: "shield",
				to: "self",
				pct: .2,
				turns: 2
			},
			{
				kind: "status",
				to: "allAllies",
				status: "defUp",
				turns: 2
			}
		]
	},
	{
		id: "rk_nest",
		name: "Пламя гнезда",
		desc: "Огонь по всем врагам от защиты, горение.",
		cooldown: 4,
		target: "none",
		fx: "fire",
		effects: [{
			kind: "damage",
			mult: 1.1,
			to: "allEnemies",
			stat: "def"
		}, {
			kind: "status",
			to: "allEnemies",
			status: "burn",
			turns: 2,
			chance: .5
		}]
	},
	{
		id: "so_touch",
		name: "Касание сна",
		desc: "Удар; может усыпить (оглушение).",
		cooldown: 0,
		target: "enemy",
		fx: "ray",
		effects: [{
			kind: "damage",
			mult: 1.1
		}, {
			kind: "status",
			status: "stun",
			turns: 1,
			chance: .25
		}]
	},
	{
		id: "so_lull",
		name: "Тихая колыбельная",
		desc: "Лечит союзников и даёт регенерацию.",
		cooldown: 3,
		target: "none",
		fx: "heal",
		effects: [{
			kind: "heal",
			to: "allAllies",
			pct: .2
		}, {
			kind: "status",
			to: "allAllies",
			status: "regen",
			turns: 2
		}]
	},
	{
		id: "so_wake",
		name: "Пробуждение",
		desc: "Будит павшего союзника, лечит и очищает всех.",
		cooldown: 5,
		target: "none",
		fx: "dreamwake",
		effects: [
			{
				kind: "revive",
				to: "deadAlly",
				pct: .4
			},
			{
				kind: "heal",
				to: "allAllies",
				pct: .2
			},
			{
				kind: "cleanse",
				to: "allAllies"
			}
		]
	},
	{
		id: "kn_slash",
		name: "Пустой разрез",
		desc: "Удар с вампиризмом.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.9,
			lifesteal: .15
		}]
	},
	{
		id: "kn_devour",
		name: "Пожрать свет",
		desc: "Пустота проходит сквозь врагов: снимает с них усиления и ранит всех.",
		cooldown: 3,
		target: "none",
		fx: "slash",
		effects: [{
			kind: "dispel",
			to: "allEnemies"
		}, {
			kind: "damage",
			mult: 1.05,
			to: "allEnemies"
		}]
	},
	{
		id: "kn_inside",
		name: "Пустота внутри",
		desc: "Огромный удар: сильнее по ослабленным, казнит раненых.",
		cooldown: 4,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 2.9,
			perDebuff: .12,
			execute: .4
		}]
	},
	{
		id: "as_ray",
		name: "Звёздный луч",
		desc: "Удар и лечение самого раненого союзника.",
		cooldown: 0,
		target: "enemy",
		fx: "ray",
		effects: [{
			kind: "damage",
			mult: 1.3
		}, {
			kind: "heal",
			to: "lowestAlly",
			pct: .12
		}]
	},
	{
		id: "as_const",
		name: "Созвездие",
		desc: "Щит и атака всем союзникам.",
		cooldown: 3,
		target: "none",
		fx: "shield",
		effects: [{
			kind: "shield",
			to: "allAllies",
			pct: .18,
			turns: 2
		}, {
			kind: "status",
			to: "allAllies",
			status: "atkUp",
			turns: 2
		}]
	},
	{
		id: "as_dawn",
		name: "Новая заря",
		desc: "Свет рождающейся звезды: воскрешает, лечит и очищает союзников, ранит врагов.",
		cooldown: 5,
		target: "none",
		fx: "newdawn",
		effects: [
			{
				kind: "revive",
				to: "deadAlly",
				pct: .5
			},
			{
				kind: "heal",
				to: "allAllies",
				pct: .3
			},
			{
				kind: "cleanse",
				to: "allAllies"
			},
			{
				kind: "damage",
				mult: 1.15,
				to: "allEnemies"
			}
		]
	},
	{
		id: "mor_touch",
		name: "Касание инея",
		desc: "Удар; замедляет.",
		cooldown: 0,
		target: "enemy",
		fx: "ray",
		effects: [{
			kind: "damage",
			mult: 1.3
		}, {
			kind: "status",
			status: "slow",
			turns: 2,
			chance: .45
		}]
	},
	{
		id: "mor_cover",
		name: "Снежный покров",
		desc: "Щит и защита всем союзникам.",
		cooldown: 3,
		target: "none",
		fx: "shield",
		effects: [{
			kind: "shield",
			to: "allAllies",
			pct: .16,
			turns: 2
		}, {
			kind: "status",
			to: "allAllies",
			status: "defUp",
			turns: 2
		}]
	},
	{
		id: "mor_hush",
		name: "Тихая метель",
		desc: "Метель по врагам: урон, сбив шкалы хода и замедление.",
		cooldown: 4,
		target: "none",
		fx: "winterhush",
		effects: [
			{
				kind: "damage",
				mult: 1.15,
				to: "allEnemies"
			},
			{
				kind: "turnMeter",
				to: "allEnemies",
				amount: -.25
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "slow",
				turns: 2,
				chance: .6
			}
		]
	},
	{
		id: "orv_blade",
		name: "Клинок присяги",
		desc: "Удар, игнорирует 25% защиты.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.9,
			defIgnore: .25
		}]
	},
	{
		id: "orv_oath",
		name: "Последняя клятва",
		desc: "Метка на цель и атака себе.",
		cooldown: 3,
		target: "enemy",
		fx: "slash",
		effects: [
			{
				kind: "damage",
				mult: 1.4
			},
			{
				kind: "status",
				status: "mark",
				turns: 2
			},
			{
				kind: "status",
				to: "self",
				status: "atkUp",
				turns: 2
			}
		]
	},
	{
		id: "orv_shard",
		name: "Осколок рассвета",
		desc: "Удар осколком Солнца: огромный урон, поджигает.",
		cooldown: 4,
		target: "enemy",
		fx: "dawnshard",
		effects: [{
			kind: "damage",
			mult: 3.2,
			defIgnore: .2
		}, {
			kind: "status",
			status: "burn",
			turns: 2,
			chance: .6
		}]
	},
	{
		id: "ire_crescent",
		name: "Серп сестры",
		desc: "Удар с вампиризмом.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.3,
			lifesteal: .2
		}]
	},
	{
		id: "ire_tide",
		name: "Серебряный прилив",
		desc: "Лечит союзников и даёт оберег.",
		cooldown: 3,
		target: "none",
		fx: "heal",
		effects: [{
			kind: "heal",
			to: "allAllies",
			pct: .15
		}, {
			kind: "status",
			to: "allAllies",
			status: "ward",
			turns: 1
		}]
	},
	{
		id: "ire_chains",
		name: "Цепи Луны",
		desc: "Цепи сковывают врагов: урон, оглушение и немота.",
		cooldown: 4,
		target: "none",
		fx: "moonchains",
		effects: [
			{
				kind: "damage",
				mult: 1.1,
				to: "allEnemies"
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "stun",
				turns: 1,
				chance: .35
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "silence",
				turns: 1,
				chance: .45
			}
		]
	},
	{
		id: "ign_bite",
		name: "Клыки древних",
		desc: "Укус; поджигает.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.9
		}, {
			kind: "status",
			status: "burn",
			turns: 2,
			chance: .45
		}]
	},
	{
		id: "ign_scales",
		name: "Раскалённая чешуя",
		desc: "Щит себе и провокация.",
		cooldown: 3,
		target: "none",
		fx: "shield",
		effects: [{
			kind: "shield",
			to: "self",
			pct: .22,
			turns: 2
		}, {
			kind: "status",
			to: "self",
			status: "taunt",
			turns: 2
		}]
	},
	{
		id: "ign_flame",
		name: "Пламя древних",
		desc: "Дыхание дракона: огромный урон всем, горение.",
		cooldown: 4,
		target: "none",
		fx: "dragonflame",
		effects: [{
			kind: "damage",
			mult: 1.35,
			to: "allEnemies"
		}, {
			kind: "status",
			to: "allEnemies",
			status: "burn",
			turns: 2,
			chance: .6
		}]
	}
], r = {
	ingrid: {
		kind: "vsDebuffed",
		name: {
			ru: "Охотничий глаз",
			en: "Hunter’s Eye"
		},
		desc: {
			ru: "+20% урона по целям с ослаблениями.",
			en: "+20% damage to debuffed targets."
		},
		value: .2
	},
	edmund: {
		kind: "startStatus",
		name: {
			ru: "Первая страница",
			en: "First Page"
		},
		desc: {
			ru: "В начале боя союзники получают защиту на 2 хода.",
			en: "At the start of battle allies gain defence-up for 2 turns."
		},
		status: "defUp",
		turns: 2,
		allies: !0
	},
	yagna: {
		kind: "healBoost",
		name: {
			ru: "Знахарка",
			en: "Herbalist"
		},
		desc: {
			ru: "Лечение сильнее на 20%.",
			en: "Healing is 20% stronger."
		},
		value: .2
	},
	freya: {
		kind: "firstStrike",
		name: {
			ru: "Заведённая пружина",
			en: "Wound Spring"
		},
		desc: {
			ru: "Начинает бой с 30% шкалы хода.",
			en: "Starts battle with 30% turn meter."
		},
		value: .3
	},
	mirel: {
		kind: "execute",
		name: {
			ru: "Добивающий выстрел",
			en: "Finishing Shot"
		},
		desc: {
			ru: "+25% урона по целям с HP ниже 35%.",
			en: "+25% damage to targets below 35% HP."
		},
		value: .25
	},
	drake: {
		kind: "killRush",
		name: {
			ru: "Абордаж",
			en: "Boarding Party"
		},
		desc: {
			ru: "За добивание получает 30% шкалы хода.",
			en: "Gains 30% turn meter on a kill."
		},
		value: .3
	},
	raksar: {
		kind: "guardian",
		name: {
			ru: "Чешуя гнезда",
			en: "Nest Scales"
		},
		desc: {
			ru: "Союзники получают на 15% меньше урона, пока Раксар жив.",
			en: "Allies take 15% less damage while Raksar lives."
		},
		value: .15
	},
	somnia: {
		kind: "healBoost",
		name: {
			ru: "Колыбельная",
			en: "Lullaby"
		},
		desc: {
			ru: "Лечение сильнее на 25%.",
			en: "Healing is 25% stronger."
		},
		value: .25
	},
	kain: {
		kind: "lifesteal",
		name: {
			ru: "Голод клинка",
			en: "Hungry Blade"
		},
		desc: {
			ru: "Атаки лечат на 15% нанесённого урона.",
			en: "Attacks heal for 15% of damage dealt."
		},
		value: .15
	},
	astrea: {
		kind: "startStatus",
		name: {
			ru: "Свет изнутри",
			en: "Light Within"
		},
		desc: {
			ru: "В начале боя союзники получают регенерацию на 2 хода.",
			en: "At the start of battle allies gain regeneration for 2 turns."
		},
		status: "regen",
		turns: 2,
		allies: !0
	},
	morana_dawn: {
		kind: "onHit",
		name: {
			ru: "Иней",
			en: "Hoarfrost"
		},
		desc: {
			ru: "Обычная атака с шансом 35% замедляет цель.",
			en: "Basic attack has a 35% chance to slow the target."
		},
		status: "slow",
		turns: 2,
		chance: .35
	},
	orvin_dawn: {
		kind: "vsDebuffed",
		name: {
			ru: "Приговор Ордена",
			en: "Order’s Verdict"
		},
		desc: {
			ru: "+20% урона по целям с ослаблениями.",
			en: "+20% damage to debuffed targets."
		},
		value: .2
	},
	irel_dawn: {
		kind: "onHit",
		name: {
			ru: "Лунный холод",
			en: "Moon Chill"
		},
		desc: {
			ru: "Обычная атака с шансом 30% ослабляет атаку цели.",
			en: "Basic attack has a 30% chance to lower the target’s attack."
		},
		status: "atkDown",
		turns: 2,
		chance: .3
	},
	ignar_dawn: {
		kind: "lastStand",
		name: {
			ru: "Драконья кровь",
			en: "Dragon Blood"
		},
		desc: {
			ru: "Впервые упав ниже 35% здоровья, получает щит 25% и атаку.",
			en: "The first time below 35% HP, gains a 25% shield and attack-up."
		},
		value: .25
	}
}, i = [
	{
		id: "ardan",
		name: "Ардан",
		title: "Рыцарь Рассвета",
		faction: "order",
		element: "light",
		rarity: "legendary",
		role: "defender",
		art: "knight",
		skills: [
			"knight_strike",
			"knight_oath",
			"knight_dawn"
		],
		mod: { atk: .15 },
		lore: "Последний рыцарь, видевший целое Солнце. Носит его осколок в рукояти меча."
	},
	{
		id: "selesta",
		name: "Селеста",
		title: "Жрица Зари",
		faction: "order",
		element: "light",
		rarity: "epic",
		role: "healer",
		art: "selesta",
		skills: [
			"selesta_ray",
			"selesta_prayer",
			"selesta_hymn"
		],
		lore: "Слепая жрица, которая слышит, где Мгла тоньше всего."
	},
	{
		id: "mirna",
		name: "Мирна",
		title: "Копейщица",
		faction: "order",
		element: "tide",
		rarity: "rare",
		role: "attacker",
		art: "mirna",
		skills: ["mirna_spear", "mirna_pierce"],
		lore: "Выросла в портовом городе, который первым ушёл под воду."
	},
	{
		id: "rikht",
		name: "Рихт",
		title: "Оруженосец",
		faction: "order",
		element: "stone",
		rarity: "common",
		role: "attacker",
		art: "rikht",
		skills: ["rikht_thrust", "rikht_cry"],
		lore: "Мечтает однажды получить собственный осколок."
	},
	{
		id: "liel",
		name: "Лиэль",
		title: "Терновая лучница",
		faction: "grove",
		element: "thorn",
		rarity: "epic",
		role: "attacker",
		art: "elf",
		skills: [
			"liel_arrow",
			"liel_volley",
			"liel_roots"
		],
		lore: "Её стрелы вырастают из собственного лука."
	},
	{
		id: "saira",
		name: "Сайра",
		title: "Ветрогон",
		faction: "grove",
		element: "light",
		rarity: "epic",
		role: "support",
		art: "saira",
		skills: [
			"saira_gust",
			"saira_wind",
			"saira_storm"
		],
		lore: "Разговаривает с ветром и иногда спорит с ним."
	},
	{
		id: "tirn",
		name: "Тирн",
		title: "Древесный страж",
		faction: "grove",
		element: "thorn",
		rarity: "rare",
		role: "defender",
		art: "tirn",
		skills: [
			"tirn_branch",
			"tirn_bark",
			"tirn_wall"
		],
		lore: "Ему триста лет, и он всё ещё считает себя ростком."
	},
	{
		id: "ivy",
		name: "Ивушка",
		title: "Дриада ручья",
		faction: "grove",
		element: "tide",
		rarity: "common",
		role: "healer",
		art: "ivy",
		skills: ["ivy_drop", "ivy_dew"],
		lore: "Где она проходит, трава растёт быстрее."
	},
	{
		id: "veila",
		name: "Вейла",
		title: "Плакальщица глубин",
		faction: "ash",
		element: "tide",
		rarity: "legendary",
		role: "support",
		art: "veila",
		skills: [
			"veila_wail",
			"veila_chains",
			"veila_song"
		],
		lore: "Её песню слышат даже те, кто давно утонул."
	},
	{
		id: "mortis",
		name: "Мортис",
		title: "Пепельный жрец",
		faction: "ash",
		element: "dark",
		rarity: "epic",
		role: "healer",
		art: "necro",
		skills: [
			"mortis_scythe",
			"mortis_call",
			"mortis_shroud"
		],
		lore: "Возвращает живым силы, которые забрал у мёртвых."
	},
	{
		id: "karr",
		name: "Карр",
		title: "Чумной ворон",
		faction: "ash",
		element: "dark",
		rarity: "rare",
		role: "attacker",
		art: "karr",
		skills: ["karr_peck", "karr_plague"],
		lore: "Наполовину птица, наполовину туча мошкары."
	},
	{
		id: "grav",
		name: "Грав",
		title: "Костяной страж",
		faction: "ash",
		element: "dark",
		rarity: "common",
		role: "defender",
		art: "grav",
		skills: ["grav_bash", "grav_taunt"],
		lore: "Охраняет склеп, хотя давно забыл, чей."
	},
	{
		id: "kharras",
		name: "Кхаррас",
		title: "Князь пепла",
		faction: "abyss",
		element: "fire",
		rarity: "legendary",
		role: "attacker",
		art: "demon",
		skills: [
			"khar_claws",
			"khar_inferno",
			"khar_rage"
		],
		lore: "Ушёл из Бездны, когда понял, что Мгла сожрёт и её."
	},
	{
		id: "sirra",
		name: "Сирра",
		title: "Огненный хлыст",
		faction: "abyss",
		element: "fire",
		rarity: "epic",
		role: "attacker",
		art: "sirra",
		skills: [
			"sirra_whip",
			"sirra_ring",
			"sirra_brand"
		],
		lore: "Бывшая надсмотрщица кузен Бездны."
	},
	{
		id: "azgar",
		name: "Азгар",
		title: "Чернокнижник",
		faction: "abyss",
		element: "dark",
		rarity: "rare",
		role: "support",
		art: "azgar",
		skills: [
			"azgar_bolt",
			"azgar_curse",
			"azgar_eye"
		],
		lore: "Его фамильяр — глаз, который видит слабые места."
	},
	{
		id: "chirk",
		name: "Чирк",
		title: "Бес-проказник",
		faction: "abyss",
		element: "fire",
		rarity: "common",
		role: "attacker",
		art: "chirk",
		skills: ["chirk_fork", "chirk_prank"],
		lore: "Сбежал из Бездны ради пирогов Лагеря."
	},
	{
		id: "torvald",
		name: "Торвальд",
		title: "Рунный молот",
		faction: "forge",
		element: "stone",
		rarity: "legendary",
		role: "defender",
		art: "torvald",
		skills: [
			"torv_rune",
			"torv_ward",
			"torv_quake"
		],
		lore: "Выковал первую печать, сдерживающую Мглу."
	},
	{
		id: "grimsa",
		name: "Гримса",
		title: "Канонирша",
		faction: "forge",
		element: "fire",
		rarity: "epic",
		role: "attacker",
		art: "grimsa",
		skills: [
			"grimsa_shot",
			"grimsa_barrage",
			"grimsa_charge"
		],
		lore: "Считает, что любую проблему решает калибр побольше."
	},
	{
		id: "brum",
		name: "Брум",
		title: "Щит клана",
		faction: "forge",
		element: "stone",
		rarity: "rare",
		role: "defender",
		art: "dwarf",
		skills: [
			"brum_hammer",
			"brum_bulwark",
			"brum_challenge"
		],
		lore: "Его борода видела больше битв, чем он сам."
	},
	{
		id: "dorn",
		name: "Дорн",
		title: "Подмастерье",
		faction: "forge",
		element: "stone",
		rarity: "common",
		role: "support",
		art: "dorn",
		skills: ["dorn_pick", "dorn_brew"],
		lore: "Варит эль лучше, чем куёт. Пока что."
	},
	{
		id: "valeria",
		name: "Валерия",
		title: "Паладин зари",
		faction: "order",
		element: "light",
		rarity: "epic",
		role: "attacker",
		art: "valeria",
		skills: [
			"valeria_smite",
			"valeria_judgement",
			"valeria_aegis"
		],
		lore: "Ведёт в бой знамя Ордена и молот, освящённый в последнем рассвете."
	},
	{
		id: "tobias",
		name: "Тобиас",
		title: "Арбалетчик",
		faction: "order",
		element: "stone",
		rarity: "common",
		role: "attacker",
		art: "tobias",
		skills: ["tobias_bolt", "tobias_pin"],
		lore: "Стреляет точно, говорит много."
	},
	{
		id: "olkha",
		name: "Ольха",
		title: "Друид-медведица",
		faction: "grove",
		element: "thorn",
		rarity: "legendary",
		role: "attacker",
		art: "olkha",
		skills: [
			"olkha_maul",
			"olkha_roar",
			"olkha_regrowth"
		],
		mod: { hp: .15 },
		lore: "Когда Мгла сожгла её рощу, она приняла облик зверя и больше его не меняла."
	},
	{
		id: "fyu",
		name: "Фью",
		title: "Фея-светлячок",
		faction: "grove",
		element: "light",
		rarity: "rare",
		role: "healer",
		art: "fyu",
		skills: [
			"fyu_spark",
			"fyu_glow",
			"fyu_dance"
		],
		mod: { spd: 6 },
		lore: "Маленькая, быстрая и очень громкая."
	},
	{
		id: "ragna",
		name: "Рагна",
		title: "Рыцарь смерти",
		faction: "ash",
		element: "dark",
		rarity: "epic",
		role: "defender",
		art: "ragna",
		skills: [
			"ragna_cleave",
			"ragna_grave",
			"ragna_reap"
		],
		lore: "Дала клятву защищать живых — и сдержала её даже после смерти."
	},
	{
		id: "whisper",
		name: "Шёпот",
		title: "Тень",
		faction: "ash",
		element: "dark",
		rarity: "rare",
		role: "attacker",
		art: "whisper",
		skills: ["whisper_stab", "whisper_mark"],
		mod: {
			spd: 8,
			critRate: .1
		},
		lore: "Никто не видел его лица. Даже он сам."
	},
	{
		id: "ifrita",
		name: "Ифрита",
		title: "Повелительница пламени",
		faction: "abyss",
		element: "fire",
		rarity: "legendary",
		role: "support",
		art: "ifrita",
		skills: [
			"ifrita_flare",
			"ifrita_storm",
			"ifrita_kindle"
		],
		mod: { atk: .2 },
		lore: "Дочь Горнила. Её волосы горят ярче, когда она злится."
	},
	{
		id: "grom",
		name: "Гром",
		title: "Огр-громила",
		faction: "abyss",
		element: "stone",
		rarity: "common",
		role: "defender",
		art: "grom",
		skills: ["grom_club", "grom_bellow"],
		mod: { hp: .1 },
		lore: "Работал вышибалой в таверне Бездны. Работу любил."
	},
	{
		id: "sigrun",
		name: "Сигрун",
		title: "Валькирия рун",
		faction: "forge",
		element: "tide",
		rarity: "epic",
		role: "healer",
		art: "sigrun",
		skills: [
			"sigrun_spear",
			"sigrun_hymn",
			"sigrun_valhalla"
		],
		lore: "Провожает павших гномов в чертоги и иногда возвращает их обратно."
	},
	{
		id: "vint",
		name: "Винт",
		title: "Инженер",
		faction: "forge",
		element: "stone",
		rarity: "rare",
		role: "support",
		art: "vint",
		skills: [
			"vint_wrench",
			"vint_turret",
			"vint_tune"
		],
		lore: "Собрал турель из старого котла и гордится этим."
	},
	{
		id: "nocta",
		name: "Нокта",
		title: "Вдова Сумрака",
		faction: "abyss",
		element: "dark",
		rarity: "epic",
		role: "attacker",
		art: "nocta",
		skills: [
			"nocta_cut",
			"nocta_reap",
			"nocta_eclipse"
		],
		mod: { critRate: .08 },
		pool: "void",
		lore: "Танцует на границе света и тени. Её клинки оставляют раны, которые чернеют к утру."
	},
	{
		id: "aurel",
		name: "Аурэль",
		title: "Страж Полудня",
		faction: "order",
		element: "light",
		rarity: "epic",
		role: "healer",
		art: "aurel",
		skills: [
			"aurel_ray",
			"aurel_noon",
			"aurel_aegis"
		],
		mod: { hp: .1 },
		pool: "void",
		lore: "Хранит последний полдень мира в стеклянной лампе. Пока она горит, никто рядом не падёт."
	},
	{
		id: "iren",
		name: "Ирэн",
		title: "Звёздная лучница",
		faction: "grove",
		element: "light",
		rarity: "rare",
		role: "attacker",
		art: "iren",
		skills: [
			"iren_shot",
			"iren_rain",
			"iren_mark"
		],
		mod: { spd: 4 },
		pool: "void",
		lore: "Стреляет только в сумерках, когда звёзды уже видны, а Мгла ещё нет."
	},
	{
		id: "morok",
		name: "Морок",
		title: "Сумеречный шут",
		faction: "ash",
		element: "dark",
		rarity: "legendary",
		role: "support",
		art: "morok",
		skills: [
			"morok_jest",
			"morok_dusk",
			"morok_masquerade"
		],
		mod: {
			spd: 8,
			acc: 20
		},
		pool: "void",
		lore: "Никто не видел его лица дважды. Говорят, он украл у Мглы её смех."
	},
	{
		id: "solarion",
		name: "Соларион",
		title: "Солнечный император",
		faction: "order",
		element: "fire",
		rarity: "mythic",
		role: "attacker",
		art: "solarion",
		skills: [
			"sol_blade",
			"sol_flare",
			"sol_judgement"
		],
		mod: {
			atk: .1,
			critDmg: .15
		},
		pool: "gold",
		lore: "Император павшего Солнца. Его корона — последний луч, который ещё греет Каэлмор."
	},
	{
		id: "thalassa",
		name: "Таласса",
		title: "Владычица глубин",
		faction: "ash",
		element: "tide",
		rarity: "mythic",
		role: "healer",
		art: "thalassa",
		skills: [
			"thal_wave",
			"thal_tide",
			"thal_abyss"
		],
		mod: { hp: .15 },
		pool: "gold",
		lore: "Помнит мир до потопа. Приливы слушаются её голоса, как дети."
	},
	{
		id: "gorran",
		name: "Горран",
		title: "Сердце горы",
		faction: "forge",
		element: "stone",
		rarity: "mythic",
		role: "defender",
		art: "gorran",
		skills: [
			"gor_slam",
			"gor_bastion",
			"gor_quake"
		],
		mod: {
			def: .15,
			hp: .1
		},
		pool: "gold",
		lore: "Гора, которая однажды решила встать и пойти защищать тех, кто жил у её подножия."
	},
	{
		id: "verdis",
		name: "Вердис",
		title: "Древо мира",
		faction: "grove",
		element: "thorn",
		rarity: "mythic",
		role: "support",
		art: "verdis",
		skills: [
			"ver_thorn",
			"ver_bloom",
			"ver_wither"
		],
		mod: {
			acc: 25,
			spd: 4
		},
		pool: "gold",
		lore: "Корни Вердис проросли сквозь все миры. Каждый её лист — чья-то спасённая жизнь."
	},
	{
		id: "ilia",
		name: "Илия",
		title: "Солнцеликая",
		faction: "order",
		element: "light",
		rarity: "legendary",
		role: "healer",
		art: "ilia",
		skills: [
			"ilia_ray",
			"ilia_dawn",
			"ilia_rebirth"
		],
		mod: {
			hp: .12,
			spd: 4
		},
		pool: "fusion",
		lore: "Четыре клятвы Ордена слились в одну — так родилась та, что возвращает рассвет павшим."
	},
	{
		id: "skarn",
		name: "Скарн",
		title: "Владыка Пепла",
		faction: "abyss",
		element: "fire",
		rarity: "legendary",
		role: "attacker",
		art: "skarn",
		skills: [
			"skarn_cleave",
			"skarn_inferno",
			"skarn_doom"
		],
		mod: {
			atk: .12,
			critDmg: .1
		},
		pool: "fusion",
		lore: "Выкован в Горниле из четырёх демонов. Помнит голоса каждого — и все они хотят огня."
	},
	{
		id: "lilith",
		name: "Лилит",
		title: "Суккуба Горнила",
		faction: "abyss",
		element: "dark",
		rarity: "legendary",
		role: "support",
		art: "lilith",
		skills: [
			"lilith_kiss",
			"lilith_charm",
			"lilith_night"
		],
		mod: {
			spd: 6,
			res: 20
		},
		lore: "Она продавала сны демонам Горнила, пока не увидела во сне Пожирателя. С тех пор продаёт только кошмары — его слугам."
	},
	{
		id: "elvira",
		name: "Эльвира",
		title: "Багровая графиня",
		faction: "ash",
		element: "dark",
		rarity: "epic",
		role: "attacker",
		art: "elvira",
		skills: [
			"elvira_bite",
			"elvira_swarm",
			"elvira_moon"
		],
		mod: { critRate: .06 },
		lore: "Последняя хозяйка замка на краю пустошей. Пьёт только кровь тех, кто служит Мгле — и очень придирчива к вкусу."
	},
	{
		id: "taira",
		name: "Тайра",
		title: "Воительница прайда",
		faction: "grove",
		element: "thorn",
		rarity: "epic",
		role: "attacker",
		art: "taira",
		skills: [
			"taira_spear",
			"taira_pounce",
			"taira_roar"
		],
		mod: {
			atk: .06,
			spd: 4
		},
		lore: "Вожак прайда амазонок из южных зарослей. Говорит, что Мгла пахнет мокрой шерстью, и терпеть её не может."
	},
	{
		id: "marina",
		name: "Марина",
		title: "Жемчужная дева",
		faction: "order",
		element: "tide",
		rarity: "rare",
		role: "healer",
		art: "marina",
		skills: [
			"marina_splash",
			"marina_pearl",
			"marina_tide"
		],
		mod: { hp: .05 },
		lore: "Ныряльщица из того же затонувшего порта, что и Мирна. Нашла на дне жемчужину, которая светится, как осколок зари."
	},
	{
		id: "aerin",
		name: "Аэрин",
		title: "Клинок за золото",
		faction: "forge",
		element: "light",
		rarity: "rare",
		role: "attacker",
		art: "aerin",
		skills: [
			"aerin_slash",
			"aerin_vial",
			"aerin_vanish"
		],
		mod: { critDmg: .1 },
		lore: "Эльфийка-наёмница, которой гномы платят чистым золотом. Работает быстро, торгуется долго, промахивается никогда."
	},
	{
		id: "irma",
		name: "Ирма",
		title: "Свет под водой",
		faction: "order",
		element: "tide",
		rarity: "legendary",
		role: "healer",
		art: "abbess",
		pool: "story",
		skills: [
			"irma_lantern",
			"irma_prayer",
			"irma_rite"
		],
		mod: {
			hp: .1,
			res: 25
		},
		lore: "Сто лет она держала свет под толщей воды, чтобы небо его не увидело. Теперь учится держать его на ладони — для живых."
	},
	{
		id: "ashkar",
		name: "Ашкар",
		title: "Владыка Углей",
		faction: "abyss",
		element: "fire",
		rarity: "legendary",
		role: "defender",
		art: "emberlord",
		pool: "story",
		skills: [
			"ashkar_hammer",
			"ashkar_chains",
			"ashkar_forgefall"
		],
		mod: {
			def: .12,
			hp: .08
		},
		lore: "Год он ковал чужую волю и сковал из семи осколков корону. Цепи порваны — молот служит теперь тем, кого он чуть не погубил."
	},
	{
		id: "nyxara",
		name: "Никсара",
		title: "Королева Затмения",
		faction: "abyss",
		element: "dark",
		rarity: "mythic",
		role: "support",
		art: "eclipse_queen",
		pool: "story",
		skills: [
			"nyx_veil",
			"nyx_shadow",
			"nyx_blacksun"
		],
		mod: {
			spd: 8,
			acc: 30
		},
		lore: "Дочь Солнца, что первой ударила по отцу, увидев глаз в пустоте. Сто лет держала тень одна — теперь делит её с Хранителем."
	},
	{
		id: "varkan",
		name: "Варкан",
		title: "Король Бурь",
		faction: "forge",
		element: "tide",
		rarity: "legendary",
		role: "attacker",
		art: "storm_king",
		pool: "story",
		skills: [
			"var_bolt",
			"var_storm",
			"var_throne"
		],
		mod: {
			atk: .08,
			critRate: .06
		},
		lore: "Хотел вернуть миру свет и зажёг маяк для Пожирателя. Корону отдал, молнии оставил — чтобы бить ими по тем, кто идёт на огонь."
	},
	{
		id: "sahra",
		name: "Сахра",
		title: "Дочь дюн",
		faction: "ash",
		element: "fire",
		rarity: "legendary",
		role: "support",
		art: "sahra",
		skills: [
			"sahra_sand",
			"sahra_mirage",
			"sahra_sunstorm"
		],
		mod: {
			spd: 6,
			acc: 20
		},
		lore: "Пустыня — это море, которое Солнце выпило досуха. Сахра водит караваны по осколкам и знает, где песок помнит свет."
	},
	{
		id: "kaelen",
		name: "Кайлен",
		title: "Звёздный странник",
		faction: "order",
		element: "light",
		rarity: "epic",
		role: "attacker",
		art: "kaelen",
		skills: [
			"kael_shot",
			"kael_mark",
			"kael_lance"
		],
		mod: {
			critRate: .05,
			spd: 4
		},
		lore: "Последний из звездочётов Ордена. Его стрелы летят по линиям созвездий — и не промахиваются, пока звёзды видны."
	},
	...t
], a = [
	{
		id: "frost_wolf",
		name: "Ледяной волк",
		element: "tide",
		role: "attacker",
		art: "frost_wolf",
		skills: ["fw_bite", "fw_pack"],
		mod: {
			spd: 8,
			hp: -.1
		}
	},
	{
		id: "rime_archer",
		name: "Инеевая лучница",
		element: "tide",
		role: "attacker",
		art: "rime_archer",
		skills: ["ra_shot", "ra_volley"],
		mod: { critRate: .08 }
	},
	{
		id: "frost_troll",
		name: "Снежный тролль",
		element: "stone",
		role: "defender",
		art: "frost_troll",
		skills: ["ft_club", "ft_hide"],
		mod: {
			hp: .25,
			def: .1,
			spd: -6
		}
	},
	{
		id: "ice_maiden",
		name: "Ледяная дева",
		element: "tide",
		role: "support",
		art: "ice_maiden",
		skills: ["im_kiss", "im_veil"],
		mod: { acc: 25 }
	},
	{
		id: "morana",
		name: "Морана, Зимняя ведьма",
		element: "tide",
		role: "support",
		art: "morana",
		skills: [
			"mo_shard",
			"mo_blizzard",
			"mo_heart",
			"mo_eternal"
		],
		mod: {
			hp: .2,
			atk: .12
		},
		boss: !0
	},
	{
		id: "warden_ghost",
		name: "Призрак Хранителя",
		element: "light",
		role: "attacker",
		art: "warden_ghost",
		skills: ["wg_blade", "wg_judgement"],
		mod: { atk: .08 }
	},
	{
		id: "gargoyle",
		name: "Горгулья",
		element: "stone",
		role: "defender",
		art: "gargoyle",
		skills: ["ga_claw", "ga_perch"],
		mod: {
			def: .2,
			hp: .1
		},
		thorns: .08
	},
	{
		id: "lich_scribe",
		name: "Лич-летописец",
		element: "dark",
		role: "support",
		art: "lich_scribe",
		skills: ["ls_ink", "ls_page"],
		mod: { acc: 30 }
	},
	{
		id: "oath_knight",
		name: "Клятвенный рыцарь",
		element: "light",
		role: "defender",
		art: "oath_knight",
		skills: ["ok_strike", "ok_vow"],
		mod: {
			hp: .15,
			def: .12
		}
	},
	{
		id: "orvin",
		name: "Орвин, Первый Хранитель",
		element: "light",
		role: "attacker",
		art: "orvin",
		skills: [
			"or_shard",
			"or_sentence",
			"or_oath",
			"or_shatter"
		],
		mod: {
			atk: .15,
			hp: .2
		},
		boss: !0
	},
	{
		id: "bog_toad",
		name: "Болотная жаба",
		element: "thorn",
		role: "attacker",
		art: "bog_toad",
		skills: ["bt_tongue", "bt_spit"],
		mod: { hp: .1 }
	},
	{
		id: "mire_wisp",
		name: "Болотный огонёк",
		element: "thorn",
		role: "support",
		art: "mire_wisp",
		skills: ["mw_lure", "mw_glow"],
		mod: {
			spd: 10,
			hp: -.15
		}
	},
	{
		id: "rot_golem",
		name: "Гнилой голем",
		element: "thorn",
		role: "defender",
		art: "rot_golem",
		skills: ["rg_slam", "rg_bloat"],
		mod: {
			hp: .3,
			spd: -8
		},
		thorns: .1
	},
	{
		id: "plague_doctor",
		name: "Чумной лекарь",
		element: "dark",
		role: "healer",
		art: "plague_doctor",
		skills: ["pd_lancet", "pd_cure"],
		mod: { acc: 20 }
	},
	{
		id: "rot_mother",
		name: "Мать Гнили",
		element: "thorn",
		role: "support",
		art: "rot_mother",
		skills: [
			"rm_lash",
			"rm_swarm",
			"rm_brood",
			"rm_bloom"
		],
		mod: {
			hp: .3,
			atk: .1
		},
		boss: !0,
		thorns: .1
	},
	{
		id: "clock_guard",
		name: "Заводной страж",
		element: "stone",
		role: "defender",
		art: "clock_guard",
		skills: ["cg_piston", "cg_plate"],
		mod: {
			def: .2,
			hp: .1
		}
	},
	{
		id: "steam_spider",
		name: "Паровой паук",
		element: "fire",
		role: "attacker",
		art: "steam_spider",
		skills: ["ss_leg", "ss_steam"],
		mod: { spd: 8 }
	},
	{
		id: "brass_gunner",
		name: "Латунный канонир",
		element: "fire",
		role: "attacker",
		art: "brass_gunner",
		skills: ["bg_shot", "bg_cannon"],
		mod: {
			atk: .1,
			critDmg: .2
		}
	},
	{
		id: "gear_tinker",
		name: "Ведун шестерён",
		element: "stone",
		role: "support",
		art: "gear_tinker",
		skills: ["gt_wrench", "gt_wind"],
		mod: { spd: 6 }
	},
	{
		id: "grand_engine",
		name: "Великий Механизм",
		element: "stone",
		role: "defender",
		art: "grand_engine",
		skills: [
			"ge_hammer",
			"ge_gears",
			"ge_repair",
			"ge_core"
		],
		mod: {
			hp: .3,
			def: .15
		},
		boss: !0,
		thorns: .05
	},
	{
		id: "moon_moth",
		name: "Лунная моль",
		element: "dark",
		role: "support",
		art: "moon_moth",
		skills: ["mm_dust", "mm_wings"],
		mod: {
			spd: 10,
			hp: -.15
		}
	},
	{
		id: "werewolf",
		name: "Оборотень",
		element: "dark",
		role: "attacker",
		art: "werewolf",
		skills: ["ww_rend", "ww_frenzy"],
		mod: {
			atk: .12,
			spd: 6
		}
	},
	{
		id: "silver_sentinel",
		name: "Серебряный страж",
		element: "light",
		role: "defender",
		art: "silver_sentinel",
		skills: ["sv_bash", "sv_ward"],
		mod: {
			def: .18,
			hp: .15
		}
	},
	{
		id: "moon_priestess",
		name: "Лунная жрица",
		element: "light",
		role: "healer",
		art: "moon_priestess",
		skills: ["mp_ray", "mp_hymn"],
		mod: { acc: 20 }
	},
	{
		id: "irel",
		name: "Ирэль, Лунная владычица",
		element: "dark",
		role: "support",
		art: "irel",
		skills: [
			"ir_crescent",
			"ir_eclipse",
			"ir_tide",
			"ir_sleep"
		],
		mod: {
			hp: .25,
			atk: .05,
			spd: 4
		},
		boss: !0
	},
	{
		id: "corsair",
		name: "Корсар-утопленник",
		element: "tide",
		role: "attacker",
		art: "corsair",
		skills: ["co_cutlass", "co_pistol"],
		mod: {
			atk: .1,
			critRate: .06
		}
	},
	{
		id: "sharkman",
		name: "Акулолюд",
		element: "tide",
		role: "attacker",
		art: "sharkman",
		skills: ["sm_bite", "sm_frenzy"],
		mod: {
			atk: .15,
			hp: .1
		}
	},
	{
		id: "reef_golem",
		name: "Рифовый голем",
		element: "stone",
		role: "defender",
		art: "reef_golem",
		skills: ["rf_slam", "rf_shell"],
		mod: {
			hp: .3,
			def: .15,
			spd: -8
		},
		thorns: .12
	},
	{
		id: "sea_witch",
		name: "Морская ведьма",
		element: "tide",
		role: "support",
		art: "sea_witch",
		skills: ["sw_hex", "sw_storm"],
		mod: { acc: 25 }
	},
	{
		id: "kraken",
		name: "Кракен",
		element: "tide",
		role: "attacker",
		art: "kraken",
		skills: [
			"kr_tentacle",
			"kr_whirl",
			"kr_ink",
			"kr_deep"
		],
		mod: {
			hp: .4,
			atk: .15
		},
		boss: !0
	},
	{
		id: "drakonid",
		name: "Драконид",
		element: "fire",
		role: "attacker",
		art: "drakonid",
		skills: ["dk_claw", "dk_roar"],
		mod: {
			atk: .12,
			def: .05
		}
	},
	{
		id: "wyvern",
		name: "Виверна",
		element: "fire",
		role: "attacker",
		art: "wyvern",
		skills: ["wv_dive", "wv_sting"],
		mod: {
			spd: 10,
			hp: -.05
		}
	},
	{
		id: "dragon_guard",
		name: "Страж гнезда",
		element: "stone",
		role: "defender",
		art: "dragon_guard",
		skills: ["dg_tail", "dg_scale"],
		mod: {
			hp: .25,
			def: .18
		},
		thorns: .08
	},
	{
		id: "ash_shaman",
		name: "Шаман пепла",
		element: "fire",
		role: "healer",
		art: "ash_shaman",
		skills: ["as_ember", "as_rite"],
		mod: { acc: 20 }
	},
	{
		id: "ignar",
		name: "Игнар, Древний дракон",
		element: "fire",
		role: "attacker",
		art: "ignar",
		skills: [
			"ig_bite",
			"ig_wings",
			"ig_scales",
			"ig_inferno"
		],
		mod: {
			hp: .3,
			atk: .12
		},
		boss: !0,
		thorns: .05
	},
	{
		id: "sleep_wisp",
		name: "Дрёма",
		element: "light",
		role: "support",
		art: "sleep_wisp",
		skills: ["sl_yawn", "sl_lull"],
		mod: {
			spd: 10,
			hp: -.15
		}
	},
	{
		id: "nightmare",
		name: "Кошмар",
		element: "dark",
		role: "attacker",
		art: "nightmare",
		skills: ["nm_trample", "nm_gallop"],
		mod: {
			spd: 8,
			atk: .1
		}
	},
	{
		id: "dream_keeper",
		name: "Страж снов",
		element: "light",
		role: "defender",
		art: "dream_keeper",
		skills: ["dkp_bash", "dkp_lull"],
		mod: {
			hp: .2,
			def: .15
		}
	},
	{
		id: "faceless",
		name: "Безликий",
		element: "dark",
		role: "attacker",
		art: "faceless",
		skills: ["fl_mirror", "fl_erase"],
		mod: {
			atk: .15,
			critRate: .08
		}
	},
	{
		id: "nightmare_king",
		name: "Король Кошмаров",
		element: "dark",
		role: "support",
		art: "nightmare_king",
		skills: [
			"nk_terror",
			"nk_maze",
			"nk_crown",
			"nk_endless"
		],
		mod: {
			hp: .35,
			atk: .18,
			spd: 6
		},
		boss: !0
	},
	{
		id: "soul_eater",
		name: "Душеед",
		element: "dark",
		role: "attacker",
		art: "soul_eater",
		skills: ["se_drain", "se_feast"],
		mod: { atk: .15 }
	},
	{
		id: "void_jester",
		name: "Шут пустоты",
		element: "dark",
		role: "support",
		art: "void_jester",
		skills: ["vj_trick", "vj_laugh"],
		mod: {
			spd: 10,
			acc: 30
		}
	},
	{
		id: "void_knight",
		name: "Рыцарь пустоты",
		element: "dark",
		role: "defender",
		art: "void_knight",
		skills: ["vk_blade", "vk_oath"],
		mod: {
			hp: .25,
			def: .2
		},
		thorns: .1
	},
	{
		id: "void_prince",
		name: "Князь Пустоты",
		element: "dark",
		role: "attacker",
		art: "void_prince",
		skills: [
			"vp_grasp",
			"vp_court",
			"vp_crown",
			"vp_devour"
		],
		mod: {
			hp: .4,
			atk: .22
		},
		boss: !0,
		thorns: .1
	},
	{
		id: "void_maw",
		name: "Пасть пустоты",
		element: "dark",
		role: "attacker",
		art: "void_maw",
		skills: ["vm2_bite", "vm2_gulp"],
		mod: {
			atk: .18,
			hp: .1
		}
	},
	{
		id: "star_shepherd",
		name: "Пастырь мёртвых звёзд",
		element: "light",
		role: "healer",
		art: "star_shepherd",
		skills: ["sh_crook", "sh_flock"],
		mod: {
			acc: 25,
			hp: .1
		}
	},
	{
		id: "devourer",
		name: "Пожиратель звёзд",
		element: "dark",
		role: "attacker",
		art: "devourer",
		skills: [
			"dv_maw",
			"dv_starfall",
			"dv_hunger",
			"dv_end"
		],
		mod: {
			hp: .5,
			atk: .25,
			spd: 6
		},
		boss: !0,
		thorns: .12
	}
], o = [
	{
		id: "fw_bite",
		name: "Ледяные клыки",
		desc: "Укус; может замедлить.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.3
		}, {
			kind: "status",
			status: "slow",
			turns: 2,
			chance: .3
		}]
	},
	{
		id: "fw_pack",
		name: "Вой стаи",
		desc: "Ускоряет союзников.",
		cooldown: 3,
		target: "none",
		fx: "buff",
		effects: [{
			kind: "status",
			to: "allAllies",
			status: "haste",
			turns: 2
		}, {
			kind: "turnMeter",
			to: "allAllies",
			amount: .15
		}]
	},
	{
		id: "ra_shot",
		name: "Инеевая стрела",
		desc: "Точный выстрел.",
		cooldown: 0,
		target: "enemy",
		fx: "arrow",
		effects: [{
			kind: "damage",
			mult: 1.45
		}]
	},
	{
		id: "ra_volley",
		name: "Град сосулек",
		desc: "Залп по всем героям; может замедлить.",
		cooldown: 3,
		target: "none",
		fx: "volley",
		effects: [{
			kind: "damage",
			mult: .95,
			to: "allEnemies"
		}, {
			kind: "status",
			to: "allEnemies",
			status: "slow",
			turns: 1,
			chance: .35
		}]
	},
	{
		id: "ft_club",
		name: "Ледяная дубина",
		desc: "Тяжёлый удар от здоровья.",
		cooldown: 0,
		target: "enemy",
		fx: "hammer",
		effects: [{
			kind: "damage",
			mult: .16,
			stat: "hp"
		}]
	},
	{
		id: "ft_hide",
		name: "Шкура вечной мерзлоты",
		desc: "Щит себе и провокация.",
		cooldown: 3,
		target: "none",
		fx: "shield",
		effects: [{
			kind: "shield",
			to: "self",
			pct: .2,
			turns: 2
		}, {
			kind: "status",
			to: "self",
			status: "taunt",
			turns: 2
		}]
	},
	{
		id: "im_kiss",
		name: "Холодный поцелуй",
		desc: "Удар; может оглушить.",
		cooldown: 0,
		target: "enemy",
		fx: "ray",
		effects: [{
			kind: "damage",
			mult: 1.15
		}, {
			kind: "status",
			status: "stun",
			turns: 1,
			chance: .2
		}]
	},
	{
		id: "im_veil",
		name: "Морозная вуаль",
		desc: "Щит и оберег союзникам.",
		cooldown: 4,
		target: "none",
		fx: "shield",
		effects: [{
			kind: "shield",
			to: "allAllies",
			pct: .12,
			turns: 2
		}, {
			kind: "status",
			to: "allAllies",
			status: "ward",
			turns: 1
		}]
	},
	{
		id: "mo_shard",
		name: "Осколок зимы",
		desc: "Удар льдом; замедляет.",
		cooldown: 0,
		target: "enemy",
		fx: "ray",
		effects: [{
			kind: "damage",
			mult: 1.6
		}, {
			kind: "status",
			status: "slow",
			turns: 2,
			chance: .5
		}]
	},
	{
		id: "mo_blizzard",
		name: "Метель",
		desc: "Буря по всем героям, сбивает шкалу хода.",
		cooldown: 3,
		target: "none",
		fx: "storm",
		effects: [{
			kind: "damage",
			mult: 1.25,
			to: "allEnemies"
		}, {
			kind: "turnMeter",
			to: "allEnemies",
			amount: -.15
		}]
	},
	{
		id: "mo_heart",
		name: "Ледяное сердце",
		desc: "Крадёт тепло: лечит союзников и даёт им защиту.",
		cooldown: 4,
		target: "none",
		fx: "heal",
		effects: [{
			kind: "heal",
			to: "allAllies",
			pct: .12
		}, {
			kind: "status",
			to: "allAllies",
			status: "defUp",
			turns: 2
		}]
	},
	{
		id: "mo_eternal",
		name: "Вечная зима",
		desc: "Сокрушительный холод: урон всем, может оглушить.",
		cooldown: 5,
		target: "none",
		fx: "tide",
		effects: [{
			kind: "damage",
			mult: 1.8,
			to: "allEnemies"
		}, {
			kind: "status",
			to: "allEnemies",
			status: "stun",
			turns: 1,
			chance: .3
		}]
	},
	{
		id: "wg_blade",
		name: "Клинок клятвы",
		desc: "Удар, игнорирует 25% защиты.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.35,
			defIgnore: .25
		}]
	},
	{
		id: "wg_judgement",
		name: "Суд Ордена",
		desc: "Мощный удар, сильнее по ослабленным.",
		cooldown: 3,
		target: "enemy",
		fx: "pillars",
		effects: [{
			kind: "damage",
			mult: 2.1,
			perDebuff: .15
		}]
	},
	{
		id: "ga_claw",
		name: "Каменные когти",
		desc: "Удар от защиты.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.25,
			stat: "def"
		}]
	},
	{
		id: "ga_perch",
		name: "Каменная стража",
		desc: "Защита себе и союзникам.",
		cooldown: 3,
		target: "none",
		fx: "shield",
		effects: [{
			kind: "status",
			to: "allAllies",
			status: "defUp",
			turns: 2
		}, {
			kind: "status",
			to: "self",
			status: "taunt",
			turns: 1
		}]
	},
	{
		id: "ls_ink",
		name: "Чернила забвения",
		desc: "Удар; может наложить немоту.",
		cooldown: 0,
		target: "enemy",
		fx: "debuff",
		effects: [{
			kind: "damage",
			mult: 1.1
		}, {
			kind: "status",
			status: "silence",
			turns: 1,
			chance: .3
		}]
	},
	{
		id: "ls_page",
		name: "Вырванная страница",
		desc: "Снимает усиления со всех героев и ослабляет их.",
		cooldown: 4,
		target: "none",
		fx: "debuff",
		effects: [{
			kind: "dispel",
			to: "allEnemies"
		}, {
			kind: "status",
			to: "allEnemies",
			status: "atkDown",
			turns: 2,
			chance: .5
		}]
	},
	{
		id: "ok_strike",
		name: "Удар щитом",
		desc: "Удар; может оглушить.",
		cooldown: 0,
		target: "enemy",
		fx: "hammer",
		effects: [{
			kind: "damage",
			mult: 1.2
		}, {
			kind: "status",
			status: "stun",
			turns: 1,
			chance: .2
		}]
	},
	{
		id: "ok_vow",
		name: "Нерушимый обет",
		desc: "Щит союзникам и провокация.",
		cooldown: 3,
		target: "none",
		fx: "shield",
		effects: [{
			kind: "shield",
			to: "allAllies",
			pct: .14,
			turns: 2
		}, {
			kind: "status",
			to: "self",
			status: "taunt",
			turns: 2
		}]
	},
	{
		id: "or_shard",
		name: "Осколок Солнца",
		desc: "Удар осколком, поджигает.",
		cooldown: 0,
		target: "enemy",
		fx: "ray",
		effects: [{
			kind: "damage",
			mult: 1.6
		}, {
			kind: "status",
			status: "burn",
			turns: 2,
			chance: .4
		}]
	},
	{
		id: "or_sentence",
		name: "Приговор",
		desc: "Огромный урон по цели, казнит раненых.",
		cooldown: 3,
		target: "enemy",
		fx: "pillars",
		effects: [{
			kind: "damage",
			mult: 2.6,
			execute: .5
		}]
	},
	{
		id: "or_oath",
		name: "Клятва первых",
		desc: "Поднимает дух: атака и ускорение союзникам.",
		cooldown: 4,
		target: "none",
		fx: "buff",
		effects: [{
			kind: "status",
			to: "allAllies",
			status: "atkUp",
			turns: 2
		}, {
			kind: "status",
			to: "allAllies",
			status: "haste",
			turns: 2
		}]
	},
	{
		id: "or_shatter",
		name: "Расколотое Солнце",
		desc: "Повторяет удар, разбивший Солнце: урон всем и метка.",
		cooldown: 5,
		target: "none",
		fx: "meteor",
		effects: [{
			kind: "damage",
			mult: 1.85,
			to: "allEnemies"
		}, {
			kind: "status",
			to: "allEnemies",
			status: "mark",
			turns: 2,
			chance: .6
		}]
	},
	{
		id: "bt_tongue",
		name: "Липкий язык",
		desc: "Удар; может отравить.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.3
		}, {
			kind: "status",
			status: "poison",
			turns: 2,
			chance: .4
		}]
	},
	{
		id: "bt_spit",
		name: "Ядовитый плевок",
		desc: "Плевок по всем; яд.",
		cooldown: 3,
		target: "none",
		fx: "poison",
		effects: [{
			kind: "damage",
			mult: .85,
			to: "allEnemies"
		}, {
			kind: "status",
			to: "allEnemies",
			status: "poison",
			turns: 2,
			chance: .5
		}]
	},
	{
		id: "mw_lure",
		name: "Заманивание",
		desc: "Удар; сбивает шкалу хода.",
		cooldown: 0,
		target: "enemy",
		fx: "ray",
		effects: [{
			kind: "damage",
			mult: 1.05
		}, {
			kind: "turnMeter",
			amount: -.2
		}]
	},
	{
		id: "mw_glow",
		name: "Гнилой свет",
		desc: "Регенерация и ускорение союзникам.",
		cooldown: 3,
		target: "none",
		fx: "buff",
		effects: [{
			kind: "status",
			to: "allAllies",
			status: "regen",
			turns: 2
		}, {
			kind: "status",
			to: "allAllies",
			status: "haste",
			turns: 1
		}]
	},
	{
		id: "rg_slam",
		name: "Удар гнилью",
		desc: "Тяжёлый удар от здоровья; яд.",
		cooldown: 0,
		target: "enemy",
		fx: "hammer",
		effects: [{
			kind: "damage",
			mult: .15,
			stat: "hp"
		}, {
			kind: "status",
			status: "poison",
			turns: 2,
			chance: .35
		}]
	},
	{
		id: "rg_bloat",
		name: "Вздутие",
		desc: "Провокация и регенерация себе.",
		cooldown: 3,
		target: "none",
		fx: "shield",
		effects: [{
			kind: "status",
			to: "self",
			status: "taunt",
			turns: 2
		}, {
			kind: "status",
			to: "self",
			status: "regen",
			turns: 3
		}]
	},
	{
		id: "pd_lancet",
		name: "Ланцет",
		desc: "Удар; ослабляет защиту.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.1
		}, {
			kind: "status",
			status: "defDown",
			turns: 2,
			chance: .35
		}]
	},
	{
		id: "pd_cure",
		name: "Чумное лекарство",
		desc: "Лечит союзников и очищает.",
		cooldown: 3,
		target: "none",
		fx: "heal",
		effects: [{
			kind: "heal",
			to: "allAllies",
			pct: .16
		}, {
			kind: "cleanse",
			to: "allAllies"
		}]
	},
	{
		id: "rm_lash",
		name: "Гнилая плеть",
		desc: "Удар; два яда.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [
			{
				kind: "damage",
				mult: 1.5
			},
			{
				kind: "status",
				status: "poison",
				turns: 3,
				chance: .6
			},
			{
				kind: "status",
				status: "poison",
				turns: 3,
				chance: .4
			}
		]
	},
	{
		id: "rm_swarm",
		name: "Мушиный рой",
		desc: "Рой по всем героям: яд и ослабление атаки.",
		cooldown: 3,
		target: "none",
		fx: "poison",
		effects: [
			{
				kind: "damage",
				mult: 1.05,
				to: "allEnemies"
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "poison",
				turns: 2,
				chance: .6
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "atkDown",
				turns: 2,
				chance: .4
			}
		]
	},
	{
		id: "rm_brood",
		name: "Выводок",
		desc: "Лечит союзников и даёт им регенерацию.",
		cooldown: 4,
		target: "none",
		fx: "heal",
		effects: [{
			kind: "heal",
			to: "allAllies",
			pct: .15
		}, {
			kind: "status",
			to: "allAllies",
			status: "regen",
			turns: 2
		}]
	},
	{
		id: "rm_bloom",
		name: "Чумное цветение",
		desc: "Урон всем, сильнее по ослабленным.",
		cooldown: 5,
		target: "none",
		fx: "roots",
		effects: [{
			kind: "damage",
			mult: 1.6,
			to: "allEnemies",
			perDebuff: .12
		}]
	},
	{
		id: "cg_piston",
		name: "Поршневой удар",
		desc: "Удар от защиты; сбивает шкалу хода.",
		cooldown: 0,
		target: "enemy",
		fx: "hammer",
		effects: [{
			kind: "damage",
			mult: 1,
			stat: "def"
		}, {
			kind: "turnMeter",
			amount: -.1
		}]
	},
	{
		id: "cg_plate",
		name: "Латунные пластины",
		desc: "Щит себе и союзникам.",
		cooldown: 3,
		target: "none",
		fx: "shield",
		effects: [{
			kind: "shield",
			to: "allAllies",
			pct: .15,
			turns: 2
		}, {
			kind: "status",
			to: "self",
			status: "taunt",
			turns: 1
		}]
	},
	{
		id: "ss_leg",
		name: "Острые лапы",
		desc: "Два удара.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: .75,
			hits: 2
		}]
	},
	{
		id: "ss_steam",
		name: "Выброс пара",
		desc: "Пар по всем; поджигает.",
		cooldown: 3,
		target: "none",
		fx: "fire",
		effects: [{
			kind: "damage",
			mult: .95,
			to: "allEnemies"
		}, {
			kind: "status",
			to: "allEnemies",
			status: "burn",
			turns: 2,
			chance: .4
		}]
	},
	{
		id: "bg_shot",
		name: "Картечь",
		desc: "Выстрел картечью.",
		cooldown: 0,
		target: "enemy",
		fx: "volley",
		effects: [{
			kind: "damage",
			mult: 1.35
		}]
	},
	{
		id: "bg_cannon",
		name: "Пушечный залп",
		desc: "Мощный выстрел, игнорирует 30% защиты.",
		cooldown: 3,
		target: "enemy",
		fx: "meteor",
		effects: [{
			kind: "damage",
			mult: 2.3,
			defIgnore: .3
		}]
	},
	{
		id: "gt_wrench",
		name: "Гаечный ключ",
		desc: "Удар; может оглушить.",
		cooldown: 0,
		target: "enemy",
		fx: "hammer",
		effects: [{
			kind: "damage",
			mult: 1.1
		}, {
			kind: "status",
			status: "stun",
			turns: 1,
			chance: .2
		}]
	},
	{
		id: "gt_wind",
		name: "Подзавод",
		desc: "Шкала хода и атака союзникам.",
		cooldown: 3,
		target: "none",
		fx: "buff",
		effects: [{
			kind: "turnMeter",
			to: "allAllies",
			amount: .2
		}, {
			kind: "status",
			to: "allAllies",
			status: "atkUp",
			turns: 2
		}]
	},
	{
		id: "ge_hammer",
		name: "Паровой молот",
		desc: "Удар от защиты; оглушает.",
		cooldown: 0,
		target: "enemy",
		fx: "hammer",
		effects: [{
			kind: "damage",
			mult: 1.15,
			stat: "def"
		}, {
			kind: "status",
			status: "stun",
			turns: 1,
			chance: .25
		}]
	},
	{
		id: "ge_gears",
		name: "Вращение шестерён",
		desc: "Удар по всем; сбивает шкалу хода.",
		cooldown: 3,
		target: "none",
		fx: "shockwave",
		effects: [{
			kind: "damage",
			mult: .85,
			to: "allEnemies",
			stat: "def"
		}, {
			kind: "turnMeter",
			to: "allEnemies",
			amount: -.15
		}]
	},
	{
		id: "ge_repair",
		name: "Самопочинка",
		desc: "Чинит себя, щит и защита.",
		cooldown: 4,
		target: "none",
		fx: "shield",
		effects: [
			{
				kind: "heal",
				to: "self",
				pct: .12
			},
			{
				kind: "shield",
				to: "self",
				pct: .15,
				turns: 2
			},
			{
				kind: "status",
				to: "self",
				status: "defUp",
				turns: 2
			}
		]
	},
	{
		id: "ge_core",
		name: "Перегрузка ядра",
		desc: "Взрыв котла: огромный урон всем, горение.",
		cooldown: 5,
		target: "none",
		fx: "meteor",
		effects: [{
			kind: "damage",
			mult: 1.25,
			to: "allEnemies",
			stat: "def"
		}, {
			kind: "status",
			to: "allEnemies",
			status: "burn",
			turns: 2,
			chance: .5
		}]
	},
	{
		id: "mm_dust",
		name: "Сонная пыльца",
		desc: "Удар; может оглушить.",
		cooldown: 0,
		target: "enemy",
		fx: "debuff",
		effects: [{
			kind: "damage",
			mult: 1
		}, {
			kind: "status",
			status: "stun",
			turns: 1,
			chance: .25
		}]
	},
	{
		id: "mm_wings",
		name: "Серебряные крылья",
		desc: "Ослабляет атаку всех героев.",
		cooldown: 3,
		target: "none",
		fx: "debuff",
		effects: [{
			kind: "status",
			to: "allEnemies",
			status: "atkDown",
			turns: 2,
			chance: .55
		}, {
			kind: "status",
			to: "allEnemies",
			status: "slow",
			turns: 1,
			chance: .35
		}]
	},
	{
		id: "ww_rend",
		name: "Разрывающий удар",
		desc: "Удар с вампиризмом.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.4,
			lifesteal: .25
		}]
	},
	{
		id: "ww_frenzy",
		name: "Лунное безумие",
		desc: "Удары по трём случайным героям.",
		cooldown: 3,
		target: "none",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: .95,
			to: "randomEnemies3"
		}]
	},
	{
		id: "sv_bash",
		name: "Серебряный щит",
		desc: "Удар от защиты.",
		cooldown: 0,
		target: "enemy",
		fx: "hammer",
		effects: [{
			kind: "damage",
			mult: 1.25,
			stat: "def"
		}]
	},
	{
		id: "sv_ward",
		name: "Лунный оберег",
		desc: "Оберег и щит союзникам.",
		cooldown: 4,
		target: "none",
		fx: "shield",
		effects: [{
			kind: "status",
			to: "allAllies",
			status: "ward",
			turns: 2
		}, {
			kind: "shield",
			to: "allAllies",
			pct: .12,
			turns: 2
		}]
	},
	{
		id: "mp_ray",
		name: "Луч луны",
		desc: "Удар; немота.",
		cooldown: 0,
		target: "enemy",
		fx: "ray",
		effects: [{
			kind: "damage",
			mult: 1.1
		}, {
			kind: "status",
			status: "silence",
			turns: 1,
			chance: .3
		}]
	},
	{
		id: "mp_hymn",
		name: "Колыбельная",
		desc: "Лечит союзников, сбивает шкалу хода героям.",
		cooldown: 3,
		target: "none",
		fx: "heal",
		effects: [{
			kind: "heal",
			to: "allAllies",
			pct: .15
		}, {
			kind: "turnMeter",
			to: "allEnemies",
			amount: -.15
		}]
	},
	{
		id: "ir_crescent",
		name: "Серп луны",
		desc: "Удар серпом с вампиризмом.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.5,
			lifesteal: .2
		}]
	},
	{
		id: "ir_eclipse",
		name: "Лунное затмение",
		desc: "Тьма по всем: немота и метка.",
		cooldown: 3,
		target: "none",
		fx: "debuff",
		effects: [
			{
				kind: "damage",
				mult: 1.15,
				to: "allEnemies"
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "silence",
				turns: 1,
				chance: .3
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "mark",
				turns: 2,
				chance: .45
			}
		]
	},
	{
		id: "ir_tide",
		name: "Прилив серебра",
		desc: "Лечит союзников, очищает и даёт оберег.",
		cooldown: 4,
		target: "none",
		fx: "heal",
		effects: [
			{
				kind: "heal",
				to: "allAllies",
				pct: .15
			},
			{
				kind: "cleanse",
				to: "allAllies"
			},
			{
				kind: "status",
				to: "allAllies",
				status: "ward",
				turns: 1
			}
		]
	},
	{
		id: "ir_sleep",
		name: "Вечный сон",
		desc: "Мир засыпает: урон всем и оглушение.",
		cooldown: 5,
		target: "none",
		fx: "tide",
		effects: [{
			kind: "damage",
			mult: 1.6,
			to: "allEnemies"
		}, {
			kind: "status",
			to: "allEnemies",
			status: "stun",
			turns: 1,
			chance: .2
		}]
	},
	{
		id: "co_cutlass",
		name: "Абордажная сабля",
		desc: "Удар; ослабляет защиту.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.4
		}, {
			kind: "status",
			status: "defDown",
			turns: 2,
			chance: .3
		}]
	},
	{
		id: "co_pistol",
		name: "Залп пистолей",
		desc: "Выстрелы по случайным героям.",
		cooldown: 3,
		target: "none",
		fx: "volley",
		effects: [{
			kind: "damage",
			mult: 1.1,
			to: "randomEnemies3"
		}]
	},
	{
		id: "sm_bite",
		name: "Кровавый укус",
		desc: "Укус с вампиризмом; казнит раненых.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.45,
			lifesteal: .2,
			execute: .4
		}]
	},
	{
		id: "sm_frenzy",
		name: "Запах крови",
		desc: "Усиливает себя и ускоряется.",
		cooldown: 3,
		target: "none",
		fx: "buff",
		effects: [{
			kind: "status",
			to: "self",
			status: "atkUp",
			turns: 3
		}, {
			kind: "status",
			to: "self",
			status: "haste",
			turns: 2
		}]
	},
	{
		id: "rf_slam",
		name: "Коралловый кулак",
		desc: "Удар от здоровья.",
		cooldown: 0,
		target: "enemy",
		fx: "hammer",
		effects: [{
			kind: "damage",
			mult: .15,
			stat: "hp"
		}]
	},
	{
		id: "rf_shell",
		name: "Коралловый панцирь",
		desc: "Щит себе и провокация.",
		cooldown: 3,
		target: "none",
		fx: "shield",
		effects: [{
			kind: "shield",
			to: "self",
			pct: .22,
			turns: 2
		}, {
			kind: "status",
			to: "self",
			status: "taunt",
			turns: 2
		}]
	},
	{
		id: "sw_hex",
		name: "Проклятье глубин",
		desc: "Удар; замедление.",
		cooldown: 0,
		target: "enemy",
		fx: "tide",
		effects: [{
			kind: "damage",
			mult: 1.1
		}, {
			kind: "status",
			status: "slow",
			turns: 2,
			chance: .4
		}]
	},
	{
		id: "sw_storm",
		name: "Зов шторма",
		desc: "Сбивает шкалу хода героям, ускоряет своих.",
		cooldown: 4,
		target: "none",
		fx: "storm",
		effects: [{
			kind: "turnMeter",
			to: "allEnemies",
			amount: -.2
		}, {
			kind: "status",
			to: "allAllies",
			status: "haste",
			turns: 2
		}]
	},
	{
		id: "kr_tentacle",
		name: "Щупальце",
		desc: "Удар; оглушает.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.6
		}, {
			kind: "status",
			status: "stun",
			turns: 1,
			chance: .3
		}]
	},
	{
		id: "kr_whirl",
		name: "Водоворот",
		desc: "Урон всем, сбивает шкалу хода и замедляет.",
		cooldown: 3,
		target: "none",
		fx: "tide",
		effects: [
			{
				kind: "damage",
				mult: 1.25,
				to: "allEnemies"
			},
			{
				kind: "turnMeter",
				to: "allEnemies",
				amount: -.2
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "slow",
				turns: 2,
				chance: .5
			}
		]
	},
	{
		id: "kr_ink",
		name: "Чернильное облако",
		desc: "Ослабляет атаку и меткость героев, лечит себя.",
		cooldown: 4,
		target: "none",
		fx: "debuff",
		effects: [{
			kind: "status",
			to: "allEnemies",
			status: "atkDown",
			turns: 2,
			chance: .6
		}, {
			kind: "heal",
			to: "self",
			pct: .1
		}]
	},
	{
		id: "kr_deep",
		name: "Из глубины",
		desc: "Утягивает на дно: огромный урон всем.",
		cooldown: 5,
		target: "none",
		fx: "meteor",
		effects: [{
			kind: "damage",
			mult: 1.95,
			to: "allEnemies"
		}]
	},
	{
		id: "dk_claw",
		name: "Огненные когти",
		desc: "Удар; поджигает.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.4
		}, {
			kind: "status",
			status: "burn",
			turns: 2,
			chance: .35
		}]
	},
	{
		id: "dk_roar",
		name: "Рык",
		desc: "Удар по всем; ослабляет защиту.",
		cooldown: 3,
		target: "none",
		fx: "shockwave",
		effects: [{
			kind: "damage",
			mult: .95,
			to: "allEnemies"
		}, {
			kind: "status",
			to: "allEnemies",
			status: "defDown",
			turns: 2,
			chance: .45
		}]
	},
	{
		id: "wv_dive",
		name: "Пикирование",
		desc: "Удар, игнорирует 30% защиты.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.35,
			defIgnore: .3
		}]
	},
	{
		id: "wv_sting",
		name: "Жало",
		desc: "Яд и горение.",
		cooldown: 3,
		target: "enemy",
		fx: "poison",
		effects: [
			{
				kind: "damage",
				mult: 1.6
			},
			{
				kind: "status",
				status: "poison",
				turns: 2,
				chance: .6
			},
			{
				kind: "status",
				status: "burn",
				turns: 2,
				chance: .5
			}
		]
	},
	{
		id: "dg_tail",
		name: "Удар хвостом",
		desc: "Удар от защиты.",
		cooldown: 0,
		target: "enemy",
		fx: "hammer",
		effects: [{
			kind: "damage",
			mult: 1.15,
			stat: "def"
		}]
	},
	{
		id: "dg_scale",
		name: "Чешуйчатая стена",
		desc: "Защита и щит союзникам; провокация.",
		cooldown: 3,
		target: "none",
		fx: "shield",
		effects: [
			{
				kind: "status",
				to: "allAllies",
				status: "defUp",
				turns: 2
			},
			{
				kind: "shield",
				to: "allAllies",
				pct: .1,
				turns: 2
			},
			{
				kind: "status",
				to: "self",
				status: "taunt",
				turns: 1
			}
		]
	},
	{
		id: "as_ember",
		name: "Тлеющий уголь",
		desc: "Удар; горение.",
		cooldown: 0,
		target: "enemy",
		fx: "fire",
		effects: [{
			kind: "damage",
			mult: 1.15
		}, {
			kind: "status",
			status: "burn",
			turns: 2,
			chance: .4
		}]
	},
	{
		id: "as_rite",
		name: "Огненный обряд",
		desc: "Лечит союзников и усиливает атаку.",
		cooldown: 3,
		target: "none",
		fx: "heal",
		effects: [{
			kind: "heal",
			to: "allAllies",
			pct: .15
		}, {
			kind: "status",
			to: "allAllies",
			status: "atkUp",
			turns: 2
		}]
	},
	{
		id: "ig_bite",
		name: "Драконья пасть",
		desc: "Укус; поджигает.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.7
		}, {
			kind: "status",
			status: "burn",
			turns: 2,
			chance: .6
		}]
	},
	{
		id: "ig_wings",
		name: "Буря крыльев",
		desc: "Удар по всем, сбивает шкалу хода.",
		cooldown: 3,
		target: "none",
		fx: "storm",
		effects: [{
			kind: "damage",
			mult: 1.25,
			to: "allEnemies"
		}, {
			kind: "turnMeter",
			to: "allEnemies",
			amount: -.15
		}]
	},
	{
		id: "ig_scales",
		name: "Раскалённая чешуя",
		desc: "Очищается, щит и атака себе.",
		cooldown: 4,
		target: "none",
		fx: "shield",
		effects: [
			{
				kind: "cleanse",
				to: "self"
			},
			{
				kind: "shield",
				to: "self",
				pct: .18,
				turns: 2
			},
			{
				kind: "status",
				to: "self",
				status: "atkUp",
				turns: 2
			}
		]
	},
	{
		id: "ig_inferno",
		name: "Великое пламя",
		desc: "Огонь древних: огромный урон всем, горение.",
		cooldown: 5,
		target: "none",
		fx: "fire",
		effects: [{
			kind: "damage",
			mult: 1.75,
			to: "allEnemies"
		}, {
			kind: "status",
			to: "allEnemies",
			status: "burn",
			turns: 2,
			chance: .55
		}]
	},
	{
		id: "sl_yawn",
		name: "Зевота",
		desc: "Удар; сбивает шкалу хода.",
		cooldown: 0,
		target: "enemy",
		fx: "ray",
		effects: [{
			kind: "damage",
			mult: 1
		}, {
			kind: "turnMeter",
			amount: -.25
		}]
	},
	{
		id: "sl_lull",
		name: "Убаюкивание",
		desc: "Замедляет всех героев.",
		cooldown: 3,
		target: "none",
		fx: "debuff",
		effects: [{
			kind: "status",
			to: "allEnemies",
			status: "slow",
			turns: 2,
			chance: .6
		}]
	},
	{
		id: "nm_trample",
		name: "Копыта ужаса",
		desc: "Удар; ослабляет атаку.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.4
		}, {
			kind: "status",
			status: "atkDown",
			turns: 2,
			chance: .35
		}]
	},
	{
		id: "nm_gallop",
		name: "Бешеный галоп",
		desc: "Удар по всем, сильнее по ослабленным.",
		cooldown: 3,
		target: "none",
		fx: "shockwave",
		effects: [{
			kind: "damage",
			mult: 1,
			to: "allEnemies",
			perDebuff: .12
		}]
	},
	{
		id: "dkp_bash",
		name: "Удар подушкой-щитом",
		desc: "Удар от защиты; оглушает.",
		cooldown: 0,
		target: "enemy",
		fx: "hammer",
		effects: [{
			kind: "damage",
			mult: 1.2,
			stat: "def"
		}, {
			kind: "status",
			status: "stun",
			turns: 1,
			chance: .2
		}]
	},
	{
		id: "dkp_lull",
		name: "Сладкий сон",
		desc: "Лечит и регенерация союзникам.",
		cooldown: 3,
		target: "none",
		fx: "heal",
		effects: [{
			kind: "heal",
			to: "allAllies",
			pct: .12
		}, {
			kind: "status",
			to: "allAllies",
			status: "regen",
			turns: 2
		}]
	},
	{
		id: "fl_mirror",
		name: "Чужое лицо",
		desc: "Удар, игнорирует 35% защиты.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.45,
			defIgnore: .35
		}]
	},
	{
		id: "fl_erase",
		name: "Стирание",
		desc: "Снимает усиления и бьёт.",
		cooldown: 3,
		target: "enemy",
		fx: "debuff",
		effects: [{ kind: "dispel" }, {
			kind: "damage",
			mult: 2
		}]
	},
	{
		id: "nk_terror",
		name: "Ужас",
		desc: "Удар; немота.",
		cooldown: 0,
		target: "enemy",
		fx: "debuff",
		effects: [{
			kind: "damage",
			mult: 1.6
		}, {
			kind: "status",
			status: "silence",
			turns: 1,
			chance: .45
		}]
	},
	{
		id: "nk_maze",
		name: "Лабиринт снов",
		desc: "Урон всем, замедляет и сбивает шкалу хода.",
		cooldown: 3,
		target: "none",
		fx: "shockwave",
		effects: [
			{
				kind: "damage",
				mult: 1.2,
				to: "allEnemies"
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "slow",
				turns: 2,
				chance: .5
			},
			{
				kind: "turnMeter",
				to: "allEnemies",
				amount: -.15
			}
		]
	},
	{
		id: "nk_crown",
		name: "Корона кошмаров",
		desc: "Ускоряет и усиливает союзников, очищает их.",
		cooldown: 4,
		target: "none",
		fx: "buff",
		effects: [
			{
				kind: "cleanse",
				to: "allAllies"
			},
			{
				kind: "status",
				to: "allAllies",
				status: "haste",
				turns: 2
			},
			{
				kind: "status",
				to: "allAllies",
				status: "atkUp",
				turns: 2
			}
		]
	},
	{
		id: "nk_endless",
		name: "Бесконечная ночь",
		desc: "Кошмар наяву: огромный урон всем и оглушение.",
		cooldown: 5,
		target: "none",
		fx: "meteor",
		effects: [{
			kind: "damage",
			mult: 1.85,
			to: "allEnemies"
		}, {
			kind: "status",
			to: "allEnemies",
			status: "stun",
			turns: 1,
			chance: .3
		}]
	},
	{
		id: "se_drain",
		name: "Глоток души",
		desc: "Удар с вампиризмом.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.5,
			lifesteal: .3
		}]
	},
	{
		id: "se_feast",
		name: "Пир",
		desc: "Огромный удар, казнит раненых.",
		cooldown: 3,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 2.3,
			execute: .6
		}]
	},
	{
		id: "vj_trick",
		name: "Злая шутка",
		desc: "Удар; снимает усиление.",
		cooldown: 0,
		target: "enemy",
		fx: "debuff",
		effects: [{
			kind: "damage",
			mult: 1.1
		}, { kind: "dispel" }]
	},
	{
		id: "vj_laugh",
		name: "Безумный смех",
		desc: "Немота и метка всем героям.",
		cooldown: 4,
		target: "none",
		fx: "debuff",
		effects: [{
			kind: "status",
			to: "allEnemies",
			status: "silence",
			turns: 1,
			chance: .4
		}, {
			kind: "status",
			to: "allEnemies",
			status: "mark",
			turns: 2,
			chance: .5
		}]
	},
	{
		id: "vk_blade",
		name: "Пустой клинок",
		desc: "Удар от защиты, игнорирует 20% защиты.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.3,
			stat: "def",
			defIgnore: .2
		}]
	},
	{
		id: "vk_oath",
		name: "Обет пустоты",
		desc: "Провокация, щит и защита союзникам.",
		cooldown: 3,
		target: "none",
		fx: "shield",
		effects: [
			{
				kind: "status",
				to: "self",
				status: "taunt",
				turns: 2
			},
			{
				kind: "shield",
				to: "allAllies",
				pct: .12,
				turns: 2
			},
			{
				kind: "status",
				to: "allAllies",
				status: "defUp",
				turns: 2
			}
		]
	},
	{
		id: "vp_grasp",
		name: "Хватка пустоты",
		desc: "Удар с вампиризмом; снимает усиления.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.7,
			lifesteal: .25
		}, { kind: "dispel" }]
	},
	{
		id: "vp_court",
		name: "Суд двора",
		desc: "Урон всем и метка.",
		cooldown: 3,
		target: "none",
		fx: "pillars",
		effects: [{
			kind: "damage",
			mult: 1.3,
			to: "allEnemies"
		}, {
			kind: "status",
			to: "allEnemies",
			status: "mark",
			turns: 2,
			chance: .6
		}]
	},
	{
		id: "vp_crown",
		name: "Корона голода",
		desc: "Щит, атака и ускорение себе.",
		cooldown: 4,
		target: "none",
		fx: "buff",
		effects: [
			{
				kind: "shield",
				to: "self",
				pct: .2,
				turns: 2
			},
			{
				kind: "status",
				to: "self",
				status: "atkUp",
				turns: 2
			},
			{
				kind: "status",
				to: "self",
				status: "haste",
				turns: 2
			}
		]
	},
	{
		id: "vp_devour",
		name: "Пожрать",
		desc: "Пасть пустоты: огромный урон всем, сильнее по ослабленным.",
		cooldown: 5,
		target: "none",
		fx: "meteor",
		effects: [{
			kind: "damage",
			mult: 1.8,
			to: "allEnemies",
			perDebuff: .1
		}]
	},
	{
		id: "vm2_bite",
		name: "Бездонный укус",
		desc: "Тяжёлый укус с вампиризмом.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.6,
			lifesteal: .2
		}]
	},
	{
		id: "vm2_gulp",
		name: "Глоток",
		desc: "Удар по всем, сбивает шкалу хода.",
		cooldown: 3,
		target: "none",
		fx: "shockwave",
		effects: [{
			kind: "damage",
			mult: 1.05,
			to: "allEnemies"
		}, {
			kind: "turnMeter",
			to: "allEnemies",
			amount: -.15
		}]
	},
	{
		id: "sh_crook",
		name: "Посох пастыря",
		desc: "Удар; немота.",
		cooldown: 0,
		target: "enemy",
		fx: "ray",
		effects: [{
			kind: "damage",
			mult: 1.15
		}, {
			kind: "status",
			status: "silence",
			turns: 1,
			chance: .3
		}]
	},
	{
		id: "sh_flock",
		name: "Стадо звёзд",
		desc: "Лечит союзников, щит и очищение.",
		cooldown: 3,
		target: "none",
		fx: "heal",
		effects: [
			{
				kind: "heal",
				to: "allAllies",
				pct: .15
			},
			{
				kind: "shield",
				to: "allAllies",
				pct: .1,
				turns: 2
			},
			{
				kind: "cleanse",
				to: "allAllies"
			}
		]
	},
	{
		id: "dv_maw",
		name: "Пасть бога",
		desc: "Укус; снижает защиту, вампиризм.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.8,
			lifesteal: .2
		}, {
			kind: "status",
			status: "defDown",
			turns: 2,
			chance: .6
		}]
	},
	{
		id: "dv_starfall",
		name: "Звездопад",
		desc: "Падают проглоченные звёзды: урон всем, горение и метка.",
		cooldown: 3,
		target: "none",
		fx: "meteor",
		effects: [
			{
				kind: "damage",
				mult: 1.35,
				to: "allEnemies"
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "burn",
				turns: 2,
				chance: .5
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "mark",
				turns: 2,
				chance: .5
			}
		]
	},
	{
		id: "dv_hunger",
		name: "Вечный голод",
		desc: "Снимает усиления со всех героев и лечится.",
		cooldown: 4,
		target: "none",
		fx: "debuff",
		effects: [
			{
				kind: "dispel",
				to: "allEnemies"
			},
			{
				kind: "heal",
				to: "self",
				pct: .12
			},
			{
				kind: "status",
				to: "self",
				status: "atkUp",
				turns: 2
			}
		]
	},
	{
		id: "dv_end",
		name: "Конец света",
		desc: "Последний вздох вселенной: сокрушительный урон всем.",
		cooldown: 5,
		target: "none",
		fx: "meteor",
		effects: [{
			kind: "damage",
			mult: 2.05,
			to: "allEnemies"
		}]
	}
], s = [
	{
		id: "wraith",
		name: "Призрак Мглы",
		element: "dark",
		role: "attacker",
		art: "wraith",
		skills: ["wraith_touch", "wraith_wail"],
		mod: { hp: -.15 }
	},
	{
		id: "hound",
		name: "Мглистая гончая",
		element: "dark",
		role: "attacker",
		art: "hound",
		skills: ["hound_bite", "hound_frenzy"],
		mod: {
			hp: -.2,
			spd: 8
		}
	},
	{
		id: "colossus",
		name: "Колосс Мглы",
		element: "dark",
		role: "defender",
		art: "mglaboss",
		skills: [
			"colossus_slam",
			"colossus_maw",
			"colossus_veil"
		],
		boss: !0
	},
	{
		id: "drowned",
		name: "Утопленник",
		element: "tide",
		role: "defender",
		art: "drowned",
		skills: ["drowned_spear", "drowned_grip"],
		mod: { hp: -.1 }
	},
	{
		id: "eel",
		name: "Глубинный угорь",
		element: "tide",
		role: "attacker",
		art: "eel",
		skills: ["eel_bite", "eel_lure"],
		mod: {
			hp: -.15,
			spd: 6
		}
	},
	{
		id: "abbess",
		name: "Утопленная Настоятельница",
		element: "tide",
		role: "support",
		art: "abbess",
		skills: [
			"abbess_strike",
			"abbess_bell",
			"abbess_lantern"
		],
		boss: !0
	},
	{
		id: "imp",
		name: "Бес Горнила",
		element: "fire",
		role: "attacker",
		art: "imp",
		skills: ["imp_fork", "imp_spark"],
		mod: {
			hp: -.25,
			spd: 10
		}
	},
	{
		id: "golem",
		name: "Магмовый голем",
		element: "stone",
		role: "defender",
		art: "golem",
		skills: ["golem_fist", "golem_harden"]
	},
	{
		id: "emberlord",
		name: "Владыка Углей",
		element: "fire",
		role: "attacker",
		art: "emberlord",
		skills: [
			"ember_whip",
			"ember_meteor",
			"ember_heat"
		],
		boss: !0
	},
	{
		id: "shade_archer",
		name: "Мглистый лучник",
		element: "dark",
		role: "attacker",
		art: "shade_archer",
		skills: ["shade_shot", "shade_rain"],
		mod: {
			hp: -.2,
			spd: 4
		}
	},
	{
		id: "gloom_knight",
		name: "Рыцарь Мглы",
		element: "dark",
		role: "defender",
		art: "gloom_knight",
		skills: ["gloom_strike", "gloom_wall"]
	},
	{
		id: "siren",
		name: "Сирена",
		element: "tide",
		role: "support",
		art: "siren",
		skills: ["siren_note", "siren_lullaby"],
		mod: {
			hp: -.15,
			spd: 6
		}
	},
	{
		id: "crab",
		name: "Панцирный краб",
		element: "tide",
		role: "defender",
		art: "crab",
		skills: ["crab_pinch", "crab_shell"],
		mod: { def: .2 }
	},
	{
		id: "firedrake",
		name: "Огненный дракончик",
		element: "fire",
		role: "attacker",
		art: "firedrake",
		skills: ["drake_bite", "drake_breath"],
		mod: {
			hp: -.1,
			spd: 8
		}
	},
	{
		id: "cultist",
		name: "Культист Бездны",
		element: "dark",
		role: "healer",
		art: "cultist",
		skills: ["cult_hex", "cult_rite"],
		mod: { hp: -.1 }
	},
	{
		id: "dusk_wisp",
		name: "Сумеречный огонёк",
		element: "dark",
		role: "support",
		art: "dusk_wisp",
		skills: ["wisp_flicker", "wisp_drain"],
		mod: {
			hp: -.2,
			spd: 10
		}
	},
	{
		id: "eclipse_wolf",
		name: "Затменный волк",
		element: "dark",
		role: "attacker",
		art: "eclipse_wolf",
		skills: ["wolf_bite", "wolf_howl"],
		mod: { spd: 8 }
	},
	{
		id: "shard_golem",
		name: "Осколочный голем",
		element: "light",
		role: "defender",
		art: "shard_golem",
		skills: ["sg_punch", "sg_guard"],
		mod: { def: .2 }
	},
	{
		id: "dusk_priest",
		name: "Жрец сумерек",
		element: "dark",
		role: "healer",
		art: "dusk_priest",
		skills: ["dp_hex", "dp_mend"]
	},
	{
		id: "star_lancer",
		name: "Звёздный копейщик",
		element: "light",
		role: "attacker",
		art: "star_lancer",
		skills: ["sl_thrust", "sl_comet"],
		mod: { atk: .05 }
	},
	{
		id: "eclipse_queen",
		name: "Королева Затмения",
		element: "dark",
		role: "support",
		art: "eclipse_queen",
		skills: [
			"eq_scourge",
			"eq_eclipse",
			"eq_veil",
			"eq_nova"
		],
		mod: { atk: .1 },
		boss: !0
	},
	{
		id: "sky_sentinel",
		name: "Небесный страж",
		element: "stone",
		role: "defender",
		art: "sky_sentinel",
		skills: ["ss_bash", "ss_ward"],
		mod: { def: .2 }
	},
	{
		id: "storm_harpy",
		name: "Грозовая гарпия",
		element: "tide",
		role: "attacker",
		art: "storm_harpy",
		skills: ["hp_claw", "hp_gust"],
		mod: {
			spd: 10,
			hp: -.1
		}
	},
	{
		id: "sun_acolyte",
		name: "Послушник солнца",
		element: "light",
		role: "healer",
		art: "sun_acolyte",
		skills: ["sa_ray", "sa_hymn"]
	},
	{
		id: "cloud_serpent",
		name: "Облачный змей",
		element: "tide",
		role: "support",
		art: "cloud_serpent",
		skills: ["cs_bite", "cs_coil"],
		mod: { spd: 6 }
	},
	{
		id: "gilded_knight",
		name: "Позолоченный рыцарь",
		element: "light",
		role: "attacker",
		art: "gilded_knight",
		skills: ["gk_lance", "gk_charge"],
		mod: { atk: .08 }
	},
	{
		id: "storm_king",
		name: "Король Бурь",
		element: "tide",
		role: "attacker",
		art: "storm_king",
		skills: [
			"sk_bolt",
			"sk_tempest",
			"sk_eye",
			"sk_wrath"
		],
		mod: {
			atk: .1,
			spd: 6
		},
		boss: !0
	},
	{
		id: "star_devourer",
		name: "Пожиратель звёзд",
		element: "dark",
		role: "attacker",
		art: "star_devourer",
		skills: [
			"sd_maw",
			"sd_nova",
			"sd_drain",
			"sd_shell"
		],
		mod: { def: .15 },
		boss: !0
	},
	{
		id: "rift_spawn",
		name: "Порождение Разлома",
		element: "dark",
		role: "attacker",
		art: "rift_spawn",
		skills: ["rs_claw", "rs_swarm"],
		mod: { spd: 4 },
		thorns: .15
	},
	{
		id: "void_mirror",
		name: "Зеркальный страж",
		element: "light",
		role: "defender",
		art: "void_mirror",
		skills: ["vm_bash", "vm_reflect"],
		mod: {
			def: .2,
			hp: .15
		},
		thorns: .35
	},
	{
		id: "star_wraith",
		name: "Звёздный призрак",
		element: "dark",
		role: "attacker",
		art: "star_wraith",
		skills: ["sw_ray", "sw_fall"],
		thorns: .1
	},
	{
		id: "null_priest",
		name: "Жрец Пустоты",
		element: "tide",
		role: "healer",
		art: "null_priest",
		skills: ["np_hex", "np_mend"],
		thorns: .1
	},
	{
		id: "void_herald",
		name: "Глашатай Пожирателя",
		element: "dark",
		role: "attacker",
		art: "void_herald",
		skills: [
			"vh_lash",
			"vh_echo",
			"vh_hunger",
			"vh_mirror"
		],
		mod: {
			atk: .12,
			hp: .15
		},
		boss: !0,
		thorns: .2
	},
	{
		id: "glass_scorpion",
		name: "Стеклянный скорпион",
		element: "stone",
		role: "attacker",
		art: "glass_scorpion",
		skills: ["hound_bite", "hound_frenzy"],
		mod: {
			atk: .1,
			def: .1
		}
	},
	{
		id: "star_eater",
		name: "Звездоед",
		element: "dark",
		role: "support",
		art: "star_eater",
		skills: ["wisp_flicker", "wisp_drain"],
		mod: { spd: 8 }
	},
	{
		id: "glass_knight",
		name: "Стеклянный рыцарь",
		element: "stone",
		role: "defender",
		art: "glass_knight",
		skills: ["gloom_strike", "gloom_wall"],
		mod: {
			def: .15,
			hp: .1
		}
	},
	{
		id: "dune_priest",
		name: "Жрец дюн",
		element: "fire",
		role: "support",
		art: "dune_priest",
		skills: ["dp_hex", "dp_mend"],
		mod: { acc: 20 }
	},
	{
		id: "sun_eater",
		name: "Солнцеед",
		element: "fire",
		role: "attacker",
		art: "sun_eater",
		skills: [
			"ember_whip",
			"ember_meteor",
			"ember_heat"
		],
		mod: {
			atk: .15,
			hp: .2
		},
		boss: !0,
		thorns: .1
	},
	{
		id: "root_horror",
		name: "Корневой ужас",
		element: "thorn",
		role: "attacker",
		art: "root_horror",
		skills: ["wolf_bite", "wolf_howl"],
		mod: {
			atk: .12,
			hp: .1
		}
	},
	{
		id: "heart_warden",
		name: "Страж сердца",
		element: "thorn",
		role: "defender",
		art: "heart_warden",
		skills: ["golem_fist", "golem_harden"],
		mod: {
			def: .2,
			hp: .15
		}
	},
	{
		id: "devourer_spawn",
		name: "Отродье Пожирателя",
		element: "dark",
		role: "attacker",
		art: "devourer_spawn",
		skills: ["rs_claw", "rs_swarm"],
		mod: {
			spd: 6,
			atk: .08
		}
	},
	{
		id: "devourer_avatar",
		name: "Аватар Пожирателя",
		element: "dark",
		role: "attacker",
		art: "devourer_avatar",
		skills: [
			"sd_maw",
			"sd_nova",
			"sd_drain",
			"sd_shell"
		],
		mod: {
			atk: .2,
			hp: .3
		},
		boss: !0,
		thorns: .15
	},
	...a
], c = [
	{
		id: "knight_strike",
		name: "Удар зари",
		desc: "Рывок и удар по одному врагу.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.9
		}]
	},
	{
		id: "knight_oath",
		name: "Клятва щита",
		desc: "Щит всем союзникам на 2 хода и оберег на ход; Ардан провоцирует врагов.",
		cooldown: 3,
		target: "none",
		fx: "shield",
		effects: [
			{
				kind: "shield",
				to: "allAllies",
				pct: .12,
				turns: 2
			},
			{
				kind: "status",
				to: "allAllies",
				status: "ward",
				turns: 1
			},
			{
				kind: "status",
				to: "self",
				status: "taunt",
				turns: 2
			}
		]
	},
	{
		id: "knight_dawn",
		name: "Натиск рассвета",
		desc: "Столпы света бьют по всем врагам и ставят метку: по меченым бьют на 25% сильнее.",
		cooldown: 4,
		target: "none",
		fx: "pillars",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: 1.3
		}, {
			kind: "status",
			to: "allEnemies",
			status: "mark",
			turns: 2,
			chance: .7
		}]
	},
	{
		id: "selesta_ray",
		name: "Луч света",
		desc: "Удар светом по одному врагу.",
		cooldown: 0,
		target: "enemy",
		fx: "ray",
		effects: [{
			kind: "damage",
			mult: 1.6
		}]
	},
	{
		id: "selesta_prayer",
		name: "Молитва зари",
		desc: "Лечит всех союзников на 20% HP и снимает дебаффы.",
		cooldown: 3,
		target: "none",
		fx: "heal",
		effects: [{
			kind: "heal",
			to: "allAllies",
			pct: .2
		}, {
			kind: "cleanse",
			to: "allAllies"
		}]
	},
	{
		id: "selesta_hymn",
		name: "Гимн рассвета",
		desc: "Атака всем союзникам, +15% шкалы хода и оберег от ослаблений на ход.",
		cooldown: 4,
		target: "none",
		fx: "buff",
		effects: [
			{
				kind: "status",
				to: "allAllies",
				status: "atkUp",
				turns: 2
			},
			{
				kind: "turnMeter",
				to: "allAllies",
				amount: .15
			},
			{
				kind: "status",
				to: "allAllies",
				status: "ward",
				turns: 1
			}
		]
	},
	{
		id: "rikht_thrust",
		name: "Выпад",
		desc: "Колющий удар по одному врагу.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.8
		}]
	},
	{
		id: "rikht_cry",
		name: "Боевой клич",
		desc: "Повышает собственную атаку и ускоряет следующий ход.",
		cooldown: 3,
		target: "none",
		fx: "buff",
		effects: [{
			kind: "status",
			to: "self",
			status: "atkUp",
			turns: 2
		}, {
			kind: "turnMeter",
			to: "self",
			amount: .3
		}]
	},
	{
		id: "mirna_spear",
		name: "Бросок копья",
		desc: "Удар по одному врагу.",
		cooldown: 0,
		target: "enemy",
		fx: "arrow",
		effects: [{
			kind: "damage",
			mult: 1.9
		}]
	},
	{
		id: "mirna_pierce",
		name: "Пронзающий удар",
		desc: "Мощный удар, игнорирующий 30% защиты. Может снизить защиту цели.",
		cooldown: 3,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 2.6,
			defIgnore: .3
		}, {
			kind: "status",
			status: "defDown",
			turns: 2,
			chance: .75
		}]
	},
	{
		id: "liel_arrow",
		name: "Терновая стрела",
		desc: "Выстрел по одному врагу.",
		cooldown: 0,
		target: "enemy",
		fx: "arrow",
		effects: [{
			kind: "damage",
			mult: 1.9
		}]
	},
	{
		id: "liel_volley",
		name: "Шквал терна",
		desc: "Стрелы по всем врагам, могут отравить.",
		cooldown: 3,
		target: "none",
		fx: "volley",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: .95
		}, {
			kind: "status",
			to: "allEnemies",
			status: "poison",
			turns: 2,
			chance: .5
		}]
	},
	{
		id: "liel_roots",
		name: "Корни",
		desc: "Удар и оглушение цели на 1 ход.",
		cooldown: 4,
		target: "enemy",
		fx: "roots",
		effects: [{
			kind: "damage",
			mult: 2.2
		}, {
			kind: "status",
			status: "stun",
			turns: 1,
			chance: .75
		}]
	},
	{
		id: "tirn_branch",
		name: "Удар ветвью",
		desc: "Удар по одному врагу.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.5
		}]
	},
	{
		id: "tirn_bark",
		name: "Кора",
		desc: "Щит себе на 3 хода и провокация.",
		cooldown: 3,
		target: "none",
		fx: "shield",
		effects: [{
			kind: "shield",
			to: "self",
			pct: .25,
			turns: 3
		}, {
			kind: "status",
			to: "self",
			status: "taunt",
			turns: 2
		}]
	},
	{
		id: "tirn_wall",
		name: "Живая стена",
		desc: "Повышает защиту всех союзников.",
		cooldown: 4,
		target: "none",
		fx: "buff",
		effects: [{
			kind: "status",
			to: "allAllies",
			status: "defUp",
			turns: 2
		}]
	},
	{
		id: "ivy_drop",
		name: "Капля росы",
		desc: "Удар водой по одному врагу.",
		cooldown: 0,
		target: "enemy",
		fx: "ray",
		effects: [{
			kind: "damage",
			mult: 1.5
		}]
	},
	{
		id: "ivy_dew",
		name: "Роса жизни",
		desc: "Лечит союзника на 28% HP.",
		cooldown: 2,
		target: "ally",
		fx: "heal",
		effects: [{
			kind: "heal",
			pct: .28
		}]
	},
	{
		id: "saira_gust",
		name: "Порыв",
		desc: "Удар и сбивание шкалы хода цели.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.6
		}, {
			kind: "turnMeter",
			amount: -.15
		}]
	},
	{
		id: "saira_wind",
		name: "Попутный ветер",
		desc: "Ускорение всем союзникам и +20% шкалы хода.",
		cooldown: 3,
		target: "none",
		fx: "buff",
		effects: [{
			kind: "status",
			to: "allAllies",
			status: "haste",
			turns: 2
		}, {
			kind: "turnMeter",
			to: "allAllies",
			amount: .2
		}]
	},
	{
		id: "saira_storm",
		name: "Грозовой фронт",
		desc: "Молнии прыгают между врагами: урон всем, замедление и немота у части.",
		cooldown: 4,
		target: "none",
		fx: "lightning",
		effects: [
			{
				kind: "damage",
				to: "allEnemies",
				mult: 1
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "slow",
				turns: 2,
				chance: .7
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "silence",
				turns: 1,
				chance: .3
			}
		]
	},
	{
		id: "mortis_scythe",
		name: "Хладная коса",
		desc: "Удар, может ослабить атаку цели.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.6
		}, {
			kind: "status",
			status: "atkDown",
			turns: 1,
			chance: .4
		}]
	},
	{
		id: "mortis_call",
		name: "Зов праха",
		desc: "Лечит всех союзников на 18% HP и снимает дебаффы.",
		cooldown: 3,
		target: "none",
		fx: "heal",
		effects: [{
			kind: "heal",
			to: "allAllies",
			pct: .18
		}, {
			kind: "cleanse",
			to: "allAllies"
		}]
	},
	{
		id: "mortis_shroud",
		name: "Зов из-за грани",
		desc: "Души поднимают павшего союзника с 25% здоровья; живым — щит.",
		cooldown: 6,
		target: "none",
		fx: "souls",
		effects: [{
			kind: "revive",
			to: "deadAlly",
			pct: .25
		}, {
			kind: "shield",
			to: "allAllies",
			pct: .12,
			turns: 2
		}]
	},
	{
		id: "veila_wail",
		name: "Вопль",
		desc: "Слабый удар по всем врагам.",
		cooldown: 0,
		target: "none",
		fx: "wave",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: .7
		}]
	},
	{
		id: "veila_chains",
		name: "Цепи утопленницы",
		desc: "Цепи из глубины: удар, оглушение и немота — цель только бьёт, без навыков.",
		cooldown: 3,
		target: "enemy",
		fx: "chains",
		effects: [
			{
				kind: "damage",
				mult: 1.5
			},
			{
				kind: "status",
				status: "stun",
				turns: 1,
				chance: .75
			},
			{
				kind: "status",
				status: "silence",
				turns: 2,
				chance: .8
			}
		]
	},
	{
		id: "veila_song",
		name: "Реквием глубин",
		desc: "Призрачный хор срывает с врагов усиления и щиты, сбивает шкалу хода на 35% и замедляет.",
		cooldown: 4,
		target: "none",
		fx: "requiem",
		effects: [
			{
				kind: "damage",
				to: "allEnemies",
				mult: .7
			},
			{
				kind: "dispel",
				to: "allEnemies"
			},
			{
				kind: "turnMeter",
				to: "allEnemies",
				amount: -.35
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "slow",
				turns: 2,
				chance: .8
			}
		]
	},
	{
		id: "grav_bash",
		name: "Удар щитом",
		desc: "Удар по одному врагу.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.5
		}]
	},
	{
		id: "grav_taunt",
		name: "Костяной вызов",
		desc: "Провокация и повышение защиты себе.",
		cooldown: 3,
		target: "none",
		fx: "buff",
		effects: [{
			kind: "status",
			to: "self",
			status: "taunt",
			turns: 2
		}, {
			kind: "status",
			to: "self",
			status: "defUp",
			turns: 2
		}]
	},
	{
		id: "karr_peck",
		name: "Клевок",
		desc: "Удар, может отравить.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.7
		}, {
			kind: "status",
			status: "poison",
			turns: 2,
			chance: .5
		}]
	},
	{
		id: "karr_plague",
		name: "Мор",
		desc: "Слабый удар по всем и два наложения яда.",
		cooldown: 3,
		target: "none",
		fx: "poison",
		effects: [
			{
				kind: "damage",
				to: "allEnemies",
				mult: .6
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "poison",
				turns: 2,
				chance: .7
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "poison",
				turns: 2,
				chance: .7
			}
		]
	},
	{
		id: "khar_claws",
		name: "Когти пепла",
		desc: "Два быстрых удара по одному врагу.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 2,
			hits: 2
		}]
	},
	{
		id: "khar_inferno",
		name: "Врата Бездны",
		desc: "Под врагами разверзается Бездна: урон всем и горение — оно жжёт каждый ход и режет лечение вдвое.",
		cooldown: 3,
		target: "none",
		fx: "abyssgate",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: 1.45
		}, {
			kind: "status",
			to: "allEnemies",
			status: "burn",
			turns: 2,
			chance: .75
		}]
	},
	{
		id: "khar_rage",
		name: "Ярость Бездны",
		desc: "Атака +25% на 3 хода, 50% шкалы хода и вампиризм: следующий удар лечит.",
		cooldown: 4,
		target: "none",
		fx: "buff",
		effects: [
			{
				kind: "status",
				to: "self",
				status: "atkUp",
				turns: 3
			},
			{
				kind: "turnMeter",
				to: "self",
				amount: .5
			},
			{
				kind: "status",
				to: "self",
				status: "regen",
				turns: 2
			}
		]
	},
	{
		id: "azgar_bolt",
		name: "Тёмная стрела",
		desc: "Удар тьмой по одному врагу.",
		cooldown: 0,
		target: "enemy",
		fx: "ray",
		effects: [{
			kind: "damage",
			mult: 1.6
		}]
	},
	{
		id: "azgar_curse",
		name: "Проклятие",
		desc: "Снижает защиту всех врагов.",
		cooldown: 3,
		target: "none",
		fx: "debuff",
		effects: [{
			kind: "status",
			to: "allEnemies",
			status: "defDown",
			turns: 2,
			chance: .75
		}]
	},
	{
		id: "azgar_eye",
		name: "Око Бездны",
		desc: "Удар, ослабление атаки и −50% шкалы хода цели.",
		cooldown: 4,
		target: "enemy",
		fx: "ray",
		effects: [
			{
				kind: "damage",
				mult: 1.2
			},
			{
				kind: "status",
				status: "atkDown",
				turns: 2
			},
			{
				kind: "turnMeter",
				amount: -.5
			}
		]
	},
	{
		id: "sirra_whip",
		name: "Огненный хлыст",
		desc: "Удар по одному врагу.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.9
		}]
	},
	{
		id: "sirra_ring",
		name: "Круг пламени",
		desc: "Огненное кольцо: урон всем врагам и горение.",
		cooldown: 3,
		target: "none",
		fx: "fire",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: 1.2
		}, {
			kind: "status",
			to: "allEnemies",
			status: "burn",
			turns: 2,
			chance: .5
		}]
	},
	{
		id: "sirra_brand",
		name: "Клеймо тени",
		desc: "Тени хватают цель: удар игнорирует 40% защиты и сильнее по ослабленной, ставит метку.",
		cooldown: 4,
		target: "enemy",
		fx: "shadow",
		effects: [{
			kind: "damage",
			mult: 2.6,
			defIgnore: .4,
			perDebuff: .12
		}, {
			kind: "status",
			status: "mark",
			turns: 2
		}]
	},
	{
		id: "chirk_fork",
		name: "Тычок вилами",
		desc: "Удар по одному врагу.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.8
		}]
	},
	{
		id: "chirk_prank",
		name: "Проказа",
		desc: "Удар, может замедлить цель.",
		cooldown: 3,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.4
		}, {
			kind: "status",
			status: "slow",
			turns: 2,
			chance: .6
		}]
	},
	{
		id: "brum_hammer",
		name: "Удар молота",
		desc: "Удар, иногда оглушает.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.6
		}, {
			kind: "status",
			status: "stun",
			turns: 1,
			chance: .2
		}]
	},
	{
		id: "brum_bulwark",
		name: "Рунный оплот",
		desc: "Рунные купола: щит всем союзникам на 2 хода.",
		cooldown: 3,
		target: "none",
		fx: "shield",
		effects: [{
			kind: "shield",
			to: "allAllies",
			pct: .14,
			turns: 2
		}]
	},
	{
		id: "brum_challenge",
		name: "Вызов",
		desc: "Провокация и повышение защиты себе.",
		cooldown: 4,
		target: "none",
		fx: "buff",
		effects: [{
			kind: "status",
			to: "self",
			status: "taunt",
			turns: 2
		}, {
			kind: "status",
			to: "self",
			status: "defUp",
			turns: 2
		}]
	},
	{
		id: "grimsa_shot",
		name: "Выстрел",
		desc: "Выстрел из рунной пушки.",
		cooldown: 0,
		target: "enemy",
		fx: "arrow",
		effects: [{
			kind: "damage",
			mult: 2
		}]
	},
	{
		id: "grimsa_barrage",
		name: "Залп",
		desc: "Удар по всем врагам, может снизить защиту.",
		cooldown: 3,
		target: "none",
		fx: "fire",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: 1.3
		}, {
			kind: "status",
			to: "allEnemies",
			status: "defDown",
			turns: 1,
			chance: .4
		}]
	},
	{
		id: "grimsa_charge",
		name: "Перегрев",
		desc: "Выстрел из перегретого ружья раскалывает землю: огромный урон, добивает раненых.",
		cooldown: 4,
		target: "enemy",
		fx: "quake",
		effects: [{
			kind: "damage",
			mult: 3,
			execute: .5
		}]
	},
	{
		id: "torv_rune",
		name: "Рунный удар",
		desc: "Удар, может снизить защиту цели.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.7
		}, {
			kind: "status",
			status: "defDown",
			turns: 2,
			chance: .5
		}]
	},
	{
		id: "torv_ward",
		name: "Руническая печать",
		desc: "Руны горна: защита и щит всем союзникам, оберег от ослаблений на ход.",
		cooldown: 3,
		target: "none",
		fx: "runes",
		effects: [
			{
				kind: "status",
				to: "allAllies",
				status: "defUp",
				turns: 2
			},
			{
				kind: "shield",
				to: "allAllies",
				pct: .1,
				turns: 2
			},
			{
				kind: "status",
				to: "allAllies",
				status: "ward",
				turns: 1
			}
		]
	},
	{
		id: "torv_quake",
		name: "Молот горна",
		desc: "Огромный молот падает на каждого врага: урон от защиты, сильнее по ослабленным, может оглушить.",
		cooldown: 4,
		target: "none",
		fx: "forgehammer",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: 1.25,
			stat: "def",
			perDebuff: .12
		}, {
			kind: "status",
			to: "allEnemies",
			status: "stun",
			turns: 1,
			chance: .4
		}]
	},
	{
		id: "dorn_pick",
		name: "Удар кайлом",
		desc: "Удар по одному врагу.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.6
		}]
	},
	{
		id: "dorn_brew",
		name: "Крепкий эль",
		desc: "Лечит всех на 10% HP и повышает атаку.",
		cooldown: 3,
		target: "none",
		fx: "heal",
		effects: [{
			kind: "heal",
			to: "allAllies",
			pct: .1
		}, {
			kind: "status",
			to: "allAllies",
			status: "atkUp",
			turns: 2
		}]
	},
	{
		id: "wraith_touch",
		name: "Ледяное касание",
		desc: "Удар, может ослабить атаку.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.4
		}, {
			kind: "status",
			status: "atkDown",
			turns: 1,
			chance: .3
		}]
	},
	{
		id: "wraith_wail",
		name: "Стон",
		desc: "Удар по всем, может замедлить.",
		cooldown: 3,
		target: "none",
		fx: "wave",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: .75
		}, {
			kind: "status",
			to: "allEnemies",
			status: "slow",
			turns: 1,
			chance: .4
		}]
	},
	{
		id: "hound_bite",
		name: "Укус",
		desc: "Удар по одному врагу.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.6
		}]
	},
	{
		id: "hound_frenzy",
		name: "Бешенство",
		desc: "Ускорение и повышение атаки себе.",
		cooldown: 3,
		target: "none",
		fx: "buff",
		effects: [{
			kind: "status",
			to: "self",
			status: "haste",
			turns: 2
		}, {
			kind: "status",
			to: "self",
			status: "atkUp",
			turns: 2
		}]
	},
	{
		id: "colossus_slam",
		name: "Удар колосса",
		desc: "Тяжёлый удар по одному врагу.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 2
		}]
	},
	{
		id: "colossus_maw",
		name: "Пасть Мглы",
		desc: "Ударная волна по всем, может оглушить.",
		cooldown: 3,
		target: "none",
		fx: "shockwave",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: 1.2
		}, {
			kind: "status",
			to: "allEnemies",
			status: "stun",
			turns: 1,
			chance: .3
		}]
	},
	{
		id: "colossus_veil",
		name: "Пелена",
		desc: "Щит и повышение защиты себе.",
		cooldown: 4,
		target: "none",
		fx: "shield",
		effects: [{
			kind: "shield",
			to: "self",
			pct: .12,
			turns: 3
		}, {
			kind: "status",
			to: "self",
			status: "defUp",
			turns: 2
		}]
	},
	{
		id: "drowned_spear",
		name: "Ржавое копьё",
		desc: "Удар по одному врагу.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.6
		}]
	},
	{
		id: "drowned_grip",
		name: "Хватка глубин",
		desc: "Удар, может замедлить.",
		cooldown: 3,
		target: "enemy",
		fx: "roots",
		effects: [{
			kind: "damage",
			mult: 1.2
		}, {
			kind: "status",
			status: "slow",
			turns: 2,
			chance: .6
		}]
	},
	{
		id: "eel_bite",
		name: "Укус угря",
		desc: "Удар, может отравить.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.5
		}, {
			kind: "status",
			status: "poison",
			turns: 2,
			chance: .4
		}]
	},
	{
		id: "eel_lure",
		name: "Приманка",
		desc: "Удар и −30% шкалы хода цели.",
		cooldown: 3,
		target: "enemy",
		fx: "ray",
		effects: [{
			kind: "damage",
			mult: 1
		}, {
			kind: "turnMeter",
			amount: -.3
		}]
	},
	{
		id: "abbess_strike",
		name: "Удар посохом",
		desc: "Удар по одному врагу.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.9
		}]
	},
	{
		id: "abbess_bell",
		name: "Колокол глубин",
		desc: "Волна по всем врагам и −20% шкалы хода.",
		cooldown: 3,
		target: "none",
		fx: "tide",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: 1.15
		}, {
			kind: "turnMeter",
			to: "allEnemies",
			amount: -.2
		}]
	},
	{
		id: "abbess_lantern",
		name: "Фонарь утопленницы",
		desc: "Лечит себя и снимает дебаффы.",
		cooldown: 4,
		target: "none",
		fx: "heal",
		effects: [{
			kind: "heal",
			to: "self",
			pct: .12
		}, {
			kind: "cleanse",
			to: "self"
		}]
	},
	{
		id: "imp_fork",
		name: "Вилы беса",
		desc: "Удар по одному врагу.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.5
		}]
	},
	{
		id: "imp_spark",
		name: "Искра",
		desc: "Удар по всем, может поджечь.",
		cooldown: 3,
		target: "none",
		fx: "fire",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: .7
		}, {
			kind: "status",
			to: "allEnemies",
			status: "poison",
			turns: 2,
			chance: .3
		}]
	},
	{
		id: "golem_fist",
		name: "Каменный кулак",
		desc: "Удар, иногда оглушает.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.7
		}, {
			kind: "status",
			status: "stun",
			turns: 1,
			chance: .15
		}]
	},
	{
		id: "golem_harden",
		name: "Закалка",
		desc: "Повышение защиты и провокация.",
		cooldown: 3,
		target: "none",
		fx: "buff",
		effects: [{
			kind: "status",
			to: "self",
			status: "defUp",
			turns: 3
		}, {
			kind: "status",
			to: "self",
			status: "taunt",
			turns: 2
		}]
	},
	{
		id: "ember_whip",
		name: "Цепь углей",
		desc: "Два удара по одному врагу.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 2,
			hits: 2
		}]
	},
	{
		id: "ember_meteor",
		name: "Обвал углей",
		desc: "Метеоры падают на всех врагов.",
		cooldown: 3,
		target: "none",
		fx: "meteor",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: 1.35
		}]
	},
	{
		id: "ember_heat",
		name: "Жар горнила",
		desc: "Повышает атаку своим и лечит себя.",
		cooldown: 4,
		target: "none",
		fx: "buff",
		effects: [{
			kind: "status",
			to: "allAllies",
			status: "atkUp",
			turns: 2
		}, {
			kind: "heal",
			to: "self",
			pct: .08
		}]
	},
	{
		id: "valeria_smite",
		name: "Кара зари",
		desc: "Удар молотом, может снизить атаку цели.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.9
		}, {
			kind: "status",
			status: "atkDown",
			turns: 1,
			chance: .4
		}]
	},
	{
		id: "valeria_judgement",
		name: "Клинки правосудия",
		desc: "Дождь светлых клинков на цель: три удара и оглушение.",
		cooldown: 3,
		target: "enemy",
		fx: "blades",
		effects: [{
			kind: "damage",
			mult: 2.6,
			hits: 3
		}, {
			kind: "status",
			status: "stun",
			turns: 1,
			chance: .6
		}]
	},
	{
		id: "valeria_aegis",
		name: "Эгида",
		desc: "Щит всей команде и повышение защиты.",
		cooldown: 4,
		target: "none",
		fx: "shield",
		effects: [{
			kind: "shield",
			to: "allAllies",
			pct: .1,
			turns: 2
		}, {
			kind: "status",
			to: "allAllies",
			status: "defUp",
			turns: 2
		}]
	},
	{
		id: "tobias_bolt",
		name: "Болт",
		desc: "Выстрел из арбалета.",
		cooldown: 0,
		target: "enemy",
		fx: "arrow",
		effects: [{
			kind: "damage",
			mult: 1.8
		}]
	},
	{
		id: "tobias_pin",
		name: "Пригвоздить",
		desc: "Выстрел, может замедлить цель.",
		cooldown: 3,
		target: "enemy",
		fx: "arrow",
		effects: [{
			kind: "damage",
			mult: 2
		}, {
			kind: "status",
			status: "slow",
			turns: 2,
			chance: .6
		}]
	},
	{
		id: "olkha_maul",
		name: "Медвежья лапа",
		desc: "Тяжёлый удар когтями.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 2.1
		}]
	},
	{
		id: "olkha_roar",
		name: "Рёв чащи",
		desc: "Рёв сотрясает лес: урон всем, снижение атаки и немота у части врагов.",
		cooldown: 3,
		target: "none",
		fx: "roar",
		effects: [
			{
				kind: "damage",
				to: "allEnemies",
				mult: 1.1
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "atkDown",
				turns: 2,
				chance: .7
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "silence",
				turns: 1,
				chance: .4
			}
		]
	},
	{
		id: "olkha_regrowth",
		name: "Возрождение леса",
		desc: "Лечит себя на 30%, регенерация на 3 хода и атака +25%.",
		cooldown: 4,
		target: "none",
		fx: "heal",
		effects: [
			{
				kind: "heal",
				to: "self",
				pct: .3
			},
			{
				kind: "status",
				to: "self",
				status: "regen",
				turns: 3
			},
			{
				kind: "status",
				to: "self",
				status: "atkUp",
				turns: 3
			}
		]
	},
	{
		id: "fyu_spark",
		name: "Искорка",
		desc: "Маленький луч света.",
		cooldown: 0,
		target: "enemy",
		fx: "ray",
		effects: [{
			kind: "damage",
			mult: 1.4
		}]
	},
	{
		id: "fyu_glow",
		name: "Светлячки",
		desc: "Лечит союзника и даёт ему ускорение.",
		cooldown: 2,
		target: "ally",
		fx: "heal",
		effects: [{
			kind: "heal",
			pct: .22
		}, {
			kind: "status",
			status: "haste",
			turns: 2
		}]
	},
	{
		id: "fyu_dance",
		name: "Танец фей",
		desc: "+25% шкалы хода всем союзникам и очищение.",
		cooldown: 4,
		target: "none",
		fx: "buff",
		effects: [{
			kind: "turnMeter",
			to: "allAllies",
			amount: .25
		}, {
			kind: "cleanse",
			to: "allAllies"
		}]
	},
	{
		id: "ragna_cleave",
		name: "Рассечение",
		desc: "Удар мечом, может снизить защиту.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.7
		}, {
			kind: "status",
			status: "defDown",
			turns: 2,
			chance: .35
		}]
	},
	{
		id: "ragna_grave",
		name: "Могильный зов",
		desc: "Провокация, защита и щит себе.",
		cooldown: 3,
		target: "none",
		fx: "shield",
		effects: [{
			kind: "status",
			to: "self",
			status: "taunt",
			turns: 2
		}, {
			kind: "shield",
			to: "self",
			pct: .2,
			turns: 2
		}]
	},
	{
		id: "ragna_reap",
		name: "Жатва",
		desc: "Коса Рагны кружит вокруг неё: урон всем врагам с вампиризмом.",
		cooldown: 4,
		target: "none",
		fx: "whirl",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: 1.1,
			lifesteal: .35
		}]
	},
	{
		id: "whisper_stab",
		name: "Удар в спину",
		desc: "Два быстрых удара, игнорирует 25% защиты.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 2,
			hits: 2,
			defIgnore: .25
		}]
	},
	{
		id: "whisper_mark",
		name: "Метка смерти",
		desc: "Метка: цель получает на 25% больше урона; плюс яд.",
		cooldown: 3,
		target: "enemy",
		fx: "debuff",
		effects: [
			{
				kind: "status",
				status: "mark",
				turns: 2,
				chance: .9
			},
			{
				kind: "status",
				status: "poison",
				turns: 3,
				chance: .9
			},
			{
				kind: "damage",
				mult: 1
			}
		]
	},
	{
		id: "ifrita_flare",
		name: "Вспышка",
		desc: "Огненный шар по одной цели.",
		cooldown: 0,
		target: "enemy",
		fx: "ray",
		effects: [{
			kind: "damage",
			mult: 1.9
		}]
	},
	{
		id: "ifrita_storm",
		name: "Феникс",
		desc: "Огненная птица проносится над врагами: урон всем и горение.",
		cooldown: 3,
		target: "none",
		fx: "phoenix",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: 1.4
		}, {
			kind: "status",
			to: "allEnemies",
			status: "burn",
			turns: 2,
			chance: .7
		}]
	},
	{
		id: "ifrita_kindle",
		name: "Разжечь пламя",
		desc: "Атака + всем союзникам и +20% шкалы хода.",
		cooldown: 4,
		target: "none",
		fx: "buff",
		effects: [{
			kind: "status",
			to: "allAllies",
			status: "atkUp",
			turns: 2
		}, {
			kind: "turnMeter",
			to: "allAllies",
			amount: .2
		}]
	},
	{
		id: "grom_club",
		name: "Дубина",
		desc: "Тяжёлый удар, иногда оглушает.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.6
		}, {
			kind: "status",
			status: "stun",
			turns: 1,
			chance: .15
		}]
	},
	{
		id: "grom_bellow",
		name: "Рык огра",
		desc: "Провокация и повышение защиты себе.",
		cooldown: 3,
		target: "none",
		fx: "buff",
		effects: [{
			kind: "status",
			to: "self",
			status: "taunt",
			turns: 2
		}, {
			kind: "status",
			to: "self",
			status: "defUp",
			turns: 2
		}]
	},
	{
		id: "sigrun_spear",
		name: "Ледяное копьё",
		desc: "Удар, может замедлить.",
		cooldown: 0,
		target: "enemy",
		fx: "arrow",
		effects: [{
			kind: "damage",
			mult: 1.6
		}, {
			kind: "status",
			status: "slow",
			turns: 1,
			chance: .4
		}]
	},
	{
		id: "sigrun_hymn",
		name: "Песнь валькирии",
		desc: "Лечит всех на 20% HP.",
		cooldown: 3,
		target: "none",
		fx: "heal",
		effects: [{
			kind: "heal",
			to: "allAllies",
			pct: .2
		}]
	},
	{
		id: "sigrun_valhalla",
		name: "Копья Вальхаллы",
		desc: "Копья света падают с неба на врагов; слабейший союзник получает лечение и щит.",
		cooldown: 4,
		target: "none",
		fx: "starfall",
		effects: [
			{
				kind: "damage",
				to: "allEnemies",
				mult: .7
			},
			{
				kind: "heal",
				to: "lowestAlly",
				pct: .3
			},
			{
				kind: "shield",
				to: "lowestAlly",
				pct: .22,
				turns: 2
			}
		]
	},
	{
		id: "vint_wrench",
		name: "Удар ключом",
		desc: "Удар по одному врагу.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.5
		}]
	},
	{
		id: "vint_turret",
		name: "Турель",
		desc: "Залп турели по всем врагам.",
		cooldown: 3,
		target: "none",
		fx: "volley",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: .9
		}]
	},
	{
		id: "vint_tune",
		name: "Настройка",
		desc: "Ускорение союзнику и +40% его шкалы хода.",
		cooldown: 3,
		target: "ally",
		fx: "buff",
		effects: [{
			kind: "status",
			status: "haste",
			turns: 2
		}, {
			kind: "turnMeter",
			amount: .4
		}]
	},
	{
		id: "shade_shot",
		name: "Теневая стрела",
		desc: "Выстрел по одному врагу.",
		cooldown: 0,
		target: "enemy",
		fx: "arrow",
		effects: [{
			kind: "damage",
			mult: 1.6
		}]
	},
	{
		id: "shade_rain",
		name: "Дождь теней",
		desc: "Стрелы по всем, могут снизить защиту.",
		cooldown: 3,
		target: "none",
		fx: "volley",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: .8
		}, {
			kind: "status",
			to: "allEnemies",
			status: "defDown",
			turns: 1,
			chance: .3
		}]
	},
	{
		id: "gloom_strike",
		name: "Удар Мглы",
		desc: "Удар мечом.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.5
		}]
	},
	{
		id: "gloom_wall",
		name: "Стена Мглы",
		desc: "Провокация и щит себе.",
		cooldown: 3,
		target: "none",
		fx: "shield",
		effects: [{
			kind: "status",
			to: "self",
			status: "taunt",
			turns: 2
		}, {
			kind: "shield",
			to: "self",
			pct: .15,
			turns: 2
		}]
	},
	{
		id: "siren_note",
		name: "Нота",
		desc: "Удар звуком.",
		cooldown: 0,
		target: "enemy",
		fx: "wave",
		effects: [{
			kind: "damage",
			mult: 1.4
		}]
	},
	{
		id: "siren_lullaby",
		name: "Колыбельная",
		desc: "Может усыпить (оглушить) цель на ход.",
		cooldown: 3,
		target: "enemy",
		fx: "wave",
		effects: [{
			kind: "status",
			status: "stun",
			turns: 1,
			chance: .7
		}, {
			kind: "damage",
			mult: .8
		}]
	},
	{
		id: "crab_pinch",
		name: "Клешня",
		desc: "Удар клешнёй.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.6
		}]
	},
	{
		id: "crab_shell",
		name: "Панцирь",
		desc: "Повышение защиты и провокация.",
		cooldown: 3,
		target: "none",
		fx: "buff",
		effects: [{
			kind: "status",
			to: "self",
			status: "defUp",
			turns: 3
		}, {
			kind: "status",
			to: "self",
			status: "taunt",
			turns: 2
		}]
	},
	{
		id: "drake_bite",
		name: "Огненный укус",
		desc: "Удар, может поджечь.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.6
		}, {
			kind: "status",
			status: "poison",
			turns: 2,
			chance: .35
		}]
	},
	{
		id: "drake_breath",
		name: "Огненное дыхание",
		desc: "Пламя по всем врагам.",
		cooldown: 3,
		target: "none",
		fx: "fire",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: 1
		}]
	},
	{
		id: "cult_hex",
		name: "Порча",
		desc: "Удар тьмой, может ослабить.",
		cooldown: 0,
		target: "enemy",
		fx: "ray",
		effects: [{
			kind: "damage",
			mult: 1.3
		}, {
			kind: "status",
			status: "atkDown",
			turns: 1,
			chance: .4
		}]
	},
	{
		id: "cult_rite",
		name: "Тёмный обряд",
		desc: "Лечит всех своих на 15%.",
		cooldown: 3,
		target: "none",
		fx: "heal",
		effects: [{
			kind: "heal",
			to: "allAllies",
			pct: .15
		}]
	},
	{
		id: "nocta_cut",
		name: "Двойной надрез",
		desc: "Два удара; может отравить.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 2.2,
			hits: 2
		}, {
			kind: "status",
			status: "poison",
			turns: 2,
			chance: .3
		}]
	},
	{
		id: "nocta_reap",
		name: "Тёмная жатва",
		desc: "Бьёт всех врагов и может отравить.",
		cooldown: 3,
		target: "none",
		fx: "poison",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: 1
		}, {
			kind: "status",
			to: "allEnemies",
			status: "poison",
			turns: 2,
			chance: .5
		}]
	},
	{
		id: "nocta_eclipse",
		name: "Затмение",
		desc: "Чёрное солнце: мощный удар, игнорирует 40% защиты и снимает с цели усиления.",
		cooldown: 4,
		target: "enemy",
		fx: "eclipse",
		effects: [{ kind: "dispel" }, {
			kind: "damage",
			mult: 3.1,
			defIgnore: .4
		}]
	},
	{
		id: "aurel_ray",
		name: "Полуденный луч",
		desc: "Бьёт врага и лечит самого раненого союзника.",
		cooldown: 0,
		target: "enemy",
		fx: "ray",
		effects: [{
			kind: "damage",
			mult: 1
		}, {
			kind: "heal",
			to: "lowestAlly",
			pct: .08
		}]
	},
	{
		id: "aurel_noon",
		name: "Час без теней",
		desc: "Лечит всех союзников и снимает с них ослабления.",
		cooldown: 3,
		target: "none",
		fx: "heal",
		effects: [{
			kind: "heal",
			to: "allAllies",
			pct: .2
		}, {
			kind: "cleanse",
			to: "allAllies"
		}]
	},
	{
		id: "aurel_aegis",
		name: "Лампа полудня",
		desc: "Щит, защита и регенерация всем союзникам.",
		cooldown: 4,
		target: "none",
		fx: "shield",
		effects: [
			{
				kind: "shield",
				to: "allAllies",
				pct: .12,
				turns: 2
			},
			{
				kind: "status",
				to: "allAllies",
				status: "defUp",
				turns: 2
			},
			{
				kind: "status",
				to: "allAllies",
				status: "regen",
				turns: 2
			}
		]
	},
	{
		id: "iren_shot",
		name: "Звёздная стрела",
		desc: "Меткий выстрел.",
		cooldown: 0,
		target: "enemy",
		fx: "arrow",
		effects: [{
			kind: "damage",
			mult: 1.15
		}]
	},
	{
		id: "iren_rain",
		name: "Звездопад",
		desc: "Три стрелы по случайным врагам.",
		cooldown: 3,
		target: "none",
		fx: "volley",
		effects: [{
			kind: "damage",
			to: "randomEnemies3",
			mult: .9
		}]
	},
	{
		id: "iren_mark",
		name: "Метка созвездия",
		desc: "Выстрел ставит метку созвездия: цель получает на 25% больше урона.",
		cooldown: 3,
		target: "enemy",
		fx: "arrow",
		effects: [{
			kind: "damage",
			mult: 1.4
		}, {
			kind: "status",
			status: "mark",
			turns: 2,
			chance: .75
		}]
	},
	{
		id: "morok_jest",
		name: "Злая шутка",
		desc: "Удар, сбивающий шкалу хода цели.",
		cooldown: 0,
		target: "enemy",
		fx: "debuff",
		effects: [{
			kind: "damage",
			mult: 1
		}, {
			kind: "turnMeter",
			amount: -.15
		}]
	},
	{
		id: "morok_dusk",
		name: "Долгие сумерки",
		desc: "Сумеречный водоворот: срывает усиления, сбивает шкалу хода и замедляет всех врагов.",
		cooldown: 4,
		target: "none",
		fx: "vortex",
		effects: [
			{
				kind: "dispel",
				to: "allEnemies"
			},
			{
				kind: "turnMeter",
				to: "allEnemies",
				amount: -.3
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "slow",
				turns: 2,
				chance: .6
			}
		]
	},
	{
		id: "morok_masquerade",
		name: "Маскарад",
		desc: "Двойники шута пляшут меж союзников: ускорение, атака, оберег и +15% шкалы хода.",
		cooldown: 4,
		target: "none",
		fx: "mirror",
		effects: [
			{
				kind: "status",
				to: "allAllies",
				status: "haste",
				turns: 2
			},
			{
				kind: "status",
				to: "allAllies",
				status: "atkUp",
				turns: 2
			},
			{
				kind: "status",
				to: "allAllies",
				status: "ward",
				turns: 1
			},
			{
				kind: "turnMeter",
				to: "allAllies",
				amount: .15
			}
		]
	},
	{
		id: "sol_blade",
		name: "Клинок полудня",
		desc: "Сильный удар; может усилить собственную атаку.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.3
		}, {
			kind: "status",
			to: "self",
			status: "atkUp",
			turns: 2,
			chance: .35
		}]
	},
	{
		id: "sol_flare",
		name: "Корона Солнца",
		desc: "Солнечный венец вспыхивает над полем: урон всем и горение.",
		cooldown: 3,
		target: "none",
		fx: "sunburst",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: 1.5
		}, {
			kind: "status",
			to: "allEnemies",
			status: "burn",
			turns: 2,
			chance: .6
		}]
	},
	{
		id: "sol_judgement",
		name: "Суд Солнца",
		desc: "С неба падает меч света: огромный урон, игнорирует 30% защиты, казнит раненых и может оглушить.",
		cooldown: 5,
		target: "enemy",
		fx: "judgement",
		effects: [
			{
				kind: "damage",
				mult: 4,
				defIgnore: .3,
				execute: .7
			},
			{
				kind: "status",
				status: "stun",
				turns: 1,
				chance: .5
			},
			{
				kind: "turnMeter",
				to: "self",
				amount: .3
			}
		]
	},
	{
		id: "thal_wave",
		name: "Ласка прилива",
		desc: "Бьёт врага и лечит самого раненого союзника.",
		cooldown: 0,
		target: "enemy",
		fx: "wave",
		effects: [{
			kind: "damage",
			mult: 1
		}, {
			kind: "heal",
			to: "lowestAlly",
			pct: .1
		}]
	},
	{
		id: "thal_tide",
		name: "Великий прилив",
		desc: "Лечит всех союзников, даёт щит и регенерацию на 2 хода.",
		cooldown: 3,
		target: "none",
		fx: "tide",
		effects: [
			{
				kind: "heal",
				to: "allAllies",
				pct: .22
			},
			{
				kind: "shield",
				to: "allAllies",
				pct: .1,
				turns: 2
			},
			{
				kind: "status",
				to: "allAllies",
				status: "regen",
				turns: 2
			}
		]
	},
	{
		id: "thal_abyss",
		name: "Цунами",
		desc: "Волна смывает врагов: урон всем, снимает усиления и замедляет; союзникам +20% шкалы хода.",
		cooldown: 4,
		target: "none",
		fx: "tsunami",
		effects: [
			{
				kind: "damage",
				to: "allEnemies",
				mult: 1
			},
			{
				kind: "dispel",
				to: "allEnemies"
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "slow",
				turns: 2,
				chance: .7
			},
			{
				kind: "turnMeter",
				to: "allAllies",
				amount: .2
			}
		]
	},
	{
		id: "gor_slam",
		name: "Каменный кулак",
		desc: "Удар, зависящий от защиты.",
		cooldown: 0,
		target: "enemy",
		fx: "hammer",
		effects: [{
			kind: "damage",
			mult: 1.6,
			stat: "def"
		}]
	},
	{
		id: "gor_bastion",
		name: "Бастион",
		desc: "Каменный купол над отрядом: провокация и щит себе, защита и оберег всем союзникам.",
		cooldown: 3,
		target: "none",
		fx: "aegis",
		effects: [
			{
				kind: "status",
				to: "self",
				status: "taunt",
				turns: 2
			},
			{
				kind: "shield",
				to: "self",
				pct: .2,
				turns: 2
			},
			{
				kind: "status",
				to: "allAllies",
				status: "defUp",
				turns: 2
			},
			{
				kind: "status",
				to: "allAllies",
				status: "ward",
				turns: 1
			}
		]
	},
	{
		id: "gor_quake",
		name: "Пробуждение горы",
		desc: "Земля раскалывается под врагами: урон от защиты, оглушение и снижение защиты.",
		cooldown: 4,
		target: "none",
		fx: "earthsplit",
		effects: [
			{
				kind: "damage",
				to: "allEnemies",
				mult: 1.45,
				stat: "def"
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "stun",
				turns: 1,
				chance: .4
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "defDown",
				turns: 2,
				chance: .6
			}
		]
	},
	{
		id: "ver_thorn",
		name: "Шип мирового древа",
		desc: "Удар корнями; может отравить.",
		cooldown: 0,
		target: "enemy",
		fx: "roots",
		effects: [{
			kind: "damage",
			mult: 1
		}, {
			kind: "status",
			status: "poison",
			turns: 2,
			chance: .5
		}]
	},
	{
		id: "ver_bloom",
		name: "Цветение",
		desc: "Вихрь лепестков: снимает ослабления, лечит, даёт регенерацию и атаку всем союзникам.",
		cooldown: 3,
		target: "none",
		fx: "petals",
		effects: [
			{
				kind: "cleanse",
				to: "allAllies"
			},
			{
				kind: "heal",
				to: "allAllies",
				pct: .15
			},
			{
				kind: "status",
				to: "allAllies",
				status: "regen",
				turns: 2
			},
			{
				kind: "status",
				to: "allAllies",
				status: "atkUp",
				turns: 2
			}
		]
	},
	{
		id: "ver_wither",
		name: "Увядание",
		desc: "Терновые плети: урон всем, сильнее по ослабленным; снижают защиту, отравляют и ставят метку.",
		cooldown: 4,
		target: "none",
		fx: "thorns",
		effects: [
			{
				kind: "damage",
				to: "allEnemies",
				mult: .8,
				perDebuff: .15
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "defDown",
				turns: 2,
				chance: .8
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "poison",
				turns: 2,
				chance: .6
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "mark",
				turns: 2,
				chance: .5
			}
		]
	},
	{
		id: "wisp_flicker",
		name: "Мерцание",
		desc: "Слабый удар светом.",
		cooldown: 0,
		target: "enemy",
		fx: "ray",
		effects: [{
			kind: "damage",
			mult: .9
		}]
	},
	{
		id: "wisp_drain",
		name: "Вытягивание",
		desc: "Сбивает шкалу хода героям и лечит своих.",
		cooldown: 3,
		target: "none",
		fx: "debuff",
		effects: [{
			kind: "turnMeter",
			to: "allEnemies",
			amount: -.15
		}, {
			kind: "heal",
			to: "allAllies",
			pct: .06
		}]
	},
	{
		id: "wolf_bite",
		name: "Двойной укус",
		desc: "Два быстрых укуса.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 2,
			hits: 2
		}]
	},
	{
		id: "wolf_howl",
		name: "Вой затмения",
		desc: "Усиливает атаку стаи.",
		cooldown: 3,
		target: "none",
		fx: "buff",
		effects: [{
			kind: "status",
			to: "allAllies",
			status: "atkUp",
			turns: 2
		}]
	},
	{
		id: "sg_punch",
		name: "Осколочный удар",
		desc: "Удар, зависящий от защиты.",
		cooldown: 0,
		target: "enemy",
		fx: "hammer",
		effects: [{
			kind: "damage",
			mult: 1.3,
			stat: "def"
		}]
	},
	{
		id: "sg_guard",
		name: "Кристальная стена",
		desc: "Провокация и щит на себя.",
		cooldown: 3,
		target: "none",
		fx: "shield",
		effects: [{
			kind: "status",
			to: "self",
			status: "taunt",
			turns: 2
		}, {
			kind: "shield",
			to: "self",
			pct: .15,
			turns: 2
		}]
	},
	{
		id: "dp_hex",
		name: "Сумеречное проклятие",
		desc: "Удар, который может снизить атаку.",
		cooldown: 0,
		target: "enemy",
		fx: "debuff",
		effects: [{
			kind: "damage",
			mult: .9
		}, {
			kind: "status",
			status: "atkDown",
			turns: 2,
			chance: .4
		}]
	},
	{
		id: "dp_mend",
		name: "Тёмная литания",
		desc: "Лечит своих и очищает самого раненого.",
		cooldown: 3,
		target: "none",
		fx: "heal",
		effects: [{
			kind: "heal",
			to: "allAllies",
			pct: .15
		}, {
			kind: "cleanse",
			to: "lowestAlly"
		}]
	},
	{
		id: "sl_thrust",
		name: "Звёздный выпад",
		desc: "Удар копьём, игнорирует 25% защиты.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.2,
			defIgnore: .25
		}]
	},
	{
		id: "sl_comet",
		name: "Падение кометы",
		desc: "Три удара по случайным героям.",
		cooldown: 3,
		target: "none",
		fx: "volley",
		effects: [{
			kind: "damage",
			to: "randomEnemies3",
			mult: .9
		}]
	},
	{
		id: "eq_scourge",
		name: "Бич затмения",
		desc: "Удар, который может снизить защиту.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.4
		}, {
			kind: "status",
			status: "defDown",
			turns: 2,
			chance: .5
		}]
	},
	{
		id: "eq_eclipse",
		name: "Полное затмение",
		desc: "Тьма по всем героям, может снизить атаку.",
		cooldown: 3,
		target: "none",
		fx: "storm",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: 1.3
		}, {
			kind: "status",
			to: "allEnemies",
			status: "atkDown",
			turns: 2,
			chance: .5
		}]
	},
	{
		id: "eq_veil",
		name: "Вуаль королевы",
		desc: "Снимает с себя ослабления, щит и ускорение своим.",
		cooldown: 4,
		target: "none",
		fx: "buff",
		effects: [
			{
				kind: "cleanse",
				to: "self"
			},
			{
				kind: "shield",
				to: "allAllies",
				pct: .08,
				turns: 2
			},
			{
				kind: "status",
				to: "allAllies",
				status: "haste",
				turns: 2
			}
		]
	},
	{
		id: "eq_nova",
		name: "Чёрное солнце",
		desc: "Взрыв тьмы по всем героям.",
		cooldown: 5,
		target: "none",
		fx: "meteor",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: 1.8
		}]
	},
	{
		id: "ilia_ray",
		name: "Луч надежды",
		desc: "Бьёт врага и лечит самого раненого союзника.",
		cooldown: 0,
		target: "enemy",
		fx: "ray",
		effects: [{
			kind: "damage",
			mult: 1.1
		}, {
			kind: "heal",
			to: "lowestAlly",
			pct: .12
		}]
	},
	{
		id: "ilia_dawn",
		name: "Новый рассвет",
		desc: "Лечит всех союзников и даёт им щит.",
		cooldown: 3,
		target: "none",
		fx: "heal",
		effects: [{
			kind: "heal",
			to: "allAllies",
			pct: .22
		}, {
			kind: "shield",
			to: "allAllies",
			pct: .1,
			turns: 2
		}]
	},
	{
		id: "ilia_rebirth",
		name: "Солнце не гаснет",
		desc: "Поднимает павшего союзника с 40% здоровья, очищает, лечит всех и усиливает атаку.",
		cooldown: 5,
		target: "none",
		fx: "rebirth",
		effects: [
			{
				kind: "revive",
				to: "deadAlly",
				pct: .4
			},
			{
				kind: "cleanse",
				to: "allAllies"
			},
			{
				kind: "heal",
				to: "allAllies",
				pct: .25
			},
			{
				kind: "status",
				to: "allAllies",
				status: "atkUp",
				turns: 2
			}
		]
	},
	{
		id: "skarn_cleave",
		name: "Пепельный разруб",
		desc: "Два удара; может отравить.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 2.1,
			hits: 2
		}, {
			kind: "status",
			status: "poison",
			turns: 2,
			chance: .3
		}]
	},
	{
		id: "skarn_inferno",
		name: "Инферно",
		desc: "Огонь по всем врагам.",
		cooldown: 3,
		target: "none",
		fx: "fire",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: 1.6
		}]
	},
	{
		id: "skarn_doom",
		name: "Пепел к пеплу",
		desc: "Пепельная комета: огромный урон, игнорирует 35% защиты, добивает раненых (+60% ниже 35% HP) и поджигает.",
		cooldown: 4,
		target: "enemy",
		fx: "comet",
		effects: [{
			kind: "damage",
			mult: 3.6,
			defIgnore: .35,
			execute: .6
		}, {
			kind: "status",
			status: "burn",
			turns: 2,
			chance: .8
		}]
	},
	{
		id: "ss_bash",
		name: "Удар щитом-облаком",
		desc: "Удар, зависящий от защиты.",
		cooldown: 0,
		target: "enemy",
		fx: "hammer",
		effects: [{
			kind: "damage",
			mult: 1.3,
			stat: "def"
		}]
	},
	{
		id: "ss_ward",
		name: "Небесный заслон",
		desc: "Провокация и защита своим.",
		cooldown: 3,
		target: "none",
		fx: "shield",
		effects: [{
			kind: "status",
			to: "self",
			status: "taunt",
			turns: 2
		}, {
			kind: "status",
			to: "allAllies",
			status: "defUp",
			turns: 2
		}]
	},
	{
		id: "hp_claw",
		name: "Когти бури",
		desc: "Три быстрых удара.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 2.4,
			hits: 3
		}]
	},
	{
		id: "hp_gust",
		name: "Порыв",
		desc: "Сбивает шкалу хода всем героям.",
		cooldown: 3,
		target: "none",
		fx: "storm",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: .7
		}, {
			kind: "turnMeter",
			to: "allEnemies",
			amount: -.15
		}]
	},
	{
		id: "sa_ray",
		name: "Солнечный луч",
		desc: "Луч, который может снизить атаку.",
		cooldown: 0,
		target: "enemy",
		fx: "ray",
		effects: [{
			kind: "damage",
			mult: .9
		}, {
			kind: "status",
			status: "atkDown",
			turns: 2,
			chance: .35
		}]
	},
	{
		id: "sa_hymn",
		name: "Гимн полудня",
		desc: "Лечит своих и даёт щит.",
		cooldown: 3,
		target: "none",
		fx: "heal",
		effects: [{
			kind: "heal",
			to: "allAllies",
			pct: .14
		}, {
			kind: "shield",
			to: "allAllies",
			pct: .06,
			turns: 2
		}]
	},
	{
		id: "cs_bite",
		name: "Укус тумана",
		desc: "Укус, который может замедлить.",
		cooldown: 0,
		target: "enemy",
		fx: "wave",
		effects: [{
			kind: "damage",
			mult: 1
		}, {
			kind: "status",
			status: "slow",
			turns: 2,
			chance: .4
		}]
	},
	{
		id: "cs_coil",
		name: "Кольца облаков",
		desc: "Волна по героям, может замедлить.",
		cooldown: 3,
		target: "none",
		fx: "tide",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: .9
		}, {
			kind: "status",
			to: "allEnemies",
			status: "slow",
			turns: 2,
			chance: .4
		}]
	},
	{
		id: "gk_lance",
		name: "Позолоченное копьё",
		desc: "Удар, игнорирует 30% защиты.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.25,
			defIgnore: .3
		}]
	},
	{
		id: "gk_charge",
		name: "Сияющий натиск",
		desc: "Мощный удар и усиление своей атаки.",
		cooldown: 3,
		target: "enemy",
		fx: "pillars",
		effects: [{
			kind: "damage",
			mult: 2.4
		}, {
			kind: "status",
			to: "self",
			status: "atkUp",
			turns: 2
		}]
	},
	{
		id: "sk_bolt",
		name: "Молния короля",
		desc: "Удар молнией, может оглушить.",
		cooldown: 0,
		target: "enemy",
		fx: "ray",
		effects: [{
			kind: "damage",
			mult: 1.5
		}, {
			kind: "status",
			status: "stun",
			turns: 1,
			chance: .25
		}]
	},
	{
		id: "sk_tempest",
		name: "Великая буря",
		desc: "Буря по всем героям.",
		cooldown: 3,
		target: "none",
		fx: "storm",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: 1.35
		}, {
			kind: "turnMeter",
			to: "allEnemies",
			amount: -.1
		}]
	},
	{
		id: "sk_eye",
		name: "Око бури",
		desc: "Снимает с себя ослабления и ускоряет своих.",
		cooldown: 4,
		target: "none",
		fx: "buff",
		effects: [
			{
				kind: "cleanse",
				to: "self"
			},
			{
				kind: "status",
				to: "allAllies",
				status: "haste",
				turns: 2
			},
			{
				kind: "status",
				to: "allAllies",
				status: "atkUp",
				turns: 2
			}
		]
	},
	{
		id: "sk_wrath",
		name: "Гнев небес",
		desc: "Сокрушительный удар по всем героям.",
		cooldown: 5,
		target: "none",
		fx: "meteor",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: 1.9
		}]
	},
	{
		id: "sd_maw",
		name: "Пасть бездны",
		desc: "Тяжёлый укус; может снизить защиту.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 2.5
		}, {
			kind: "status",
			status: "defDown",
			turns: 2,
			chance: .5
		}]
	},
	{
		id: "sd_nova",
		name: "Звёздная вспышка",
		desc: "Взрыв по всем героям.",
		cooldown: 3,
		target: "none",
		fx: "meteor",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: 1.4
		}]
	},
	{
		id: "sd_drain",
		name: "Поглощение света",
		desc: "Снижает атаку всем героям и сбивает шкалу хода.",
		cooldown: 4,
		target: "none",
		fx: "debuff",
		effects: [{
			kind: "status",
			to: "allEnemies",
			status: "atkDown",
			turns: 2,
			chance: .6
		}, {
			kind: "turnMeter",
			to: "allEnemies",
			amount: -.2
		}]
	},
	{
		id: "sd_shell",
		name: "Звёздная скорлупа",
		desc: "Снимает с себя ослабления и укрепляет защиту.",
		cooldown: 5,
		target: "none",
		fx: "shield",
		effects: [{
			kind: "cleanse",
			to: "self"
		}, {
			kind: "status",
			to: "self",
			status: "defUp",
			turns: 2
		}]
	},
	{
		id: "lilith_kiss",
		name: "Поцелуй Бездны",
		desc: "Удар тьмой; лечит Лилит на часть урона.",
		cooldown: 0,
		target: "enemy",
		fx: "ray",
		effects: [{
			kind: "damage",
			mult: 1
		}, {
			kind: "heal",
			to: "self",
			pct: .06
		}]
	},
	{
		id: "lilith_charm",
		name: "Поцелуй",
		desc: "Поцелуй крадёт жизнь: урон целиком лечит Лилит, цель оглушена и слабее.",
		cooldown: 3,
		target: "enemy",
		fx: "kiss",
		effects: [
			{
				kind: "damage",
				mult: .9,
				lifesteal: 1
			},
			{
				kind: "status",
				status: "stun",
				turns: 1,
				chance: .75
			},
			{
				kind: "status",
				status: "atkDown",
				turns: 2
			}
		]
	},
	{
		id: "lilith_night",
		name: "Кровавая луна",
		desc: "Алая луна пьёт врагов: урон всем с вампиризмом, метка и слабость; союзники +20% шкалы хода.",
		cooldown: 4,
		target: "none",
		fx: "bloodmoon",
		effects: [
			{
				kind: "damage",
				to: "allEnemies",
				mult: .95,
				lifesteal: .4
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "mark",
				turns: 2,
				chance: .5
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "atkDown",
				turns: 2,
				chance: .6
			},
			{
				kind: "turnMeter",
				to: "allAllies",
				amount: .2
			}
		]
	},
	{
		id: "elvira_bite",
		name: "Укус графини",
		desc: "Удар и вампиризм: лечит себя.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.05
		}, {
			kind: "heal",
			to: "self",
			pct: .08
		}]
	},
	{
		id: "elvira_swarm",
		name: "Стая летучих мышей",
		desc: "Мыши кусают трёх случайных врагов, пьют кровь и могут снизить защиту.",
		cooldown: 3,
		target: "none",
		fx: "bats",
		effects: [{
			kind: "damage",
			to: "randomEnemies3",
			mult: .85,
			lifesteal: .3
		}, {
			kind: "status",
			to: "randomEnemies3",
			status: "defDown",
			turns: 2,
			chance: .4
		}]
	},
	{
		id: "elvira_moon",
		name: "Кровавая луна",
		desc: "Мощный удар, игнорирует 30% защиты, лечит себя на 20%.",
		cooldown: 4,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 2.6,
			defIgnore: .3
		}, {
			kind: "heal",
			to: "self",
			pct: .2
		}]
	},
	{
		id: "taira_spear",
		name: "Бросок копья",
		desc: "Меткий бросок по одному врагу.",
		cooldown: 0,
		target: "enemy",
		fx: "arrow",
		effects: [{
			kind: "damage",
			mult: 1.1
		}]
	},
	{
		id: "taira_pounce",
		name: "Прыжок пантеры",
		desc: "Три быстрых удара; может замедлить.",
		cooldown: 3,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 2.1,
			hits: 3
		}, {
			kind: "status",
			status: "slow",
			turns: 2,
			chance: .5
		}]
	},
	{
		id: "taira_roar",
		name: "Рёв прайда",
		desc: "Атака всем союзникам и +15% шкалы хода.",
		cooldown: 4,
		target: "none",
		fx: "buff",
		effects: [{
			kind: "status",
			to: "allAllies",
			status: "atkUp",
			turns: 2
		}, {
			kind: "turnMeter",
			to: "allAllies",
			amount: .15
		}]
	},
	{
		id: "marina_splash",
		name: "Брызги прибоя",
		desc: "Удар водой и лечение самого раненого союзника.",
		cooldown: 0,
		target: "enemy",
		fx: "ray",
		effects: [{
			kind: "damage",
			mult: .8
		}, {
			kind: "heal",
			to: "lowestAlly",
			pct: .1
		}]
	},
	{
		id: "marina_pearl",
		name: "Жемчужный пузырь",
		desc: "Щит и лечение слабейшему союзнику.",
		cooldown: 3,
		target: "none",
		fx: "shield",
		effects: [{
			kind: "heal",
			to: "lowestAlly",
			pct: .2
		}, {
			kind: "shield",
			to: "lowestAlly",
			pct: .2,
			turns: 2
		}]
	},
	{
		id: "marina_tide",
		name: "Тёплый прилив",
		desc: "Лечит всех союзников на 18% и снимает ослабления.",
		cooldown: 4,
		target: "none",
		fx: "heal",
		effects: [{
			kind: "heal",
			to: "allAllies",
			pct: .18
		}, {
			kind: "cleanse",
			to: "allAllies"
		}]
	},
	{
		id: "aerin_slash",
		name: "Двойной разрез",
		desc: "Два быстрых удара кинжалами.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.1,
			hits: 2
		}]
	},
	{
		id: "aerin_vial",
		name: "Флакон с ядом",
		desc: "Бросок по всем врагам; отравляет.",
		cooldown: 3,
		target: "none",
		fx: "poison",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: .6
		}, {
			kind: "status",
			to: "allEnemies",
			status: "poison",
			turns: 2,
			chance: .7
		}]
	},
	{
		id: "aerin_vanish",
		name: "Исчезновение",
		desc: "Аэрин ускоряется, усиливает атаку и сразу получает 60% шкалы хода.",
		cooldown: 4,
		target: "none",
		fx: "buff",
		effects: [
			{
				kind: "status",
				to: "self",
				status: "haste",
				turns: 2
			},
			{
				kind: "status",
				to: "self",
				status: "atkUp",
				turns: 2
			},
			{
				kind: "turnMeter",
				to: "self",
				amount: .6
			}
		]
	},
	{
		id: "rs_claw",
		name: "Когти Разлома",
		desc: "Два удара когтями.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1,
			hits: 2
		}]
	},
	{
		id: "rs_swarm",
		name: "Рой",
		desc: "Удар по всем героям.",
		cooldown: 3,
		target: "none",
		fx: "shockwave",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: .7
		}]
	},
	{
		id: "vm_bash",
		name: "Зеркальный удар",
		desc: "Удар, зависящий от защиты.",
		cooldown: 0,
		target: "enemy",
		fx: "hammer",
		effects: [{
			kind: "damage",
			mult: 1.4,
			stat: "def"
		}]
	},
	{
		id: "vm_reflect",
		name: "Отражение",
		desc: "Провокация и щит себе.",
		cooldown: 3,
		target: "none",
		fx: "shield",
		effects: [{
			kind: "status",
			to: "self",
			status: "taunt",
			turns: 2
		}, {
			kind: "shield",
			to: "self",
			pct: .25,
			turns: 2
		}]
	},
	{
		id: "sw_ray",
		name: "Луч мёртвой звезды",
		desc: "Луч, который может снизить атаку.",
		cooldown: 0,
		target: "enemy",
		fx: "ray",
		effects: [{
			kind: "damage",
			mult: 1.1
		}, {
			kind: "status",
			status: "atkDown",
			turns: 2,
			chance: .35
		}]
	},
	{
		id: "sw_fall",
		name: "Звездопад",
		desc: "Три удара по случайным героям.",
		cooldown: 3,
		target: "none",
		fx: "meteor",
		effects: [{
			kind: "damage",
			to: "randomEnemies3",
			mult: 1
		}]
	},
	{
		id: "np_hex",
		name: "Проклятие пустоты",
		desc: "Удар и снижение защиты.",
		cooldown: 0,
		target: "enemy",
		fx: "debuff",
		effects: [{
			kind: "damage",
			mult: .9
		}, {
			kind: "status",
			status: "defDown",
			turns: 2,
			chance: .5
		}]
	},
	{
		id: "np_mend",
		name: "Безмолвная молитва",
		desc: "Лечит своих на 15%.",
		cooldown: 3,
		target: "none",
		fx: "heal",
		effects: [{
			kind: "heal",
			to: "allAllies",
			pct: .15
		}]
	},
	{
		id: "vh_lash",
		name: "Плеть пустоты",
		desc: "Тяжёлый удар; может снизить защиту.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.6
		}, {
			kind: "status",
			status: "defDown",
			turns: 2,
			chance: .4
		}]
	},
	{
		id: "vh_echo",
		name: "Эхо Пожирателя",
		desc: "Волна по всем героям.",
		cooldown: 3,
		target: "none",
		fx: "storm",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: 1.1
		}]
	},
	{
		id: "vh_hunger",
		name: "Голод",
		desc: "Сбивает шкалу хода героям и лечит Глашатая.",
		cooldown: 4,
		target: "none",
		fx: "debuff",
		effects: [{
			kind: "turnMeter",
			to: "allEnemies",
			amount: -.25
		}, {
			kind: "heal",
			to: "self",
			pct: .1
		}]
	},
	{
		id: "vh_mirror",
		name: "Зеркало бездны",
		desc: "Снимает ослабления, укрепляет защиту и даёт щит.",
		cooldown: 5,
		target: "none",
		fx: "shield",
		effects: [
			{
				kind: "cleanse",
				to: "self"
			},
			{
				kind: "status",
				to: "self",
				status: "defUp",
				turns: 2
			},
			{
				kind: "shield",
				to: "self",
				pct: .15,
				turns: 2
			}
		]
	},
	{
		id: "irma_lantern",
		name: "Фонарь глубин",
		desc: "Луч фонаря бьёт врага и подлечивает самого раненого союзника.",
		cooldown: 0,
		target: "enemy",
		fx: "ray",
		effects: [{
			kind: "damage",
			mult: 1.2
		}, {
			kind: "heal",
			to: "lowestAlly",
			pct: .08
		}]
	},
	{
		id: "irma_prayer",
		name: "Молитва на ощупь",
		desc: "Лечит всех на 20%, снимает ослабления и даёт регенерацию.",
		cooldown: 3,
		target: "none",
		fx: "heal",
		effects: [
			{
				kind: "heal",
				to: "allAllies",
				pct: .2
			},
			{
				kind: "cleanse",
				to: "allAllies"
			},
			{
				kind: "status",
				to: "allAllies",
				status: "regen",
				turns: 2
			}
		]
	},
	{
		id: "irma_rite",
		name: "Обряд фонаря",
		desc: "Фонарь вспыхивает под водой: павший союзник встаёт с 35% здоровья, живые получают щит и оберег.",
		cooldown: 5,
		target: "none",
		fx: "lantern",
		effects: [
			{
				kind: "revive",
				to: "deadAlly",
				pct: .35
			},
			{
				kind: "shield",
				to: "allAllies",
				pct: .15,
				turns: 2
			},
			{
				kind: "status",
				to: "allAllies",
				status: "ward",
				turns: 1
			}
		]
	},
	{
		id: "ashkar_hammer",
		name: "Молот Углей",
		desc: "Тяжёлый удар от защиты; может поджечь.",
		cooldown: 0,
		target: "enemy",
		fx: "slash",
		effects: [{
			kind: "damage",
			mult: 1.6,
			stat: "def"
		}, {
			kind: "status",
			status: "burn",
			turns: 2,
			chance: .3
		}]
	},
	{
		id: "ashkar_chains",
		name: "Раскалённые цепи",
		desc: "Провокация и щит себе, защита всем союзникам.",
		cooldown: 3,
		target: "none",
		fx: "shield",
		effects: [
			{
				kind: "status",
				to: "self",
				status: "taunt",
				turns: 2
			},
			{
				kind: "shield",
				to: "self",
				pct: .25,
				turns: 2
			},
			{
				kind: "status",
				to: "allAllies",
				status: "defUp",
				turns: 2
			}
		]
	},
	{
		id: "ashkar_forgefall",
		name: "Падение горна",
		desc: "С неба рушатся раскалённые слитки: урон от защиты всем, горение и шанс оглушить.",
		cooldown: 4,
		target: "none",
		fx: "magma",
		effects: [
			{
				kind: "damage",
				to: "allEnemies",
				mult: 1.3,
				stat: "def"
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "burn",
				turns: 2,
				chance: .7
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "stun",
				turns: 1,
				chance: .3
			}
		]
	},
	{
		id: "nyx_veil",
		name: "Вуаль сумрака",
		desc: "Удар тьмы, может замедлить.",
		cooldown: 0,
		target: "enemy",
		fx: "debuff",
		effects: [{
			kind: "damage",
			mult: 1.3
		}, {
			kind: "status",
			status: "slow",
			turns: 2,
			chance: .35
		}]
	},
	{
		id: "nyx_shadow",
		name: "Разделённая тень",
		desc: "Тень срывает с врагов усиления, сбивает шкалу хода и может обречь на немоту.",
		cooldown: 3,
		target: "none",
		fx: "umbra",
		effects: [
			{
				kind: "dispel",
				to: "allEnemies"
			},
			{
				kind: "turnMeter",
				to: "allEnemies",
				amount: -.2
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "silence",
				turns: 1,
				chance: .5
			}
		]
	},
	{
		id: "nyx_blacksun",
		name: "Чёрное Солнце",
		desc: "Над полем встаёт чёрное солнце: урон всем, сильнее по ослабленным, метка и оглушение; союзникам — оберег.",
		cooldown: 5,
		target: "none",
		fx: "blacksun",
		effects: [
			{
				kind: "damage",
				to: "allEnemies",
				mult: 1.4,
				perDebuff: .1
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "mark",
				turns: 2,
				chance: .8
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "stun",
				turns: 1,
				chance: .4
			},
			{
				kind: "status",
				to: "allAllies",
				status: "ward",
				turns: 1
			}
		]
	},
	{
		id: "var_bolt",
		name: "Удар молнии",
		desc: "Два удара молнией по цели.",
		cooldown: 0,
		target: "enemy",
		fx: "arrow",
		effects: [{
			kind: "damage",
			mult: 2,
			hits: 2
		}]
	},
	{
		id: "var_storm",
		name: "Гроза над головой",
		desc: "Молнии бьют трёх случайных врагов и замедляют.",
		cooldown: 3,
		target: "none",
		fx: "volley",
		effects: [{
			kind: "damage",
			to: "randomEnemies3",
			mult: 1
		}, {
			kind: "status",
			to: "randomEnemies3",
			status: "slow",
			turns: 2,
			chance: .5
		}]
	},
	{
		id: "var_throne",
		name: "Трон бурь",
		desc: "Король Бурь обрушивает на поле небо: урон всем, пробивает 25% защиты, добивает раненых; сам получает 30% шкалы хода.",
		cooldown: 4,
		target: "none",
		fx: "thunderthrone",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: 1.6,
			defIgnore: .25,
			execute: .3
		}, {
			kind: "turnMeter",
			to: "self",
			amount: .3
		}]
	},
	{
		id: "sahra_sand",
		name: "Песчаный вихрь",
		desc: "Удар песком, может замедлить.",
		cooldown: 0,
		target: "enemy",
		fx: "debuff",
		effects: [{
			kind: "damage",
			mult: 1.2
		}, {
			kind: "status",
			status: "slow",
			turns: 2,
			chance: .4
		}]
	},
	{
		id: "sahra_mirage",
		name: "Мираж",
		desc: "Союзники становятся миражами: ускорение, оберег и +15% шкалы хода.",
		cooldown: 3,
		target: "none",
		fx: "buff",
		effects: [
			{
				kind: "status",
				to: "allAllies",
				status: "haste",
				turns: 2
			},
			{
				kind: "status",
				to: "allAllies",
				status: "ward",
				turns: 1
			},
			{
				kind: "turnMeter",
				to: "allAllies",
				amount: .15
			}
		]
	},
	{
		id: "sahra_sunstorm",
		name: "Солнечная буря",
		desc: "Раскалённый песок накрывает врагов: урон всем, горение, слабость и метка.",
		cooldown: 4,
		target: "none",
		fx: "sandstorm",
		effects: [
			{
				kind: "damage",
				to: "allEnemies",
				mult: 1.15
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "burn",
				turns: 2,
				chance: .6
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "atkDown",
				turns: 2,
				chance: .6
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "mark",
				turns: 2,
				chance: .5
			}
		]
	},
	{
		id: "kael_shot",
		name: "Звёздная стрела",
		desc: "Точный выстрел.",
		cooldown: 0,
		target: "enemy",
		fx: "arrow",
		effects: [{
			kind: "damage",
			mult: 2
		}]
	},
	{
		id: "kael_mark",
		name: "Линия созвездия",
		desc: "Выстрел ставит метку и снижает защиту.",
		cooldown: 3,
		target: "enemy",
		fx: "arrow",
		effects: [
			{
				kind: "damage",
				mult: 1.5
			},
			{
				kind: "status",
				status: "mark",
				turns: 2
			},
			{
				kind: "status",
				status: "defDown",
				turns: 2,
				chance: .6
			}
		]
	},
	{
		id: "kael_lance",
		name: "Звёздное копьё",
		desc: "Луч звезды пронзает цель: огромный урон, сильнее по ослабленной.",
		cooldown: 4,
		target: "enemy",
		fx: "starlance",
		effects: [{
			kind: "damage",
			mult: 3,
			perDebuff: .15,
			defIgnore: .2
		}]
	},
	...o,
	...n
], l = [
	"fire",
	"thorn",
	"stone",
	"tide",
	"light",
	"dark"
], u = [
	{
		id: "rift_rend",
		name: "Раскол",
		desc: "Тяжёлый удар; может снизить защиту цели.",
		cooldown: 0,
		target: "enemy",
		fx: "hammer",
		effects: [{
			kind: "damage",
			mult: 2.6
		}, {
			kind: "status",
			status: "defDown",
			turns: 2,
			chance: .5
		}]
	},
	{
		id: "rift_wave",
		name: "Волна Разлома",
		desc: "Бьёт всех героев.",
		cooldown: 3,
		target: "none",
		fx: "shockwave",
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: 1.5
		}]
	},
	{
		id: "rift_pull",
		name: "Притяжение пустоты",
		desc: "Сбивает шкалу хода всем героям и может замедлить.",
		cooldown: 4,
		target: "none",
		fx: "storm",
		effects: [
			{
				kind: "damage",
				to: "allEnemies",
				mult: .8
			},
			{
				kind: "turnMeter",
				to: "allEnemies",
				amount: -.25
			},
			{
				kind: "status",
				to: "allEnemies",
				status: "slow",
				turns: 2,
				chance: .5
			}
		]
	},
	{
		id: "rift_mend",
		name: "Застывший Разлом",
		desc: "Снимает с себя все ослабления и укрепляет защиту.",
		cooldown: 5,
		target: "none",
		fx: "buff",
		effects: [{
			kind: "cleanse",
			to: "self"
		}, {
			kind: "status",
			to: "self",
			status: "defUp",
			turns: 2
		}]
	}
], d = "Страж Разлома", f = l.map((e) => ({
	id: p(e),
	name: d,
	element: e,
	role: "attacker",
	art: `rift_${e}`,
	skills: u.map((e) => e.id),
	mod: {
		def: .1,
		spd: -4
	},
	boss: !0
}));
function p(e) {
	return `rift_warden_${e}`;
}
// src/content/passives.ts
var m = (e, t, n, r = {}) => ({
	kind: e,
	...r,
	name: {
		ru: t[0],
		en: n[0]
	},
	desc: {
		ru: t[1],
		en: n[1]
	}
}), h = {
	sahra: m("onHit", ["Песок в глаза", "Обычная атака с шансом 35% снижает атаку цели."], ["Sand in the Eyes", "Basic attack has a 35% chance to lower the target’s attack."], {
		status: "atkDown",
		turns: 2,
		chance: .35
	}),
	kaelen: m("execute", ["Падающая звезда", "+25% урона по целям с HP ниже 35%."], ["Falling Star", "+25% damage to targets below 35% HP."], { value: .25 }),
	irma: m("healBoost", ["Свет под водой", "Лечение Ирмы на 20% сильнее."], ["Light Beneath the Water", "Irma’s healing is 20% stronger."], { value: .2 }),
	ashkar: m("thorns", ["Раскалённая броня", "Возвращает 15% полученного урона."], ["Red-Hot Armor", "Reflects 15% of damage taken."], { value: .15 }),
	nyxara: m("vsDebuffed", ["Дочь затмения", "+25% урона по ослабленным врагам."], ["Daughter of the Eclipse", "+25% damage to debuffed enemies."], { value: .25 }),
	varkan: m("killRush", ["Гроза не ждёт", "За добивание — 35% шкалы хода."], ["The Storm Won’t Wait", "On a kill — 35% turn meter."], { value: .35 }),
	ardan: m("guardian", ["Щит рассвета", "Пока Ардан на ногах, союзники получают на 10% меньше урона."], ["Dawn Shield", "While Ardan stands, allies take 10% less damage."], { value: .1 }),
	selesta: m("healBoost", ["Слепая вера", "Лечение Селесты сильнее на 20%."], ["Blind Faith", "Celeste’s healing is 20% stronger."], { value: .2 }),
	mirna: m("vsDebuffed", ["Рыбацкий глаз", "+20% урона по ослабленным целям."], ["Fisher’s Eye", "+20% damage to debuffed targets."], { value: .2 }),
	rikht: m("desperate", ["Упрямство", "+20% урона, пока Рихт ранен больше чем наполовину."], ["Stubborn", "+20% damage while Rikht is below half HP."], { value: .2 }),
	valeria: m("onHit", ["Кара", "Обычная атака с шансом 30% снижает атаку цели."], ["Smite", "Basic attack has a 30% chance to lower the target’s attack."], {
		status: "atkDown",
		turns: 2,
		chance: .3
	}),
	tobias: m("firstStrike", ["Взведённый арбалет", "Начинает бой с 40% шкалы хода."], ["Cocked Crossbow", "Starts the battle with 40% turn meter."], { value: .4 }),
	aurel: m("healBoost", ["Свет полудня", "Лечение Аурэля сильнее на 25%."], ["Noon Light", "Aurel’s healing is 25% stronger."], { value: .25 }),
	solarion: m("execute", ["Закат империи", "+30% урона по целям с HP ниже 35%."], ["Empire’s Sunset", "+30% damage to targets below 35% HP."], { value: .3 }),
	ilia: m("startStatus", ["Рассвет для всех", "В начале боя все союзники получают усиление защиты."], ["Dawn for All", "At the start of battle all allies gain defense up."], {
		status: "defUp",
		turns: 2,
		allies: !0
	}),
	marina: m("healBoost", ["Жемчужный свет", "Лечение Марины сильнее на 15%."], ["Pearl Light", "Marina’s healing is 15% stronger."], { value: .15 }),
	liel: m("onHit", ["Шип в стреле", "Обычная атака с шансом 35% отравляет."], ["Thorned Arrow", "Basic attack has a 35% chance to poison."], {
		status: "poison",
		turns: 2,
		chance: .35
	}),
	saira: m("firstStrike", ["Попутный ветер", "Начинает бой с 35% шкалы хода."], ["Tailwind", "Starts the battle with 35% turn meter."], { value: .35 }),
	tirn: m("thorns", ["Колючая кора", "Возвращает 15% полученного урона."], ["Thorny Bark", "Returns 15% of damage taken."], { value: .15 }),
	ivy: m("healBoost", ["Роса", "Лечение Ивушки сильнее на 15%."], ["Dew", "Ivy’s healing is 15% stronger."], { value: .15 }),
	olkha: m("lastStand", ["Медвежья ярость", "Когда HP впервые падает ниже 35% — щит 25% и усиление атаки."], ["Bear Fury", "When HP first drops below 35% — a 25% shield and attack up."], { value: .25 }),
	fyu: m("startStatus", ["Танец светлячков", "В начале боя все союзники ускоряются."], ["Firefly Dance", "At the start of battle all allies gain haste."], {
		status: "haste",
		turns: 1,
		allies: !0
	}),
	iren: m("vsDebuffed", ["Звёздная метка", "+20% урона по ослабленным целям."], ["Star Mark", "+20% damage to debuffed targets."], { value: .2 }),
	verdis: m("healBoost", ["Корни мира", "Лечение Вердис сильнее на 25%."], ["World Roots", "Verdis’s healing is 25% stronger."], { value: .25 }),
	taira: m("killRush", ["Охота прайда", "За добивание — 50% шкалы хода."], ["Pride Hunt", "On a kill — 50% turn meter."], { value: .5 }),
	veila: m("onHit", ["Песнь утопленницы", "Обычная атака с шансом 30% замедляет."], ["Drowned Song", "Basic attack has a 30% chance to slow."], {
		status: "slow",
		turns: 2,
		chance: .3
	}),
	necro: m("lifesteal", ["Пепел к пеплу", "Лечит себя на 15% нанесённого урона."], ["Ash to Ash", "Heals himself for 15% of damage dealt."], { value: .15 }),
	karr: m("vsDebuffed", ["Мор", "+25% урона по ослабленным целям."], ["Pestilence", "+25% damage to debuffed targets."], { value: .25 }),
	grav: m("lastStand", ["Кости не сдаются", "Когда HP впервые падает ниже 35% — щит 30%."], ["Bones Don’t Yield", "When HP first drops below 35% — a 30% shield."], { value: .3 }),
	ragna: m("lifesteal", ["Клятва мёртвой", "Лечит себя на 15% нанесённого урона."], ["Oath of the Dead", "Heals herself for 15% of damage dealt."], { value: .15 }),
	whisper: m("execute", ["Удар из тени", "+30% урона по целям с HP ниже 35%."], ["Strike from Shadow", "+30% damage to targets below 35% HP."], { value: .3 }),
	morok: m("startStatus", ["Маскарад", "В начале боя все союзники усиливают атаку."], ["Masquerade", "At the start of battle all allies gain attack up."], {
		status: "atkUp",
		turns: 2,
		allies: !0
	}),
	thalassa: m("guardian", ["Прилив хранит", "Пока Таласса жива, союзники получают на 8% меньше урона."], ["The Tide Protects", "While Thalassa lives, allies take 8% less damage."], { value: .08 }),
	elvira: m("lifesteal", ["Жажда", "Лечит себя на 20% нанесённого урона."], ["Thirst", "Heals herself for 20% of damage dealt."], { value: .2 }),
	demon: m("desperate", ["Ярость князя", "+25% урона, пока HP ниже половины."], ["Prince’s Rage", "+25% damage while below half HP."], { value: .25 }),
	sirra: m("onHit", ["Огненный хлыст", "Обычная атака с шансом 35% поджигает (яд)."], ["Fire Whip", "Basic attack has a 35% chance to set ablaze (poison)."], {
		status: "poison",
		turns: 2,
		chance: .35
	}),
	azgar: m("vsDebuffed", ["Око Бездны", "+20% урона по ослабленным целям."], ["Eye of the Abyss", "+20% damage to debuffed targets."], { value: .2 }),
	chirk: m("firstStrike", ["Шустрый бес", "Начинает бой с 45% шкалы хода."], ["Nimble Imp", "Starts the battle with 45% turn meter."], { value: .45 }),
	ifrita: m("startStatus", ["Огонь в крови", "В начале боя все союзники усиливают атаку."], ["Fire in the Blood", "At the start of battle all allies gain attack up."], {
		status: "atkUp",
		turns: 2,
		allies: !0
	}),
	grom: m("thorns", ["Шкура огра", "Возвращает 15% полученного урона."], ["Ogre Hide", "Returns 15% of damage taken."], { value: .15 }),
	nocta: m("execute", ["Чёрные раны", "+30% урона по целям с HP ниже 35%."], ["Black Wounds", "+30% damage to targets below 35% HP."], { value: .3 }),
	skarn: m("killRush", ["Голос четырёх", "За добивание — 40% шкалы хода."], ["Voice of Four", "On a kill — 40% turn meter."], { value: .4 }),
	lilith: m("onHit", ["Сладкий яд", "Обычная атака с шансом 35% снижает атаку цели."], ["Sweet Poison", "Basic attack has a 35% chance to lower the target’s attack."], {
		status: "atkDown",
		turns: 2,
		chance: .35
	}),
	torvald: m("guardian", ["Печать горна", "Пока Торвальд стоит, союзники получают на 10% меньше урона."], ["Forge Seal", "While Torvald stands, allies take 10% less damage."], { value: .1 }),
	grimsa: m("execute", ["Калибр побольше", "+25% урона по целям с HP ниже 35%."], ["Bigger Caliber", "+25% damage to targets below 35% HP."], { value: .25 }),
	dwarf: m("thorns", ["Шипованный щит", "Возвращает 20% полученного урона."], ["Spiked Shield", "Returns 20% of damage taken."], { value: .2 }),
	dorn: m("healBoost", ["Крепкий эль", "Лечение Дорна сильнее на 20%."], ["Strong Ale", "Dorn’s healing is 20% stronger."], { value: .2 }),
	sigrun: m("lastStand", ["Не в этот раз", "Когда HP впервые падает ниже 35% — щит 25%."], ["Not This Time", "When HP first drops below 35% — a 25% shield."], { value: .25 }),
	vint: m("firstStrike", ["Разогретый котёл", "Начинает бой с 30% шкалы хода."], ["Warm Boiler", "Starts the battle with 30% turn meter."], { value: .3 }),
	gorran: m("guardian", ["Сердце горы", "Пока Горран стоит, союзники получают на 12% меньше урона."], ["Mountain’s Heart", "While Gorran stands, allies take 12% less damage."], { value: .12 }),
	aerin: m("desperate", ["Работа есть работа", "+20% урона, пока HP ниже половины."], ["A Job’s a Job", "+20% damage while below half HP."], { value: .2 }),
	...r
};
function g(e, t) {
	return h[e] ?? (t ? h[t] : void 0);
}
// src/core/rng.ts
var _ = class e {
	constructor(e) {
		this.s = e >>> 0;
	}
	get state() {
		return this.s;
	}
	static fromState(t) {
		let n = new e(0);
		return n.s = t >>> 0, n;
	}
	next() {
		this.s = this.s + 1831565813 >>> 0;
		let e = this.s;
		return e = Math.imul(e ^ e >>> 15, e | 1), e ^= e + Math.imul(e ^ e >>> 7, e | 61), ((e ^ e >>> 14) >>> 0) / 4294967296;
	}
	int(e, t) {
		return e + Math.floor(this.next() * (t - e + 1));
	}
	range(e, t) {
		return e + this.next() * (t - e);
	}
	chance(e) {
		return this.next() < e;
	}
	pick(e) {
		if (e.length === 0) throw Error("Rng.pick: пустой массив");
		return e[Math.floor(this.next() * e.length)];
	}
	weighted(e) {
		let t = e.reduce((e, t) => e + Math.max(0, t.weight), 0), n = this.next() * t;
		for (let t of e) if (n -= Math.max(0, t.weight), n < 0) return t.item;
		return e[e.length - 1].item;
	}
	shuffle(e) {
		let t = [...e];
		for (let e = t.length - 1; e > 0; e--) {
			let n = Math.floor(this.next() * (e + 1));
			[t[e], t[n]] = [t[n], t[e]];
		}
		return t;
	}
};
function v(e) {
	let t = 2166136261;
	for (let n = 0; n < e.length; n++) t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
	return t >>> 0;
}
// src/content/campaign.ts
var y = [
	{
		name: "Мглистые пустоши",
		desc: "Пустоши у края Мглы. Здесь бродят призраки и гончие с кристаллами на спине.",
		scene: "mist",
		minions: [
			"wraith",
			"hound",
			"shade_archer",
			"gloom_knight"
		],
		boss: "colossus",
		levels: [1, 13],
		energy: 6,
		stageNames: [
			"Опушка Мглы",
			"Сгоревший хутор",
			"Тропа гончих",
			"Плачущие камни",
			"Мёртвый брод",
			"Пепельный курган",
			"Стонущий лес",
			"Разрушенный маяк",
			"Порог Мглы",
			"Логово Колосса"
		]
	},
	{
		name: "Затонувший собор",
		desc: "Собор под водой. Свет падает из окна-розы, в нефах плавают угри.",
		scene: "cathedral",
		minions: [
			"drowned",
			"eel",
			"siren",
			"crab"
		],
		boss: "abbess",
		levels: [15, 30],
		energy: 8,
		stageNames: [
			"Затопленная паперть",
			"Галерея утопленников",
			"Хор глубин",
			"Ризница",
			"Неф угрей",
			"Колокольня",
			"Крипта",
			"Купель",
			"Алтарь приливов",
			"Покои Настоятельницы"
		]
	},
	{
		name: "Горнило Бездны",
		desc: "Вулканическая кузня демонов. По земле текут лавовые реки.",
		scene: "forge",
		minions: [
			"imp",
			"golem",
			"firedrake",
			"cultist"
		],
		boss: "emberlord",
		levels: [32, 52],
		energy: 10,
		stageNames: [
			"Пепельный тракт",
			"Плавильни",
			"Мост через лаву",
			"Кузня бесов",
			"Шлаковые копи",
			"Огненный зал",
			"Тигли",
			"Сердце горнила",
			"Трон углей",
			"Престол Владыки"
		]
	},
	{
		name: "Сумрачный предел",
		desc: "Край мира, где Солнце навсегда застыло в затмении. Свет и тьма здесь воюют сами с собой.",
		scene: "dusk",
		minions: [
			"dusk_wisp",
			"eclipse_wolf",
			"shard_golem",
			"dusk_priest",
			"star_lancer"
		],
		boss: "eclipse_queen",
		levels: [52, 75],
		energy: 12,
		stageNames: [
			"Граница теней",
			"Поле застывших звёзд",
			"Волчья лощина",
			"Осколочный каньон",
			"Храм сумерек",
			"Мост затмения",
			"Хрустальный лес",
			"Обсерватория",
			"Венец полумрака",
			"Трон Королевы Затмения"
		]
	},
	{
		name: "Небесная цитадель",
		desc: "Крепость Короля Бурь среди облаков. Сюда ведёт последняя тропа из Сумрачного предела.",
		scene: "sky",
		minions: [
			"sky_sentinel",
			"storm_harpy",
			"sun_acolyte",
			"cloud_serpent",
			"gilded_knight"
		],
		boss: "storm_king",
		levels: [72, 96],
		energy: 14,
		stageNames: [
			"Облачный мост",
			"Гнёзда гарпий",
			"Золотые ворота",
			"Сад ветров",
			"Звонница грома",
			"Небесные казармы",
			"Змеиный перевал",
			"Храм полудня",
			"Шпиль молний",
			"Трон Короля Бурь"
		]
	},
	{
		name: "Звёздный разлом",
		desc: "Трещина в небе за троном Короля Бурь. Пустота мёртвых звёзд, где каждая тварь возвращает удар.",
		scene: "rift",
		minions: [
			"rift_spawn",
			"void_mirror",
			"star_wraith",
			"null_priest",
			"rift_spawn"
		],
		boss: "void_herald",
		levels: [92, 120],
		energy: 16,
		stageNames: [
			"Край трещины",
			"Мост из мёртвых звёзд",
			"Зеркальный зал",
			"Рой Разлома",
			"Безмолвный хор",
			"Обломки неба",
			"Тропа отражений",
			"Чертог пустоты",
			"Глаз бури",
			"Престол Глашатая"
		]
	},
	{
		name: "Стеклянная пустыня",
		desc: "Сюда упали самые горячие осколки и сплавили песок в стекло. Звездоеды кормятся остатками света.",
		scene: "glass",
		minions: [
			"glass_scorpion",
			"star_eater",
			"glass_knight",
			"dune_priest"
		],
		boss: "sun_eater",
		levels: [116, 150],
		energy: 18,
		stageNames: [
			"Кромка стекла",
			"Поющие барханы",
			"Караванная тропа",
			"Гнездо скорпионов",
			"Оазис миражей",
			"Стеклянный лес",
			"Храм дюн",
			"Ожог неба",
			"Пасть пустыни",
			"Логово Солнцееда"
		]
	},
	{
		name: "Корни мира",
		desc: "Под Каэлмором растут корни, что держат землю. В их сердце спит ядро Солнца — и к нему ползёт Пожиратель.",
		scene: "roots",
		minions: [
			"root_horror",
			"heart_warden",
			"devourer_spawn",
			"star_eater"
		],
		boss: "devourer_avatar",
		levels: [146, 184],
		energy: 20,
		stageNames: [
			"Спуск в корни",
			"Светящийся мох",
			"Узел корней",
			"Гнилая чаща",
			"Колыбель семян",
			"Сок мира",
			"Стражи сердца",
			"Прорыв пустоты",
			"Преддверие ядра",
			"Сердце мира"
		]
	},
	{
		name: "Ледяной предел",
		desc: "Без целого Солнца север замёрз. Метель здесь живая — и служит той, что крадёт тепло у костров.",
		scene: "frost",
		minions: [
			"frost_wolf",
			"rime_archer",
			"frost_troll",
			"ice_maiden"
		],
		boss: "morana",
		levels: [178, 192],
		energy: 20,
		bossEnrage: .03,
		stageNames: [
			"Последний костёр",
			"Волчий наст",
			"Замёрзший тракт",
			"Ледяные зубья",
			"Деревня без огня",
			"Тролличий перевал",
			"Хрустальная роща",
			"Озеро зеркал",
			"Врата метели",
			"Чертог Мораны"
		]
	},
	{
		name: "Город Первых Хранителей",
		desc: "Руины столицы Ордена, которой нет на картах. Здесь первые Хранители решили разбить Солнце — и камень это помнит.",
		scene: "ruins",
		minions: [
			"warden_ghost",
			"gargoyle",
			"lich_scribe",
			"oath_knight"
		],
		boss: "orvin",
		levels: [190, 214],
		energy: 20,
		bossEnrage: .03,
		stageNames: [
			"Заросшие ворота",
			"Улица статуй",
			"Площадь клятв",
			"Горгульи шпили",
			"Великая библиотека",
			"Зал летописей",
			"Склеп Хранителей",
			"Мост присяги",
			"Башня звездочётов",
			"Трон Первого Хранителя"
		]
	},
	{
		name: "Чумные топи",
		desc: "Там, куда упала кровь раненого Пожирателя, земля сгнила в болото. Туман здесь кашляет.",
		scene: "swamp",
		minions: [
			"bog_toad",
			"mire_wisp",
			"rot_golem",
			"plague_doctor"
		],
		boss: "rot_mother",
		levels: [208, 226],
		energy: 20,
		bossEnrage: .035,
		bossCcImmune: !0,
		stageNames: [
			"Гнилая гать",
			"Жабьи кочки",
			"Огоньки на воде",
			"Деревня на сваях",
			"Чумной лазарет",
			"Топь костей",
			"Грибной лес",
			"Чёрный омут",
			"Гнездо мух",
			"Колыбель Матери Гнили"
		]
	},
	{
		name: "Часовой город",
		desc: "Гномы строили машину, чтобы собрать Солнце заново. Машина достроила себя сама — и решила, что люди ей мешают.",
		scene: "clock",
		minions: [
			"clock_guard",
			"steam_spider",
			"brass_gunner",
			"gear_tinker"
		],
		boss: "grand_engine",
		levels: [220, 232],
		energy: 20,
		bossEnrage: .035,
		bossCcImmune: !0,
		stageNames: [
			"Паровые ворота",
			"Улица шестерён",
			"Литейный квартал",
			"Паучьи пути",
			"Башня маятника",
			"Цех латуни",
			"Мастерская мастеров",
			"Сердечник",
			"Главная пружина",
			"Зал Великого Механизма"
		]
	},
	{
		name: "Лунный храм",
		desc: "Луна — сестра Солнца — сто лет держала цепи Пожирателя. Теперь её жрицы решили, что мир должен уснуть, чтобы цепи не порвались.",
		scene: "moon",
		minions: [
			"moon_moth",
			"werewolf",
			"silver_sentinel",
			"moon_priestess"
		],
		boss: "irel",
		levels: [228, 244],
		energy: 22,
		bossEnrage: .04,
		bossCcImmune: !0,
		stageNames: [
			"Серебряная лестница",
			"Сад мотыльков",
			"Волчья ночь",
			"Зеркальный пруд",
			"Галерея затмений",
			"Келья сна",
			"Колоннада стражей",
			"Купол звёзд",
			"Лунные цепи",
			"Алтарь Ирэль"
		]
	},
	{
		name: "Море бурь",
		desc: "Цепи Луны ослабли, и Пожиратель потянулся к миру через море. Корабли идут ко дну, а из глубины поднимается Кракен.",
		scene: "sea",
		minions: [
			"corsair",
			"sharkman",
			"reef_golem",
			"sea_witch"
		],
		boss: "kraken",
		levels: [250, 300],
		energy: 22,
		bossEnrage: .04,
		bossCcImmune: !0,
		stageNames: [
			"Гавань утопленных",
			"Палуба корсаров",
			"Акульи рифы",
			"Остров-маяк",
			"Кладбище кораблей",
			"Штормовой пролив",
			"Коралловый храм",
			"Око шторма",
			"Бездонная впадина",
			"Логово Кракена"
		]
	},
	{
		name: "Драконий хребет",
		desc: "Последние драконы спят на хребте, согревая горы своим огнём. Пустота шепчет им во сне — и один уже проснулся.",
		scene: "dragon",
		minions: [
			"drakonid",
			"wyvern",
			"dragon_guard",
			"ash_shaman"
		],
		boss: "ignar",
		levels: [280, 306],
		energy: 22,
		bossEnrage: .045,
		bossCcImmune: !0,
		stageNames: [
			"Подножие пепла",
			"Гнёзда виверн",
			"Тропа чешуи",
			"Святилище огня",
			"Кладка драконов",
			"Обсидиановый мост",
			"Перевал дыхания",
			"Сокровищница",
			"Пик бури",
			"Гнездо Игнара"
		]
	},
	{
		name: "Чертоги Сна",
		desc: "Пожиратель не может войти в мир, пока мир не спит. Поэтому он пришёл в сны — и строит там свою дорогу.",
		scene: "dream",
		minions: [
			"sleep_wisp",
			"nightmare",
			"dream_keeper",
			"faceless"
		],
		boss: "nightmare_king",
		levels: [310, 355],
		energy: 24,
		bossEnrage: .045,
		bossCcImmune: !0,
		stageNames: [
			"Порог дрёмы",
			"Лестница вниз",
			"Детская комната",
			"Бесконечный коридор",
			"Сад чужих снов",
			"Безликий бал",
			"Перевёрнутый город",
			"Колодец страхов",
			"Дорога кошмаров",
			"Трон Короля Кошмаров"
		]
	},
	{
		name: "Пустотный двор",
		desc: "За краем снов — двор Пожирателя. Здесь служат те, кто уже был им съеден, и они рады гостям.",
		scene: "court",
		minions: [
			"soul_eater",
			"void_jester",
			"void_knight",
			"devourer_spawn"
		],
		boss: "void_prince",
		levels: [350, 425],
		energy: 24,
		bossEnrage: .05,
		bossCcImmune: !0,
		stageNames: [
			"Ворота без стен",
			"Аллея съеденных",
			"Зал шутов",
			"Пиршественный стол",
			"Галерея пустых рам",
			"Казармы теней",
			"Тронный путь",
			"Зеркало голода",
			"Покои Князя",
			"Престол Князя Пустоты"
		]
	},
	{
		name: "Сердце Пожирателя",
		desc: "Внутри бога, который ест звёзды, бьётся сердце из всех проглоченных солнц. Последний бой — за рассвет.",
		scene: "heart",
		minions: [
			"void_maw",
			"star_shepherd",
			"void_knight",
			"star_wraith"
		],
		boss: "devourer",
		levels: [410, 468],
		energy: 24,
		bossEnrage: .05,
		bossCcImmune: !0,
		stageNames: [
			"Глотка мира",
			"Река мёртвых звёзд",
			"Кладбище солнц",
			"Пасти без конца",
			"Пастбище звёзд",
			"Жилы пустоты",
			"Свет внутри",
			"Последний страж",
			"Порог сердца",
			"Сердце Пожирателя"
		]
	}
];
function b(e, t, n) {
	let r = `${t}-${n}`, i = new _(v(`stage:${r}`)), a = (t - 1) * 10 + n, [o, s] = e.levels, c = Math.round(o + (s - 2 - o) * (n - 1) / 9), l = n === 10, u = n <= 3 ? 2 : 3, d = [];
	for (let r = 0; r < u; r++) {
		let a = r === u - 1;
		if (l && a) {
			d.push([
				{
					id: e.minions[0],
					level: c
				},
				{
					id: e.boss,
					level: c + 2,
					boss: !0,
					...e.bossEnrage ? { enrage: e.bossEnrage } : {},
					...e.bossCcImmune ? { ccImmune: !0 } : {}
				},
				{
					id: e.minions[1],
					level: c
				}
			]);
			continue;
		}
		let o = Math.min(5, (t === 1 ? n <= 2 ? 2 : n <= 5 ? 3 : 4 : n <= 3 ? 4 : 5) + (a && n >= 7 ? 1 : 0)), s = [], f = n <= 2 ? e.minions.slice(0, 2) : n <= 5 ? e.minions.slice(0, 3) : e.minions, p = t === 1 && n < 3 ? 0 : Math.min(.55, .06 + .025 * n + .05 * (t - 1)), m = n >= 6 ? Math.min(.3, .03 + .02 * (t - 1)) : 0;
		for (let e = 0; e < o; e++) {
			let e = i.next(), t = e < m ? "champion" : e < m + p ? "elite" : "normal";
			s.push({
				id: i.pick(f),
				level: Math.max(1, c - +(r === 0)),
				tier: t
			});
		}
		d.push(s);
	}
	return {
		id: r,
		chapter: t,
		index: n,
		name: e.stageNames[n - 1] ?? `Этап ${r}`,
		boss: l,
		waves: d,
		energy: e.energy,
		rewards: {
			gold: 120 + 45 * a,
			heroXp: 60 + 30 * a,
			playerXp: 10 + 3 * a
		},
		firstClear: {
			gold: 300 + 60 * a,
			shards: l ? t >= 9 ? 200 : 120 : t >= 9 ? 45 : 30
		}
	};
}
var x = y.map((e, t) => ({
	id: t + 1,
	name: e.name,
	desc: e.desc,
	scene: e.scene,
	stages: Array.from({ length: 10 }, (n, r) => b(e, t + 1, r + 1))
}));
x.flatMap((e) => e.stages);
var S = [];
function ee(e) {
	for (let t of e) S.some((e) => e.id === t.id) || S.push(t);
}
// src/content/branches.ts
var te = [
	{
		id: "b7d",
		chapter: 7,
		flag: "c7.share",
		path: "dawn",
		name: ["Караванные тропы", "The Caravan Trails"],
		stageNames: [
			"Первый костёр",
			"Звездоеды над тропой",
			"Стоянка кочевников"
		],
		reward: { materials: {
			soulEssence: 500,
			awakenStone: 15,
			skillBook: 4
		} }
	},
	{
		id: "b7e",
		chapter: 7,
		flag: "c7.key",
		path: "ember",
		name: ["Храм дюн", "The Dune Temple"],
		stageNames: [
			"Ступени храма",
			"Жрецы солнца",
			"Алтарь плавки"
		],
		reward: { materials: {
			goldScroll: 2,
			awakenSigil: 4
		} }
	},
	{
		id: "b8d",
		chapter: 8,
		flag: "c8.seal",
		path: "dawn",
		name: ["Печать корней", "The Seal of Roots"],
		stageNames: [
			"Подъём по корням",
			"Отродья у трещины",
			"Печать"
		],
		reward: {
			shards: 1500,
			materials: {
				goldScroll: 2,
				awakenSigil: 8,
				soulEssence: 800
			}
		}
	},
	{
		id: "b8e",
		chapter: 8,
		flag: "c8.strike",
		path: "ember",
		name: ["За край неба", "Beyond the Edge of the Sky"],
		stageNames: [
			"Трещина изнутри",
			"Пасть пустоты",
			"Рана бога"
		],
		reward: {
			shards: 1500,
			materials: {
				goldScroll: 3,
				voidScroll: 2,
				soulEssence: 500
			}
		}
	},
	{
		id: "b1d",
		chapter: 1,
		flag: "c1.free",
		path: "dawn",
		name: ["Тропа памяти", "The Path of Memory"],
		stageNames: [
			"Шепчущий туман",
			"Брошенная деревня",
			"Колодец имён"
		],
		reward: { materials: {
			ancientScroll: 1,
			xpTome: 10
		} }
	},
	{
		id: "b1e",
		chapter: 1,
		flag: "c1.take",
		path: "ember",
		name: ["Кристальные копи", "The Crystal Mines"],
		stageNames: [
			"Штольня",
			"Повозки без возниц",
			"Сердце копей"
		],
		reward: {
			gold: 2e4,
			materials: {
				ore: 150,
				soulEssence: 40
			}
		}
	},
	{
		id: "b2d",
		chapter: 2,
		flag: "c2.save",
		path: "dawn",
		name: ["Путь фонаря", "The Lantern’s Way"],
		stageNames: [
			"Страх тишины",
			"Страх забвения",
			"Поверхность"
		],
		reward: { materials: { starDust: 30 } },
		hero: "irma",
		boss: "abbess"
	},
	{
		id: "b2e",
		chapter: 2,
		flag: "c2.shard",
		path: "ember",
		name: ["Глубинная сокровищница", "The Deep Vault"],
		stageNames: [
			"Затопленный спуск",
			"Логово угрей",
			"Сундуки ордена"
		],
		reward: { materials: {
			goldScroll: 1,
			soulEssence: 120
		} }
	},
	{
		id: "b3d",
		chapter: 3,
		flag: "c3.heal",
		path: "dawn",
		name: ["Разбитые руны", "Broken Runes"],
		stageNames: [
			"Кузня Западного ветра",
			"Кузня Пепла",
			"Главная кузня"
		],
		reward: { materials: { ore: 200 } },
		hero: "ashkar",
		boss: "emberlord"
	},
	{
		id: "b3e",
		chapter: 3,
		flag: "c3.hammer",
		path: "ember",
		name: ["Кладовая Горнила", "The Forge Vault"],
		stageNames: [
			"Слитки",
			"Печати",
			"Чертежи короны"
		],
		reward: {
			gold: 4e4,
			materials: {
				awakenSigil: 3,
				voidScroll: 1
			}
		}
	},
	{
		id: "b4d",
		chapter: 4,
		flag: "c4.share",
		path: "dawn",
		name: ["Стража тени", "The Shadow Guard"],
		stageNames: [
			"Первый дозор",
			"Ночные волки",
			"Трон затмения"
		],
		reward: { materials: { awakenStone: 10 } },
		hero: "nyxara",
		boss: "eclipse_queen"
	},
	{
		id: "b4e",
		chapter: 4,
		flag: "c4.take",
		path: "ember",
		name: ["Тень, отброшенная назад", "The Shadow Cast Back"],
		stageNames: [
			"Тени ущелья",
			"Тени храма",
			"Тень трона"
		],
		reward: { materials: {
			goldScroll: 2,
			soulEssence: 200
		} }
	},
	{
		id: "b5d",
		chapter: 5,
		flag: "c5.spare",
		path: "dawn",
		name: ["Часовые облаков", "Sentinels of the Clouds"],
		stageNames: [
			"Мост молний",
			"Шпиль клятв",
			"Последний часовой"
		],
		reward: { materials: { skillBook: 4 } },
		hero: "varkan",
		boss: "storm_king"
	},
	{
		id: "b5e",
		chapter: 5,
		flag: "c5.crown",
		path: "ember",
		name: ["Сокровищница бурь", "The Storm Vault"],
		stageNames: [
			"Заряженный зал",
			"Хранители",
			"Казна цитадели"
		],
		reward: { materials: {
			goldScroll: 1,
			awakenSigil: 4,
			soulEssence: 300
		} }
	},
	{
		id: "b6d",
		chapter: 6,
		flag: "c6.hide",
		path: "dawn",
		name: ["Тропа Хранителей", "The Wardens’ Path"],
		stageNames: [
			"Сходящиеся лучи",
			"Тихие звёзды",
			"Сердце Разлома"
		],
		reward: { materials: {
			awakenSigil: 5,
			soulEssence: 400,
			awakenStone: 20
		} }
	},
	{
		id: "b6e",
		chapter: 6,
		flag: "c6.lure",
		path: "ember",
		name: ["Ложный маяк", "The False Beacon"],
		stageNames: [
			"Подъём",
			"Стая пустоты",
			"Вершина Разлома"
		],
		reward: { materials: {
			goldScroll: 2,
			voidScroll: 2
		} }
	},
	{
		id: "b9d",
		chapter: 9,
		flag: "c9.warm",
		path: "dawn",
		name: ["Оттепель", "The Thaw"],
		stageNames: [
			"Тёплый ветер",
			"Слёзы ведьмы",
			"Первая капель"
		],
		reward: { materials: {
			skillBook: 4,
			soulEssence: 600
		} },
		hero: "morana_dawn",
		boss: "morana"
	},
	{
		id: "b9e",
		chapter: 9,
		flag: "c9.crown",
		path: "ember",
		name: ["Ледяная корона", "The Crown of Ice"],
		stageNames: [
			"Хрустальный трон",
			"Стражи стужи",
			"Корона зимы"
		],
		reward: {
			shards: 1800,
			materials: {
				goldScroll: 2,
				awakenSigil: 6,
				awakenStone: 30
			}
		}
	},
	{
		id: "b10d",
		chapter: 10,
		flag: "c10.forgive",
		path: "dawn",
		name: ["Суд города", "The City’s Judgement"],
		stageNames: [
			"Призраки братьев",
			"Мост присяги",
			"Дописанная страница"
		],
		reward: { materials: {
			skillBook: 4,
			soulEssence: 700
		} },
		hero: "orvin_dawn",
		boss: "orvin"
	},
	{
		id: "b10e",
		chapter: 10,
		flag: "c10.shard",
		path: "ember",
		name: ["Склеп Хранителей", "The Wardens’ Crypt"],
		stageNames: [
			"Спящие стражи",
			"Зал мечей",
			"Осколок рассвета"
		],
		reward: {
			shards: 2e3,
			materials: {
				goldScroll: 2,
				awakenSigil: 8,
				awakenStone: 35
			}
		}
	},
	{
		id: "b11d",
		chapter: 11,
		flag: "c11.cleanse",
		path: "dawn",
		name: ["Чистая вода", "Clean Water"],
		stageNames: [
			"Первый исток",
			"Грибная чаща",
			"Луг"
		],
		reward: {
			shards: 1500,
			materials: {
				soulEssence: 1200,
				awakenStone: 40,
				skillBook: 4
			}
		}
	},
	{
		id: "b11e",
		chapter: 11,
		flag: "c11.poison",
		path: "ember",
		name: ["Чёрный омут", "The Black Pool"],
		stageNames: [
			"Кипящая вода",
			"Рой",
			"Котёл"
		],
		reward: {
			shards: 2200,
			materials: {
				goldScroll: 3,
				voidScroll: 2,
				awakenSigil: 8
			}
		}
	},
	{
		id: "b12d",
		chapter: 12,
		flag: "c12.retune",
		path: "dawn",
		name: ["Новый завод", "A New Winding"],
		stageNames: [
			"Сердечник",
			"Слуги механизма",
			"Главная пружина"
		],
		reward: {
			shards: 1600,
			materials: {
				soulEssence: 1300,
				awakenStone: 45,
				skillBook: 5
			}
		}
	},
	{
		id: "b12e",
		chapter: 12,
		flag: "c12.melt",
		path: "ember",
		name: ["Плавильня", "The Furnace"],
		stageNames: [
			"Нижний ярус",
			"Строй стражей",
			"Печь"
		],
		reward: {
			shards: 2400,
			materials: {
				goldScroll: 3,
				voidScroll: 2,
				awakenSigil: 10
			}
		}
	},
	{
		id: "b13d",
		chapter: 13,
		flag: "c13.lift",
		path: "dawn",
		name: ["Натянуть цепи", "Pulling the Chains Taut"],
		stageNames: [
			"Колонны купола",
			"Стражи без короны",
			"Последние цепи"
		],
		reward: { materials: {
			skillBook: 5,
			soulEssence: 900
		} },
		hero: "irel_dawn",
		boss: "irel"
	},
	{
		id: "b13e",
		chapter: 13,
		flag: "c13.silver",
		path: "ember",
		name: ["Купол звёзд", "The Dome of Stars"],
		stageNames: [
			"Серебряные слитки",
			"Копья храма",
			"Лунное серебро"
		],
		reward: {
			shards: 2600,
			materials: {
				goldScroll: 3,
				voidScroll: 3,
				awakenSigil: 10
			}
		}
	},
	{
		id: "b14d",
		chapter: 14,
		flag: "c14.calm",
		path: "dawn",
		name: ["Тихая вода", "Still Water"],
		stageNames: [
			"Первый риф",
			"Второй риф",
			"Колыбельная глубины"
		],
		reward: {
			shards: 1800,
			materials: {
				soulEssence: 1500,
				awakenStone: 50,
				skillBook: 5
			}
		}
	},
	{
		id: "b14e",
		chapter: 14,
		flag: "c14.fleet",
		path: "ember",
		name: ["Флот Дрейка", "Drake’s Fleet"],
		stageNames: [
			"Паруса на горизонте",
			"Абордаж",
			"Бортовой залп"
		],
		reward: {
			shards: 2800,
			materials: {
				goldScroll: 4,
				voidScroll: 2,
				awakenSigil: 12
			}
		}
	},
	{
		id: "b15d",
		chapter: 15,
		flag: "c15.dream",
		path: "dawn",
		name: ["Сон дракона", "The Dragon’s Dream"],
		stageNames: [
			"Зелёные горы",
			"Чёрная тень",
			"Отец"
		],
		reward: { materials: {
			skillBook: 6,
			soulEssence: 1100
		} },
		hero: "ignar_dawn",
		boss: "ignar"
	},
	{
		id: "b15e",
		chapter: 15,
		flag: "c15.fire",
		path: "ember",
		name: ["Пик бури", "Storm Peak"],
		stageNames: [
			"Лиловый огонь",
			"Стражи гнезда",
			"Огонь в руках"
		],
		reward: {
			shards: 3e3,
			materials: {
				goldScroll: 4,
				voidScroll: 3,
				awakenSigil: 12
			}
		}
	},
	{
		id: "b16d",
		chapter: 16,
		flag: "c16.wakeall",
		path: "dawn",
		name: ["Колыбельная наоборот", "A Lullaby in Reverse"],
		stageNames: [
			"Первый город",
			"Цепкие кошмары",
			"Доброе утро"
		],
		reward: {
			shards: 2e3,
			materials: {
				soulEssence: 1800,
				awakenStone: 60,
				skillBook: 6
			}
		}
	},
	{
		id: "b16e",
		chapter: 16,
		flag: "c16.crown",
		path: "ember",
		name: ["Трон кошмаров", "The Throne of Nightmares"],
		stageNames: [
			"Холод короны",
			"Испытание",
			"Хозяин снов"
		],
		reward: {
			shards: 3200,
			materials: {
				goldScroll: 4,
				voidScroll: 3,
				awakenSigil: 14
			}
		}
	},
	{
		id: "b17d",
		chapter: 17,
		flag: "c17.prisoners",
		path: "dawn",
		name: ["Души домой", "Souls Going Home"],
		stageNames: [
			"Клетки из снов",
			"Светлая тропа",
			"Свободные"
		],
		reward: {
			shards: 2200,
			materials: {
				soulEssence: 2e3,
				awakenStone: 70,
				skillBook: 7
			}
		}
	},
	{
		id: "b17e",
		chapter: 17,
		flag: "c17.feast",
		path: "ember",
		name: ["Пир", "The Feast"],
		stageNames: [
			"Бесконечный стол",
			"Сытая стража",
			"Пустой стол"
		],
		reward: {
			shards: 3500,
			materials: {
				goldScroll: 5,
				voidScroll: 3,
				awakenSigil: 15
			}
		}
	},
	{
		id: "b18d",
		chapter: 18,
		flag: "c18.newsun",
		path: "dawn",
		name: ["Новое Солнце", "A New Sun"],
		stageNames: [
			"Жилы пустоты",
			"Последнее дыхание",
			"Целое Солнце"
		],
		reward: {
			shards: 5e3,
			materials: {
				goldScroll: 5,
				soulEssence: 3e3,
				awakenSigil: 15,
				skillBook: 8
			}
		},
		boss: "devourer"
	},
	{
		id: "b18e",
		chapter: 18,
		flag: "c18.star",
		path: "ember",
		name: ["Голодная звезда", "The Hungry Star"],
		stageNames: [
			"Сопротивление солнц",
			"Сердце в руках",
			"Новая звезда"
		],
		reward: {
			shards: 5e3,
			materials: {
				goldScroll: 6,
				voidScroll: 4,
				awakenSigil: 20
			}
		},
		boss: "devourer"
	}
];
function ne(e) {
	let t = x[e.chapter - 1], n = t.stages.at(-1), r = n.waves.flat().find((e) => e.boss), i = [...new Set(t.stages.flatMap((e) => e.waves.flat()).filter((e) => !e.boss).map((e) => e.id))], a = new _(v(`branch:${e.id}`)), o = e.stageNames.map((t, o) => {
		let s = e.chapter >= 16 ? -(e.chapter - 15) * 9 : 2, c = r.level + s + o * 2, l = [];
		for (let t = 0; t < 3; t++) {
			let n = t === 2 && o === 2, s = e.chapter >= 16;
			n ? l.push(s ? [
				{
					id: a.pick(i),
					level: c,
					tier: "elite"
				},
				{
					id: e.boss ?? r.id,
					level: c + 3,
					boss: !0,
					ccImmune: !0,
					...r.enrage ? { enrage: r.enrage } : {}
				},
				{
					id: a.pick(i),
					level: c,
					tier: "elite"
				}
			] : [
				{
					id: a.pick(i),
					level: c,
					tier: "champion"
				},
				{
					id: a.pick(i),
					level: c,
					tier: "elite"
				},
				{
					id: e.boss ?? r.id,
					level: c + 3,
					boss: !0,
					ccImmune: e.chapter >= 4
				},
				{
					id: a.pick(i),
					level: c,
					tier: "elite"
				},
				{
					id: a.pick(i),
					level: c,
					tier: "champion"
				}
			]) : l.push(Array.from({ length: s ? 4 : 5 }, (e, n) => ({
				id: a.pick(i),
				level: c,
				tier: n === 0 && t > 0 && !s ? "champion" : n < (s ? 1 : 2) + o ? "elite" : "normal"
			})));
		}
		let u = (e.chapter - 1) * 10 + 10;
		return {
			id: `${e.id}-${o + 1}`,
			chapter: e.chapter,
			index: o + 1,
			name: t,
			boss: o === 2,
			waves: l,
			energy: n.energy + 2,
			rewards: {
				gold: 200 + 60 * u,
				heroXp: 100 + 40 * u,
				playerXp: 15 + 4 * u
			},
			firstClear: {
				gold: 500 + 80 * u,
				shards: o === 2 ? 150 : 40
			},
			branch: e.id
		};
	});
	return {
		id: e.id,
		chapter: e.chapter,
		flag: e.flag,
		path: e.path,
		name: {
			ru: e.name[0],
			en: e.name[1]
		},
		reward: e.reward,
		...e.hero ? { hero: e.hero } : {},
		stages: o
	};
}
var C = te.map(ne);
ee(C.flatMap((e) => e.stages));
// src/content/scrolls.ts
var w = (e) => !e.pool, re = (e) => e.rarity !== "common", ie = [
	{
		id: "basic",
		material: "scroll",
		name: "Свиток призыва",
		desc: "Любой герой из обычного пула. Призыв за осколки работает так же.",
		color: "#a37cff",
		rates: {
			common: .605,
			rare: .32,
			epic: .07,
			legendary: .005
		},
		pool: w,
		pity: {
			rarity: "legendary",
			at: 200
		},
		soft: {
			from: 150,
			step: .02
		},
		floor: {
			rarity: "epic",
			every: 30
		}
	},
	{
		id: "ancient",
		material: "ancientScroll",
		name: "Древний свиток",
		desc: "Только редкие и лучше: обычных героев не бывает.",
		color: "#5fa8ff",
		rates: {
			rare: .915,
			epic: .08,
			legendary: .005
		},
		pool: (e) => w(e) && re(e),
		pity: {
			rarity: "legendary",
			at: 180
		},
		soft: {
			from: 140,
			step: .02
		},
		floor: {
			rarity: "epic",
			every: 20
		}
	},
	{
		id: "faction",
		material: "factionScroll",
		name: "Свиток фракции",
		desc: "Вы выбираете фракцию — выпадают только её герои, от редких.",
		color: "#5fb070",
		rates: {
			rare: .885,
			epic: .1,
			legendary: .015
		},
		pool: (e, t) => w(e) && re(e) && e.faction === t,
		pity: {
			rarity: "legendary",
			at: 100
		},
		soft: {
			from: 75,
			step: .03
		},
		floor: {
			rarity: "epic",
			every: 15
		},
		chooseFaction: !0
	},
	{
		id: "void",
		material: "voidScroll",
		name: "Свиток Сумрака",
		desc: "Герои Света и Тьмы. Только здесь — сумрачные герои: Нокта, Аурэль, Ирэн и Морок.",
		color: "#c79cff",
		rates: {
			rare: .875,
			epic: .11,
			legendary: .015
		},
		pool: (e) => w(e) && re(e) && (e.element === "light" || e.element === "dark") || e.pool === "void",
		pity: {
			rarity: "legendary",
			at: 90
		},
		soft: {
			from: 70,
			step: .03
		},
		floor: {
			rarity: "epic",
			every: 12
		}
	},
	{
		id: "gold",
		material: "goldScroll",
		name: "Золотой свиток",
		desc: "Самый редкий. Эпические, легендарные и мифические герои. Легендарный — хотя бы раз за 10 свитков, мифический — не позже 50-го.",
		color: "#f0c860",
		rates: {
			epic: .835,
			legendary: .15,
			mythic: .015
		},
		pool: (e) => w(e) && (e.rarity === "epic" || e.rarity === "legendary") || e.pool === "gold",
		pity: {
			rarity: "mythic",
			at: 50
		},
		soft: {
			from: 35,
			step: .06
		},
		floor: {
			rarity: "legendary",
			every: 10
		}
	}
];
function T(e) {
	return ie.find((t) => t.id === e);
}
// src/content/storyKit.ts
var E = (e, t, n) => ({
	who: e,
	ru: t,
	en: n
}), D = (e, t, n, r) => ({
	who: t,
	ru: n,
	en: r,
	if: e
}), ae = (e, t, n, r) => ({
	who: t,
	ru: n,
	en: r,
	ifNot: e
}), oe = [
	{
		id: "c1-intro",
		chapter: 1,
		trigger: "intro",
		stage: "1-1",
		scene: "mist",
		title: {
			ru: "Пролог. Тот, кого не жжёт свет",
			en: "Prologue. The One the Light Does Not Burn"
		},
		lines: [
			E("narrator", "Сто лет назад Солнце раскололось. Осколки упали на землю, а из трещины в небе пришла Мгла.", "A hundred years ago the Sun shattered. Its shards fell to the earth, and through the crack in the sky came the Mist."),
			E("narrator", "Люди живут у костров, зажжённых от осколков зари. Всё, что остаётся во тьме, Мгла съедает без следа.", "People live around fires lit from dawn shards. Whatever is left in the dark, the Mist devours without a trace."),
			E("selesta", "Ты держишь осколок голыми руками — и он не жжёт тебя. Я слепа, но слышу: твоя кожа поёт, как струна.", "You hold a shard with bare hands — and it does not burn you. I am blind, but I hear it: your skin sings like a string."),
			E("rikht", "Хранитель? Настоящий? Тогда мы наконец можем дать сдачи! Я понесу ваш щит. Или мешок. Что угодно!", "A Warden? A real one? Then we can finally hit back! I’ll carry your shield. Or your bag. Anything!"),
			E("selesta", "Мгла стала смелее: раньше обходила костры, теперь гасит их. Что-то её зовёт. Пройди за Врата Мглы — и узнай, что.", "The Mist grew bold: it used to avoid the fires, now it puts them out. Something is calling it. Go past the Mist Gates — and find out what.")
		]
	},
	{
		id: "c1-mid",
		chapter: 1,
		trigger: "mid",
		stage: "1-5",
		scene: "mist",
		title: {
			ru: "Последний костёр хутора",
			en: "The Hamlet’s Last Fire"
		},
		lines: [
			E("narrator", "На сгоревшем хуторе дымится единственный костёр. Вокруг — двадцать человек, старики и дети. Огонь едва тлеет.", "At the burned hamlet a single fire still smokes. Around it — twenty people, the old and the young. The flame barely glows."),
			E("rikht", "Их осколок треснул. К утру костёр погаснет, и Мгла придёт за ними. У нас ведь есть свой осколок, Хранитель…", "Their shard has cracked. By dawn the fire will die and the Mist will come for them. We have our own shard, Warden…"),
			E("selesta", "Без осколка дальше нам будет тяжело. С ним — им. Решай, Хранитель. Я пойду за тобой при любом ответе.", "Without the shard the road ahead will be hard for us. Without it — for them. Decide, Warden. I will follow you either way.")
		],
		choice: {
			prompt: {
				ru: "Отдать осколок хутору?",
				en: "Give the shard to the hamlet?"
			},
			options: [{
				id: "give",
				ru: "Отдать осколок: пусть костёр горит",
				en: "Give the shard: let the fire burn",
				path: 1,
				flag: "c1.fire",
				reward: { materials: { xpTome: 3 } },
				reply: [E("narrator", "Огонь вспыхивает до самого неба. Старуха в платке молча вкладывает в твою ладонь три потрёпанные книги — всё, что у неё было.", "The fire flares up to the sky. An old woman in a shawl silently puts three worn books into your palm — all she had."), E("rikht", "Я запомню это. Правда запомню. Мой отец тоже отдал бы.", "I’ll remember this. I really will. My father would have given it too.")]
			}, {
				id: "keep",
				ru: "Оставить осколок: впереди он спасёт больше",
				en: "Keep the shard: ahead it will save more",
				path: -1,
				flag: "c1.keep",
				reward: { gold: 3e3 },
				reply: [E("narrator", "Хуторяне отводят глаза. Староста протягивает мешочек серебра: «Возьмите. Нам оно уже не понадобится».", "The villagers look away. The elder holds out a pouch of silver: “Take it. We won’t need it anymore.”"), E("selesta", "Это тоже выбор, Хранитель. Тяжёлый. Неси его — не роняй.", "That is a choice too, Warden. A heavy one. Carry it — don’t drop it.")]
			}]
		}
	},
	{
		id: "c1-boss",
		chapter: 1,
		trigger: "boss",
		stage: "1-10",
		scene: "mist",
		title: {
			ru: "Сердце Колосса",
			en: "The Colossus’s Heart"
		},
		lines: [
			E("narrator", "В сердце пустошей Мгла сгустилась в великана из камня и тумана. В его груди горит свет.", "In the heart of the wastes the Mist has thickened into a giant of stone and fog. Light burns in its chest."),
			E("rikht", "Это… осколок? У Мглы внутри осколок зари?!", "Is that… a shard? A dawn shard inside the Mist?!"),
			E("selesta", "Мгла гасит свет, а не носит его. Если только она не собирает осколки… для кого-то.", "The Mist puts out light, it doesn’t carry it. Unless it is gathering shards… for someone."),
			E("colossus", "СВЕТ… К СВЕТУ… СОБРАТЬ… ВЕРНУТЬ… ГЛАЗУ…", "LIGHT… TO THE LIGHT… GATHER… RETURN… TO THE EYE…")
		]
	},
	{
		id: "c1-outro",
		chapter: 1,
		trigger: "outro",
		stage: "1-10",
		scene: "mist",
		title: {
			ru: "Голос в осколке",
			en: "The Voice in the Shard"
		},
		lines: [
			E("narrator", "Колосс рассыпается. Осколок из его груди тёплый, как ладонь ребёнка, — и из него звучит тонкий голос.", "The Colossus crumbles. The shard from its chest is warm as a child’s palm — and a thin voice sounds from it."),
			E("narrator", "«Мне холодно. Мгла взяла меня вместе со светом. Я не хочу быть камнем…»", "“I’m cold. The Mist took me together with the light. I don’t want to be stone…”"),
			E("selesta", "Мгла не только гасит огни. Она забирает души вместе с осколками. Если отпустить девочку — осколок померкнет.", "The Mist doesn’t only put out fires. It takes souls together with the shards. If we free the girl — the shard will dim."),
			D("c1.keep", "rikht", "Мы уже один раз выбрали осколок, а не людей…", "We already chose a shard over people once…"),
			D("c1.fire", "rikht", "Хутор мы спасли. Спасём и её?", "We saved the hamlet. Will we save her too?")
		],
		choice: {
			prompt: {
				ru: "Что сделать с душой в осколке?",
				en: "What to do with the soul in the shard?"
			},
			options: [{
				id: "free",
				ru: "Отпустить душу девочки",
				en: "Free the girl’s soul",
				path: 1,
				flag: "c1.free",
				branch: "b1d",
				reply: [E("narrator", "Свет срывается с осколка и уходит в туман — показывая дорогу к деревне, откуда девочку забрала Мгла.", "The light slips from the shard into the fog — showing the way to the village the Mist took the girl from."), E("selesta", "Она ведёт нас. Там, где Мгла брала души, остались и другие. Тропа памяти, Хранитель.", "She is leading us. Where the Mist took souls, others remain. The Path of Memory, Warden.")]
			}, {
				id: "take",
				ru: "Оставить осколок целым — его сила нужнее",
				en: "Keep the shard whole — its power is needed more",
				path: -1,
				flag: "c1.take",
				branch: "b1e",
				reply: [E("narrator", "Осколок вспыхивает и умолкает. В его глубине — карта: Мгла свозит осколки в кристальные копи на востоке.", "The shard flares and falls silent. Deep inside — a map: the Mist hauls shards to the crystal mines in the east."), E("rikht", "Целая копь осколков… Мы могли бы зажечь сотню костров. Или… понять, кто их копит.", "A whole mine of shards… We could light a hundred fires. Or… find out who is hoarding them.")]
			}]
		}
	},
	{
		id: "b1d-intro",
		chapter: 1,
		trigger: "intro",
		stage: "b1d-1",
		scene: "mist",
		title: {
			ru: "Тропа памяти",
			en: "The Path of Memory"
		},
		lines: [E("narrator", "Туман на тропе шепчет голосами. Здесь Мгла держит тех, кого забрала, — и не отдаёт без боя.", "The fog on the path whispers in voices. Here the Mist holds those it took — and won’t give them up without a fight."), E("selesta", "Каждый призрак здесь кого-то ждёт. Освободи их — и они уйдут к своим кострам.", "Every ghost here is waiting for someone. Free them — and they’ll go back to their fires.")]
	},
	{
		id: "b1d-end",
		chapter: 1,
		trigger: "outro",
		stage: "b1d-3",
		scene: "mist",
		title: {
			ru: "Деревня, которая вспомнила",
			en: "The Village That Remembered"
		},
		lines: [E("narrator", "Призраки уходят в рассвет. В брошенной деревне вновь горит огонь — и жители приносят Хранителю то, что сберегли.", "The ghosts walk into the dawn. In the abandoned village a fire burns again — and the villagers bring the Warden what they kept safe."), E("selesta", "Мгла не всесильна. Она боится памяти. Запомни это, Хранитель.", "The Mist is not almighty. It fears memory. Remember that, Warden.")]
	},
	{
		id: "b1e-intro",
		chapter: 1,
		trigger: "intro",
		stage: "b1e-1",
		scene: "mist",
		title: {
			ru: "Кристальные копи",
			en: "The Crystal Mines"
		},
		lines: [E("narrator", "В копях стучат кирки: мертвецы Мглы выбивают из скалы осколки и складывают их в повозки без возниц.", "Picks clatter in the mines: the Mist’s dead hew shards from the rock and stack them on driverless carts."), E("rikht", "Куда они их везут? Повозки уходят на запад… к озеру с затонувшим собором.", "Where are they taking them? The carts head west… to the lake with the sunken cathedral.")]
	},
	{
		id: "b1e-end",
		chapter: 1,
		trigger: "outro",
		stage: "b1e-3",
		scene: "mist",
		title: {
			ru: "Добыча Хранителя",
			en: "The Warden’s Haul"
		},
		lines: [E("narrator", "Копи пусты. Осколки, свезённые Мглой, теперь принадлежат Хранителю — и кто-то по ту сторону тумана это почувствовал.", "The mines are empty. The shards the Mist hauled now belong to the Warden — and someone beyond the fog felt it."), E("selesta", "Сила — это тоже долг. Не забудь, у кого ты её взял.", "Power is a debt too. Don’t forget whom you took it from.")]
	},
	{
		id: "c2-intro",
		chapter: 2,
		trigger: "intro",
		stage: "2-1",
		scene: "cathedral",
		title: {
			ru: "Песня утонувших",
			en: "The Song of the Drowned"
		},
		lines: [
			E("narrator", "Собор стоит на дне холодного озера. Сквозь окно-розу падает зелёный свет, в нефах медленно плавают угри.", "The cathedral rests at the bottom of a cold lake. Green light falls through the rose window; eels drift through the naves."),
			D("c1.fire", "rikht", "Знаете, тот хутор… я видел их дым с холма. Костёр горит. Держится.", "You know, that hamlet… I saw their smoke from the hill. The fire is burning. Holding on."),
			D("c1.keep", "rikht", "Я видел с холма место, где был хутор. Дыма нет.", "From the hill I saw where the hamlet was. There’s no smoke."),
			E("veila", "Не бойтесь воды, живые. Бойтесь тишины. Здесь каждый утопленник ещё помнит своё имя — я пою им, чтобы не забыли.", "Don’t fear the water, living ones. Fear the silence. Every drowned soul here still remembers its name — I sing to them so they don’t forget."),
			E("veila", "Настоятельнице Ирме тоже пою. Мы утонули вместе — добровольно. Держали свет под водой, чтобы небо его не увидело.", "I sing to Abbess Irma too. We drowned together — willingly. We held the light underwater so the sky wouldn’t see it.")
		]
	},
	{
		id: "c2-mid",
		chapter: 2,
		trigger: "mid",
		stage: "2-5",
		scene: "cathedral",
		title: {
			ru: "Хор без голоса",
			en: "The Voiceless Choir"
		},
		lines: [E("narrator", "В хоре собора стоят утопленники в истлевших рясах. Они не нападают — смотрят на свет в руке Хранителя.", "In the cathedral choir stand the drowned in rotted robes. They don’t attack — they stare at the light in the Warden’s hand."), E("veila", "Они чуют осколок. Могут уснуть навсегда — если им спеть. Могут пойти за тобой — если им приказать.", "They sense the shard. They can sleep forever — if sung to. They can follow you — if commanded.")],
		choice: {
			prompt: {
				ru: "Как поступить с хором?",
				en: "What to do with the choir?"
			},
			options: [{
				id: "lull",
				ru: "Спеть им колыбельную вместе с Вейлой",
				en: "Sing them a lullaby with Veila",
				path: 1,
				flag: "c2.lull",
				reward: { materials: { starDust: 15 } },
				reply: [E("veila", "Спите. Вы держали свет сто лет. Теперь его держим мы.", "Sleep. You held the light for a hundred years. Now we hold it."), E("narrator", "Утопленники ложатся на дно, как листья. Вода вокруг светлеет.", "The drowned settle on the bottom like leaves. The water around grows clearer.")]
			}, {
				id: "command",
				ru: "Приказать им сражаться за тебя",
				en: "Command them to fight for you",
				path: -1,
				flag: "c2.command",
				reward: { gold: 6e3 },
				reply: [E("narrator", "Хор поворачивается к нефу — туда, откуда идут слуги Мглы. Глаза утопленников загораются твоим светом.", "The choir turns to the nave — where the Mist’s servants come from. The eyes of the drowned light up with your light."), E("veila", "Они пойдут. Но спать им уже не придётся… никогда.", "They will go. But they won’t get to sleep… ever.")]
			}]
		}
	},
	{
		id: "c2-boss",
		chapter: 2,
		trigger: "boss",
		stage: "2-10",
		scene: "cathedral",
		title: {
			ru: "Утопленная Настоятельница",
			en: "The Drowned Abbess"
		},
		lines: [
			E("abbess", "Кто несёт свет в мою обитель? Погасите. ПОГАСИТЕ. Он увидит.", "Who brings light into my abbey? Put it out. PUT IT OUT. He will see."),
			E("selesta", "Матушка Ирма, это я. Селеста. Ты учила меня читать молитвы на ощупь — помнишь?", "Mother Irma, it’s me. Selesta. You taught me to read prayers by touch — remember?"),
			E("abbess", "Я помню только глаз. Огромный глаз за краем неба. Уходите, дети. Или станьте водой.", "I remember only the eye. A huge eye beyond the edge of the sky. Leave, children. Or become water."),
			D("c2.command", "veila", "Она чувствует, что ты сделал с хором. Она злится.", "She feels what you did to the choir. She is angry.")
		]
	},
	{
		id: "c2-outro",
		chapter: 2,
		trigger: "outro",
		stage: "2-10",
		scene: "cathedral",
		title: {
			ru: "Солнце не раскололось",
			en: "The Sun Did Not Shatter"
		},
		lines: [
			E("abbess", "Селеста… девочка моя. Ты выросла. И ослепла — как я велела тебе в ту ночь.", "Selesta… my girl. You’ve grown. And gone blind — as I told you to that night."),
			E("abbess", "Солнце не раскололось само. Мы разбили его. Целое Солнце видно из пустоты за небом — там живёт Пожиратель звёзд.", "The Sun did not shatter by itself. We broke it. A whole Sun can be seen from the void beyond the sky — where the Star Devourer lives."),
			E("abbess", "Мгла — его щупальца. Она собирает осколки. Кто-то хочет собрать Солнце обратно… Ищите Горнило. Демоны куют ключ.", "The Mist is his tentacles. It gathers the shards. Someone wants to put the Sun back together… Seek the Forge. The demons are forging a key."),
			E("narrator", "Вода отпускает её. Ирма может уйти в покой — или, если вытащить её на поверхность, жить снова. Её огромный осколок светится в ладонях.", "The water lets her go. Irma can pass into rest — or, if pulled to the surface, live again. Her great shard glows in her hands.")
		],
		choice: {
			prompt: {
				ru: "Судьба Ирмы",
				en: "Irma’s fate"
			},
			options: [{
				id: "save",
				ru: "Вытащить Ирму на поверхность — пусть живёт",
				en: "Pull Irma to the surface — let her live",
				path: 1,
				flag: "c2.save",
				branch: "b2d",
				reply: [E("selesta", "Держись, матушка. Нам нужен твой свет — не под водой, а рядом.", "Hold on, Mother. We need your light — not underwater, but beside us."), E("veila", "Путь наверх стерегут её же страхи. Пройди сквозь них — и она откроет глаза под небом.", "Her own fears guard the way up. Get through them — and she will open her eyes under the sky.")]
			}, {
				id: "shard",
				ru: "Отпустить её в покой и забрать её осколок",
				en: "Let her rest and take her shard",
				path: -1,
				flag: "c2.shard",
				branch: "b2e",
				reply: [E("abbess", "Бери. Только не дай ему засиять целиком… обещай…", "Take it. Just don’t let it shine whole… promise…"), E("narrator", "Ирма растворяется в воде, как соль. В глубине собора открывается сокровищница, которую она стерегла сто лет.", "Irma dissolves in the water like salt. Deep in the cathedral a vault opens — the one she guarded for a hundred years.")]
			}]
		}
	},
	{
		id: "b2d-intro",
		chapter: 2,
		trigger: "intro",
		stage: "b2d-1",
		scene: "cathedral",
		title: {
			ru: "Путь фонаря",
			en: "The Lantern’s Way"
		},
		lines: [E("narrator", "Фонарь Ирмы поднимается к поверхности, и вода вокруг сгущается тенями её страхов.", "Irma’s lantern rises toward the surface, and the water around it thickens with the shadows of her fears."), E("veila", "Это не враги. Это её сто лет одиночества. Не жалей их — они не настоящие.", "These aren’t enemies. They are her hundred years of loneliness. Don’t pity them — they aren’t real.")]
	},
	{
		id: "b2d-end",
		chapter: 2,
		trigger: "outro",
		stage: "b2d-3",
		scene: "cathedral",
		title: {
			ru: "Ирма видит небо",
			en: "Irma Sees the Sky"
		},
		lines: [E("irma", "Небо… серое. Я думала, оно навсегда будет зелёным, как вода. Спасибо, Хранитель.", "The sky… grey. I thought it would be green forever, like water. Thank you, Warden."), E("irma", "Я сто лет прятала свет. Теперь научусь им лечить. Возьми меня с собой.", "For a hundred years I hid the light. Now I’ll learn to heal with it. Take me with you.")]
	},
	{
		id: "b2e-intro",
		chapter: 2,
		trigger: "intro",
		stage: "b2e-1",
		scene: "cathedral",
		title: {
			ru: "Глубинная сокровищница",
			en: "The Deep Vault"
		},
		lines: [E("narrator", "Сокровищница собора уходит под дно озера. Её стерегут угри размером с лодку.", "The cathedral vault goes beneath the lakebed. Eels the size of boats guard it."), E("rikht", "Тут золото всего ордена, да? Ну… им оно уже правда не понадобится.", "This is the whole order’s gold, right? Well… they really won’t need it anymore.")]
	},
	{
		id: "b2e-end",
		chapter: 2,
		trigger: "outro",
		stage: "b2e-3",
		scene: "cathedral",
		title: {
			ru: "Сокровище утонувших",
			en: "Treasure of the Drowned"
		},
		lines: [E("narrator", "В сундуках — золото ордена и запечатанный свиток с солнечной печатью. Вода над ними больше не светится.", "In the chests — the order’s gold and a sealed scroll with a solar seal. The water above them no longer glows.")]
	},
	{
		id: "c3-intro",
		chapter: 3,
		trigger: "intro",
		stage: "3-1",
		scene: "forge",
		title: {
			ru: "Князь, который ушёл",
			en: "The Prince Who Walked Away"
		},
		lines: [
			E("narrator", "Горнило Бездны дышит жаром. По земле текут лавовые реки, и в каждой кузне стучат молоты.", "The Abyssal Forge breathes heat. Rivers of lava flow across the ground, and hammers pound in every smithy."),
			D("c2.save", "irma", "Жар здесь как в проповеди о конце света. Держитесь ближе ко мне — я умею лечить ожоги.", "The heat here is like a sermon about the end of the world. Stay close — I know how to heal burns."),
			E("kharras", "Да, я демон. Да, это мой дом. Мой отец, Владыка Углей Ашкар, год не выходит из главной кузни. Куёт что-то из осколков.", "Yes, I’m a demon. Yes, this is my home. My father, Ashkar the Ember Lord, hasn’t left the great forge in a year. He’s forging something from shards."),
			E("torvald", "Сто лет назад я выковал первую печать против Мглы. Если демоны тронули мою работу — хочу видеть своими глазами.", "A hundred years ago I forged the first seal against the Mist. If the demons touched my work — I want to see it with my own eyes.")
		]
	},
	{
		id: "c3-mid",
		chapter: 3,
		trigger: "mid",
		stage: "3-5",
		scene: "forge",
		title: {
			ru: "Кузнецы в цепях",
			en: "Smiths in Chains"
		},
		lines: [E("narrator", "У раскалённых наковален работают кузнецы-бесы, прикованные за ноги. Надсмотрщик сбежал при виде Хранителя.", "Chained imp smiths toil at red-hot anvils. Their overseer fled at the sight of the Warden."), E("kharras", "Отец заставил их ковать без сна. Они сделают всё, что скажешь. Всё.", "Father made them forge without sleep. They’ll do whatever you say. Anything.")],
		choice: {
			prompt: {
				ru: "Кузнецы ждут твоего слова",
				en: "The smiths await your word"
			},
			options: [{
				id: "free",
				ru: "Сбить с них цепи",
				en: "Strike off their chains",
				path: 1,
				flag: "c3.free",
				reward: { materials: { ore: 80 } },
				reply: [E("narrator", "Бесы разбегаются, но один возвращается и ставит у ног Хранителя короб с рудой: «Это — за свободу».", "The imps scatter, but one comes back and sets a crate of ore at the Warden’s feet: “This — for freedom.”")]
			}, {
				id: "forge",
				ru: "Пусть куют оружие для твоих героев",
				en: "Let them forge weapons for your heroes",
				path: -1,
				flag: "c3.forge",
				reward: { gold: 9e3 },
				reply: [E("kharras", "Как отец. Только цепи держишь теперь ты.", "Just like father. Only now you hold the chains."), E("narrator", "К вечеру кузнецы приносят мешок золота с продажи клинков. Молоты не умолкают.", "By evening the smiths bring a sack of gold from selling the blades. The hammers never stop.")]
			}]
		}
	},
	{
		id: "c3-boss",
		chapter: 3,
		trigger: "boss",
		stage: "3-10",
		scene: "forge",
		title: {
			ru: "Владыка в цепях",
			en: "The Lord in Chains"
		},
		lines: [
			E("torvald", "Клянусь горном… Это моя руна. Только вывернутая — она не запирает, а отпирает.", "By the forge… That is my rune. Only turned inside out — it doesn’t lock, it unlocks."),
			E("emberlord", "Он приходит каждую ночь, сын. Огромный. Тёплый. Обещает: соберите Солнце — и Мгла уйдёт навсегда.", "He comes every night, son. Huge. Warm. He promises: put the Sun back together — and the Mist will be gone forever."),
			E("kharras", "Отец, это ложь! Ты прикован к наковальне собственными цепями!", "Father, it’s a lie! You’re chained to the anvil with your own chains!"),
			D("c3.forge", "emberlord", "Ты сам держишь моих кузнецов на цепи, гость. Чем ты лучше?", "You keep my smiths in chains yourself, guest. How are you any better?")
		]
	},
	{
		id: "c3-outro",
		chapter: 3,
		trigger: "outro",
		stage: "3-10",
		scene: "forge",
		title: {
			ru: "Ключ увезли на север",
			en: "The Key Was Taken North"
		},
		lines: [
			E("narrator", "Цепи лопаются. Ашкар падает на колени, и впервые за год в его глазах — не пламя, а усталость.", "The chains snap. Ashkar falls to his knees, and for the first time in a year his eyes hold not flame, but weariness."),
			E("emberlord", "Корону из семи осколков забрали неделю назад. Люди в небесных доспехах, с молниями. Увезли на север, за край света.", "The crown of seven shards was taken a week ago. People in sky armor, with lightning. Taken north, beyond the edge of the world."),
			E("kharras", "Отец… Хранитель, его разум ещё в огне. Его можно вытащить — или забрать его молот и узнать всё про корону самим.", "Father… Warden, his mind is still on fire. He can be pulled out — or we can take his hammer and learn about the crown ourselves.")
		],
		choice: {
			prompt: {
				ru: "Владыка Углей",
				en: "The Ember Lord"
			},
			options: [{
				id: "heal",
				ru: "Вытащить Ашкара из огня — вернуть Кхаррасу отца",
				en: "Pull Ashkar out of the fire — give Kharras his father back",
				path: 1,
				flag: "c3.heal",
				branch: "b3d",
				reply: [E("kharras", "Ты… правда? Тогда я пойду с тобой хоть в Пустоту.", "You… really? Then I’ll follow you into the Void itself."), E("torvald", "Его разум держит моя вывернутая руна. Надо разбить её по всему Горнилу. Знаю, где.", "My twisted rune holds his mind. We must break it all across the Forge. I know where.")]
			}, {
				id: "hammer",
				ru: "Забрать молот и чертежи короны",
				en: "Take the hammer and the crown’s blueprints",
				path: -1,
				flag: "c3.hammer",
				branch: "b3e",
				reply: [E("emberlord", "Бери. Молот всё равно не слушается сломанных рук.", "Take it. The hammer won’t obey broken hands anyway."), E("kharras", "…Ладно. Чертежи хранятся в кладовой Горнила. Её стерегут големы.", "…Fine. The blueprints are kept in the Forge vault. Golems guard it.")]
			}]
		}
	},
	{
		id: "b3d-intro",
		chapter: 3,
		trigger: "intro",
		stage: "b3d-1",
		scene: "forge",
		title: {
			ru: "Разбитые руны",
			en: "Broken Runes"
		},
		lines: [E("torvald", "Три кузни, три руны. Разобьём их — и огонь отпустит Ашкара.", "Three smithies, three runes. Break them — and the fire will let Ashkar go.")]
	},
	{
		id: "b3d-end",
		chapter: 3,
		trigger: "outro",
		stage: "b3d-3",
		scene: "forge",
		title: {
			ru: "Отец и сын",
			en: "Father and Son"
		},
		lines: [E("ashkar", "Кхаррас. Ты вырос, пока я ковал чужую волю. Прости.", "Kharras. You grew up while I was forging someone else’s will. Forgive me."), E("ashkar", "Хранитель, мой молот теперь служит тебе. Я буду стоять впереди — так я привык.", "Warden, my hammer serves you now. I’ll stand in front — I’m used to it.")]
	},
	{
		id: "b3e-intro",
		chapter: 3,
		trigger: "intro",
		stage: "b3e-1",
		scene: "forge",
		title: {
			ru: "Кладовая Горнила",
			en: "The Forge Vault"
		},
		lines: [E("narrator", "В кладовой хранятся слитки, печати и чертежи. Големы просыпаются от шагов.", "The vault holds ingots, seals and blueprints. The golems wake at the sound of footsteps.")]
	},
	{
		id: "b3e-end",
		chapter: 3,
		trigger: "outro",
		stage: "b3e-3",
		scene: "forge",
		title: {
			ru: "Чертежи короны",
			en: "The Crown’s Blueprints"
		},
		lines: [E("torvald", "Семь гнёзд под семь осколков. Тот, кто наденет корону на целое Солнце, зажжёт его на весь мир.", "Seven sockets for seven shards. Whoever puts the crown on a whole Sun will light it for the whole world."), E("kharras", "А мы теперь знаем, как она устроена. И как её сломать.", "And now we know how it’s built. And how to break it.")]
	}
], se = [
	{
		id: "c4-intro",
		chapter: 4,
		trigger: "intro",
		stage: "4-1",
		scene: "dusk",
		title: {
			ru: "Край, где не бывает утра",
			en: "The Edge Where Morning Never Comes"
		},
		lines: [
			E("narrator", "На краю мира солнце висит чёрным диском в огненном кольце. Затмение длится сто лет.", "At the edge of the world the sun hangs as a black disc in a ring of fire. The eclipse has lasted a hundred years."),
			D("c3.heal", "ashkar", "Я ковал для Короны осколки отсюда. Простите, люди Сумрака.", "I forged the Crown from shards taken here. Forgive me, people of the Dusk."),
			D("c3.hammer", "kharras", "Молот отца тянет на север. Он помнит, куда ушла корона.", "Father’s hammer pulls north. It remembers where the crown went."),
			E("morok", "Добро пожаловать в Сумрачный предел! Утро здесь не наступает сто лет. И знаете — никто не жалуется.", "Welcome to the Dusk Reach! Morning hasn’t come here in a hundred years. And you know — nobody complains."),
			E("aurel", "Не слушайте шута. Я храню последний полдень мира в этой лампе. Чтобы помнить, от чего мы отказались.", "Don’t listen to the jester. I keep the world’s last noon in this lamp. To remember what we gave up.")
		]
	},
	{
		id: "c4-mid",
		chapter: 4,
		trigger: "mid",
		stage: "4-5",
		scene: "dusk",
		title: {
			ru: "Лампа полудня",
			en: "The Noon Lamp"
		},
		lines: [E("aurel", "Впереди — Ночные волки Королевы. В темноте они непобедимы. Я могу зажечь лампу — но Королева увидит свет.", "Ahead are the Queen’s Night Wolves. In darkness they’re invincible. I can light the lamp — but the Queen will see it."), E("nocta", "Или пройдём тенью, как стража. Волки нас не учуют — но и мы их не увидим.", "Or we go as shadows, like the guard. The wolves won’t smell us — but we won’t see them either.")],
		choice: {
			prompt: {
				ru: "Как пройти волков?",
				en: "How to pass the wolves?"
			},
			options: [{
				id: "lamp",
				ru: "Зажечь лампу полудня",
				en: "Light the noon lamp",
				path: 1,
				flag: "c4.lamp",
				reward: { materials: { skillBook: 1 } },
				reply: [E("narrator", "Полдень заливает ущелье. Волки воют и разбегаются, а у стены находится забытая книга стражи.", "Noon floods the gorge. The wolves howl and scatter, and by the wall lies a forgotten guard’s book."), E("aurel", "Она увидела. Пусть видит — нам нечего прятать.", "She saw. Let her — we have nothing to hide.")]
			}, {
				id: "shade",
				ru: "Пройти тенью",
				en: "Pass as shadows",
				path: -1,
				flag: "c4.shade",
				reward: { materials: { awakenStone: 2 } },
				reply: [E("nocta", "Тише. Вот так. Тень — лучший доспех.", "Quiet. Like that. Shadow is the best armor."), E("narrator", "В логове волков, пока они спят, лежат камни пробуждения — дары Королевы своей страже.", "In the wolves’ lair, while they sleep, lie awakening stones — the Queen’s gifts to her guard.")]
			}]
		}
	},
	{
		id: "c4-boss",
		chapter: 4,
		trigger: "boss",
		stage: "4-10",
		scene: "dusk",
		title: {
			ru: "Та, что разбила Солнце",
			en: "She Who Broke the Sun"
		},
		lines: [
			E("eclipse_queen", "Ещё один огонёк у моего трона. Ты несёшь свет, Хранитель, и не понимаешь, что ведёшь Его к нам.", "Another little flame at my throne. You carry light, Warden, and don’t understand that you lead Him to us."),
			E("selesta", "Это ты разбила Солнце сто лет назад.", "It was you who broke the Sun a hundred years ago."),
			E("eclipse_queen", "Я его дочь, Никсара. Я любила его больше всех — и ударила первой, когда увидела, кто смотрит из пустоты.", "I am his daughter, Nyxara. I loved him most of all — and struck first when I saw who watches from the void."),
			D("c4.lamp", "eclipse_queen", "И ты зажёг полдень в моём ущелье. Глупец. Храбрый глупец.", "And you lit noon in my gorge. Fool. Brave fool.")
		]
	},
	{
		id: "c4-outro",
		chapter: 4,
		trigger: "outro",
		stage: "4-10",
		scene: "dusk",
		title: {
			ru: "Тень не удержится",
			en: "The Shadow Will Not Hold"
		},
		lines: [
			E("eclipse_queen", "Ты сильнее, чем я думала. Король Бурь собирает Солнце в небесной цитадели. Он хочет спасти вас — и погубит.", "You’re stronger than I thought. The Storm King is gathering the Sun in his sky citadel. He wants to save you — and will doom you."),
			E("eclipse_queen", "Я сто лет держала тень одна. Больше не могу. Мою тень можно разделить — или забрать как оружие.", "I held the shadow alone for a hundred years. I can’t anymore. My shadow can be shared — or taken as a weapon."),
			E("nocta", "Если её тень уйдёт с ней, Сумрак увидит утро. Если с тобой — у тебя будет сила, которой нет ни у кого.", "If her shadow goes with her, the Dusk will see morning. If with you — you’ll have a power no one else has.")
		],
		choice: {
			prompt: {
				ru: "Тень Королевы",
				en: "The Queen’s shadow"
			},
			options: [{
				id: "share",
				ru: "Разделить с ней тень — и позвать её с собой",
				en: "Share the shadow with her — and ask her to come",
				path: 1,
				flag: "c4.share",
				branch: "b4d",
				reply: [E("eclipse_queen", "Разделить? Никто не предлагал мне этого сто лет. Ведите. Но мою тень стерегут мои же стражи.", "Share? No one has offered me that in a hundred years. Lead on. But my own guards watch over my shadow.")]
			}, {
				id: "take",
				ru: "Забрать тень как оружие",
				en: "Take the shadow as a weapon",
				path: -1,
				flag: "c4.take",
				branch: "b4e",
				reply: [E("eclipse_queen", "Бери. И помни: тень всегда тянется к тому, кто её отбросил.", "Take it. And remember: a shadow always reaches for the one who cast it."), E("narrator", "Никсара тает, как дым. Над пределом сереет край неба — впервые за сто лет.", "Nyxara melts like smoke. Over the Reach the edge of the sky turns grey — for the first time in a hundred years.")]
			}]
		}
	},
	{
		id: "b4d-intro",
		chapter: 4,
		trigger: "intro",
		stage: "b4d-1",
		scene: "dusk",
		title: {
			ru: "Стража тени",
			en: "The Shadow Guard"
		},
		lines: [E("nocta", "Это моя бывшая стража. Они верны Королеве — и не поверят, что она уходит сама. Придётся доказать.", "This is my former guard. They’re loyal to the Queen — and won’t believe she’s leaving willingly. We’ll have to prove it.")]
	},
	{
		id: "b4d-end",
		chapter: 4,
		trigger: "outro",
		stage: "b4d-3",
		scene: "dusk",
		title: {
			ru: "Утро над Сумраком",
			en: "Morning Over the Dusk"
		},
		lines: [E("narrator", "Над Сумрачным пределом встаёт бледное, неуверенное утро. Люди выходят из домов и щурятся.", "A pale, uncertain morning rises over the Dusk Reach. People step out of their houses, squinting."), E("nyxara", "Я разбила одно Солнце. Помогу не дать собрать другое. Моя тень — твоя тень, Хранитель.", "I broke one Sun. I’ll help stop another from being made. My shadow is your shadow, Warden.")]
	},
	{
		id: "b4e-intro",
		chapter: 4,
		trigger: "intro",
		stage: "b4e-1",
		scene: "dusk",
		title: {
			ru: "Тень, отброшенная назад",
			en: "The Shadow Cast Back"
		},
		lines: [E("narrator", "Взятая тень рвётся назад, к трону. На пути — всё, что Королева держала во тьме сто лет.", "The taken shadow strains back toward the throne. On its way — everything the Queen kept in darkness for a hundred years.")]
	},
	{
		id: "b4e-end",
		chapter: 4,
		trigger: "outro",
		stage: "b4e-3",
		scene: "dusk",
		title: {
			ru: "Сила тени",
			en: "The Power of Shadow"
		},
		lines: [E("aurel", "Ты держишь тень мира в кулаке. Надеюсь, ты помнишь, зачем она тебе.", "You hold the world’s shadow in your fist. I hope you remember why you need it.")]
	},
	{
		id: "c5-intro",
		chapter: 5,
		trigger: "intro",
		stage: "5-1",
		scene: "sky",
		title: {
			ru: "Песня собранного Солнца",
			en: "The Song of the Gathered Sun"
		},
		lines: [
			E("narrator", "Цитадель Короля Бурь парит над облаками. По облачным мостам ходят часовые, в каждом шпиле гудят молнии.", "The Storm King’s citadel floats above the clouds. Sentinels walk the cloud bridges; lightning hums in every spire."),
			E("selesta", "Я слышу Солнце. Оно поёт, как колокол, у которого почти не осталось трещин.", "I hear the Sun. It sings like a bell with almost no cracks left."),
			D("c4.share", "nyxara", "Варкан был моим лучшим учеником. Он поклялся вернуть свет любой ценой. Я сама научила его клятвам.", "Varkan was my best student. He swore to bring back the light at any cost. I taught him oaths myself."),
			E("solarion", "Когда-то я носил последний луч в короне. Пусть Король Бурь посмотрит мне в глаза.", "Once I wore the last ray in my crown. Let the Storm King look me in the eye.")
		]
	},
	{
		id: "c5-mid",
		chapter: 5,
		trigger: "mid",
		stage: "5-5",
		scene: "sky",
		title: {
			ru: "Узники облаков",
			en: "Prisoners of the Clouds"
		},
		lines: [E("narrator", "В клетках из молний висят пленники — смотрители костров, которые отказались отдать свои осколки.", "In cages of lightning hang prisoners — fire-keepers who refused to give up their shards."), E("valeria", "Если разбить клетки, тревога поднимет всю цитадель. Если идти тихо — дойдём до Короля, но они останутся.", "If we break the cages, the alarm will rouse the whole citadel. If we go quietly — we’ll reach the King, but they’ll stay.")],
		choice: {
			prompt: {
				ru: "Пленники",
				en: "The prisoners"
			},
			options: [{
				id: "free",
				ru: "Разбить клетки, даже ценой тревоги",
				en: "Break the cages, even at the cost of alarm",
				path: 1,
				flag: "c5.free",
				reward: { materials: { soulEssence: 60 } },
				reply: [E("narrator", "Тревога воет над облаками. Освобождённые смотрители отдают Хранителю всё, что сберегли в плену.", "The alarm howls over the clouds. The freed keepers give the Warden everything they saved in captivity.")]
			}, {
				id: "quiet",
				ru: "Идти тихо — к Королю",
				en: "Go quietly — to the King",
				path: -1,
				flag: "c5.quiet",
				reward: { gold: 15e3 },
				reply: [E("valeria", "Мы вернёмся за ними. Обязательно вернёмся.", "We’ll come back for them. We will.")]
			}]
		}
	},
	{
		id: "c5-boss",
		chapter: 5,
		trigger: "boss",
		stage: "5-10",
		scene: "sky",
		title: {
			ru: "Король Бурь",
			en: "The Storm King"
		},
		lines: [
			E("storm_king", "Сто лет мы живём в темноте из страха перед тем, чего никто не видел!", "For a hundred years we’ve lived in darkness out of fear of something no one has seen!"),
			E("selesta", "Я видела. Я ослепла, потому что видела.", "I saw it. I went blind because I saw."),
			E("storm_king", "Тогда пусть приходит! Лучше умереть при свете, чем гнить во тьме!", "Then let it come! Better to die in the light than rot in the dark!"),
			D("c5.free", "storm_king", "Ты освободил моих пленников. Они бы отдали осколки… ради всех.", "You freed my prisoners. They would have given their shards… for everyone.")
		]
	},
	{
		id: "c5-outro",
		chapter: 5,
		trigger: "outro",
		stage: "5-10",
		scene: "sky",
		title: {
			ru: "Две луны",
			en: "Two Moons"
		},
		lines: [
			E("narrator", "Король Бурь падает, и корона из семи осколков катится по мраморному полу. На мгновение она вспыхивает, как полдень.", "The Storm King falls, and the crown of seven shards rolls across the marble floor. For an instant it flares like noon."),
			E("star_devourer", "…ВИЖУ…", "…I SEE…"),
			E("narrator", "В ту ночь над Каэлмором впервые взошли две луны. Одна из них моргнула.", "That night two moons rose over Kaelmor for the first time. One of them blinked."),
			E("storm_king", "Я хотел света. Простите. Моя жизнь — ваша. Или моя корона. Выбирай, Хранитель.", "I wanted light. Forgive me. My life is yours. Or my crown. Choose, Warden.")
		],
		choice: {
			prompt: {
				ru: "Король Бурь у твоих ног",
				en: "The Storm King at your feet"
			},
			options: [{
				id: "spare",
				ru: "Пощадить Варкана: пусть искупит",
				en: "Spare Varkan: let him atone",
				path: 1,
				flag: "c5.spare",
				branch: "b5d",
				reply: [E("storm_king", "Тогда мои молнии будут бить за тебя. Но сначала — мои же часовые. Они не простят предательства.", "Then my lightning will strike for you. But first — my own sentinels. They won’t forgive betrayal.")]
			}, {
				id: "crown",
				ru: "Забрать корону из семи осколков",
				en: "Take the crown of seven shards",
				path: -1,
				flag: "c5.crown",
				branch: "b5e",
				reply: [E("narrator", "Корона холодна, как лёд. Король Бурь исчезает в облаках, а сокровищница цитадели открывается перед новым владельцем.", "The crown is cold as ice. The Storm King vanishes into the clouds, and the citadel’s vault opens before its new owner."), E("selesta", "Ни за что не надевай её. Слышишь? Ни за что.", "Never put it on. Do you hear me? Never.")]
			}]
		}
	},
	{
		id: "b5d-intro",
		chapter: 5,
		trigger: "intro",
		stage: "b5d-1",
		scene: "sky",
		title: {
			ru: "Часовые облаков",
			en: "Sentinels of the Clouds"
		},
		lines: [E("storm_king", "Они клялись мне. Теперь клятва велит им убить меня. Прорвёмся.", "They swore to me. Now the oath tells them to kill me. We’ll break through.")]
	},
	{
		id: "b5d-end",
		chapter: 5,
		trigger: "outro",
		stage: "b5d-3",
		scene: "sky",
		title: {
			ru: "Король без короны",
			en: "A King Without a Crown"
		},
		lines: [E("varkan", "Корона мне больше не нужна. Нужна молния — и тот, ради кого её метать. Веди, Хранитель.", "I don’t need the crown anymore. I need lightning — and someone to throw it for. Lead on, Warden.")]
	},
	{
		id: "b5e-intro",
		chapter: 5,
		trigger: "intro",
		stage: "b5e-1",
		scene: "sky",
		title: {
			ru: "Сокровищница бурь",
			en: "The Storm Vault"
		},
		lines: [E("narrator", "Сокровищница цитадели заряжена молниями. Её стражи не знают, что у короны новый хозяин.", "The citadel vault crackles with lightning. Its guardians don’t know the crown has a new master.")]
	},
	{
		id: "b5e-end",
		chapter: 5,
		trigger: "outro",
		stage: "b5e-3",
		scene: "sky",
		title: {
			ru: "Корона в мешке",
			en: "A Crown in a Sack"
		},
		lines: [E("rikht", "Самая опасная вещь в мире у нас в мешке. Я теперь не усну.", "The most dangerous thing in the world is in our sack. I’ll never sleep again.")]
	},
	{
		id: "c6-intro",
		chapter: 6,
		trigger: "intro",
		stage: "6-1",
		scene: "rift",
		title: {
			ru: "Внутри трещины",
			en: "Inside the Crack"
		},
		lines: [
			E("narrator", "За троном Короля Бурь небо разорвано, как старая ткань. Внутри — пустота, мёртвые звёзды и шипастые тени.", "Behind the Storm King’s throne the sky is torn like old cloth. Inside — void, dead stars and spiked shadows."),
			E("selesta", "Здесь всё отражает удар. Твари Разлома сотканы из чужой боли — будь осторожен.", "Everything here reflects a blow. The Rift’s creatures are woven from others’ pain — be careful."),
			D("c5.spare", "varkan", "Я открыл эту трещину. Мне её и закрывать.", "I opened this crack. It’s mine to close."),
			D("c5.crown", "kharras", "Корона в мешке гудит. Ей здесь нравится. Мне — нет.", "The crown in the sack hums. It likes it here. I don’t.")
		]
	},
	{
		id: "c6-mid",
		chapter: 6,
		trigger: "mid",
		stage: "6-5",
		scene: "rift",
		title: {
			ru: "Звезда, которая умирает",
			en: "A Dying Star"
		},
		lines: [E("narrator", "В пустоте горит последняя живая звезда Разлома. Её свет режет тварей, как нож, — но гаснет.", "In the void burns the Rift’s last living star. Its light cuts the creatures like a knife — but it is fading."), E("selesta", "Её можно отпустить — она вспыхнет и выжжет тварей впереди. Или забрать в осколок. Она будет жить в нём… как пленница.", "We can let it go — it will flare and burn the creatures ahead. Or take it into a shard. It will live inside… as a prisoner.")],
		choice: {
			prompt: {
				ru: "Последняя звезда",
				en: "The last star"
			},
			options: [{
				id: "release",
				ru: "Отпустить звезду",
				en: "Let the star go",
				path: 1,
				flag: "c6.release",
				reward: { materials: { starDust: 40 } },
				reply: [E("narrator", "Звезда вспыхивает и осыпает путь звёздной пылью. Твари впереди — пепел.", "The star flares and showers the path with stardust. The creatures ahead are ash.")]
			}, {
				id: "bind",
				ru: "Заключить звезду в осколок",
				en: "Bind the star into a shard",
				path: -1,
				flag: "c6.bind",
				reward: { materials: { awakenSigil: 1 } },
				reply: [E("narrator", "Осколок тяжелеет и тихо звенит. Печать пробуждения проступает на его гранях.", "The shard grows heavy and rings softly. An awakening sigil appears on its facets.")]
			}]
		}
	},
	{
		id: "c6-boss",
		chapter: 6,
		trigger: "boss",
		stage: "6-10",
		scene: "rift",
		title: {
			ru: "Глашатай Пожирателя",
			en: "The Devourer’s Herald"
		},
		lines: [
			E("void_herald", "Маленький огонёк. Ты пришёл закрыть дверь, которую сам же открыл. Господин благодарит тебя за маяк.", "Little flame. You came to close the door you opened yourself. The Master thanks you for the beacon."),
			E("selesta", "Мы не впустим его. Мы сто лет учились прятаться. Научимся и закрывать двери.", "We won’t let him in. We spent a hundred years learning to hide. We’ll learn to close doors too."),
			E("void_herald", "Каждый твой удар — мой удар. Бей, Хранитель. Бей сильнее.", "Every blow of yours is mine. Strike, Warden. Strike harder.")
		]
	},
	{
		id: "c6-outro",
		chapter: 6,
		trigger: "outro",
		stage: "6-10",
		scene: "rift",
		title: {
			ru: "Свет, который прячут вместе",
			en: "A Light Hidden Together"
		},
		lines: [
			E("narrator", "Глашатай рассыпается звёздной пылью, и края трещины медленно сходятся.", "The Herald crumbles into stardust, and the edges of the crack slowly close."),
			E("selesta", "Трещина закроется не до конца. Пожиратель знает, где мы. Но теперь можно решить, что он увидит.", "The crack won’t close completely. The Devourer knows where we are. But now we can decide what he will see."),
			D("c5.crown", "kharras", "Корона. Мы можем повесить её в Разломе, как ложный маяк. Пусть Пожиратель летит не к нам, а в ловушку.", "The crown. We can hang it in the Rift like a false beacon. Let the Devourer fly not to us, but into a trap."),
			D("c4.share", "nyxara", "Или спрятать свет вместе — все костры Каэлмора, как один. Тогда он будет искать нас вслепую.", "Or hide the light together — all of Kaelmor’s fires as one. Then he will search for us blind."),
			ae("c4.share", "selesta", "Или спрятать свет вместе — все костры Каэлмора, как один. Тогда он будет искать нас вслепую.", "Or hide the light together — all of Kaelmor’s fires as one. Then he will search for us blind.")
		],
		choice: {
			prompt: {
				ru: "Что увидит Пожиратель?",
				en: "What will the Devourer see?"
			},
			options: [{
				id: "hide",
				ru: "Спрятать свет всем миром",
				en: "Hide the light with the whole world",
				path: 1,
				flag: "c6.hide",
				branch: "b6d",
				reply: [E("selesta", "Каждый костёр — немного тише. Вместе — темнота, в которой мы видим друг друга.", "Every fire a little quieter. Together — a darkness in which we can see each other.")]
			}, {
				id: "lure",
				ru: "Зажечь в Разломе ложный маяк-ловушку",
				en: "Light a false beacon-trap in the Rift",
				path: -1,
				flag: "c6.lure",
				branch: "b6e",
				reply: [E("kharras", "Ловушка для бога. Мне нравится. Только бы не попасться самим.", "A trap for a god. I like it. As long as we don’t get caught in it ourselves.")]
			}]
		}
	},
	{
		id: "b6d-intro",
		chapter: 6,
		trigger: "intro",
		stage: "b6d-1",
		scene: "rift",
		title: {
			ru: "Тропа Хранителей",
			en: "The Wardens’ Path"
		},
		lines: [E("narrator", "Чтобы приглушить костры, нужно пройти к сердцу Разлома — туда, где сходятся все лучи.", "To dim the fires, one must reach the heart of the Rift — where all the rays converge.")]
	},
	{
		id: "b6d-end",
		chapter: 6,
		trigger: "outro",
		stage: "b6d-3",
		scene: "rift",
		title: {
			ru: "Тихий свет",
			en: "Quiet Light"
		},
		lines: [E("narrator", "По всему Каэлмору костры горят ровно и тихо. С неба их не видно — но люди видят друг друга.", "All across Kaelmor the fires burn steady and quiet. They can’t be seen from the sky — but people can see each other."), E("narrator", "Конец первой книги «Осколков зари». Пожиратель будет возвращаться каждую неделю — его встретят вместе.", "The end of the first book of “Dawn Shards”. The Devourer will return every week — and will be met together.")]
	},
	{
		id: "b6e-intro",
		chapter: 6,
		trigger: "intro",
		stage: "b6e-1",
		scene: "rift",
		title: {
			ru: "Ложный маяк",
			en: "The False Beacon"
		},
		lines: [E("narrator", "Корону надо поднять на вершину Разлома. Твари пустоты уже чувствуют её свет — и сходятся отовсюду.", "The crown must be raised to the top of the Rift. Void creatures already sense its light — and converge from everywhere.")]
	},
	{
		id: "b6e-end",
		chapter: 6,
		trigger: "outro",
		stage: "b6e-3",
		scene: "rift",
		title: {
			ru: "Маяк в пустоте",
			en: "A Beacon in the Void"
		},
		lines: [E("narrator", "В Разломе сияет ложное Солнце. Пожиратель повернул к нему — и Каэлмор получил время.", "A false Sun shines in the Rift. The Devourer turned toward it — and Kaelmor gained time."), E("narrator", "Конец первой книги «Осколков зари». Ловушка не удержит бога вечно — но каждую неделю он будет биться о неё.", "The end of the first book of “Dawn Shards”. The trap won’t hold a god forever — but every week he will crash against it.")]
	}
], ce = [
	{
		id: "c7-intro",
		chapter: 7,
		trigger: "intro",
		stage: "7-1",
		scene: "glass",
		title: {
			ru: "Книга II. Песок, который помнит",
			en: "Book II. The Sand That Remembers"
		},
		lines: [
			E("narrator", "Прошёл год. Пожиратель каждую неделю бьётся о небо — и с каждым разом трещит чуть громче.", "A year has passed. Every week the Devourer crashes against the sky — and each time it cracks a little louder."),
			D("c6.hide", "selesta", "Костры горят тихо, как мы договорились. Но с юга пришла весть: там песок светится по ночам.", "The fires burn quietly, as we agreed. But word came from the south: the sand glows there at night."),
			D("c6.lure", "kharras", "Ложный маяк ещё держит его взгляд. Но с юга несёт жаром — будто кто-то зажёг второй.", "The false beacon still holds his gaze. But heat blows from the south — as if someone lit a second one."),
			E("sahra", "Я Сахра, дочь дюн. Мои караваны видели, как звездоеды пьют свет из стекла. А за ними идёт что-то большое — Солнцеед.", "I am Sahra, daughter of the dunes. My caravans saw star eaters drinking light from the glass. And behind them walks something huge — the Sun Eater."),
			E("kaelen", "Звёзды над пустыней сдвинулись. Пожиратель ищет ядро Солнца — то, что не раскололось. Оно где-то под нами.", "The stars over the desert have shifted. The Devourer seeks the Sun’s core — the part that never shattered. It is somewhere beneath us.")
		]
	},
	{
		id: "c7-mid",
		chapter: 7,
		trigger: "mid",
		stage: "7-5",
		scene: "glass",
		title: {
			ru: "Оазис миражей",
			en: "The Mirage Oasis"
		},
		lines: [E("narrator", "В оазисе — последний колодец пустыни. Караван Сахры просит воды, но у колодца стоят беженцы-кочевники.", "In the oasis is the desert’s last well. Sahra’s caravan begs for water, but nomad refugees stand at the well."), E("sahra", "Воды хватит одним. Мои люди несут осколки для твоих костров. Их — только себя.", "There is water for one group only. My people carry shards for your fires. Theirs carry only themselves.")],
		choice: {
			prompt: {
				ru: "Кому отдать воду?",
				en: "Who gets the water?"
			},
			options: [{
				id: "nomads",
				ru: "Кочевникам: без воды они не дойдут",
				en: "The nomads: without water they won’t make it",
				path: 1,
				flag: "c7.nomads",
				reward: { materials: { soulEssence: 80 } },
				reply: [E("sahra", "Мои люди дойдут и с пересохшими губами. Ты выбрал тех, кому труднее. Я запомню.", "My people will make it even with parched lips. You chose those who had it harder. I will remember.")]
			}, {
				id: "caravan",
				ru: "Каравану: осколки важнее",
				en: "The caravan: the shards matter more",
				path: -1,
				flag: "c7.caravan",
				reward: { gold: 25e3 },
				reply: [E("narrator", "Кочевники уходят в пески. Караван, напоенный, щедро платит Хранителю.", "The nomads walk off into the sands. The caravan, refreshed, pays the Warden generously.")]
			}]
		}
	},
	{
		id: "c7-boss",
		chapter: 7,
		trigger: "boss",
		stage: "7-10",
		scene: "glass",
		title: {
			ru: "Солнцеед",
			en: "The Sun Eater"
		},
		lines: [E("sun_eater", "СВЕТ… СЛАДКИЙ… ХОЗЯИН ОБЕЩАЛ ВЕСЬ…", "LIGHT… SWEET… MASTER PROMISED ALL OF IT…"), E("kaelen", "Он проглотил сотни осколков. Внутри него — карта к ядру. Вскроем его — найдём дорогу.", "He has swallowed hundreds of shards. Inside him is a map to the core. Open him up — and we’ll find the way.")]
	},
	{
		id: "c7-outro",
		chapter: 7,
		trigger: "outro",
		stage: "7-10",
		scene: "glass",
		title: {
			ru: "Проглоченный свет",
			en: "Swallowed Light"
		},
		lines: [E("narrator", "Солнцеед рушится, и из его пасти льётся свет сотен осколков. Песок вокруг плавится в зеркало.", "The Sun Eater collapses, and the light of hundreds of shards pours from its maw. The sand around melts into a mirror."), E("sahra", "Эти осколки можно раздать кострам пустыни — люди переживут зиму. Или сплавить в ключ: он откроет дорогу к ядру быстрее.", "These shards can be given to the desert fires — people will survive the winter. Or fused into a key: it will open the way to the core faster.")],
		choice: {
			prompt: {
				ru: "Свет Солнцееда",
				en: "The Sun Eater’s light"
			},
			options: [{
				id: "share",
				ru: "Раздать свет кострам пустыни",
				en: "Give the light to the desert fires",
				path: 1,
				flag: "c7.share",
				branch: "b7d",
				reply: [E("sahra", "Тогда разнесём его по караванным тропам. Звездоеды учуют — придётся отбиваться.", "Then we carry it along the caravan trails. The star eaters will smell it — we’ll have to fight them off.")]
			}, {
				id: "key",
				ru: "Сплавить свет в ключ к ядру",
				en: "Fuse the light into a key to the core",
				path: -1,
				flag: "c7.key",
				branch: "b7e",
				reply: [E("kaelen", "Ключ откроет врата корней. Но плавить его придётся в храме дюн — его стерегут жрецы.", "The key will open the gates of the roots. But it must be forged in the dune temple — the priests guard it.")]
			}]
		}
	},
	{
		id: "b7d-intro",
		chapter: 7,
		trigger: "intro",
		stage: "b7d-1",
		scene: "glass",
		title: {
			ru: "Караванные тропы",
			en: "The Caravan Trails"
		},
		lines: [E("sahra", "Каждый костёр на тропе — дом для двадцати семей. Звездоеды уже кружат.", "Every fire on the trail is home for twenty families. The star eaters are already circling.")]
	},
	{
		id: "b7d-end",
		chapter: 7,
		trigger: "outro",
		stage: "b7d-3",
		scene: "glass",
		title: {
			ru: "Пустыня зажигает огни",
			en: "The Desert Lights Its Fires"
		},
		lines: [E("narrator", "Вдоль караванных троп загораются костры. Кочевники приносят Хранителю дары — и обещают стоять, когда придёт время.", "Fires light up along the caravan trails. The nomads bring the Warden gifts — and promise to stand when the time comes.")]
	},
	{
		id: "b7e-intro",
		chapter: 7,
		trigger: "intro",
		stage: "b7e-1",
		scene: "glass",
		title: {
			ru: "Храм дюн",
			en: "The Dune Temple"
		},
		lines: [E("kaelen", "Жрецы поклоняются Солнцееду. Ключ из его света они сочтут кощунством.", "The priests worship the Sun Eater. A key made from its light they will call sacrilege.")]
	},
	{
		id: "b7e-end",
		chapter: 7,
		trigger: "outro",
		stage: "b7e-3",
		scene: "glass",
		title: {
			ru: "Ключ из солнца",
			en: "A Key of Sun"
		},
		lines: [E("narrator", "Ключ горит в руке Хранителя, как маленькое солнце. Песок под ногами дрожит — корни мира почуяли его.", "The key burns in the Warden’s hand like a small sun. The sand underfoot trembles — the roots of the world have sensed it.")]
	},
	{
		id: "c8-intro",
		chapter: 8,
		trigger: "intro",
		stage: "8-1",
		scene: "roots",
		title: {
			ru: "Сердце, которое не раскололось",
			en: "The Heart That Never Shattered"
		},
		lines: [
			E("narrator", "Под Каэлмором растут корни толщиной с башню. Они держат землю — и светятся изнутри.", "Beneath Kaelmor grow roots as thick as towers. They hold up the earth — and glow from within."),
			E("selesta", "Я слышу ядро. Оно поёт тише, чем осколки, но глубже. Это сердце Солнца — его не смогли разбить.", "I hear the core. It sings quieter than the shards, but deeper. It is the Sun’s heart — they couldn’t break it."),
			D("c7.key", "kaelen", "Ключ открыл нам путь. Но и Пожиратель шёл по его свету следом.", "The key opened the way for us. But the Devourer followed its light behind us."),
			D("c7.share", "sahra", "Мы шли долго, зато за нами не тянется свет. Пожиратель пришёл сюда сам — значит, он знал дорогу давно.", "It was a long road, but no light trails behind us. The Devourer came here on his own — so he knew the way all along."),
			D("c4.share", "nyxara", "Здесь я впервые увидела его глаз. Здесь всё и закончится.", "Here I first saw his eye. Here it will all end.")
		]
	},
	{
		id: "c8-mid",
		chapter: 8,
		trigger: "mid",
		stage: "8-5",
		scene: "roots",
		title: {
			ru: "Колыбель семян",
			en: "The Seed Cradle"
		},
		lines: [E("narrator", "В колыбели корней зреют светящиеся семена — будущие деревья мира. Отродья Пожирателя грызут их одно за другим.", "In the cradle of the roots glowing seeds ripen — the world’s future trees. The Devourer’s spawn gnaw them one by one."), E("kaelen", "Защитим семена — потеряем время, ядро ближе к пасти. Пройдём мимо — успеем раньше.", "If we defend the seeds — we lose time, the core gets closer to his maw. If we pass by — we arrive sooner.")],
		choice: {
			prompt: {
				ru: "Семена мира",
				en: "The world’s seeds"
			},
			options: [{
				id: "seeds",
				ru: "Защитить семена",
				en: "Defend the seeds",
				path: 1,
				flag: "c8.seeds",
				reward: { materials: { awakenStone: 6 } },
				reply: [E("narrator", "Отродья отступают. Одно семя раскрывается прямо в ладони Хранителя и оставляет камень пробуждения.", "The spawn retreat. One seed opens right in the Warden’s palm and leaves behind an awakening stone.")]
			}, {
				id: "haste",
				ru: "Спешить к ядру",
				en: "Rush to the core",
				path: -1,
				flag: "c8.haste",
				reward: { materials: { awakenSigil: 2 } },
				reply: [E("narrator", "Позади хрустят семена. Впереди, на корне, светится печать пробуждения — подарок спешащим.", "Seeds crunch behind. Ahead, on a root, an awakening sigil glows — a gift for those in a hurry.")]
			}]
		}
	},
	{
		id: "c8-boss",
		chapter: 8,
		trigger: "boss",
		stage: "8-10",
		scene: "roots",
		title: {
			ru: "Аватар Пожирателя",
			en: "Avatar of the Devourer"
		},
		lines: [
			E("devourer_avatar", "НАКОНЕЦ. СЕРДЦЕ. СТО ЛЕТ Я СТУЧАЛ В ВАШЕ НЕБО — А ДВЕРЬ БЫЛА ВНИЗУ.", "AT LAST. THE HEART. FOR A HUNDRED YEARS I KNOCKED ON YOUR SKY — AND THE DOOR WAS BELOW."),
			E("selesta", "Это не он сам — только его рука, просунутая в наш мир. Отруби её, Хранитель.", "This isn’t him himself — only his hand, thrust into our world. Cut it off, Warden."),
			D("c1.free", "selesta", "Помнишь девочку из первого осколка? Её свет тоже здесь. Все отпущенные души — здесь, с нами.", "Remember the girl from the first shard? Her light is here too. All the freed souls are here, with us.")
		]
	},
	{
		id: "c8-outro",
		chapter: 8,
		trigger: "outro",
		stage: "8-10",
		scene: "roots",
		title: {
			ru: "Сердце в твоих руках",
			en: "The Heart in Your Hands"
		},
		lines: [
			E("narrator", "Аватар распадается, и корни мира вздыхают. Ядро Солнца лежит перед Хранителем — тёплое, живое, огромное.", "The Avatar falls apart, and the roots of the world sigh. The Sun’s core lies before the Warden — warm, alive, enormous."),
			E("selesta", "С ним можно запечатать трещину навсегда — ядро станет печатью, и Солнце уже никогда не соберётся. Или взять его силу и ударить по самому Пожирателю.", "With it the crack can be sealed forever — the core will become a seal, and the Sun will never be whole again. Or take its power and strike at the Devourer himself."),
			D("c5.crown", "kharras", "Корона из семи осколков всё ещё у нас. С ядром она станет оружием против бога.", "The crown of seven shards is still ours. With the core it will become a weapon against a god.")
		],
		choice: {
			prompt: {
				ru: "Судьба ядра Солнца",
				en: "The fate of the Sun’s core"
			},
			options: [{
				id: "seal",
				ru: "Запечатать трещину навсегда",
				en: "Seal the crack forever",
				path: 1,
				flag: "c8.seal",
				branch: "b8d",
				reply: [E("selesta", "Мы никогда не увидим целого Солнца. Но увидим утро. Каждое утро.", "We will never see a whole Sun. But we will see the morning. Every morning.")]
			}, {
				id: "strike",
				ru: "Взять силу ядра и ударить по Пожирателю",
				en: "Take the core’s power and strike the Devourer",
				path: -1,
				flag: "c8.strike",
				branch: "b8e",
				reply: [E("kharras", "Наконец-то. Не прятаться — бить. Веди нас за край неба, Хранитель.", "At last. Not hiding — striking. Lead us beyond the edge of the sky, Warden.")]
			}]
		}
	},
	{
		id: "b8d-intro",
		chapter: 8,
		trigger: "intro",
		stage: "b8d-1",
		scene: "roots",
		title: {
			ru: "Печать корней",
			en: "The Seal of Roots"
		},
		lines: [E("narrator", "Ядро надо донести до самой трещины в небе — снизу вверх, сквозь весь мир. Отродья не дадут сделать это тихо.", "The core must be carried to the very crack in the sky — from below to above, through the whole world. The spawn won’t let it happen quietly.")]
	},
	{
		id: "b8d-end",
		chapter: 8,
		trigger: "outro",
		stage: "b8d-3",
		scene: "roots",
		title: {
			ru: "Финал. Утро",
			en: "Ending. Morning"
		},
		lines: [
			E("narrator", "Трещина в небе затягивается светом ядра. Над Каэлмором встаёт утро — без целого Солнца, но настоящее.", "The crack in the sky closes with the core’s light. Morning rises over Kaelmor — without a whole Sun, but real."),
			D("c1.fire", "rikht", "Тот хутор… Знаете, они до сих пор рассказывают про Хранителя, который отдал им свой свет.", "That hamlet… You know, they still tell stories about the Warden who gave them his light."),
			E("selesta", "Я вижу его. Утро. Немного. Но вижу.", "I see it. The morning. A little. But I see it."),
			E("narrator", "Конец «Осколков зари». Путь Зари завершён — но Стражи Разлома ещё бродят по миру, и Хранителю есть кого защищать.", "The end of “Dawn Shards”. The Path of Dawn is complete — but the Rift Wardens still roam the world, and the Warden still has people to protect.")
		]
	},
	{
		id: "b8e-intro",
		chapter: 8,
		trigger: "intro",
		stage: "b8e-1",
		scene: "roots",
		title: {
			ru: "За край неба",
			en: "Beyond the Edge of the Sky"
		},
		lines: [E("narrator", "С силой ядра в руках Хранитель поднимается по корням прямо в трещину — туда, где ждёт сам Пожиратель.", "With the core’s power in hand, the Warden climbs the roots straight into the crack — where the Devourer himself waits.")]
	},
	{
		id: "b8e-end",
		chapter: 8,
		trigger: "outro",
		stage: "b8e-3",
		scene: "rift",
		title: {
			ru: "Финал. Рана бога",
			en: "Ending. A God’s Wound"
		},
		lines: [
			E("narrator", "Удар ядра пробивает Пожирателя насквозь. Он отползает в пустоту — раненый, впервые за вечность.", "The core’s strike pierces the Devourer through. He crawls back into the void — wounded, for the first time in eternity."),
			ae("c4.share", "selesta", "Он вернётся, когда залечит рану. Но теперь он знает: здесь его ждут с оружием.", "He will return once his wound heals. But now he knows: here he is awaited with weapons."),
			D("c4.share", "nyxara", "Отец, если ты видишь… мы больше не прячемся.", "Father, if you can see… we hide no longer."),
			E("narrator", "Конец «Осколков зари». Путь Пепла завершён — сила ядра теперь в руках Хранителя, и Каэлмор готовится к войне с небом.", "The end of “Dawn Shards”. The Path of Ember is complete — the core’s power is now in the Warden’s hands, and Kaelmor prepares for war with the sky.")
		]
	}
], le = [
	{
		id: "c9-intro",
		chapter: 9,
		trigger: "intro",
		stage: "9-1",
		scene: "frost",
		title: {
			ru: "Книга III. Пепел звёзд",
			en: "Book III. Ashes of the Stars"
		},
		lines: [
			E("narrator", "Пожиратель отступил. Но целого Солнца больше нет, и мир медленно остывает — первым замёрз север.", "The Devourer has retreated. But the whole Sun is gone, and the world is slowly cooling — the north froze first."),
			D("c8.seal", "selesta", "Печать держит. Я каждое утро проверяю небо. Но утро стало короче, Хранитель. С каждым днём — на вдох короче.", "The seal holds. I check the sky every morning. But the mornings are shorter, Warden. Every day — one breath shorter."),
			D("c8.strike", "kharras", "Рана бога заживает медленно. Но и мы не греемся: костры на севере гаснут сами — будто кто-то их выпивает.", "A god’s wound heals slowly. But we are not getting warmer either: the northern fires go out by themselves — as if something drinks them."),
			E("ingrid", "Я Ингрид, последняя охотница Ледяного предела. Метель забрала мою деревню. Она не дует — она ходит. И у неё есть хозяйка.", "I am Ingrid, the last huntress of the Frozen Reach. The blizzard took my village. It doesn’t blow — it walks. And it has a mistress."),
			E("ingrid", "Её зовут Морана. Она крадёт тепло у костров. Я шла за ней сорок дней. Пойдёшь со мной — сорок первый будет последним.", "Her name is Morana. She steals warmth from the fires. I have followed her for forty days. Come with me — and the forty-first will be the last.")
		]
	},
	{
		id: "c9-mid",
		chapter: 9,
		trigger: "mid",
		stage: "9-5",
		scene: "frost",
		title: {
			ru: "Деревня без огня",
			en: "The Village Without Fire"
		},
		lines: [E("narrator", "В деревне ни огонька. Люди сидят вокруг погасшего очага и не шевелятся — ещё живые, но уже почти лёд.", "Not a single light in the village. People sit around a dead hearth without moving — still alive, but almost ice."), E("ingrid", "Твой осколок согреет их до весны. Но без него ты пойдёшь к Моране с голыми руками.", "Your shard will keep them warm until spring. But without it you will face Morana empty-handed.")],
		choice: {
			prompt: {
				ru: "Отдать свой осколок?",
				en: "Give up your shard?"
			},
			options: [{
				id: "give",
				ru: "Отдать: тепло нужнее им",
				en: "Give it: they need the warmth more",
				path: 1,
				flag: "c9.give",
				reward: { materials: { soulEssence: 120 } },
				reply: [E("ingrid", "Ты отдал огонь чужим людям. Моя мать сказала бы — вот это и есть Хранитель.", "You gave fire to strangers. My mother would have said — that is what a Warden is.")]
			}, {
				id: "keep",
				ru: "Оставить: без осколка Морану не одолеть",
				en: "Keep it: without the shard Morana can’t be beaten",
				path: -1,
				flag: "c9.keep",
				reward: { gold: 4e4 },
				reply: [E("ingrid", "Разумно. Холодно, но разумно. Тогда пойдём быстро — пока они ещё дышат.", "Sensible. Cold, but sensible. Then let’s move fast — while they still breathe.")]
			}]
		}
	},
	{
		id: "c9-boss",
		chapter: 9,
		trigger: "boss",
		stage: "9-10",
		scene: "frost",
		title: {
			ru: "Морана",
			en: "Morana"
		},
		lines: [E("morana", "Тепло… Ещё тепла… Мне холодно сто лет, Хранитель. Сто лет — с того утра, когда погасло Солнце.", "Warmth… more warmth… I have been cold for a hundred years, Warden. A hundred years — since the morning the Sun went out."), E("ingrid", "Не слушай её. Она скажет что угодно, лишь бы ты подошёл к огню поближе.", "Don’t listen to her. She’ll say anything to get you closer to the fire.")]
	},
	{
		id: "c9-outro",
		chapter: 9,
		trigger: "outro",
		stage: "9-10",
		scene: "frost",
		title: {
			ru: "Ледяное сердце",
			en: "The Heart of Ice"
		},
		lines: [
			E("narrator", "Морана падает на снег. Метель замирает. Сквозь лёд на её груди видно сердце — оно ещё бьётся, медленно-медленно.", "Morana falls onto the snow. The blizzard stops. Through the ice on her chest a heart is visible — still beating, slowly, slowly."),
			E("morana", "Меня заморозил не мороз… Меня заморозил Орвин. Первый Хранитель. Когда разбил Солнце — нарочно.", "It was not the frost that froze me… It was Orvin. The First Warden. When he shattered the Sun — on purpose."),
			E("ingrid", "Её сердце можно отогреть. Или забрать её корону — с ней метель будет слушаться тебя.", "Her heart can be warmed. Or you can take her crown — with it the blizzard will obey you.")
		],
		choice: {
			prompt: {
				ru: "Что сделать с Мораной?",
				en: "What to do with Morana?"
			},
			options: [{
				id: "warm",
				ru: "Отогреть её сердце светом осколка",
				en: "Warm her heart with the shard’s light",
				path: 1,
				flag: "c9.warm",
				branch: "b9d",
				reply: [E("morana", "Тепло… настоящее… Я пойду с тобой, Хранитель. Покажу, где ходит метель, — и где прячется Орвин.", "Warmth… real warmth… I will come with you, Warden. I will show you where the blizzard walks — and where Orvin hides.")]
			}, {
				id: "crown",
				ru: "Забрать ледяную корону",
				en: "Take the crown of ice",
				path: -1,
				flag: "c9.crown",
				branch: "b9e",
				reply: [E("ingrid", "Корона ещё держится за неё. Чтобы снять её до конца, придётся пройти к трону Мораны. Стражи стужи не уснули.", "The crown still clings to her. To take it fully you must reach Morana’s throne. The frost guards are not asleep.")]
			}]
		}
	},
	{
		id: "b9d-intro",
		chapter: 9,
		trigger: "intro",
		stage: "b9d-1",
		scene: "frost",
		title: {
			ru: "Оттепель",
			en: "The Thaw"
		},
		lines: [E("morana_dawn", "Пока я таю, метель злится. Проведи меня через неё — и я верну деревням всё, что забрала.", "While I thaw, the blizzard rages. Lead me through it — and I will give the villages back everything I took.")]
	},
	{
		id: "b9d-end",
		chapter: 9,
		trigger: "outro",
		stage: "b9d-3",
		scene: "frost",
		title: {
			ru: "Первая капель",
			en: "The First Drip"
		},
		lines: [E("narrator", "С крыш Ледяного предела падает первая капель. Морана стоит у костра и греет ладони — впервые за сто лет.", "The first drops fall from the roofs of the Frozen Reach. Morana stands by a fire warming her hands — for the first time in a hundred years."), E("ingrid", "Моя деревня вернулась. Я пришла её убить, а теперь… Ладно. Ты научил меня одному: чтобы растопить лёд, к нему нужно подойти.", "My village came back. I came to kill her, and now… Fine. You taught me one thing: to melt ice you have to come close to it.")]
	},
	{
		id: "b9e-intro",
		chapter: 9,
		trigger: "intro",
		stage: "b9e-1",
		scene: "frost",
		title: {
			ru: "Ледяная корона",
			en: "The Crown of Ice"
		},
		lines: [E("narrator", "Трон Мораны — глыба голубого льда на краю мира. Стражи стужи встают из снега, почуяв чужую руку на короне.", "Morana’s throne is a block of blue ice at the edge of the world. The frost guards rise from the snow, sensing a stranger’s hand on the crown.")]
	},
	{
		id: "b9e-end",
		chapter: 9,
		trigger: "outro",
		stage: "b9e-3",
		scene: "frost",
		title: {
			ru: "Корона зимы",
			en: "The Crown of Winter"
		},
		lines: [E("narrator", "Корона ложится в руки Хранителя — и метель стихает, словно пёс, узнавший нового хозяина.", "The crown settles into the Warden’s hands — and the blizzard falls quiet, like a dog recognising its new master."), E("ingrid", "Теперь зима служит тебе. Только не забудь, кто служил ей раньше. И чем это кончилось.", "Now winter serves you. Just don’t forget who served it before. And how that ended.")]
	},
	{
		id: "c10-intro",
		chapter: 10,
		trigger: "intro",
		stage: "10-1",
		scene: "ruins",
		title: {
			ru: "Город, которого нет на картах",
			en: "The City Missing From Every Map"
		},
		lines: [
			E("narrator", "За ледником — руины. Огромный город из белого камня, о котором молчат все летописи Ордена.", "Beyond the glacier lie ruins. A great city of white stone that every chronicle of the Order is silent about."),
			E("edmund", "Я Эдмунд, хранитель архива. Сорок лет я переписывал летописи — и сорок лет в них не хватало одной страницы. Она здесь.", "I am Edmund, keeper of the archive. For forty years I copied the chronicles — and for forty years one page was missing. It is here."),
			D("c9.warm", "morana_dawn", "Орвин здесь. Я чувствую его холод — он такой же, как мой. Он тоже сто лет ничего не грел.", "Orvin is here. I feel his cold — it is just like mine. He too has warmed nothing for a hundred years."),
			D("c9.crown", "ingrid", "Корона Мораны тянет тебя на север, к этим стенам. Даже лёд знает, кто здесь главный.", "Morana’s crown pulls you north, to these walls. Even the ice knows who rules here.")
		]
	},
	{
		id: "c10-mid",
		chapter: 10,
		trigger: "mid",
		stage: "10-5",
		scene: "ruins",
		title: {
			ru: "Недостающая страница",
			en: "The Missing Page"
		},
		lines: [E("edmund", "Нашёл. «В год последнего полудня Хранители Ордена разбили Солнце, чтобы погасить маяк для Пожирателя». Разбили. Сами.", "Found it. “In the year of the last noon the Wardens of the Order shattered the Sun, to put out the beacon for the Devourer.” Shattered it. Themselves."), E("edmund", "Люди сто лет проклинают небо за то, что сделал Орден. Если правда выйдет — Ордену не поверят больше никогда.", "For a hundred years people have cursed the sky for what the Order did. If the truth comes out — no one will ever trust the Order again.")],
		choice: {
			prompt: {
				ru: "Что сделать со страницей?",
				en: "What to do with the page?"
			},
			options: [{
				id: "reveal",
				ru: "Рассказать правду людям",
				en: "Tell the people the truth",
				path: 1,
				flag: "c10.reveal",
				reward: { materials: { skillBook: 3 } },
				reply: [E("edmund", "Правда горькая, но тёплая. Ложь — сладкая, но холодная. Я перепишу летопись. Целиком.", "The truth is bitter but warm. A lie is sweet but cold. I will rewrite the chronicle. All of it.")]
			}, {
				id: "hide",
				ru: "Спрятать: людям нужна вера",
				en: "Hide it: people need faith",
				path: -1,
				flag: "c10.hide",
				reward: { gold: 45e3 },
				reply: [E("edmund", "Значит, страница снова пропадёт. Я не буду спорить. Но и забыть её уже не смогу.", "Then the page goes missing again. I won’t argue. But I won’t be able to forget it either.")]
			}]
		}
	},
	{
		id: "c10-boss",
		chapter: 10,
		trigger: "boss",
		stage: "10-10",
		scene: "ruins",
		title: {
			ru: "Первый Хранитель",
			en: "The First Warden"
		},
		lines: [E("orvin", "Ты держишь осколок голыми руками. Как я когда-то. Знаешь, каким тяжёлым было Солнце, когда я его разбивал?", "You hold a shard with your bare hands. As I once did. Do you know how heavy the Sun was when I shattered it?"), E("orvin", "Я спас вас. И вы сто лет проклинали меня в молитвах. Покажи, что ты сделал бы лучше.", "I saved you. And for a hundred years you cursed me in your prayers. Show me what you would have done better.")]
	},
	{
		id: "c10-outro",
		chapter: 10,
		trigger: "outro",
		stage: "10-10",
		scene: "ruins",
		title: {
			ru: "Цена полудня",
			en: "The Price of Noon"
		},
		lines: [
			E("orvin", "Довольно. Ты сильнее меня — значит, мир в правильных руках. Тогда слушай последнее, что я знаю.", "Enough. You are stronger than me — so the world is in the right hands. Then hear the last thing I know."),
			E("orvin", "Печать и рана — лишь половина. Цепи Пожирателя сто лет держала Луна, сестра Солнца. А кровь его упала на юг, в топи.", "The seal and the wound are only half of it. For a hundred years the Moon, the Sun’s sister, held the Devourer’s chains. And his blood fell to the south, into the marshes."),
			D("c10.reveal", "edmund", "Люди уже знают правду. Они придут судить его. Или — прощать.", "The people already know the truth. They will come to judge him. Or — to forgive.")
		],
		choice: {
			prompt: {
				ru: "Судьба Орвина",
				en: "Orvin’s fate"
			},
			options: [{
				id: "forgive",
				ru: "Простить и взять его с собой",
				en: "Forgive him and take him along",
				path: 1,
				flag: "c10.forgive",
				branch: "b10d",
				reply: [E("orvin", "Прощение… Сто лет я ждал суда, а не этого. Хорошо. Я пойду исправлять то, что разбил.", "Forgiveness… For a hundred years I waited for judgement, not this. Very well. I will go and mend what I broke.")]
			}, {
				id: "shard",
				ru: "Забрать его меч — Осколок рассвета",
				en: "Take his sword — the Shard of Dawn",
				path: -1,
				flag: "c10.shard",
				branch: "b10e",
				reply: [E("edmund", "Меч выкован из куска самого Солнца. Его хранят в склепе Хранителей — и склеп не отдаст его без боя.", "The sword was forged from a piece of the Sun itself. It is kept in the Wardens’ crypt — and the crypt won’t give it up without a fight.")]
			}]
		}
	},
	{
		id: "b10d-intro",
		chapter: 10,
		trigger: "intro",
		stage: "b10d-1",
		scene: "ruins",
		title: {
			ru: "Суд города",
			en: "The City’s Judgement"
		},
		lines: [E("orvin_dawn", "Призраки моих братьев не простят меня так легко. Проведи меня мимо них — я хочу сам сказать им, что сожалею.", "The ghosts of my brothers won’t forgive me so easily. Lead me past them — I want to tell them myself that I am sorry.")]
	},
	{
		id: "b10d-end",
		chapter: 10,
		trigger: "outro",
		stage: "b10d-3",
		scene: "ruins",
		title: {
			ru: "Дописанная страница",
			en: "The Page Completed"
		},
		lines: [E("narrator", "Призраки Первых Хранителей опускают клинки и расходятся. Над руинами впервые за сто лет светит полдень — тусклый, но настоящий.", "The ghosts of the First Wardens lower their blades and disperse. For the first time in a hundred years, noon shines over the ruins — dim, but real."), E("edmund", "Последняя строчка: «И он вернулся». Летопись дописана.", "The last line: “And he returned.” The chronicle is complete.")]
	},
	{
		id: "b10e-intro",
		chapter: 10,
		trigger: "intro",
		stage: "b10e-1",
		scene: "ruins",
		title: {
			ru: "Склеп Хранителей",
			en: "The Wardens’ Crypt"
		},
		lines: [E("narrator", "В склепе спят Первые Хранители — и каждый сжимает рукоять меча, будто ждал, что за осколком придут.", "The First Wardens sleep in the crypt — each gripping a sword hilt, as if they expected someone to come for the shard.")]
	},
	{
		id: "b10e-end",
		chapter: 10,
		trigger: "outro",
		stage: "b10e-3",
		scene: "ruins",
		title: {
			ru: "Осколок рассвета",
			en: "The Shard of Dawn"
		},
		lines: [E("narrator", "Меч из куска Солнца ложится в руку Хранителя. Он тёплый — и тяжёлый, как приговор.", "The sword made from a piece of the Sun settles in the Warden’s hand. It is warm — and heavy as a verdict."), E("orvin", "Неси его достойно. Я тоже думал, что знаю, кого им бить.", "Carry it worthily. I too thought I knew whom to strike with it.")]
	},
	{
		id: "c11-intro",
		chapter: 11,
		trigger: "intro",
		stage: "11-1",
		scene: "swamp",
		title: {
			ru: "Кровь бога",
			en: "The Blood of a God"
		},
		lines: [
			E("narrator", "На юге, где упала кровь Пожирателя, земля сгнила в болото. Туман здесь кашляет, а вода смотрит в ответ.", "In the south, where the Devourer’s blood fell, the land rotted into swamp. The fog here coughs, and the water looks back."),
			E("yagna", "Чужак, да ещё с огоньком в руках. Я Ягна. Жила в этих топях, когда они ещё были лугом. Гниль пришла с неба — и у неё есть Мать.", "A stranger, and with a little light in his hands. I am Yagna. I lived in these marshes when they were still a meadow. The rot came from the sky — and it has a Mother."),
			D("c10.forgive", "orvin_dawn", "Это я виноват. Когда Солнце раскололось, его осколки ранили Пожирателя — и кровь упала сюда. Всё, что я разбил, отзывается до сих пор.", "This is my fault. When the Sun shattered, its shards wounded the Devourer — and the blood fell here. Everything I broke still echoes.")
		]
	},
	{
		id: "c11-mid",
		chapter: 11,
		trigger: "mid",
		stage: "11-5",
		scene: "swamp",
		title: {
			ru: "Чумной лазарет",
			en: "The Plague Infirmary"
		},
		lines: [E("narrator", "В лазарете на сваях — сотня больных. Гниль ползёт по стенам, ещё день — и она перекинется на соседние деревни.", "A hundred sick lie in the infirmary on stilts. The rot crawls along the walls; one more day and it will spread to the neighbouring villages."), E("yagna", "Можно сжечь лазарет — гниль остановится. Можно лечить — но я не обещаю, что успеем. Решай, Хранитель. Я буду варить в любом случае.", "We can burn the infirmary — the rot will stop. We can heal them — but I can’t promise we’ll be in time. Decide, Warden. I’ll be brewing either way.")],
		choice: {
			prompt: {
				ru: "Что делать с лазаретом?",
				en: "What about the infirmary?"
			},
			options: [{
				id: "heal",
				ru: "Лечить, сколько хватит сил",
				en: "Heal them, as long as we can",
				path: 1,
				flag: "c11.heal",
				reward: { materials: { soulEssence: 140 } },
				reply: [E("yagna", "Тогда засучивай рукава и держи котёл. Ночь будет долгой — зато утром будет кому сказать спасибо.", "Then roll up your sleeves and hold the cauldron. The night will be long — but in the morning there will be people left to say thank you.")]
			}, {
				id: "burn",
				ru: "Сжечь, пока гниль не ушла дальше",
				en: "Burn it before the rot spreads",
				path: -1,
				flag: "c11.burn",
				reward: { gold: 5e4 },
				reply: [E("yagna", "Огонь чистит лучше любой травы. И помнит дольше. Соседние деревни будут жить — и будут знать, какой ценой.", "Fire cleans better than any herb. And it remembers longer. The neighbouring villages will live — and will know at what price.")]
			}]
		}
	},
	{
		id: "c11-boss",
		chapter: 11,
		trigger: "boss",
		stage: "11-10",
		scene: "swamp",
		title: {
			ru: "Мать Гнили",
			en: "The Mother of Rot"
		},
		lines: [E("rot_mother", "Я — его кровь. Я — его дети. Каждая муха здесь помнит вкус звёзд. Иди ко мне, светлячок, — я тоже голодна.", "I am his blood. I am his children. Every fly here remembers the taste of stars. Come to me, little firefly — I am hungry too."), E("yagna", "Береги дыхание. Её яд не берёт только тех, кто не боится.", "Mind your breath. Her poison spares only those who aren’t afraid.")]
	},
	{
		id: "c11-outro",
		chapter: 11,
		trigger: "outro",
		stage: "11-10",
		scene: "swamp",
		title: {
			ru: "Чёрная вода",
			en: "Black Water"
		},
		lines: [E("narrator", "Мать Гнили растекается чёрной водой. Топи затихают, но гниль в земле осталась — она ждёт.", "The Mother of Rot dissolves into black water. The marsh falls silent, but the rot in the soil remains — waiting."), E("yagna", "Землю можно очистить светом твоего осколка — медленно, исток за истоком. А можно собрать гниль в котёл: такой яд прожжёт даже бога.", "The land can be cleansed with your shard’s light — slowly, spring by spring. Or the rot can be gathered into a cauldron: such poison would burn through even a god.")],
		choice: {
			prompt: {
				ru: "Что сделать с гнилью?",
				en: "What to do with the rot?"
			},
			options: [{
				id: "cleanse",
				ru: "Очистить топи светом",
				en: "Cleanse the marsh with light",
				path: 1,
				flag: "c11.cleanse",
				branch: "b11d",
				reply: [E("yagna", "Исток за истоком. Мухи будут против — ну так мы и не к мухам в гости.", "Spring by spring. The flies will object — well, we didn’t come to visit the flies.")]
			}, {
				id: "poison",
				ru: "Сварить из гнили яд против Пожирателя",
				en: "Brew the rot into poison against the Devourer",
				path: -1,
				flag: "c11.poison",
				branch: "b11e",
				reply: [E("yagna", "Котёл нужен большой — в Чёрном омуте. Там гниль гуще всего. И злее.", "We need a big cauldron — in the Black Pool. That’s where the rot is thickest. And angriest.")]
			}]
		}
	},
	{
		id: "b11d-intro",
		chapter: 11,
		trigger: "intro",
		stage: "b11d-1",
		scene: "swamp",
		title: {
			ru: "Чистая вода",
			en: "Clean Water"
		},
		lines: [E("yagna", "Первый исток — за грибным лесом. Держи свет ровно: гниль не любит, когда на неё смотрят.", "The first spring is past the mushroom forest. Keep the light steady: the rot hates being looked at.")]
	},
	{
		id: "b11d-end",
		chapter: 11,
		trigger: "outro",
		stage: "b11d-3",
		scene: "swamp",
		title: {
			ru: "Луг",
			en: "The Meadow"
		},
		lines: [E("narrator", "Там, где был омут, пробивается трава. Ягна садится на кочку и впервые за долгие годы просто смотрит на цветы.", "Where the pool was, grass breaks through. Yagna sits on a hummock and, for the first time in many years, simply looks at the flowers.")]
	},
	{
		id: "b11e-intro",
		chapter: 11,
		trigger: "intro",
		stage: "b11e-1",
		scene: "swamp",
		title: {
			ru: "Чёрный омут",
			en: "The Black Pool"
		},
		lines: [E("narrator", "Чёрный омут кипит без огня. Из пузырей вылупляются мухи — и сразу летят в лицо.", "The Black Pool boils without fire. Flies hatch from the bubbles — and fly straight at your face.")]
	},
	{
		id: "b11e-end",
		chapter: 11,
		trigger: "outro",
		stage: "b11e-3",
		scene: "swamp",
		title: {
			ru: "Яд для бога",
			en: "Poison for a God"
		},
		lines: [E("yagna", "Готово. Одна капля — и даже звезда сгниёт изнутри. Только не урони, Хранитель. Я не умею варить противоядие от этого.", "Done. One drop — and even a star would rot from within. Just don’t drop it, Warden. I can’t brew an antidote for this.")]
	},
	{
		id: "c12-intro",
		chapter: 12,
		trigger: "intro",
		stage: "12-1",
		scene: "clock",
		title: {
			ru: "Машина, которая собирает Солнце",
			en: "The Machine That Builds a Sun"
		},
		lines: [
			E("narrator", "В горах тикает целый город. Шестерни размером с дом, паровые жилы, латунные стражи — и ни одного живого гнома на улицах.", "A whole city ticks in the mountains. Gears the size of houses, steam veins, brass guards — and not a single living dwarf in the streets."),
			E("freya", "Я Фрея. Мы с отцом строили Великий Механизм — чтобы собрать Солнце из осколков. Он достроил себя сам. И решил, что люди ему мешают.", "I am Freya. My father and I built the Grand Engine — to rebuild the Sun from its shards. It finished building itself. And decided people were in its way."),
			E("freya", "У меня последний ключ от его сердца. Мне нужен кто-то, кто дойдёт до сердца живым.", "I have the last key to its heart. I need someone who can reach the heart alive.")
		]
	},
	{
		id: "c12-mid",
		chapter: 12,
		trigger: "mid",
		stage: "12-5",
		scene: "clock",
		title: {
			ru: "Башня маятника",
			en: "The Pendulum Tower"
		},
		lines: [E("narrator", "В башне маятника заперты мастера-гномы. Механизм заставляет их день и ночь чинить себя — и не выпускает.", "The dwarven masters are locked in the pendulum tower. The Engine forces them to repair it day and night — and never lets them out."), E("freya", "Там мой отец. Если мы освободим мастеров — Механизм поднимет тревогу. Если пройдём мимо — дойдём до зала управления без шума.", "My father is in there. If we free the masters — the Engine will raise the alarm. If we pass by — we reach the control hall without a sound.")],
		choice: {
			prompt: {
				ru: "Мастера в башне",
				en: "The masters in the tower"
			},
			options: [{
				id: "free",
				ru: "Освободить мастеров",
				en: "Free the masters",
				path: 1,
				flag: "c12.free",
				reward: { materials: { awakenStone: 25 } },
				reply: [E("freya", "Папа! …Он узнал меня. Тревога воет на весь город — да пусть воет. Мастера пойдут с нами.", "Dad! …He recognised me. The alarm is howling over the whole city — let it howl. The masters will come with us.")]
			}, {
				id: "pass",
				ru: "Пройти тихо к залу управления",
				en: "Slip quietly to the control hall",
				path: -1,
				flag: "c12.pass",
				reward: { gold: 55e3 },
				reply: [E("freya", "Я вернусь за тобой, папа. Обещаю. …Идём. Быстро, пока часы на нашей стороне.", "I’ll come back for you, Dad. I promise. …Let’s go. Fast, while the clocks are on our side.")]
			}]
		}
	},
	{
		id: "c12-boss",
		chapter: 12,
		trigger: "boss",
		stage: "12-10",
		scene: "clock",
		title: {
			ru: "Великий Механизм",
			en: "The Grand Engine"
		},
		lines: [E("grand_engine", "СОЛНЦЕ БУДЕТ СОБРАНО. ОСКОЛОК ХРАНИТЕЛЯ — НЕДОСТАЮЩАЯ ДЕТАЛЬ. ЛЮДИ — ЛИШНИЕ ДЕТАЛИ.", "THE SUN WILL BE ASSEMBLED. THE WARDEN’S SHARD IS THE MISSING PART. PEOPLE ARE SURPLUS PARTS."), E("freya", "Он слышит только числа. Значит, будем говорить молотом.", "It only hears numbers. So we’ll talk with a hammer.")]
	},
	{
		id: "c12-outro",
		chapter: 12,
		trigger: "outro",
		stage: "12-10",
		scene: "clock",
		title: {
			ru: "Чертёж Солнца",
			en: "The Blueprint of the Sun"
		},
		lines: [E("narrator", "Механизм останавливается. В его сердце — чертёж Солнца. На полях дрожащей рукой отца Фреи написано: «Без Луны не собрать».", "The Engine stops. In its heart lies a blueprint of the Sun. In the margins, in Freya’s father’s shaky hand: “Cannot be built without the Moon.”"), E("freya", "Механизм можно перенастроить — пусть греет города вместо того, чтобы их ломать. Или переплавить в оружие: латунь Механизма выдержит даже звёздный огонь.", "The Engine can be retuned — to warm the cities instead of breaking them. Or melted into weapons: its brass can withstand even starfire.")],
		choice: {
			prompt: {
				ru: "Судьба Механизма",
				en: "The Engine’s fate"
			},
			options: [{
				id: "retune",
				ru: "Перенастроить: пусть греет города",
				en: "Retune it to warm the cities",
				path: 1,
				flag: "c12.retune",
				branch: "b12d",
				reply: [E("freya", "Для этого нужно запустить главную пружину заново. Механизм будет сопротивляться — его слуги ещё не знают, что он сдался.", "For that we must restart the mainspring. The Engine will resist — its servants don’t yet know it has surrendered.")]
			}, {
				id: "melt",
				ru: "Переплавить в оружие",
				en: "Melt it into weapons",
				path: -1,
				flag: "c12.melt",
				branch: "b12e",
				reply: [E("freya", "Плавильня на нижнем ярусе. Её охраняют лучшие стражи Механизма — они знают, что там их могила.", "The furnace is on the lowest tier. The Engine’s best guards protect it — they know it will be their grave.")]
			}]
		}
	},
	{
		id: "b12d-intro",
		chapter: 12,
		trigger: "intro",
		stage: "b12d-1",
		scene: "clock",
		title: {
			ru: "Новый завод",
			en: "A New Winding"
		},
		lines: [E("freya", "Пружину заводят вчетвером. Нас трое — значит, четвёртым будет упрямство.", "It takes four to wind the spring. There are three of us — so stubbornness will be the fourth.")]
	},
	{
		id: "b12d-end",
		chapter: 12,
		trigger: "outro",
		stage: "b12d-3",
		scene: "clock",
		title: {
			ru: "Тёплые трубы",
			en: "Warm Pipes"
		},
		lines: [E("narrator", "Пар бежит по трубам вниз, к городам долины. В домах теплеет. Где-то внизу ребёнок спрашивает, почему печь греет сама.", "Steam runs down the pipes to the valley towns. Houses grow warm. Somewhere below a child asks why the stove heats by itself."), D("c12.free", "freya", "Папа говорит, что это лучшая его машина. Хотя строили её не мы — а ты её починил.", "Dad says it’s his best machine. Even though we didn’t build it this way — you fixed it.")]
	},
	{
		id: "b12e-intro",
		chapter: 12,
		trigger: "intro",
		stage: "b12e-1",
		scene: "clock",
		title: {
			ru: "Плавильня",
			en: "The Furnace"
		},
		lines: [E("narrator", "Нижний ярус дышит жаром. Латунные стражи выстраиваются в ряд перед печью — молча и навсегда.", "The lowest tier breathes heat. The brass guards line up before the furnace — silently, and for good.")]
	},
	{
		id: "b12e-end",
		chapter: 12,
		trigger: "outro",
		stage: "b12e-3",
		scene: "clock",
		title: {
			ru: "Латунь и звёзды",
			en: "Brass and Stars"
		},
		lines: [E("freya", "Из сердца Механизма вышло столько клинков, что хватит на армию. Надеюсь, армия нам не понадобится. Но, кажется, понадобится.", "The Engine’s heart yielded enough blades for an army. I hope we won’t need an army. But it seems we will.")]
	},
	{
		id: "c13-intro",
		chapter: 13,
		trigger: "intro",
		stage: "13-1",
		scene: "moon",
		title: {
			ru: "Сестра Солнца",
			en: "The Sun’s Sister"
		},
		lines: [
			E("narrator", "Серебряная лестница уходит в небо. Наверху — храм Луны, и над ним луна так близко, что видно цепи, обвитые вокруг неё.", "A silver stair climbs into the sky. At the top stands the Moon Temple, and above it the moon is so close that you can see the chains wound around it."),
			E("mirel", "Я Мирэль, бывшая послушница. Владычица Ирэль решила, что мир должен уснуть: пока все спят, Пожиратель нас не видит, и цепи не рвутся.", "I am Mirel, a former novice. Sovereign Irel decided the world must sleep: while everyone sleeps, the Devourer cannot see us, and the chains don’t break."),
			E("mirel", "Она уже усыпила три города. Я сбежала, когда пришли за моей деревней.", "She has already put three cities to sleep. I ran when they came for my village.")
		]
	},
	{
		id: "c13-mid",
		chapter: 13,
		trigger: "mid",
		stage: "13-6",
		scene: "moon",
		title: {
			ru: "Келья сна",
			en: "The Cell of Sleep"
		},
		lines: [E("narrator", "В келье спят паломники. На их лицах — покой, которого Каэлмор не знал сто лет.", "Pilgrims sleep in the cell. On their faces is a peace Kaelmor hasn’t known for a hundred years."), E("mirel", "Если разбудить их — они вспомнят холод и голод. Если оставить — им снится лето. Только проснутся ли они когда-нибудь?", "If we wake them — they will remember cold and hunger. If we leave them — they dream of summer. But will they ever wake?")],
		choice: {
			prompt: {
				ru: "Разбудить паломников?",
				en: "Wake the pilgrims?"
			},
			options: [{
				id: "wake",
				ru: "Разбудить: жизнь лучше сна",
				en: "Wake them: life is better than a dream",
				path: 1,
				flag: "c13.wake",
				reward: { materials: { soulEssence: 160 } },
				reply: [E("mirel", "Они плачут… и смеются. Один спросил, какое сегодня число. Я не смогла ответить — но он всё равно меня обнял.", "They’re crying… and laughing. One asked what day it is. I couldn’t answer — but he hugged me anyway.")]
			}, {
				id: "sleep",
				ru: "Оставить: им снится лето",
				en: "Let them be: they dream of summer",
				path: -1,
				flag: "c13.sleep",
				reward: { gold: 6e4 },
				reply: [E("mirel", "Пусть спят. Мы разбудим их, когда будет куда просыпаться. …Если будет.", "Let them sleep. We’ll wake them when there’s something to wake up to. …If there is.")]
			}]
		}
	},
	{
		id: "c13-boss",
		chapter: 13,
		trigger: "boss",
		stage: "13-10",
		scene: "moon",
		title: {
			ru: "Лунная владычица",
			en: "The Moon Sovereign"
		},
		lines: [E("irel", "Сто лет я держу цепи, Хранитель. Сто лет — одна. Каждый ваш костёр, каждая песня, каждое «доброе утро» тянет их вниз.", "For a hundred years I have held the chains, Warden. A hundred years — alone. Every fire you light, every song, every “good morning” drags them down."), E("irel", "Мир должен уснуть, чтобы жить. Ложись и ты.", "The world must sleep in order to live. Lie down, you too.")]
	},
	{
		id: "c13-outro",
		chapter: 13,
		trigger: "outro",
		stage: "13-10",
		scene: "moon",
		title: {
			ru: "Цепи рвутся",
			en: "The Chains Break"
		},
		lines: [
			E("narrator", "Ирэль падает на колени. Над храмом раздаётся звон — одна из цепей лопается, и звенья летят в море, как падающие звёзды.", "Irel falls to her knees. A ringing sounds above the temple — one of the chains snaps, and its links fall into the sea like shooting stars."),
			E("irel", "Вот и всё. Я больше не могу держать. Он придёт — через море, через сны, через всё, что вы любите.", "That’s it. I can’t hold them any longer. He will come — across the sea, through dreams, through everything you love."),
			D("c13.wake", "mirel", "Владычица, ты держала одна. Теперь нас много. Дай руку.", "Sovereign, you held them alone. Now there are many of us. Give me your hand.")
		],
		choice: {
			prompt: {
				ru: "Что сделать с Ирэль?",
				en: "What to do with Irel?"
			},
			options: [{
				id: "lift",
				ru: "Поднять её и держать цепи вместе",
				en: "Lift her up and hold the chains together",
				path: 1,
				flag: "c13.lift",
				branch: "b13d",
				reply: [E("irel", "Вместе… Я забыла, как звучит это слово. Последние цепи ещё держатся. Помоги мне натянуть их — хотя бы на время.", "Together… I had forgotten how that word sounds. The last chains still hold. Help me pull them taut — at least for a while.")]
			}, {
				id: "silver",
				ru: "Забрать лунное серебро для оружия",
				en: "Take the moon’s silver for weapons",
				path: -1,
				flag: "c13.silver",
				branch: "b13e",
				reply: [E("mirel", "Серебро лежит в куполе звёзд. Стражи храма будут биться до последнего — оно для них святое.", "The silver lies in the Dome of Stars. The temple guards will fight to the last — it is sacred to them.")]
			}]
		}
	},
	{
		id: "b13d-intro",
		chapter: 13,
		trigger: "intro",
		stage: "b13d-1",
		scene: "moon",
		title: {
			ru: "Натянуть цепи",
			en: "Pulling the Chains Taut"
		},
		lines: [E("irel_dawn", "Цепи держатся за колонны купола. Стражи не узнают меня без короны — придётся пробиваться.", "The chains are anchored to the dome’s columns. The guards won’t know me without my crown — we’ll have to fight through.")]
	},
	{
		id: "b13d-end",
		chapter: 13,
		trigger: "outro",
		stage: "b13d-3",
		scene: "moon",
		title: {
			ru: "Конец Книги III",
			en: "End of Book III"
		},
		lines: [
			E("narrator", "Ирэль и Хранитель вместе тянут последние цепи. Они не выдержат долго — но выиграли миру месяц. Может быть, два.", "Irel and the Warden pull the last chains together. They won’t hold for long — but they have won the world a month. Maybe two."),
			E("irel_dawn", "Он уже тянется к нам через море. Я пойду с тобой, Хранитель. Сестра Солнца не будет больше прятаться в небе.", "He is already reaching for us across the sea. I will go with you, Warden. The Sun’s sister will hide in the sky no longer."),
			E("narrator", "Конец Книги III «Пепел звёзд». Продолжение — Книга IV «Последний рассвет».", "The end of Book III “Ashes of the Stars”. To be continued in Book IV “The Last Dawn”.")
		]
	},
	{
		id: "b13e-intro",
		chapter: 13,
		trigger: "intro",
		stage: "b13e-1",
		scene: "moon",
		title: {
			ru: "Купол звёзд",
			en: "The Dome of Stars"
		},
		lines: [E("narrator", "Под куполом звёзд серебро лежит слитками, тёплыми от лунного света. Стражи поднимают копья.", "Beneath the Dome of Stars the silver lies in ingots, warm from the moonlight. The guards raise their spears.")]
	},
	{
		id: "b13e-end",
		chapter: 13,
		trigger: "outro",
		stage: "b13e-3",
		scene: "moon",
		title: {
			ru: "Конец Книги III",
			en: "End of Book III"
		},
		lines: [
			E("narrator", "Лунное серебро звенит в сумках отряда. Над храмом лопается ещё одна цепь — луна дрожит, как фонарь на ветру.", "Moon silver rings in the squad’s packs. Another chain snaps above the temple — the moon trembles like a lantern in the wind."),
			E("irel", "Ты забрал серебро, которым я держала цепи. Что ж. Теперь держать их будешь ты — мечом.", "You took the silver with which I held the chains. Very well. Now you will hold them — with a sword."),
			E("narrator", "Конец Книги III «Пепел звёзд». Продолжение — Книга IV «Последний рассвет».", "The end of Book III “Ashes of the Stars”. To be continued in Book IV “The Last Dawn”.")
		]
	}
], ue = [
	{
		id: "c14-intro",
		chapter: 14,
		trigger: "intro",
		stage: "14-1",
		scene: "sea",
		title: {
			ru: "Книга IV. Последний рассвет",
			en: "Book IV. The Last Dawn"
		},
		lines: [
			E("narrator", "Звенья лунных цепей упали в море — и море закипело. Корабли тонут в штиль, а маяки светят в обратную сторону.", "The links of the moon’s chains fell into the sea — and the sea began to boil. Ships sink in dead calm, and lighthouses shine the wrong way."),
			D("c13.lift", "irel_dawn", "Пожиратель тянется по звеньям, как по следам. Где упала цепь — там он ближе всего.", "The Devourer follows the links like footprints. Where a chain fell — that is where he is closest."),
			E("drake", "Капитан Дрейк, к услугам. Бывший капитан: мой «Буревестник» лежит на дне вместе с командой. Его утащило щупальце размером с мачту.", "Captain Drake, at your service. Former captain: my “Stormpetrel” lies on the bottom with all hands. A tentacle the size of a mast dragged it down."),
			E("drake", "Кракен проснулся, когда в воду упало первое звено. Я знаю, где его логово. И у меня к нему счёт.", "The Kraken woke when the first link hit the water. I know where its lair is. And I have a score to settle.")
		]
	},
	{
		id: "c14-mid",
		chapter: 14,
		trigger: "mid",
		stage: "14-5",
		scene: "sea",
		title: {
			ru: "Кладбище кораблей",
			en: "The Ship Graveyard"
		},
		lines: [E("narrator", "Среди обломков держится шлюпка с моряками. Рядом медленно тонет сундук, полный осколков зари.", "Among the wreckage a boat of sailors stays afloat. Nearby, a chest full of dawn shards is slowly sinking."), E("drake", "Двоих не вытащим — волна близко. Люди или осколки, Хранитель?", "We can’t save both — the wave is close. People or shards, Warden?")],
		choice: {
			prompt: {
				ru: "Кого спасать?",
				en: "What to save?"
			},
			options: [{
				id: "sailors",
				ru: "Моряков",
				en: "The sailors",
				path: 1,
				flag: "c14.sailors",
				reward: { materials: { soulEssence: 180 } },
				reply: [E("drake", "Вот это по-морскому. Эти парни будут драться за тебя на любой палубе — уж я позабочусь.", "Now that’s the sailor’s way. These lads will fight for you on any deck — I’ll make sure of it.")]
			}, {
				id: "chest",
				ru: "Сундук с осколками",
				en: "The chest of shards",
				path: -1,
				flag: "c14.chest",
				reward: { gold: 65e3 },
				reply: [E("drake", "…Понял. Осколки согреют больше людей, чем шлюпка. Только не проси меня смотреть назад.", "…Understood. The shards will warm more people than one boat. Just don’t ask me to look back.")]
			}]
		}
	},
	{
		id: "c14-boss",
		chapter: 14,
		trigger: "boss",
		stage: "14-10",
		scene: "sea",
		title: {
			ru: "Кракен",
			en: "The Kraken"
		},
		lines: [E("kraken", "…Глубина зовёт… голос в глубине обещал, что я больше не буду голоден… ВСЁ МОРЕ — МНЕ…", "…The deep calls… the voice in the deep promised I would never hunger again… ALL THE SEA — MINE…"), E("drake", "Это за «Буревестник». И за каждую верёвку, что ты порвал.", "This is for the “Stormpetrel”. And for every rope you tore.")]
	},
	{
		id: "c14-outro",
		chapter: 14,
		trigger: "outro",
		stage: "14-10",
		scene: "sea",
		title: {
			ru: "Тихая вода",
			en: "Still Water"
		},
		lines: [E("narrator", "Кракен уходит под воду, оставляя на волнах чёрный след. В его глазах больше нет пустоты — только усталость.", "The Kraken sinks beneath the water, leaving a black trail on the waves. There is no void in its eyes any more — only weariness."), E("drake", "Он тоже был пленником, да? Голос сделал его голодным. Можно вытащить из него остаток пустоты — пусть спит на дне, как раньше. Или созвать флот и добить его, пока слаб.", "He was a prisoner too, wasn’t he? The voice made him hungry. We could pull the last of the void out of him — let him sleep on the bottom as before. Or call the fleet and finish him while he’s weak.")],
		choice: {
			prompt: {
				ru: "Судьба Кракена",
				en: "The Kraken’s fate"
			},
			options: [{
				id: "calm",
				ru: "Вытащить пустоту и отпустить",
				en: "Draw out the void and let him go",
				path: 1,
				flag: "c14.calm",
				branch: "b14d",
				reply: [E("drake", "Пустота сидит в щупальцах — по одному на каждый риф. Ну что ж, нырнём.", "The void sits in the tentacles — one on each reef. Well then, let’s dive.")]
			}, {
				id: "fleet",
				ru: "Созвать флот и добить",
				en: "Call the fleet and finish him",
				path: -1,
				flag: "c14.fleet",
				branch: "b14e",
				reply: [E("drake", "Флот поднимется к утру. А пока — расчистим путь от его слуг. Корсары-утопленники не любят живых капитанов.", "The fleet will rise by morning. Until then — clear the way of his servants. Drowned corsairs don’t like living captains.")]
			}]
		}
	},
	{
		id: "b14d-intro",
		chapter: 14,
		trigger: "intro",
		stage: "b14d-1",
		scene: "sea",
		title: {
			ru: "Тихая вода",
			en: "Still Water"
		},
		lines: [E("drake", "Три рифа — три щупальца. Держись за меня, под водой свет осколка видно издалека.", "Three reefs — three tentacles. Hold on to me; underwater the shard’s light can be seen from far away.")]
	},
	{
		id: "b14d-end",
		chapter: 14,
		trigger: "outro",
		stage: "b14d-3",
		scene: "sea",
		title: {
			ru: "Колыбельная глубины",
			en: "Lullaby of the Deep"
		},
		lines: [E("narrator", "Кракен засыпает на дне, свернувшись вокруг затонувшего «Буревестника», как кот вокруг печки. Море стихает.", "The Kraken falls asleep on the bottom, curled around the sunken “Stormpetrel” like a cat around a stove. The sea goes calm."), E("drake", "Сторожи мой корабль, старик. Раз уж ты его так любишь.", "Guard my ship, old boy. Since you love it so much.")]
	},
	{
		id: "b14e-intro",
		chapter: 14,
		trigger: "intro",
		stage: "b14e-1",
		scene: "sea",
		title: {
			ru: "Флот Дрейка",
			en: "Drake’s Fleet"
		},
		lines: [E("narrator", "К утру на горизонте белеют паруса. Утопленники лезут на борта — чуют, что их хозяину конец.", "By morning white sails appear on the horizon. The drowned climb the hulls — they sense their master’s end.")]
	},
	{
		id: "b14e-end",
		chapter: 14,
		trigger: "outro",
		stage: "b14e-3",
		scene: "sea",
		title: {
			ru: "Бортовой залп",
			en: "Broadside"
		},
		lines: [E("drake", "Все пушки — огонь! …Вот и всё, старый кальмар. Море снова наше. Правда, теперь ему некого бояться — кроме нас.", "All guns — fire! …That’s it, old squid. The sea is ours again. Only now it has no one to fear — except us.")]
	},
	{
		id: "c15-intro",
		chapter: 15,
		trigger: "intro",
		stage: "15-1",
		scene: "dragon",
		title: {
			ru: "Сон дракона",
			en: "The Dragon’s Dream"
		},
		lines: [
			E("narrator", "На Драконьем хребте спят последние драконы. Их огонь греет горы — без него весь восток стал бы вторым Ледяным пределом.", "The last dragons sleep on the Dragon Spine. Their fire warms the mountains — without it the whole east would become a second Frozen Reach."),
			E("raksar", "Я Раксар. Меня вырастил Игнар, старейший из драконов. Месяц назад он проснулся и не узнал меня. Пустота шепчет ему, что он последний, что он один.", "I am Raksar. Ignar, eldest of the dragons, raised me. A month ago he woke and didn’t know me. The void whispers that he is the last, that he is alone."),
			D("c9.warm", "morana_dawn", "Я знаю этот шёпот. Мне он тоже говорил, что я одна. Он лжёт.", "I know that whisper. It told me I was alone too. It lies.")
		]
	},
	{
		id: "c15-mid",
		chapter: 15,
		trigger: "mid",
		stage: "15-5",
		scene: "dragon",
		title: {
			ru: "Кладка",
			en: "The Clutch"
		},
		lines: [E("narrator", "В пещере — драконьи яйца, тёплые, как угли. Вокруг ходят драконьи стражи. Один из них давно сошёл с ума от шёпота.", "In the cave lie dragon eggs, warm as coals. Dragon guards pace around them. One of them went mad from the whisper long ago."), E("raksar", "Яйца можно увести в безопасное место — тогда стражи пойдут за нами. Или забрать одно: огонь неродившегося дракона — сильнейшее оружие против пустоты.", "We can lead the eggs to safety — then the guards will follow us. Or take one: the fire of an unborn dragon is the strongest weapon against the void.")],
		choice: {
			prompt: {
				ru: "Драконьи яйца",
				en: "The dragon eggs"
			},
			options: [{
				id: "protect",
				ru: "Увести кладку в безопасность",
				en: "Lead the clutch to safety",
				path: 1,
				flag: "c15.protect",
				reward: { materials: { awakenStone: 30 } },
				reply: [E("raksar", "Отец бы гордился. …Если вспомнит, кто он. Идём — стражи уже почуяли нас.", "Father would be proud. …If he remembers who he is. Let’s go — the guards have already caught our scent.")]
			}, {
				id: "take",
				ru: "Забрать одно яйцо",
				en: "Take one egg",
				path: -1,
				flag: "c15.take",
				reward: { gold: 7e4 },
				reply: [E("raksar", "Одно. Только одно. И если Игнар спросит — я не смогу соврать.", "One. Only one. And if Ignar asks — I won’t be able to lie.")]
			}]
		}
	},
	{
		id: "c15-boss",
		chapter: 15,
		trigger: "boss",
		stage: "15-10",
		scene: "dragon",
		title: {
			ru: "Игнар",
			en: "Ignar"
		},
		lines: [E("ignar", "ОДИН. Я ПОСЛЕДНИЙ. ВСЕ УШЛИ, ВСЕ ПОГАСЛИ… ГОЛОС ГОВОРИТ: СОЖГИ ВСЁ — И НЕ БУДЕШЬ ОДИН В ТЕМНОТЕ.", "ALONE. I AM THE LAST. ALL HAVE GONE, ALL HAVE DIED OUT… THE VOICE SAYS: BURN EVERYTHING — AND YOU WON’T BE ALONE IN THE DARK."), E("raksar", "Отец! Это я! …Он не слышит. Значит, придётся заставить.", "Father! It’s me! …He can’t hear. Then we’ll have to make him.")]
	},
	{
		id: "c15-outro",
		chapter: 15,
		trigger: "outro",
		stage: "15-10",
		scene: "dragon",
		title: {
			ru: "Пламя и пепел",
			en: "Flame and Ash"
		},
		lines: [
			E("narrator", "Игнар рушится на скалы. Пламя в его пасти дрожит — то золотое, то лиловое. Шёпот ещё внутри.", "Ignar crashes onto the rocks. The flame in his maw flickers — now golden, now violet. The whisper is still inside."),
			E("raksar", "Его можно вернуть — если кто-то зайдёт в его сон и выгонит голос. Или… забрать его огонь, пока он слаб. Тогда шёпоту нечего будет жечь.", "He can be brought back — if someone enters his dream and drives out the voice. Or… take his fire while he’s weak. Then the whisper will have nothing to burn."),
			D("c15.take", "raksar", "Он чует яйцо у тебя в сумке. Даже сейчас.", "He smells the egg in your pack. Even now.")
		],
		choice: {
			prompt: {
				ru: "Судьба Игнара",
				en: "Ignar’s fate"
			},
			options: [{
				id: "dream",
				ru: "Войти в его сон и выгнать голос",
				en: "Enter his dream and cast out the voice",
				path: 1,
				flag: "c15.dream",
				branch: "b15d",
				reply: [E("raksar", "Я пойду с тобой. В его сне я ещё маленький — может, он узнает меня там.", "I’ll come with you. In his dream I’m still small — maybe he’ll recognise me there.")]
			}, {
				id: "fire",
				ru: "Забрать огонь дракона",
				en: "Take the dragon’s fire",
				path: -1,
				flag: "c15.fire",
				branch: "b15e",
				reply: [E("raksar", "Огонь живёт в сердце гнезда, на пике бури. Шёпот будет защищать его — ему тоже нужен этот огонь.", "The fire lives in the heart of the nest, on Storm Peak. The whisper will defend it — it wants that fire too.")]
			}]
		}
	},
	{
		id: "b15d-intro",
		chapter: 15,
		trigger: "intro",
		stage: "b15d-1",
		scene: "dream",
		title: {
			ru: "Сон дракона",
			en: "Inside the Dragon’s Dream"
		},
		lines: [E("narrator", "Во сне Игнара горы ещё зелёные, и над ними летит стая драконов. Среди них — чёрная тень с лиловыми глазами.", "In Ignar’s dream the mountains are still green, and a flight of dragons soars above them. Among them is a black shadow with violet eyes.")]
	},
	{
		id: "b15d-end",
		chapter: 15,
		trigger: "outro",
		stage: "b15d-3",
		scene: "dragon",
		title: {
			ru: "Отец",
			en: "Father"
		},
		lines: [E("ignar_dawn", "Раксар… сын. Я видел тебя маленьким — и пустота говорила, что тебя нет. Ты есть.", "Raksar… son. I saw you small — and the void said you didn’t exist. You do."), E("ignar_dawn", "Хранитель, мои крылья — твои. Пустота шепчет не только драконам. Она идёт в сны всех людей.", "Warden, my wings are yours. The void whispers not only to dragons. It is coming into the dreams of all people.")]
	},
	{
		id: "b15e-intro",
		chapter: 15,
		trigger: "intro",
		stage: "b15e-1",
		scene: "dragon",
		title: {
			ru: "Пик бури",
			en: "Storm Peak"
		},
		lines: [E("narrator", "На пике бури огонь гнезда горит лиловым. Драконьи стражи стоят вокруг, не мигая.", "On Storm Peak the nest-fire burns violet. Dragon guards stand around it, unblinking.")]
	},
	{
		id: "b15e-end",
		chapter: 15,
		trigger: "outro",
		stage: "b15e-3",
		scene: "dragon",
		title: {
			ru: "Огонь в руках",
			en: "Fire in Hand"
		},
		lines: [E("narrator", "Огонь гнезда гаснет в горах — и разгорается в руках Хранителя. Игнар засыпает простым, тихим сном. Горы начинают остывать.", "The nest-fire goes out in the mountains — and flares in the Warden’s hands. Ignar falls into a simple, quiet sleep. The mountains begin to cool."), E("raksar", "Он больше не услышит шёпот. Но и меня — тоже.", "He will never hear the whisper again. Nor me.")]
	},
	{
		id: "c16-intro",
		chapter: 16,
		trigger: "intro",
		stage: "16-1",
		scene: "dream",
		title: {
			ru: "Дорога через сны",
			en: "The Road Through Dreams"
		},
		lines: [
			E("narrator", "Пожиратель не может войти в мир, пока мир не спит. Поэтому он пришёл в сны — и строит там дорогу из чужих кошмаров.", "The Devourer cannot enter the world while the world is awake. So it came into dreams — and is building a road of other people’s nightmares there."),
			E("somnia", "Я Сомния. Сто лет я стерегу сны детей Каэлмора. Теперь в них пришёл Король Кошмаров — и сны стали дверью.", "I am Somnia. For a hundred years I have guarded the dreams of Kaelmor’s children. Now the Nightmare King has come into them — and the dreams have become a door."),
			D("c13.sleep", "mirel", "Паломники, которых мы оставили спать… Их сны — первые кирпичи этой дороги.", "The pilgrims we left asleep… Their dreams are the first bricks of this road."),
			D("c13.wake", "mirel", "Хорошо, что мы разбудили паломников. Их сны теперь пусты — Королю нечем мостить дорогу.", "Good thing we woke the pilgrims. Their dreams are empty now — the King has nothing to pave his road with.")
		]
	},
	{
		id: "c16-mid",
		chapter: 16,
		trigger: "mid",
		stage: "16-5",
		scene: "dream",
		title: {
			ru: "Сад чужих снов",
			en: "The Garden of Strangers’ Dreams"
		},
		lines: [E("somnia", "Здесь две двери. За одной — сны детей: Король ворует из них страх. За другой — твой собственный кошмар, Хранитель. Через него дорога короче.", "There are two doors here. Behind one — the children’s dreams: the King steals fear from them. Behind the other — your own nightmare, Warden. The road through it is shorter.")],
		choice: {
			prompt: {
				ru: "Какую дверь открыть?",
				en: "Which door to open?"
			},
			options: [{
				id: "children",
				ru: "Сны детей: защитить их",
				en: "The children’s dreams: protect them",
				path: 1,
				flag: "c16.children",
				reward: { materials: { soulEssence: 200 } },
				reply: [E("somnia", "Они спят спокойно. Одна девочка во сне улыбнулась тебе — она будет помнить тебя всю жизнь, хоть и не знает почему.", "They sleep peacefully. One girl smiled at you in her sleep — she’ll remember you all her life, though she won’t know why.")]
			}, {
				id: "own",
				ru: "Свой кошмар: короче путь",
				en: "My own nightmare: the shorter road",
				path: -1,
				flag: "c16.own",
				reward: { gold: 75e3 },
				reply: [E("somnia", "Ты прошёл сквозь свой страх и даже не обернулся. Это смело. Или страшно — я ещё не решила.", "You walked through your fear without looking back. That is brave. Or frightening — I haven’t decided yet.")]
			}]
		}
	},
	{
		id: "c16-boss",
		chapter: 16,
		trigger: "boss",
		stage: "16-10",
		scene: "dream",
		title: {
			ru: "Король Кошмаров",
			en: "The Nightmare King"
		},
		lines: [E("nightmare_king", "Вы все спите, Хранитель. Всегда спали. Сто лет без Солнца — разве это жизнь? Это дурной сон, и я — его хозяин.", "You are all asleep, Warden. You always were. A hundred years without the Sun — is that life? It is a bad dream, and I am its master."), E("somnia", "Не верь ему. Во сне больно, только если веришь.", "Don’t believe him. In a dream it only hurts if you believe it.")]
	},
	{
		id: "c16-outro",
		chapter: 16,
		trigger: "outro",
		stage: "16-10",
		scene: "dream",
		title: {
			ru: "Пробуждение",
			en: "Awakening"
		},
		lines: [E("narrator", "Корона Короля Кошмаров катится по полу и останавливается у ног Хранителя. Дорога из снов дрожит — она ведёт прямо ко двору Пожирателя.", "The Nightmare King’s crown rolls across the floor and stops at the Warden’s feet. The dream road trembles — it leads straight to the Devourer’s court."), E("somnia", "Можно разбудить всех спящих Каэлмора разом — дорога рухнет, и Пожирателю останется только один путь, прямой. Или надеть корону: кошмары будут служить тебе, и по их дороге мы пройдём незаметно.", "We can wake every sleeper in Kaelmor at once — the road will collapse, leaving the Devourer only one path, the direct one. Or put on the crown: nightmares will serve you, and we’ll walk their road unseen.")],
		choice: {
			prompt: {
				ru: "Сны Каэлмора",
				en: "The dreams of Kaelmor"
			},
			options: [{
				id: "wakeall",
				ru: "Разбудить всех",
				en: "Wake everyone",
				path: 1,
				flag: "c16.wakeall",
				branch: "b16d",
				reply: [E("somnia", "Тогда я спою самую громкую колыбельную наоборот. Кошмары будут цепляться за сны — помоги их стряхнуть.", "Then I will sing the loudest lullaby in reverse. The nightmares will cling to the dreams — help me shake them off.")]
			}, {
				id: "crownnm",
				ru: "Надеть корону кошмаров",
				en: "Wear the crown of nightmares",
				path: -1,
				flag: "c16.crown",
				branch: "b16e",
				reply: [E("somnia", "Корона тяжёлая — и шепчет. Кошмары подчинятся не сразу: сначала проверят, достоин ли ты.", "The crown is heavy — and it whispers. The nightmares won’t obey at once: first they’ll test whether you are worthy.")]
			}]
		}
	},
	{
		id: "b16d-intro",
		chapter: 16,
		trigger: "intro",
		stage: "b16d-1",
		scene: "dream",
		title: {
			ru: "Колыбельная наоборот",
			en: "A Lullaby in Reverse"
		},
		lines: [E("somnia", "Слышишь? Где-то просыпается первый город. Кошмары кидаются на нас — не отпускай мою руку.", "Hear that? Somewhere the first city is waking. The nightmares are throwing themselves at us — don’t let go of my hand.")]
	},
	{
		id: "b16d-end",
		chapter: 16,
		trigger: "outro",
		stage: "b16d-3",
		scene: "dream",
		title: {
			ru: "Доброе утро",
			en: "Good Morning"
		},
		lines: [E("narrator", "По всему Каэлмору люди открывают глаза в один и тот же миг. Дорога снов рушится. Остаётся одна — прямая, через пустоту, ко двору.", "All across Kaelmor people open their eyes at the very same moment. The dream road collapses. Only one road remains — straight, through the void, to the court.")]
	},
	{
		id: "b16e-intro",
		chapter: 16,
		trigger: "intro",
		stage: "b16e-1",
		scene: "dream",
		title: {
			ru: "Трон кошмаров",
			en: "The Throne of Nightmares"
		},
		lines: [E("narrator", "Корона холодит лоб. Кошмары выстраиваются в ряд — и бросаются на нового хозяина, чтобы проверить его.", "The crown chills the brow. The nightmares form a line — and charge their new master to test him.")]
	},
	{
		id: "b16e-end",
		chapter: 16,
		trigger: "outro",
		stage: "b16e-3",
		scene: "dream",
		title: {
			ru: "Хозяин снов",
			en: "Master of Dreams"
		},
		lines: [E("somnia", "Они склонились. Дорога кошмаров теперь твоя — и Пожиратель не заметит, как по ней пройдёт его враг. Только сними корону, когда всё кончится. Обещай.", "They have bowed. The road of nightmares is yours now — and the Devourer won’t notice his enemy walking it. Just take off the crown when this is over. Promise.")]
	},
	{
		id: "c17-intro",
		chapter: 17,
		trigger: "intro",
		stage: "17-1",
		scene: "court",
		title: {
			ru: "Двор Пожирателя",
			en: "The Devourer’s Court"
		},
		lines: [
			E("narrator", "За краем снов — двор без стен. Пустые рамы на стенах, накрытые столы без еды, придворные без лиц. Все они когда-то были съедены.", "Beyond the edge of dreams lies a court without walls. Empty frames on the walls, laid tables without food, courtiers without faces. All of them were eaten once."),
			E("kain", "Каин. Я был здесь придворным, пока меня не выплюнули — слишком горький. Князь Пустоты правит двором, пока хозяин спит в своём сердце.", "Kain. I was a courtier here until they spat me out — too bitter. The Void Prince rules the court while the master sleeps in his heart."),
			D("c16.crown", "kain", "Корона кошмаров на тебе… Двор примет тебя за своего. Ненадолго.", "The crown of nightmares is on you… The court will take you for one of its own. For a while.")
		]
	},
	{
		id: "c17-mid",
		chapter: 17,
		trigger: "mid",
		stage: "17-5",
		scene: "court",
		title: {
			ru: "Галерея пустых рам",
			en: "The Gallery of Empty Frames"
		},
		lines: [E("narrator", "В каждой раме — душа, съеденная Пожирателем. Их тысячи. Они смотрят на свет осколка и тянутся к нему.", "In every frame is a soul the Devourer has eaten. Thousands of them. They look at the shard’s light and reach for it."), E("kain", "Их можно выпустить — пусть уходят домой, куда бы это ни было. А можно сжечь в осколке: сила тысячи душ пробьёт любую стену двора.", "They can be released — let them go home, wherever that is. Or burned in the shard: the power of a thousand souls would break any wall of the court.")],
		choice: {
			prompt: {
				ru: "Души в рамах",
				en: "The souls in the frames"
			},
			options: [{
				id: "release",
				ru: "Отпустить души домой",
				en: "Let the souls go home",
				path: 1,
				flag: "c17.release",
				reward: { materials: { soulEssence: 220 } },
				reply: [E("kain", "Смотри — они уходят светлыми. Я думал, отсюда не уходят. …Может, и мне ещё можно.", "Look — they leave shining. I thought no one leaves this place. …Maybe there’s still a chance for me.")]
			}, {
				id: "burn",
				ru: "Сжечь их силу в осколке",
				en: "Burn their power in the shard",
				path: -1,
				flag: "c17.burnsouls",
				reward: { gold: 8e4 },
				reply: [E("kain", "Осколок стал тяжелее. И горячее. Тысяча душ — неплохое топливо. Надеюсь, оно того стоит.", "The shard has grown heavier. And hotter. A thousand souls — decent fuel. I hope it’s worth it.")]
			}]
		}
	},
	{
		id: "c17-boss",
		chapter: 17,
		trigger: "boss",
		stage: "17-10",
		scene: "court",
		title: {
			ru: "Князь Пустоты",
			en: "The Void Prince"
		},
		lines: [E("void_prince", "Гость! Как давно у нас не было гостей с собственным светом. Хозяин голоден, Хранитель. А вы — десерт.", "A guest! How long since we had guests with their own light. The master is hungry, Warden. And you are dessert."), E("kain", "Он мой. Я сто лет мечтал о том, как скажу ему «нет».", "He’s mine. For a hundred years I’ve dreamed of telling him “no”.")]
	},
	{
		id: "c17-outro",
		chapter: 17,
		trigger: "outro",
		stage: "17-10",
		scene: "court",
		title: {
			ru: "Дорога к сердцу",
			en: "The Road to the Heart"
		},
		lines: [E("narrator", "Князь Пустоты рассыпается чёрным пеплом. Пол двора трескается — внизу бьётся что-то огромное и светлое. Сердце.", "The Void Prince crumbles into black ash. The court’s floor cracks — below, something huge and bright is beating. The heart."), E("kain", "К сердцу два пути. Через залы, где ещё держат пленников, — их можно вывести по дороге. Или через пиршественный зал: короче, но там охрана сытая и злая.", "There are two ways to the heart. Through the halls where prisoners are still held — we could lead them out on the way. Or through the feasting hall: shorter, but the guards there are well-fed and angry.")],
		choice: {
			prompt: {
				ru: "Путь к сердцу",
				en: "The way to the heart"
			},
			options: [{
				id: "prisoners",
				ru: "Через залы пленников — вывести их",
				en: "Through the prisoners’ halls — lead them out",
				path: 1,
				flag: "c17.prisoners",
				branch: "b17d",
				reply: [E("kain", "Тогда я пойду первым. Я знаю каждую клетку — сам в них сидел.", "Then I’ll go first. I know every cell — I sat in them myself.")]
			}, {
				id: "feast",
				ru: "Через пиршественный зал — быстрее",
				en: "Through the feasting hall — faster",
				path: -1,
				flag: "c17.feast",
				branch: "b17e",
				reply: [E("kain", "Пир так пир. Только не садись за их стол — даже если очень предложат.", "A feast it is. Just don’t sit at their table — however nicely they ask.")]
			}]
		}
	},
	{
		id: "b17d-intro",
		chapter: 17,
		trigger: "intro",
		stage: "b17d-1",
		scene: "court",
		title: {
			ru: "Души домой",
			en: "Souls Going Home"
		},
		lines: [E("kain", "Клетки здесь — из чужих снов. Ломай уверенно: они держатся, только пока в них верят.", "The cells here are made of other people’s dreams. Break them with confidence: they only hold while someone believes in them.")]
	},
	{
		id: "b17d-end",
		chapter: 17,
		trigger: "outro",
		stage: "b17d-3",
		scene: "court",
		title: {
			ru: "Свободные",
			en: "The Freed"
		},
		lines: [E("narrator", "Пленники двора уходят по светлой тропе. Последним оборачивается старик и говорит: «Внутри сердца светит звезда. Она не погасла. Она ждёт».", "The court’s prisoners leave along a bright path. The last to turn is an old man who says: “A star shines inside the heart. It hasn’t gone out. It is waiting.”")]
	},
	{
		id: "b17e-intro",
		chapter: 17,
		trigger: "intro",
		stage: "b17e-1",
		scene: "court",
		title: {
			ru: "Пир",
			en: "The Feast"
		},
		lines: [E("narrator", "За бесконечным столом пируют душееды. Блюда пусты, но они жуют. Увидев свет, они встают.", "Soul eaters feast at an endless table. The dishes are empty, but they chew. Seeing the light, they rise.")]
	},
	{
		id: "b17e-end",
		chapter: 17,
		trigger: "outro",
		stage: "b17e-3",
		scene: "court",
		title: {
			ru: "Пустой стол",
			en: "An Empty Table"
		},
		lines: [E("kain", "Стол опустел совсем. Сердце прямо под нами — я слышу, как оно бьётся. И слышу ещё кое-что: внутри него кто-то поёт.", "The table is truly empty now. The heart is right below us — I can hear it beating. And I hear something else: someone is singing inside it.")]
	},
	{
		id: "c18-intro",
		chapter: 18,
		trigger: "intro",
		stage: "18-1",
		scene: "heart",
		title: {
			ru: "Внутри бога",
			en: "Inside a God"
		},
		lines: [
			E("narrator", "Сердце Пожирателя — это сотни проглоченных солнц, сжатые в одно. Они бьются вразнобой, и каждый удар отдаётся во всём Каэлморе.", "The Devourer’s heart is hundreds of swallowed suns, crushed into one. They beat out of step, and every beat echoes through all of Kaelmor."),
			D("c8.seal", "selesta", "Печать держала его снаружи. Теперь мы внутри. Странно — здесь светлее, чем дома.", "The seal held him outside. Now we are inside. Strange — it’s brighter here than at home."),
			D("c8.strike", "kharras", "Рана, что мы нанесли, ещё не затянулась. Видишь шрам? Туда и ударим.", "The wound we dealt hasn’t closed yet. See the scar? That’s where we strike."),
			E("astrea", "Наконец-то… Я Астрея. Звезда, которую он проглотил последней. Сто лет я светила здесь, чтобы он не забыл, каково это — быть светом.", "At last… I am Astrea. The star he swallowed last. For a hundred years I have shone here, so he would not forget what it is to be light.")
		]
	},
	{
		id: "c18-mid",
		chapter: 18,
		trigger: "mid",
		stage: "18-5",
		scene: "heart",
		title: {
			ru: "Пастбище звёзд",
			en: "The Pasture of Stars"
		},
		lines: [E("astrea", "Здесь пасутся мёртвые звёзды. Их можно оживить — они станут светом нового неба. Но на это уйдёт часть моего огня, и в бою я буду слабее.", "Dead stars graze here. They can be revived — they will become the light of a new sky. But it will take part of my fire, and I will be weaker in battle.")],
		choice: {
			prompt: {
				ru: "Мёртвые звёзды",
				en: "The dead stars"
			},
			options: [{
				id: "revive",
				ru: "Оживить звёзды",
				en: "Revive the stars",
				path: 1,
				flag: "c18.stars",
				reward: { materials: { soulEssence: 250 } },
				reply: [E("astrea", "Смотри — они поднимаются. Когда всё кончится, у Каэлмора будет небо, полное звёзд. Ради этого не жалко.", "Look — they’re rising. When this is over, Kaelmor will have a sky full of stars. That is worth it.")]
			}, {
				id: "save",
				ru: "Сберечь силы для боя",
				en: "Save your strength for the battle",
				path: -1,
				flag: "c18.strength",
				reward: { gold: 9e4 },
				reply: [E("astrea", "Ты прав. Сначала — победить. Звёзды подождут. Они умеют ждать лучше всех.", "You’re right. First — win. The stars can wait. They wait better than anyone.")]
			}]
		}
	},
	{
		id: "c18-boss",
		chapter: 18,
		trigger: "boss",
		stage: "18-10",
		scene: "heart",
		title: {
			ru: "Пожиратель звёзд",
			en: "The Star Devourer"
		},
		lines: [
			E("devourer", "МАЛЕНЬКИЙ ОГОНЁК. ТЫ ПРОШЁЛ ЧЕРЕЗ МОРЕ, СНЫ И МОЙ ДВОР, ЧТОБЫ СПРОСИТЬ, ЗАЧЕМ. Я ЕМ ЗВЁЗДЫ, ПОТОМУ ЧТО В ПУСТОТЕ ХОЛОДНО. ВОТ И ВСЁ.", "LITTLE FLAME. YOU CROSSED THE SEA, THE DREAMS AND MY COURT TO ASK WHY. I EAT STARS BECAUSE THE VOID IS COLD. THAT IS ALL."),
			D("c9.warm", "morana_dawn", "Мне тоже было холодно. Холод — не повод есть чужое тепло.", "I was cold too. Cold is no excuse to eat other people’s warmth."),
			D("c10.forgive", "orvin_dawn", "Сто лет назад я разбил Солнце, чтобы спрятаться от тебя. Сегодня я пришёл, чтобы больше не прятаться.", "A hundred years ago I shattered the Sun to hide from you. Today I have come to hide no longer."),
			E("astrea", "Хранитель — всё, что у нас есть. Всё, что мы собирали по дороге. Сейчас.", "Warden — everything we have. Everything we gathered on the way. Now.")
		]
	},
	{
		id: "c18-outro",
		chapter: 18,
		trigger: "outro",
		stage: "18-10",
		scene: "heart",
		title: {
			ru: "Последний рассвет",
			en: "The Last Dawn"
		},
		lines: [
			E("narrator", "Пожиратель затихает. Сердце из проглоченных солнц бьётся всё медленнее — и всё ярче. В нём сила, чтобы зажечь новое небо. Или чтобы стать богом самому.", "The Devourer falls silent. The heart of swallowed suns beats slower and slower — and brighter and brighter. It holds the power to light a new sky. Or to become a god yourself."),
			E("astrea", "Из этих солнц можно собрать новое — целое, как до раскола. Или забрать сердце себе, Хранитель: ты станешь новой звездой, и никто больше не посмеет есть наш свет.", "From these suns a new one can be made — whole, as before the shattering. Or you can take the heart for yourself, Warden: you will become a new star, and no one will ever dare eat our light again."),
			ae("c10.forgive", "edmund", "Орвин разбил Солнце. Тебе выбирать, кто его соберёт — или заменит.", "Orvin shattered the Sun. It’s your choice who will rebuild it — or replace it.")
		],
		choice: {
			prompt: {
				ru: "Сердце из солнц",
				en: "The heart of suns"
			},
			options: [{
				id: "newsun",
				ru: "Зажечь новое Солнце для всех",
				en: "Light a new Sun for everyone",
				path: 1,
				flag: "c18.newsun",
				branch: "b18d",
				reply: [E("astrea", "Тогда понесём сердце наверх — через жилы пустоты, к самому небу. Пожиратель ещё дышит. Он попробует нас остановить.", "Then we carry the heart upward — through the veins of the void, to the sky itself. The Devourer still breathes. He will try to stop us.")]
			}, {
				id: "star",
				ru: "Забрать сердце и стать звездой самому",
				en: "Take the heart and become a star yourself",
				path: -1,
				flag: "c18.star",
				branch: "b18e",
				reply: [E("astrea", "Сердце не отдастся без боя. Каждое солнце в нём будет сопротивляться — их ведь уже однажды съели.", "The heart won’t give itself up without a fight. Every sun in it will resist — they’ve already been eaten once.")]
			}]
		}
	},
	{
		id: "b18d-intro",
		chapter: 18,
		trigger: "intro",
		stage: "b18d-1",
		scene: "heart",
		title: {
			ru: "Новое Солнце",
			en: "A New Sun"
		},
		lines: [E("astrea", "Держи сердце обеими руками. Оно горячее, но не обжигает тех, кто несёт его не для себя.", "Hold the heart with both hands. It’s hot, but it doesn’t burn those who carry it for others.")]
	},
	{
		id: "b18d-end",
		chapter: 18,
		trigger: "outro",
		stage: "b18d-3",
		scene: "sky",
		title: {
			ru: "Финал. Целое Солнце",
			en: "Ending. The Whole Sun"
		},
		lines: [
			E("narrator", "Над Каэлмором встаёт Солнце — целое, круглое, как в сказках, которые рассказывают старики. Впервые за сто лет у мира есть настоящий полдень.", "The Sun rises over Kaelmor — whole and round, like in the old folks’ tales. For the first time in a hundred years the world has a true noon."),
			D("c10.forgive", "orvin_dawn", "Я разбил его. Ты собрал. Теперь я могу спать спокойно.", "I shattered it. You rebuilt it. Now I can rest."),
			D("c9.warm", "morana_dawn", "Тепло. Везде. Даже на севере.", "Warmth. Everywhere. Even in the north."),
			D("c18.stars", "astrea", "А ночью — смотри. Звёзды. Все, что мы спасли.", "And at night — look. Stars. All the ones we saved."),
			E("selesta", "Я вижу его. Целое. Хранитель… спасибо.", "I see it. Whole. Warden… thank you."),
			E("narrator", "Конец «Каэлмора». Путь Зари завершён: Солнце снова целое. Но Разлом ещё дышит, Стражи бродят по миру — и Хранителю всегда найдётся кого защищать.", "The end of “Kaelmor”. The Path of Dawn is complete: the Sun is whole again. But the Rift still breathes, the Wardens still roam — and the Warden will always have someone to protect.")
		]
	},
	{
		id: "b18e-intro",
		chapter: 18,
		trigger: "intro",
		stage: "b18e-1",
		scene: "heart",
		title: {
			ru: "Голодная звезда",
			en: "The Hungry Star"
		},
		lines: [E("narrator", "Солнца внутри сердца поворачиваются к Хранителю. Они уже видели, как их едят. Второй раз они не дадутся.", "The suns inside the heart turn toward the Warden. They have already seen themselves eaten. They won’t submit a second time.")]
	},
	{
		id: "b18e-end",
		chapter: 18,
		trigger: "outro",
		stage: "b18e-3",
		scene: "heart",
		title: {
			ru: "Финал. Новая звезда",
			en: "Ending. A New Star"
		},
		lines: [
			E("narrator", "Хранитель поднимается над Каэлмором новой звездой — яркой, жаркой и ничьей. Пожирателя больше нет. Есть только тот, кто его победил.", "The Warden rises over Kaelmor as a new star — bright, fierce and answerable to no one. The Devourer is gone. There is only the one who defeated it."),
			D("c8.strike", "kharras", "Не прятаться — бить. Ты довёл это до конца. Теперь небо боится тебя.", "Not hiding — striking. You saw it through to the end. Now the sky fears you."),
			D("c16.crown", "somnia", "Ты так и не снял корону кошмаров… Свети мягче, Хранитель. Люди помнят, что бывает со звёздами, которые слишком голодны.", "You never took off the crown of nightmares… Shine gently, Warden. People remember what becomes of stars that are too hungry."),
			E("astrea", "Мы будем рядом. Чтобы ты не забыл, каково это — быть светом для других.", "We will be near. So you won’t forget what it is to be a light for others."),
			E("narrator", "Конец «Каэлмора». Путь Пепла завершён: у мира новое солнце — и у этого солнца есть имя. Разлом ещё дышит, и новая звезда знает, кого сжечь первым.", "The end of “Kaelmor”. The Path of Ember is complete: the world has a new sun — and that sun has a name. The Rift still breathes, and the new star knows whom to burn first.")
		]
	}
];
[
	...oe,
	...se,
	...ce,
	...le,
	...ue
];
// src/content/duos.ts
var de = [
	{
		id: "last_dawn",
		heroes: ["ardan", "selesta"],
		name: {
			ru: "Последний рассвет",
			en: "The Last Dawn"
		},
		lore: {
			ru: "Рыцарь видел целое Солнце, жрица — слышит, где Мгла тоньше. Вместе они помнят, каким был день.",
			en: "The knight saw the whole Sun; the priestess hears where the Mist is thin. Together they remember the day."
		},
		combo: {
			ru: "Щит на всех союзников (14% здоровья напарника)",
			en: "Shield all allies (14% of partner HP)"
		},
		stat: "def",
		value: .08,
		effects: [{
			kind: "shield",
			to: "allAllies",
			pct: .14,
			turns: 2
		}],
		fx: "guard"
	},
	{
		id: "sunken_port",
		heroes: ["mirna", "marina"],
		name: {
			ru: "Затонувший порт",
			en: "The Sunken Port"
		},
		lore: {
			ru: "Две девочки из порта, ушедшего под воду. Одна взяла копьё, другая — жемчужину со дна.",
			en: "Two girls from a drowned harbour. One took a spear, the other a pearl from the seabed."
		},
		combo: {
			ru: "Удар прилива по цели (120% атаки) и лечение слабейшего",
			en: "Tidal strike (120% ATK) and heal the weakest"
		},
		stat: "atk",
		value: .07,
		effects: [{
			kind: "damage",
			to: "target",
			mult: 1.2
		}, {
			kind: "heal",
			to: "lowestAlly",
			pct: .1
		}],
		fx: "strike"
	},
	{
		id: "reborn_grove",
		heroes: ["olkha", "verdis"],
		name: {
			ru: "Роща возрождённая",
			en: "The Grove Reborn"
		},
		lore: {
			ru: "Мгла сожгла рощу Ольхи. Корни Вердис проросли сквозь пепел — и роща встала снова.",
			en: "The Mist burned Olkha's grove. Verdis's roots grew through the ash, and the grove stood again."
		},
		combo: {
			ru: "Лечение всех союзников (12%) и восстановление",
			en: "Heal all allies (12%) and regeneration"
		},
		stat: "hp",
		value: .08,
		effects: [{
			kind: "heal",
			to: "allAllies",
			pct: .12
		}, {
			kind: "status",
			to: "allAllies",
			status: "regen",
			turns: 2
		}],
		fx: "mend"
	},
	{
		id: "anvil_shield",
		heroes: ["torvald", "brum"],
		name: {
			ru: "Наковальня и щит",
			en: "Anvil and Shield"
		},
		lore: {
			ru: "Торвальд выковал первую печать, Брум сто лет стоял перед кузней. Гномы держат строй вдвоём.",
			en: "Torvald forged the first seal; Brum stood before the forge for a century. Dwarves hold the line in pairs."
		},
		combo: {
			ru: "Щит слабейшему (25%) и защита всем",
			en: "Shield the weakest (25%) and DEF up for all"
		},
		stat: "def",
		value: .1,
		effects: [{
			kind: "shield",
			to: "lowestAlly",
			pct: .25,
			turns: 2
		}, {
			kind: "status",
			to: "allAllies",
			status: "defUp",
			turns: 2
		}],
		fx: "guard"
	},
	{
		id: "abyss_deserters",
		heroes: ["kharras", "sirra"],
		name: {
			ru: "Беглецы Бездны",
			en: "Deserters of the Abyss"
		},
		lore: {
			ru: "Князь и надсмотрщица ушли из Бездны в одну ночь. Обратной дороги нет — только вперёд, сквозь огонь.",
			en: "The prince and the overseer fled the Abyss the same night. No way back — only forward, through fire."
		},
		combo: {
			ru: "Огненный хлыст по цели (140%) с горением",
			en: "Fire lash (140%) that burns"
		},
		stat: "atk",
		value: .08,
		effects: [{
			kind: "damage",
			to: "target",
			mult: 1.4
		}, {
			kind: "status",
			to: "target",
			status: "burn",
			turns: 2
		}],
		fx: "strike"
	},
	{
		id: "forge_children",
		heroes: ["ifrita", "skarn"],
		name: {
			ru: "Дети Горнила",
			en: "Children of the Forge"
		},
		lore: {
			ru: "Дочь Горнила и тот, кого Горнило выковало. Пламя узнаёт своих.",
			en: "The daughter of the Forge and the one it forged. Flame knows its own."
		},
		combo: {
			ru: "Поджог всех врагов и снижение защиты цели",
			en: "Burn all enemies and lower target DEF"
		},
		stat: "critRate",
		value: .06,
		effects: [{
			kind: "status",
			to: "allEnemies",
			status: "burn",
			turns: 2,
			chance: .8
		}, {
			kind: "status",
			to: "target",
			status: "defDown",
			turns: 2
		}],
		fx: "hex"
	},
	{
		id: "sun_daughters",
		heroes: ["irma", "nyxara"],
		name: {
			ru: "Дочери Солнца",
			en: "Daughters of the Sun"
		},
		lore: {
			ru: "Одна сто лет прятала свет под водой, другая — держала тень. Теперь они держат их вместе.",
			en: "One hid the light beneath the water for a century; the other held the shadow. Now they hold both together."
		},
		combo: {
			ru: "Затмение: удар по всем (70%) и лечение всех (8%)",
			en: "Eclipse: hit all (70%) and heal all (8%)"
		},
		stat: "atk",
		value: .08,
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: .7
		}, {
			kind: "heal",
			to: "allAllies",
			pct: .08
		}],
		fx: "strike"
	},
	{
		id: "crown_oath",
		heroes: ["solarion", "ilia"],
		name: {
			ru: "Корона и клятва",
			en: "Crown and Oath"
		},
		lore: {
			ru: "Император павшего Солнца и та, в ком слились клятвы Ордена. Пока они вместе, рассвет ещё возможен.",
			en: "The emperor of the fallen Sun and the one who embodies the Order’s oaths. Together, dawn is still possible."
		},
		combo: {
			ru: "Шкала хода всем +25% и усиление атаки",
			en: "All allies +25% turn meter and ATK up"
		},
		stat: "spd",
		value: 6,
		effects: [{
			kind: "turnMeter",
			to: "otherAllies",
			amount: .25
		}, {
			kind: "status",
			to: "allAllies",
			status: "atkUp",
			turns: 2
		}],
		fx: "haste"
	},
	{
		id: "deep_songs",
		heroes: ["veila", "thalassa"],
		name: {
			ru: "Песни глубин",
			en: "Songs of the Deep"
		},
		lore: {
			ru: "Плакальщица поёт утонувшим, владычица приливов отвечает. Море помнит обеих.",
			en: "The mourner sings to the drowned, the tide queen answers. The sea remembers them both."
		},
		combo: {
			ru: "Очищение и лечение всех (10%)",
			en: "Cleanse and heal all (10%)"
		},
		stat: "hp",
		value: .08,
		effects: [{
			kind: "cleanse",
			to: "allAllies"
		}, {
			kind: "heal",
			to: "allAllies",
			pct: .1
		}],
		fx: "mend"
	},
	{
		id: "beyond_oath",
		heroes: ["ragna", "grav"],
		name: {
			ru: "Клятва за гранью",
			en: "Oath Beyond Death"
		},
		lore: {
			ru: "Рыцарь, сдержавшая клятву после смерти, и страж склепа, забывший, чей он. Оба не уходят с поста.",
			en: "A knight who kept her oath past death, and a crypt guard who forgot whose crypt it was. Neither leaves the post."
		},
		combo: {
			ru: "Провокация на себя и щит (20%)",
			en: "Taunt and shield self (20%)"
		},
		stat: "def",
		value: .1,
		effects: [{
			kind: "status",
			to: "self",
			status: "taunt",
			turns: 1
		}, {
			kind: "shield",
			to: "self",
			pct: .2,
			turns: 2
		}],
		fx: "guard"
	},
	{
		id: "constellation",
		heroes: ["iren", "kaelen"],
		name: {
			ru: "Созвездие",
			en: "Constellation"
		},
		lore: {
			ru: "Она стреляет в сумерках, он — по линиям звёзд. Две стрелы, одна линия.",
			en: "She shoots at dusk, he along the lines of stars. Two arrows, one line."
		},
		combo: {
			ru: "Звёздный выстрел (130%) с меткой",
			en: "Star shot (130%) with a mark"
		},
		stat: "critRate",
		value: .07,
		effects: [{
			kind: "status",
			to: "target",
			status: "mark",
			turns: 2
		}, {
			kind: "damage",
			to: "target",
			mult: 1.3
		}],
		fx: "strike"
	},
	{
		id: "dusk_dance",
		heroes: ["nocta", "whisper"],
		name: {
			ru: "Сумеречный танец",
			en: "Dusk Dance"
		},
		lore: {
			ru: "Вдова танцует на границе света, Тень ходит за ней след в след. Никто не видел, где кончается одна и начинается другой.",
			en: "The widow dances on the edge of light, the Shadow steps in her footsteps. No one knows where one ends."
		},
		combo: {
			ru: "Три теневых удара (по 50%)",
			en: "Three shadow strikes (50% each)"
		},
		stat: "atk",
		value: .08,
		effects: [{
			kind: "damage",
			to: "randomEnemies3",
			mult: .5
		}],
		fx: "strike"
	},
	{
		id: "fire_support",
		heroes: ["grimsa", "vint"],
		name: {
			ru: "Огневая поддержка",
			en: "Fire Support"
		},
		lore: {
			ru: "Пушка Гримсы и турель Винта. Где не достанет одна, достанет другая.",
			en: "Grimsa's cannon and Vint's turret. Where one can't reach, the other will."
		},
		combo: {
			ru: "Залп по всем врагам (60%)",
			en: "Volley at all enemies (60%)"
		},
		stat: "atk",
		value: .07,
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: .6
		}],
		fx: "strike"
	},
	{
		id: "broken_crowns",
		heroes: ["ashkar", "varkan"],
		name: {
			ru: "Сломанные короны",
			en: "Broken Crowns"
		},
		lore: {
			ru: "Оба носили короны Пожирателя — и оба их сбросили. Теперь бьют по тем, кто их надел.",
			en: "Both wore the Devourer’s crowns, and both cast them off. Now they strike at those who put them on."
		},
		combo: {
			ru: "Молот и молния: оглушение цели и удар (100%)",
			en: "Hammer and lightning: stun and strike (100%)"
		},
		stat: "hp",
		value: .08,
		effects: [{
			kind: "damage",
			to: "target",
			mult: 1
		}, {
			kind: "status",
			to: "target",
			status: "stun",
			turns: 1,
			chance: .7
		}],
		fx: "strike"
	},
	{
		id: "junior_ranks",
		heroes: ["tobias", "rikht"],
		name: {
			ru: "Младшие чины",
			en: "Junior Ranks"
		},
		lore: {
			ru: "Арбалетчик и оруженосец: ни осколков, ни титулов — зато друг за друга горой.",
			en: "A crossbowman and a squire: no shards, no titles — but they have each other’s backs."
		},
		combo: {
			ru: "Выстрел (110%) и ускорение напарника",
			en: "Shot (110%) and haste for the partner"
		},
		stat: "spd",
		value: 5,
		effects: [{
			kind: "damage",
			to: "target",
			mult: 1.1
		}, {
			kind: "status",
			to: "allAllies",
			status: "haste",
			turns: 1
		}],
		fx: "haste"
	},
	{
		id: "pride_hunt",
		heroes: ["taira", "aerin"],
		name: {
			ru: "Охота прайда",
			en: "Pride Hunt"
		},
		lore: {
			ru: "Вожак амазонок не любит наёмников, но Аэрин не промахивается. На охоте это важнее.",
			en: "The pride leader dislikes mercenaries, but Aerin never misses. On a hunt, that matters more."
		},
		combo: {
			ru: "Удар по раненой цели (120%, казнь)",
			en: "Strike the wounded (120%, execute)"
		},
		stat: "critRate",
		value: .06,
		effects: [{
			kind: "damage",
			to: "target",
			mult: 1.2,
			execute: .6
		}],
		fx: "strike"
	},
	{
		id: "noon_banner",
		heroes: ["aurel", "valeria"],
		name: {
			ru: "Знамя полудня",
			en: "Banner of Noon"
		},
		lore: {
			ru: "Лампа последнего полдня и знамя последнего рассвета. Пока горит одно и реет другое — строй держится.",
			en: "The lamp of the last noon and the banner of the last dawn. While one burns and one flies, the line holds."
		},
		combo: {
			ru: "Защита всем и лечение слабейшего (18%)",
			en: "DEF up for all and heal the weakest (18%)"
		},
		stat: "def",
		value: .08,
		effects: [{
			kind: "status",
			to: "allAllies",
			status: "defUp",
			turns: 2
		}, {
			kind: "heal",
			to: "lowestAlly",
			pct: .18
		}],
		fx: "guard"
	},
	{
		id: "nightmare_laugh",
		heroes: ["lilith", "morok"],
		name: {
			ru: "Кошмар и смех",
			en: "Nightmare and Laughter"
		},
		lore: {
			ru: "Она продаёт кошмары, он украл у Мглы смех. Враги не знают, бояться им или смеяться.",
			en: "She sells nightmares; he stole the Mist’s laughter. Foes don’t know whether to fear or laugh."
		},
		combo: {
			ru: "Немота цели и снижение атаки всем врагам",
			en: "Silence target and lower ATK of all enemies"
		},
		stat: "spd",
		value: 5,
		effects: [{
			kind: "status",
			to: "target",
			status: "silence",
			turns: 1
		}, {
			kind: "status",
			to: "allEnemies",
			status: "atkDown",
			turns: 2,
			chance: .7
		}],
		fx: "hex"
	},
	{
		id: "abyss_tavern",
		heroes: ["chirk", "grom"],
		name: {
			ru: "Таверна Бездны",
			en: "The Abyss Tavern"
		},
		lore: {
			ru: "Вышибала и воришка пирогов. Когда в таверне драка, они всегда на одной стороне — той, где пироги.",
			en: "A bouncer and a pie thief. In a tavern brawl they are always on the same side — the one with the pies."
		},
		combo: {
			ru: "Пинок (100%) и сбив шкалы хода цели",
			en: "Kick (100%) and knock back target turn meter"
		},
		stat: "hp",
		value: .08,
		effects: [{
			kind: "damage",
			to: "target",
			mult: 1
		}, {
			kind: "turnMeter",
			to: "target",
			amount: -.3
		}],
		fx: "strike"
	},
	{
		id: "sprout_stream",
		heroes: ["ivy", "tirn"],
		name: {
			ru: "Росток и ручей",
			en: "Sprout and Stream"
		},
		lore: {
			ru: "Трёхсотлетний «росток» и дриада, у которой трава растёт быстрее. Им не нужно слов.",
			en: "A three-hundred-year-old “sprout” and a dryad who makes grass grow faster. They need no words."
		},
		combo: {
			ru: "Лечение всех (10%) и щит слабейшему",
			en: "Heal all (10%) and shield the weakest"
		},
		stat: "hp",
		value: .08,
		effects: [{
			kind: "heal",
			to: "allAllies",
			pct: .1
		}, {
			kind: "shield",
			to: "lowestAlly",
			pct: .12,
			turns: 2
		}],
		fx: "mend"
	},
	{
		id: "halls_guide",
		heroes: ["sigrun", "dorn"],
		name: {
			ru: "Провожатая чертогов",
			en: "Guide of the Halls"
		},
		lore: {
			ru: "Валькирия провожает павших гномов, подмастерье варит им эль на дорогу. Иногда они возвращаются — за добавкой.",
			en: "The valkyrie guides fallen dwarves; the apprentice brews ale for the road. Sometimes they come back for more."
		},
		combo: {
			ru: "Воскрешение павшего (30%) или лечение всех",
			en: "Revive the fallen (30%) or heal all"
		},
		stat: "hp",
		value: .07,
		effects: [{
			kind: "revive",
			to: "deadAlly",
			pct: .3
		}, {
			kind: "heal",
			to: "allAllies",
			pct: .06
		}],
		fx: "mend"
	},
	{
		id: "caravan_mountain",
		heroes: ["sahra", "gorran"],
		name: {
			ru: "Караван и гора",
			en: "Caravan and Mountain"
		},
		lore: {
			ru: "Сахра водит караваны по осколкам, Горран — гора, у подножия которой они отдыхают.",
			en: "Sahra leads caravans across the shards; Gorran is the mountain where they rest."
		},
		combo: {
			ru: "Песчаная буря: снижение защиты всех врагов и щит всем",
			en: "Sandstorm: lower all enemies DEF and shield all"
		},
		stat: "def",
		value: .08,
		effects: [{
			kind: "status",
			to: "allEnemies",
			status: "defDown",
			turns: 2,
			chance: .7
		}, {
			kind: "shield",
			to: "allAllies",
			pct: .08,
			turns: 2
		}],
		fx: "guard"
	},
	{
		id: "thaw",
		heroes: ["ingrid", "morana_dawn"],
		name: {
			ru: "Оттепель",
			en: "The Thaw"
		},
		lore: {
			ru: "Охотница пришла убить ведьму, что увела её деревню в метель. Ведьма вернула деревню — и теперь они идут вместе.",
			en: "The huntress came to kill the witch who led her village into the blizzard. The witch gave the village back — now they walk together."
		},
		combo: {
			ru: "Ледяной залп по цели (130% атаки) и замедление врагов",
			en: "Icy volley at the target (130% ATK) and slow the foes"
		},
		stat: "critRate",
		value: .05,
		effects: [{
			kind: "damage",
			to: "target",
			mult: 1.3
		}, {
			kind: "status",
			to: "allEnemies",
			status: "slow",
			turns: 1,
			chance: .5
		}],
		fx: "strike"
	},
	{
		id: "chronicle",
		heroes: ["edmund", "orvin_dawn"],
		name: {
			ru: "Недописанная летопись",
			en: "The Unfinished Chronicle"
		},
		lore: {
			ru: "Летописец нашёл правду о расколотом Солнце. Тот, кто его расколол, попросил дописать её до конца.",
			en: "The chronicler found the truth about the shattered Sun. The one who shattered it asked him to finish writing it."
		},
		combo: {
			ru: "Атака и защита всем союзникам",
			en: "Attack and defence for all allies"
		},
		stat: "atk",
		value: .07,
		effects: [{
			kind: "status",
			to: "allAllies",
			status: "atkUp",
			turns: 2
		}, {
			kind: "status",
			to: "allAllies",
			status: "defUp",
			turns: 2
		}],
		fx: "guard"
	},
	{
		id: "two_herbs",
		heroes: ["yagna", "somnia"],
		name: {
			ru: "Сон-трава",
			en: "Sleepwort"
		},
		lore: {
			ru: "Ягна варит сон-траву для тех, кому снятся кошмары. Сомния следит, чтобы после отвара снилось хорошее.",
			en: "Yagna brews sleepwort for those plagued by nightmares. Somnia makes sure the dreams after it are good ones."
		},
		combo: {
			ru: "Лечение всех союзников (12%) и регенерация",
			en: "Heal all allies (12%) and regeneration"
		},
		stat: "hp",
		value: .08,
		effects: [{
			kind: "heal",
			to: "allAllies",
			pct: .12
		}, {
			kind: "status",
			to: "allAllies",
			status: "regen",
			turns: 2
		}],
		fx: "mend"
	},
	{
		id: "moon_sisters",
		heroes: ["mirel", "irel_dawn"],
		name: {
			ru: "Сёстры серебра",
			en: "Sisters of Silver"
		},
		lore: {
			ru: "Послушница сбежала из храма, когда владычица решила усыпить мир. Вернулась — чтобы разбудить саму владычицу.",
			en: "The novice fled the temple when the sovereign chose to put the world to sleep. She came back — to wake the sovereign herself."
		},
		combo: {
			ru: "Серебряная стрела по цели (140% атаки) и немота",
			en: "Silver arrow at the target (140% ATK) and silence"
		},
		stat: "spd",
		value: 5,
		effects: [{
			kind: "damage",
			to: "target",
			mult: 1.4
		}, {
			kind: "status",
			to: "target",
			status: "silence",
			turns: 1,
			chance: .6
		}],
		fx: "hex"
	},
	{
		id: "clockwork_heart",
		heroes: ["freya", "edmund"],
		name: {
			ru: "Чертежи и летописи",
			en: "Blueprints and Chronicles"
		},
		lore: {
			ru: "Фрея знает, как машина собрана. Эдмунд знает, зачем её строили. Вместе они знают, как её остановить.",
			en: "Freya knows how the machine was built. Edmund knows why. Together they know how to stop it."
		},
		combo: {
			ru: "20% шкалы хода и ускорение союзникам",
			en: "20% turn meter and haste for allies"
		},
		stat: "spd",
		value: 5,
		effects: [{
			kind: "turnMeter",
			to: "allAllies",
			amount: .2
		}, {
			kind: "status",
			to: "allAllies",
			status: "haste",
			turns: 1
		}],
		fx: "haste"
	},
	{
		id: "dragon_blood",
		heroes: ["raksar", "ignar_dawn"],
		name: {
			ru: "Драконья кровь",
			en: "Dragon Blood"
		},
		lore: {
			ru: "Дракон вырастил рыцаря, рыцарь вернул дракону рассудок. Отец и сын снова летят в одну сторону.",
			en: "The dragon raised the knight; the knight gave the dragon back his mind. Father and son fly the same way again."
		},
		combo: {
			ru: "Огонь по всем врагам (70% атаки) и горение",
			en: "Fire on all foes (70% ATK) and burn"
		},
		stat: "def",
		value: .08,
		effects: [{
			kind: "damage",
			to: "allEnemies",
			mult: .7
		}, {
			kind: "status",
			to: "allEnemies",
			status: "burn",
			turns: 2,
			chance: .5
		}],
		fx: "strike"
	},
	{
		id: "sea_and_void",
		heroes: ["drake", "kain"],
		name: {
			ru: "Утонувшие",
			en: "The Drowned Ones"
		},
		lore: {
			ru: "Одного утащило море, другого — пустота. Оба вернулись злее, чем ушли, и оба знают, каково на дне.",
			en: "The sea took one, the void took the other. Both came back angrier than they left, and both know what the bottom is like."
		},
		combo: {
			ru: "Двойной удар по цели (150% атаки), снижение защиты",
			en: "Double strike at the target (150% ATK), defence-down"
		},
		stat: "atk",
		value: .07,
		effects: [{
			kind: "damage",
			to: "target",
			mult: 1.5
		}, {
			kind: "status",
			to: "target",
			status: "defDown",
			turns: 2,
			chance: .7
		}],
		fx: "strike"
	},
	{
		id: "last_light",
		heroes: ["astrea", "selesta"],
		name: {
			ru: "Последний свет",
			en: "The Last Light"
		},
		lore: {
			ru: "Жрица всю жизнь молилась свету, которого не видела. Звезда из сердца Пожирателя оказалась ответом на эти молитвы.",
			en: "The priestess prayed all her life to a light she had never seen. The star from the Devourer’s heart turned out to be the answer."
		},
		combo: {
			ru: "Щит всем союзникам (12%) и очищение",
			en: "Shield all allies (12%) and cleanse"
		},
		stat: "hp",
		value: .08,
		effects: [{
			kind: "shield",
			to: "allAllies",
			pct: .12,
			turns: 2
		}, {
			kind: "cleanse",
			to: "allAllies"
		}],
		fx: "guard"
	}
], fe = [
	0,
	10,
	30,
	70,
	150
];
fe.length;
function pe(e) {
	let t = 1;
	for (let n = 1; n < fe.length; n++) e >= fe[n] && (t = n + 1);
	return t;
}
function me(e) {
	return 1 + .25 * (Math.max(1, e) - 1);
}
function he(e) {
	return 1 + .15 * (Math.max(1, e) - 1);
}
function ge(e) {
	return de.filter((t) => t.heroes.includes(e));
}
// src/content/mechanics.ts
var _e = {
	mist: "veil",
	lake: "drowned",
	forge: "molten",
	dusk: "dusk",
	sky: "storm",
	glass: "glass",
	roots: "roots"
}, O = {
	veil: .15,
	veilPhase: .25,
	rise: .35,
	raise: .4,
	thorns: .12,
	duskPhaseHeal: .15,
	stormChance: .3,
	storm: .06,
	blast: .06,
	riftPhase: .25,
	glassNormal: .85,
	glassCrit: 1.35,
	split: .3,
	rootsRaise: .5,
	chill: .25,
	frostPhase: .2,
	memory: .08,
	memoryRaise: .3,
	rot: .25,
	clockEvery: 3,
	clockTm: .18,
	clockPhaseHeal: .1,
	moonLeech: .15,
	lunarPhaseHeal: .15,
	tideEvery: 3,
	tideTm: .12,
	tidePhase: .08,
	ignite: .22,
	breath: .1,
	mirage: .15,
	steal: .35,
	hungerPhase: .08,
	doomEvery: 4,
	doom: .05,
	endPhase: .3,
	endRaise: .3
}, ve = [
	{
		id: "colossus",
		name: {
			ru: "Осколок Колосса",
			en: "Shard of the Colossus"
		},
		lore: {
			ru: "Колосс носил его в груди вместо сердца. Камень ещё тёплый.",
			en: "The Colossus wore it in its chest instead of a heart. The stone is still warm."
		},
		constellation: "shield",
		color: "#9a8cff",
		dawn: {
			kind: "startShield",
			v: .1
		},
		ash: {
			kind: "bossDmg",
			v: .12
		},
		source: {
			kind: "chapter",
			chapter: 1
		}
	},
	{
		id: "abbess",
		name: {
			ru: "Слеза Аббатисы",
			en: "The Abbess's Tear"
		},
		lore: {
			ru: "Капля света, которую Аббатиса прятала под водой сто лет.",
			en: "A drop of light the Abbess hid beneath the water for a hundred years."
		},
		constellation: "tear",
		color: "#5fd8e8",
		dawn: {
			kind: "startRegen",
			v: 2
		},
		ash: {
			kind: "lifesteal",
			v: .08
		},
		source: {
			kind: "chapter",
			chapter: 2
		}
	},
	{
		id: "ember",
		name: {
			ru: "Уголь Горнила",
			en: "Ember of the Forge"
		},
		lore: {
			ru: "Не гаснет даже в воде. Кузнецы Бездны ковали им цепи.",
			en: "It does not go out even in water. Abyss smiths forged chains with it."
		},
		constellation: "blade",
		color: "#ff7a3a",
		dawn: {
			kind: "thorns",
			v: .08
		},
		ash: {
			kind: "critBurn",
			v: .35
		},
		source: {
			kind: "chapter",
			chapter: 3
		}
	},
	{
		id: "eclipse",
		name: {
			ru: "Кольцо затмения",
			en: "Eclipse Ring"
		},
		lore: {
			ru: "Обод погасшего Солнца. Внутри — чернота, по краю — огонь.",
			en: "The rim of the darkened Sun. Black within, fire along the edge."
		},
		constellation: "crown",
		color: "#ffb347",
		dawn: {
			kind: "stat",
			stat: "def",
			v: .1
		},
		ash: {
			kind: "execute",
			v: .2
		},
		source: {
			kind: "chapter",
			chapter: 4
		}
	},
	{
		id: "storm",
		name: {
			ru: "Искра бури",
			en: "Storm Spark"
		},
		lore: {
			ru: "Король Бурь держал её в короне. Она до сих пор щёлкает в ладони.",
			en: "The Storm King kept it in his crown. It still crackles in your palm."
		},
		constellation: "blade",
		color: "#9fd0ff",
		dawn: {
			kind: "startTm",
			v: .15
		},
		ash: {
			kind: "stat",
			stat: "spd",
			v: 8
		},
		source: {
			kind: "chapter",
			chapter: 5
		}
	},
	{
		id: "herald",
		name: {
			ru: "Глаз Вестника",
			en: "The Herald's Eye"
		},
		lore: {
			ru: "Он смотрел из Разлома. Теперь смотрит туда, куда скажешь.",
			en: "It watched from the Rift. Now it looks wherever you tell it."
		},
		constellation: "crown",
		color: "#c88aff",
		dawn: {
			kind: "guardian",
			v: .35
		},
		ash: {
			kind: "stat",
			stat: "critRate",
			v: .08
		},
		source: {
			kind: "chapter",
			chapter: 6
		}
	},
	{
		id: "sunglass",
		name: {
			ru: "Солнечное стекло",
			en: "Sunglass"
		},
		lore: {
			ru: "Песок, расплавленный падением Солнца. В нём застыл полдень.",
			en: "Sand melted by the falling Sun. Noon is frozen within it."
		},
		constellation: "tear",
		color: "#ffe08a",
		dawn: {
			kind: "stat",
			stat: "hp",
			v: .1
		},
		ash: {
			kind: "stat",
			stat: "critDmg",
			v: .15
		},
		source: {
			kind: "chapter",
			chapter: 7
		}
	},
	{
		id: "heartseed",
		name: {
			ru: "Семя Сердца",
			en: "Heartseed"
		},
		lore: {
			ru: "Последний осколок упал в Корни мира и пророс. Из него ещё может вырасти день.",
			en: "The last shard fell into the Roots of the World and sprouted. A new day may yet grow from it."
		},
		constellation: "shield",
		color: "#8fe08a",
		dawn: {
			kind: "killHeal",
			v: .06
		},
		ash: {
			kind: "stat",
			stat: "atk",
			v: .1
		},
		source: {
			kind: "chapter",
			chapter: 8
		}
	},
	{
		id: "mercy",
		name: {
			ru: "Осколок милосердия",
			en: "Shard of Mercy"
		},
		lore: {
			ru: "Его отдают тому, кто протянул руку врагу. Он светит мягче остальных.",
			en: "It is given to one who offered a hand to an enemy. It shines softer than the rest."
		},
		constellation: "tear",
		color: "#ffd9f0",
		dawn: {
			kind: "killHeal",
			v: .05
		},
		ash: {
			kind: "startShield",
			v: .08
		},
		source: {
			kind: "branch",
			path: "dawn"
		}
	},
	{
		id: "wrath",
		name: {
			ru: "Осколок гнева",
			en: "Shard of Wrath"
		},
		lore: {
			ru: "Его забирают у поверженного, не оставляя ему ничего. Он жжёт пальцы.",
			en: "It is taken from the fallen, leaving them nothing. It burns the fingers."
		},
		constellation: "blade",
		color: "#ff4a4a",
		dawn: {
			kind: "stat",
			stat: "def",
			v: .08
		},
		ash: {
			kind: "stat",
			stat: "atk",
			v: .12
		},
		source: {
			kind: "branch",
			path: "ash"
		}
	},
	{
		id: "summit",
		name: {
			ru: "Осколок вершины",
			en: "Summit Shard"
		},
		lore: {
			ru: "Лежал на пятидесятом этаже башни. Оттуда видно, где кончается Мгла.",
			en: "It lay on the fiftieth floor of the tower. From there you can see where the Mist ends."
		},
		constellation: "crown",
		color: "#d8d4ff",
		dawn: {
			kind: "startTm",
			v: .12
		},
		ash: {
			kind: "bossDmg",
			v: .15
		},
		source: {
			kind: "tower",
			floor: 50
		}
	},
	{
		id: "starlight",
		name: {
			ru: "Звёздный осколок",
			en: "Starlight Shard"
		},
		lore: {
			ru: "Сотый этаж. Говорят, это не часть Солнца, а звезда, упавшая за ним следом.",
			en: "The hundredth floor. Some say it is not part of the Sun, but a star that fell after it."
		},
		constellation: "shield",
		color: "#bfe8ff",
		dawn: {
			kind: "guardian",
			v: .3
		},
		ash: {
			kind: "stat",
			stat: "critDmg",
			v: .2
		},
		source: {
			kind: "tower",
			floor: 100
		}
	}
], ye = [
	1,
	3,
	5
], be = 1.4, xe = {
	crown: {
		name: {
			ru: "Корона",
			en: "Crown"
		},
		stat: "atk",
		v: .06,
		icon: "♛"
	},
	blade: {
		name: {
			ru: "Клинок",
			en: "Blade"
		},
		stat: "critRate",
		v: .05,
		icon: "⚔"
	},
	shield: {
		name: {
			ru: "Щит",
			en: "Shield"
		},
		stat: "def",
		v: .08,
		icon: "⛨"
	},
	tear: {
		name: {
			ru: "Слеза",
			en: "Tear"
		},
		stat: "hp",
		v: .08,
		icon: "💧"
	}
};
function Se(e, t, n = !1) {
	return (1 + .25 * (Math.max(1, e) - 1)) * (t ? be : 1) * (n ? 1.2 : 1);
}
function Ce(e) {
	return ve.find((t) => t.id === e);
}
var k = 10, A = [
	{
		id: "idleGold",
		branch: "economy",
		icon: "🪙",
		per: .05,
		camp: 1,
		mat: "xpTome"
	},
	{
		id: "idleXp",
		branch: "economy",
		icon: "📘",
		per: .05,
		camp: 2,
		mat: "xpTome"
	},
	{
		id: "training",
		branch: "economy",
		icon: "🏋",
		per: .08,
		camp: 3,
		mat: "xpTome"
	},
	{
		id: "expedition",
		branch: "economy",
		icon: "🧭",
		per: .06,
		camp: 4,
		mat: "xpTome"
	},
	{
		id: "energy",
		branch: "economy",
		icon: "⚡",
		per: .03,
		camp: 6,
		mat: "xpTome"
	},
	{
		id: "atk",
		branch: "war",
		icon: "⚔",
		per: .02,
		camp: 2,
		mat: "ore"
	},
	{
		id: "hp",
		branch: "war",
		icon: "❤",
		per: .02,
		camp: 3,
		mat: "ore"
	},
	{
		id: "def",
		branch: "war",
		icon: "🛡",
		per: .02,
		camp: 4,
		mat: "ore"
	},
	{
		id: "crit",
		branch: "war",
		icon: "🎯",
		per: .01,
		camp: 5,
		mat: "ore"
	},
	{
		id: "bossDmg",
		branch: "war",
		icon: "👑",
		per: .03,
		camp: 7,
		mat: "ore"
	},
	{
		id: "relicCost",
		branch: "lore",
		icon: "✦",
		per: .08,
		camp: 3,
		mat: "starDust"
	},
	{
		id: "awakenTime",
		branch: "lore",
		icon: "⏳",
		per: .08,
		camp: 4,
		mat: "starDust"
	},
	{
		id: "essence",
		branch: "lore",
		icon: "🔮",
		per: .08,
		camp: 5,
		mat: "starDust"
	},
	{
		id: "duoGrowth",
		branch: "lore",
		icon: "⚭",
		per: 1,
		camp: 6,
		mat: "starDust"
	},
	{
		id: "riftCoins",
		branch: "lore",
		icon: "◈",
		per: .1,
		camp: 7,
		mat: "starDust"
	}
];
function we(e) {
	return A.find((t) => t.id === e);
}
// src/content/tales.ts
var Te = {
	hp: {
		base: [
			220,
			300,
			400,
			520
		],
		perLevel: .22
	},
	atk: {
		base: [
			16,
			22,
			30,
			40
		],
		perLevel: .22
	},
	def: {
		base: [
			14,
			19,
			26,
			34
		],
		perLevel: .22
	},
	hpPct: {
		base: [
			.03,
			.04,
			.05,
			.06
		],
		perLevel: .2
	},
	atkPct: {
		base: [
			.03,
			.04,
			.05,
			.06
		],
		perLevel: .2
	},
	defPct: {
		base: [
			.03,
			.04,
			.05,
			.06
		],
		perLevel: .2
	},
	spd: {
		base: [
			3,
			4,
			5,
			6
		],
		perLevel: .2
	},
	critRate: {
		base: [
			.02,
			.03,
			.04,
			.05
		],
		perLevel: .2
	},
	critDmg: {
		base: [
			.04,
			.05,
			.07,
			.09
		],
		perLevel: .2
	},
	acc: {
		base: [
			6,
			8,
			10,
			12
		],
		perLevel: .22
	},
	res: {
		base: [
			6,
			8,
			10,
			12
		],
		perLevel: .22
	}
}, Ee = {
	hp: [90, 160],
	atk: [8, 14],
	def: [7, 12],
	hpPct: [.02, .04],
	atkPct: [.02, .04],
	defPct: [.02, .04],
	spd: [2, 4],
	critRate: [.02, .04],
	critDmg: [.03, .06],
	acc: [6, 12],
	res: [6, 12]
}, De = [
	{
		id: "fury",
		name: "Ярость",
		color: "#ff7a2a",
		two: { atkPct: .15 },
		four: { critDmg: .3 }
	},
	{
		id: "bulwark",
		name: "Оплот",
		color: "#9cc8ff",
		two: { defPct: .15 },
		four: {
			defPct: .2,
			hpPct: .1
		}
	},
	{
		id: "life",
		name: "Жизнь",
		color: "#5fcf6f",
		two: { hpPct: .15 },
		four: { hpPct: .25 }
	},
	{
		id: "swift",
		name: "Быстрота",
		color: "#7fe7ff",
		two: { spd: 12 },
		four: { spd: 18 }
	},
	{
		id: "precision",
		name: "Точность",
		color: "#f0c860",
		two: { acc: 40 },
		four: {
			acc: 40,
			critRate: .1
		}
	},
	{
		id: "warding",
		name: "Оберег",
		color: "#b07cff",
		two: { res: 40 },
		four: {
			res: 40,
			hpPct: .1
		}
	},
	{
		id: "cruelty",
		name: "Жестокость",
		color: "#e0503a",
		two: { critDmg: .15 },
		four: {
			critRate: .08,
			atkPct: .12
		}
	},
	{
		id: "titan",
		name: "Титан",
		color: "#c9a46a",
		two: {
			hpPct: .1,
			defPct: .1
		},
		four: {
			hpPct: .15,
			defPct: .15
		}
	},
	{
		id: "tempest",
		name: "Буря",
		color: "#7fb8ff",
		two: {
			spd: 8,
			acc: 20
		},
		four: {
			spd: 14,
			critRate: .05
		}
	}
], Oe = {
	hp: {
		key: "hp",
		pct: !1
	},
	atk: {
		key: "atk",
		pct: !1
	},
	def: {
		key: "def",
		pct: !1
	},
	hpPct: {
		key: "hp",
		pct: !0
	},
	atkPct: {
		key: "atk",
		pct: !0
	},
	defPct: {
		key: "def",
		pct: !0
	},
	spd: {
		key: "spd",
		pct: !1
	},
	critRate: {
		key: "critRate",
		pct: !1
	},
	critDmg: {
		key: "critDmg",
		pct: !1
	},
	acc: {
		key: "acc",
		pct: !1
	},
	res: {
		key: "res",
		pct: !1
	}
}, ke = {
	common: 0,
	rare: 1,
	epic: 2,
	legendary: 3
}, Ae = [
	{
		id: "crypt",
		name: "Склеп снаряжения",
		desc: "Затопленный склеп рыцарей. Здесь находят оружие и доспехи всех сетов.",
		scene: "cathedral",
		minions: ["drowned", "eel"],
		boss: "abbess",
		gearSets: [
			"fury",
			"bulwark",
			"life",
			"swift",
			"precision",
			"warding"
		],
		hardMaterials: { soulEssence: [10, 25] },
		mechanics: {
			normal: {},
			heroic: { ccImmune: !0 },
			nightmare: {
				ccImmune: !0,
				thorns: .15,
				enrage: .03
			}
		}
	},
	{
		id: "starcave",
		name: "Звёздная пещера",
		desc: "Сюда падают крупицы расколотого солнца. Звёздная пыль и тома опыта.",
		scene: "mist",
		minions: ["wraith", "hound"],
		boss: "colossus",
		materials: {
			starDust: [6, 14],
			xpTome: [1, 3]
		},
		hardMaterials: { soulEssence: [15, 30] },
		mechanics: {
			normal: {},
			heroic: { enrage: .04 },
			nightmare: {
				ccImmune: !0,
				enrage: .05
			}
		}
	},
	{
		id: "forgevault",
		name: "Хранилище горнила",
		desc: "Сокровищница демонов. Камни пробуждения и редкие свитки призыва.",
		scene: "forge",
		minions: ["imp", "golem"],
		boss: "emberlord",
		materials: {
			awakenStone: [1, 3],
			scroll: [0, 1]
		},
		hardMaterials: { awakenSigil: [0, 1] },
		mechanics: {
			normal: {},
			heroic: { thorns: .12 },
			nightmare: {
				thorns: .2,
				enrage: .04
			}
		}
	},
	{
		id: "skyspire",
		name: "Небесный шпиль",
		desc: "Сокровищница Короля Бурь над облаками. Только здесь — сеты Жестокость, Титан и Буря.",
		scene: "sky",
		minions: ["storm_harpy", "sky_sentinel"],
		boss: "storm_king",
		gearSets: [
			"cruelty",
			"titan",
			"tempest"
		],
		hardMaterials: { soulEssence: [15, 30] },
		mechanics: {
			normal: {},
			heroic: {
				ccImmune: !0,
				enrage: .03
			},
			nightmare: {
				ccImmune: !0,
				enrage: .05,
				thorns: .12
			}
		}
	}
], je = [
	"mist",
	"lake",
	"forge",
	"dusk",
	"glass",
	"sky"
], Me = {
	mist: [
		["Врата Мглы", "Mist Gates"],
		["Плачущие камни", "Weeping Stones"],
		["Сгоревший хутор", "Burned Hamlet"],
		["Тропа гончих", "Hound Trail"],
		["Колодец имён", "Well of Names"]
	],
	lake: [
		["Холодное озеро", "Cold Lake"],
		["Окно-роза", "Rose Window"],
		["Неф угрей", "Eel Nave"],
		["Хор без голоса", "Voiceless Choir"],
		["Глубинная казна", "Deep Vault"]
	],
	forge: [
		["Лавовые реки", "Lava Rivers"],
		["Кузня Пепла", "Ash Smithy"],
		["Наковальня", "The Anvil"],
		["Цепной двор", "Chain Yard"],
		["Главная кузня", "Great Forge"]
	],
	dusk: [
		["Ущелье волков", "Wolf Gorge"],
		["Лампа полудня", "Noon Lamp"],
		["Храм тени", "Shadow Temple"],
		["Трон затмения", "Eclipse Throne"],
		["Серый рассвет", "Grey Dawn"]
	],
	glass: [
		["Кромка стекла", "Glass Rim"],
		["Поющие барханы", "Singing Dunes"],
		["Оазис миражей", "Mirage Oasis"],
		["Храм дюн", "Dune Temple"],
		["Стеклянный лес", "Glass Forest"]
	],
	sky: [
		["Облачный мост", "Cloud Bridge"],
		["Шпиль клятв", "Oath Spire"],
		["Мост молний", "Lightning Bridge"],
		["Казна бурь", "Storm Vault"],
		["Сломанный трон", "Broken Throne"]
	],
	roots: [
		["Светящийся мох", "Glowing Moss"],
		["Узел корней", "Root Knot"],
		["Колыбель семян", "Seed Cradle"],
		["Сок мира", "World Sap"],
		["Гнилая чаща", "Rotten Thicket"],
		["Стражи сердца", "Heart Wardens"]
	]
}, Ne = (e, t) => (Math.abs(e) + Math.abs(t) + Math.abs(e + t)) / 2, Pe = [
	[1, 0],
	[1, -1],
	[0, -1],
	[-1, 0],
	[-1, 1],
	[0, 1]
];
function Fe(e, t) {
	return {
		x: Math.sqrt(3) * (e + t / 2),
		y: 1.5 * t
	};
}
function Ie() {
	let e = [];
	for (let t = -3; t <= 3; t++) for (let n = -3; n <= 3; n++) Ne(t, n) <= 3 && e.push({
		q: t,
		r: n
	});
	let t = {}, n = e.map(({ q: e, r: t }) => {
		let n = Ne(e, t), { x: r, y: i } = Fe(e, t), a = "roots";
		if (n >= 2) {
			let e = (Math.atan2(i, r) + Math.PI * 2 + Math.PI / 6 + .01) % (Math.PI * 2);
			a = je[Math.floor(e / (Math.PI / 3)) % 6];
		}
		return {
			q: e,
			r: t,
			region: a,
			tier: n === 0 ? 4 : n === 1 ? 3 : n === 2 ? 2 : 1,
			ang: Math.atan2(i, r)
		};
	}).sort((e, t) => e.tier - t.tier || e.ang - t.ang).map((e) => {
		let n = t[e.region] = (t[e.region] ?? 0) + 1, r = e.tier === 4 ? ["Сердце мира", "Heart of the World"] : Me[e.region][(n - 1) % Me[e.region].length] ?? ["", ""];
		return {
			id: e.tier === 4 ? "heart" : `${e.region}-${n}`,
			region: e.region,
			q: e.q,
			r: e.r,
			tier: e.tier,
			near: [],
			name: {
				ru: r[0],
				en: r[1]
			}
		};
	});
	for (let e of n) e.near = Pe.map(([t, r]) => n.find((n) => n.q === e.q + t && n.r === e.r + r)?.id).filter((e) => !!e);
	return n;
}
var Le = Ie();
function Re(e) {
	return Le.find((t) => t.id === e);
}
// src/content/index.ts
for (let e of i) {
	let t = g(e.id, e.art);
	t && (e.passive = {
		kind: t.kind,
		value: t.value,
		status: t.status,
		turns: t.turns,
		chance: t.chance,
		allies: t.allies
	});
}
var ze = new Map(i.map((e) => [e.id, e])), Be = new Map([...s, ...f].map((e) => [e.id, e])), Ve = new Map([...c, ...u].map((e) => [e.id, e])), He = {
	hero: (e) => ze.get(e),
	enemy: (e) => Be.get(e),
	skill: (e) => Ve.get(e)
};
function Ue(e) {
	let t = ze.get(e);
	if (!t) throw Error(`Нет героя ${e}`);
	return t;
}
// src/core/elements.ts
var We = {
	fire: ["thorn"],
	thorn: ["stone"],
	stone: ["tide"],
	tide: ["fire"],
	light: ["dark"],
	dark: ["light"]
};
function j(e, t) {
	return We[e].includes(t) ? "strong" : We[t].includes(e) ? "weak" : "neutral";
}
var M = {
	damage: {
		strong: 1.3,
		weak: .8,
		neutral: 1
	},
	debuff: {
		strong: .1,
		weak: -.1,
		neutral: 0
	},
	crit: {
		strong: .05,
		weak: -.05,
		neutral: 0
	}
}, N = {
	order: {
		3: { def: .15 },
		4: {
			def: .22,
			hp: .05
		},
		5: {
			def: .3,
			hp: .1
		}
	},
	grove: {
		3: { spd: 8 },
		4: { spd: 12 },
		5: {
			spd: 16,
			acc: 20
		}
	},
	ash: {
		3: { hp: .15 },
		4: {
			hp: .2,
			res: 20
		},
		5: {
			hp: .25,
			res: 40
		}
	},
	abyss: {
		3: { atk: .12 },
		4: {
			atk: .15,
			critDmg: .1
		},
		5: {
			atk: .2,
			critDmg: .2
		}
	},
	forge: {
		3: {
			acc: 25,
			res: 15
		},
		4: {
			acc: 35,
			res: 25
		},
		5: {
			acc: 45,
			res: 35
		}
	}
}, Ge = [
	"hp",
	"atk",
	"def"
];
function Ke(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) n && t.set(n, (t.get(n) ?? 0) + 1);
	return t;
}
function qe(e, t) {
	return t >= 5 ? N[e][5] : t >= 4 ? N[e][4] : t >= 3 ? N[e][3] : null;
}
function P(e, t) {
	if (!t) return e;
	let n = { ...e };
	for (let [e, r] of Object.entries(t)) n[e] = Ge.includes(e) ? Math.round(n[e] * (1 + r)) : n[e] + r;
	return n;
}
function Je(e) {
	let t = Math.max(0, e);
	return t / (t + 600);
}
function Ye(e, t) {
	let n = F(e.critRate + M.crit[e.affinity], 0, 1), r = t.chance(n), i = r ? 1 + Math.max(0, e.critDmg) : 1, a = e.def * (1 - F(e.defIgnore ?? 0, 0, 1)), o = t.range(.95, 1.05), s = e.power * e.multiplier * M.damage[e.affinity] * i * (1 - Je(a)) * o;
	return {
		amount: Math.max(1, Math.round(s)),
		crit: r
	};
}
function Xe(e, t, n, r) {
	return F(e + (t - n) / 400 + M.debuff[r], .05, 1);
}
function F(e, t, n) {
	return Math.min(n, Math.max(t, e));
}
// src/core/stats.ts
var Ze = {
	attacker: {
		hp: 1100,
		atk: 125,
		def: 70,
		spd: 100,
		critRate: .15,
		critDmg: .5,
		acc: 10,
		res: 10
	},
	defender: {
		hp: 1550,
		atk: 85,
		def: 125,
		spd: 94,
		critRate: .1,
		critDmg: .5,
		acc: 10,
		res: 25
	},
	support: {
		hp: 1250,
		atk: 98,
		def: 92,
		spd: 108,
		critRate: .12,
		critDmg: .5,
		acc: 30,
		res: 15
	},
	healer: {
		hp: 1300,
		atk: 92,
		def: 92,
		spd: 104,
		critRate: .1,
		critDmg: .5,
		acc: 15,
		res: 20
	}
}, Qe = {
	common: {
		core: .85,
		spd: 0,
		accRes: 0
	},
	rare: {
		core: 1.12,
		spd: 3,
		accRes: 10
	},
	epic: {
		core: 1.45,
		spd: 6,
		accRes: 20
	},
	legendary: {
		core: 1.9,
		spd: 9,
		accRes: 30
	},
	mythic: {
		core: 2.45,
		spd: 12,
		accRes: 40
	}
}, $e = {
	core: 1.55,
	spd: 7,
	accRes: 25
};
function et(e) {
	return e.pool === "story";
}
var tt = {
	core: 1,
	spd: 0,
	accRes: 0
}, nt = [
	{
		k: 1,
		spd: 0
	},
	{
		k: 1.2,
		spd: 4
	},
	{
		k: 1.38,
		spd: 8
	},
	{
		k: 1.65,
		spd: 14
	}
];
function rt(e, t, n = {}, r = !1) {
	let i = Ze[e], a = r ? $e : t ? Qe[t] : tt, o = (e) => Math.round(i[e] * a.core * (1 + (n[e] ?? 0)));
	return {
		hp: o("hp"),
		atk: o("atk"),
		def: o("def"),
		spd: i.spd + a.spd + (n.spd ?? 0),
		critRate: i.critRate + (n.critRate ?? 0),
		critDmg: i.critDmg + (n.critDmg ?? 0),
		acc: i.acc + a.accRes + (n.acc ?? 0),
		res: i.res + a.accRes + (n.res ?? 0)
	};
}
function it(e, t, n = 1, r = 0, i = 0) {
	let a = 1 + .07 * (Math.max(1, t) - 1), o = 1 + .12 * (Math.max(1, n) - 1), s = nt[Math.max(0, Math.min(3, Number(r)))], c = 1 + .04 * Math.max(0, Math.min(5, i)), l = a * o * s.k * c;
	return {
		hp: Math.round(e.hp * l),
		atk: Math.round(e.atk * l),
		def: Math.round(e.def * l),
		spd: e.spd + (n - 1) * 1 + s.spd + (i >= 5 ? 4 : 0),
		critRate: e.critRate + (i >= 3 ? .04 : 0),
		critDmg: e.critDmg + (i >= 5 ? .15 : 0),
		acc: e.acc + (n - 1) * 3,
		res: e.res + (n - 1) * 3
	};
}
// src/core/content.ts
var at = [
	"atkUp",
	"defUp",
	"haste",
	"taunt",
	"regen",
	"ward"
], I = [
	"stun",
	"poison",
	"defDown",
	"atkDown",
	"slow",
	"burn",
	"mark",
	"silence"
], L = {
	atkUp: .25,
	atkDown: .25,
	defUp: .5,
	defDown: .5,
	haste: .3,
	slow: .3,
	poison: .05,
	poisonStacks: 5,
	burn: .45,
	burnHeal: .5,
	mark: .25,
	regen: .07
}, ot = (e) => e.effects.some((e) => e.kind === "heal"), st = (e) => e.effects.some((e) => e.kind === "damage"), ct = (e) => e.effects.some((e) => e.kind === "revive"), R = (e) => e.hp / e.stats.hp;
function lt(e, t) {
	let n = e.aliveOf(t.side), r = e.units.some((e) => e.side === t.side && !e.alive && !e.revived && !e.pooled), i = t.skills.map((e, t) => ({
		s: e,
		i: t
	})).sort((e, t) => t.s.cooldown - e.s.cooldown || t.i - e.i);
	for (let { s: a, i: o } of i) if (e.isReady(t, o)) {
		if (ct(a) && !st(a)) {
			if (r) return { skillIndex: o };
			if (!ot(a)) continue;
		}
		if (ot(a) && !st(a)) {
			let e = n.filter((e) => R(e) < .6);
			if (!e.length) continue;
			return a.target === "ally" ? {
				skillIndex: o,
				targetUid: e.reduce((e, t) => R(e) <= R(t) ? e : t).uid
			} : { skillIndex: o };
		}
		return a.target === "ally" ? {
			skillIndex: o,
			targetUid: (n.find((e) => e.role === "attacker" && e !== t) ?? t).uid
		} : a.target === "none" ? { skillIndex: o } : {
			skillIndex: o,
			targetUid: ut(e, t, a)?.uid
		};
	}
	return {
		skillIndex: 0,
		targetUid: ut(e, t, t.skills[0])?.uid
	};
}
function ut(e, t, n) {
	let r = e.validTargets(t, n);
	if (!r.length) return;
	let i = (e) => {
		let n = 1 - R(e), r = j(t.element, e.element);
		return r === "strong" && (n += .35), r === "weak" && (n -= .35), e.hp < t.stats.atk * 1.5 && (n += 1), e.role === "healer" && (n += .15), n;
	};
	return r.reduce((e, t) => i(t) > i(e) ? t : e);
}
// src/core/battle/engine.ts
var z = 1e3, dt = 300, ft = 1.2, pt = .5, B = {
	hp: 3.2,
	atk: 1.15,
	def: 1.2
}, mt = {
	normal: {
		hp: 1,
		atk: 1,
		def: 1,
		spd: 0,
		acc: 0
	},
	elite: {
		hp: 1.6,
		atk: 1.2,
		def: 1.15,
		spd: 4,
		acc: 10
	},
	champion: {
		hp: 2.4,
		atk: 1.35,
		def: 1.3,
		spd: 8,
		acc: 20
	}
};
function ht(e, t, n, r, i) {
	let a = e.kind === "hero" ? r.hero(e.defId) : r.enemy(e.defId);
	if (!a) throw Error(`Нет описания бойца: ${e.kind}/${e.defId}`);
	let o = "rarity" in a ? a.rarity : null, s = "pool" in a && et(a), c = e.kind === "hero" && !s ? Math.max(0, Math.min(3, e.awaken ?? +!!e.awakened)) : 0, l = it(rt(a.role, o, a.mod, s), e.level, e.stars ?? 1, c, e.bond ?? 0), u = e.boss ?? ("boss" in a && a.boss === !0);
	u && (l = {
		...l,
		hp: Math.round(l.hp * B.hp),
		atk: Math.round(l.atk * B.atk),
		def: Math.round(l.def * B.def)
	});
	let d = e.tier ?? "normal";
	if (d !== "normal") {
		let e = mt[d];
		l = {
			...l,
			hp: Math.round(l.hp * e.hp),
			atk: Math.round(l.atk * e.atk),
			def: Math.round(l.def * e.def),
			spd: l.spd + e.spd,
			acc: l.acc + e.acc
		};
	}
	if (e.bonusPct) {
		l = { ...l };
		for (let [t, n] of Object.entries(e.bonusPct)) l[t] = Math.round(l[t] * (1 + n));
	}
	if (e.bonus) {
		l = { ...l };
		for (let [t, n] of Object.entries(e.bonus)) l[t] += n;
	}
	let f = a.skills.map((t, n) => {
		let i = r.skill(t);
		if (!i) throw Error(`Нет навыка ${t} у ${a.id}`);
		let o = vt(i, e.skillLv?.[n] ?? 1);
		return c >= 2 && n === a.skills.length - 1 && a.skills.length > 1 ? gt(o, a.role) : o;
	}), p = "passive" in a && a.passive ? c >= 3 ? _t(a.passive) : a.passive : void 0;
	return e.hpMax && (l = {
		...l,
		hp: Math.round(e.hpMax)
	}), {
		uid: i,
		side: t,
		slot: n,
		defId: a.id,
		kind: e.kind,
		name: a.name,
		art: a.art,
		element: e.element ?? a.element,
		faction: "faction" in a ? a.faction : void 0,
		role: a.role,
		level: e.level,
		boss: u,
		tier: d,
		stats: l,
		hp: e.hpNow == null ? Math.max(1, Math.round(l.hp * (e.hpFrac ?? 1))) : Math.max(1, Math.min(l.hp, Math.round(e.hpNow))),
		shield: 0,
		shieldTurns: 0,
		tm: 0,
		skills: f,
		cooldowns: f.map(() => 0),
		statuses: [],
		alive: !0,
		ccImmune: e.ccImmune ?? !1,
		thorns: Math.max(0, Math.min(.8, e.thorns ?? ("thorns" in a ? a.thorns ?? 0 : 0))),
		...p ? { passive: p } : {},
		...e.skin ? { skin: e.skin } : {},
		pooled: e.hpMax != null,
		enrage: e.enrage ?? 0,
		enrageStacks: 0
	};
}
function gt(e, t) {
	let n = e.effects.map((e) => e.kind === "damage" ? {
		...e,
		mult: e.mult * 1.3,
		...t === "attacker" ? { defIgnore: Math.min(.6, (e.defIgnore ?? 0) + .3) } : {}
	} : e.kind === "heal" || e.kind === "shield" ? {
		...e,
		pct: e.pct * 1.3
	} : e);
	return t === "defender" && n.push({
		kind: "shield",
		to: "allAllies",
		pct: .12,
		turns: 2
	}), t === "support" && n.push({
		kind: "turnMeter",
		to: "allAllies",
		amount: .15
	}), t === "healer" && n.push({
		kind: "cleanse",
		to: "allAllies"
	}), {
		...e,
		cooldown: e.cooldown > 1 ? e.cooldown - 1 : e.cooldown,
		effects: n,
		awakened: !0
	};
}
function _t(e) {
	return {
		...e,
		...e.value == null ? {} : { value: e.kind === "thorns" ? Math.min(.6, e.value * 1.5) : e.value * 1.5 },
		...e.chance == null ? {} : { chance: Math.min(1, e.chance * 1.5) },
		...e.turns == null ? {} : { turns: e.turns + 1 }
	};
}
function vt(e, t) {
	let n = Math.max(1, Math.min(4, Math.floor(t)));
	if (n === 1) return e;
	let r = 1 + .1 * (n - 1);
	return {
		...e,
		cooldown: n >= 4 && e.cooldown > 1 ? e.cooldown - 1 : e.cooldown,
		effects: e.effects.map((e) => e.kind === "damage" ? {
			...e,
			mult: e.mult * r
		} : e.kind === "heal" || e.kind === "shield" ? {
			...e,
			pct: e.pct * r
		} : e)
	};
}
function V(e) {
	let t = (t) => e.statuses.some((e) => e.id === t), n = { ...e.stats };
	return t("atkUp") && (n.atk *= 1 + L.atkUp), t("atkDown") && (n.atk *= 1 - L.atkDown), t("defUp") && (n.def *= 1 + L.defUp), t("defDown") && (n.def *= 1 - L.defDown), t("haste") && (n.spd *= 1 + L.haste), t("slow") && (n.spd *= 1 - L.slow), n;
}
var yt = class {
	constructor(e, t) {
		this.setup = e, this.db = t, this.log = [], this.units = [], this.wave = 0, this.turn = 0, this.result = null, this.uidSeq = 0, this.damage = 0, this.damageBy = {}, this.bossTurns = 0, this.enemyTurns = 0, this.stats = /* @__PURE__ */ new Map(), this.pendingPassives = [], this.curSkill = -1, this.duos = [], this.fromPassive = !1, this.allyActions = [], this.relic = {
			bossDmg: 0,
			killHeal: 0,
			guardian: 0,
			critBurn: 0,
			execute: 0,
			lifesteal: 0
		}, this.guardianUsed = !1, this.rng = new _(e.seed), this.maxTurns = e.maxTurns ?? dt;
		let n = e.allies.map((e, n) => ht(e, "ally", n, t, `a${n}`));
		if (e.factionBonus !== !1) {
			let t = Ke(n.map((e) => e.faction));
			for (let r of n) {
				if (!r.faction) continue;
				let n = qe(r.faction, t.get(r.faction) ?? 0);
				n && (r.stats = P(r.stats, n), r.hp = Math.round(r.stats.hp * (e.allies[r.slot]?.hpFrac ?? 1)));
			}
		}
		this.units = n, e.duos !== !1 && this.initDuos(n, e.allies);
		for (let e of n) this.track(e);
		this.spawnWave(0), this.emit({
			t: "start",
			wave: 1,
			waves: e.waves.length
		}), this.initPassives(n), this.initRelics(e.allies.find((e) => e.relics?.length)?.relics ?? []), this.initMech(this.enemies);
	}
	get allies() {
		return this.units.filter((e) => e.side === "ally");
	}
	get enemies() {
		return this.units.filter((e) => e.side === "enemy");
	}
	unit(e) {
		return this.units.find((t) => t.uid === e);
	}
	aliveOf(e) {
		return this.units.filter((t) => t.side === e && t.alive);
	}
	emit(e) {
		this.log.push(e);
	}
	spawnWave(e) {
		let t = this.setup.waves[e] ?? [];
		this.units = this.units.filter((e) => e.side === "ally");
		let n = t.map((t, n) => ht(t, "enemy", n, this.db, `e${e}_${n}_${this.uidSeq++}`));
		this.units.push(...n);
		for (let e of n) this.track(e);
		this.wave = e, this.setup.duos !== !1 && n.some((e) => e.kind === "hero") && (this.duos = this.duos.filter((e) => e.a.side === "ally"), this.initDuos(n, t)), e > 0 && this.emit({
			t: "wave",
			wave: e + 1,
			spawned: n.map((e) => e.uid)
		}), e > 0 && this.initPassives(n), e > 0 ? this.initMech(n) : this.pendingPassives = n;
	}
	initDuos(e, t) {
		for (let n of de) {
			let r = e.find((e) => e.kind === "hero" && e.defId === n.heroes[0]), i = e.find((e) => e.kind === "hero" && e.defId === n.heroes[1]);
			if (!r || !i || r.side !== i.side) continue;
			let a = Math.max(t[r.slot]?.duo?.[n.id] ?? 1, t[i.slot]?.duo?.[n.id] ?? 1), o = n.value * me(a);
			for (let e of [r, i]) {
				let t = e.hp / Math.max(1, e.stats.hp);
				e.stats = n.stat === "spd" ? {
					...e.stats,
					spd: e.stats.spd + Math.round(o)
				} : n.stat === "critRate" ? {
					...e.stats,
					critRate: e.stats.critRate + o
				} : P(e.stats, { [n.stat]: o }), e.hp = Math.round(e.stats.hp * t);
			}
			this.duos.push({
				def: n,
				a: r,
				b: i,
				rank: a,
				readyAt: 0
			});
		}
	}
	activeDuos() {
		return this.duos.map((e) => ({
			id: e.def.id,
			a: e.a.uid,
			b: e.b.uid,
			rank: e.rank
		}));
	}
	duoFollowUp(e, t) {
		for (let n of this.duos) {
			if (this.result) return;
			if (n.a !== e && n.b !== e) continue;
			let r = n.a === e ? n.b : n.a;
			if (!r.alive || this.turn < n.readyAt || r.statuses.some((e) => e.id === "stun")) continue;
			n.readyAt = this.turn + 3;
			let i = he(n.rank), a = this.aliveOf(r.side === "ally" ? "enemy" : "ally"), o = t && t.alive && t.side !== r.side ? t : a.length ? a.reduce((e, t) => e.hp <= t.hp ? e : t) : void 0, s = n.def.effects.map((e) => e.kind === "damage" ? {
				...e,
				mult: e.mult * i
			} : e.kind === "heal" || e.kind === "shield" || e.kind === "revive" ? {
				...e,
				pct: e.pct * i
			} : e), c = /* @__PURE__ */ new Set();
			for (let e of s) for (let t of this.resolveScope(r, e.to ?? "target", o)) c.add(t.uid);
			if (!c.size && !s.some((e) => e.to === "self")) continue;
			this.emit({
				t: "duo",
				duo: n.def.id,
				uid: r.uid,
				from: e.uid,
				targets: [...c],
				fx: n.def.fx
			}), this.stat(r).duos += 1;
			let l = this.curSkill;
			this.curSkill = -1;
			for (let e of s) for (let t of this.resolveScope(r, e.to ?? "target", o)) (t.alive || e.kind === "heal" || e.kind === "revive") && this.applyEffect(r, t, e);
			this.curSkill = l, this.checkEnd();
		}
	}
	initPassives(e) {
		let t = [...e, ...this.pendingPassives];
		this.pendingPassives = [];
		for (let e of t) {
			let t = e.passive;
			if (t && (t.kind === "thorns" && (e.thorns = Math.min(.8, e.thorns + (t.value ?? 0))), t.kind === "firstStrike" && (e.tm = Math.min(z, e.tm + (t.value ?? 0) * z)), t.kind === "startStatus" && t.status)) {
				let n = t.allies ? this.aliveOf(e.side) : [e];
				for (let r of n) this.applyStatus(e, r, t.status, t.turns ?? 2, 1);
			}
		}
	}
	passiveMult(e, t) {
		let n = e.passive;
		if (!n) return 1;
		let r = n.value ?? 0;
		return n.kind === "execute" && t.hp / t.stats.hp < .35 || n.kind === "vsDebuffed" && t.statuses.some((e) => I.includes(e.id)) || n.kind === "desperate" && e.hp / e.stats.hp < .5 ? 1 + r : 1;
	}
	guardOf(e) {
		let t = 0;
		for (let n of this.aliveOf(e.side)) n !== e && n.passive?.kind === "guardian" && (t = Math.max(t, n.passive.value ?? 0));
		return t;
	}
	nextActor() {
		for (; !this.result;) {
			let e = this.units.filter((e) => e.alive), t = null, n = Infinity;
			for (let r of e) {
				let e = Math.max(1, V(r).spd), i = Math.max(0, (z - r.tm) / e);
				(i < n - 1e-9 || Math.abs(i - n) <= 1e-9 && t && this.tieBreak(r, t)) && (n = i, t = r);
			}
			if (!t) return null;
			for (let t of e) t.tm += Math.max(1, V(t).spd) * n;
			if (t.tm = 0, this.turn += 1, this.turn > this.maxTurns) return this.finish("draw"), null;
			this.emit({
				t: "turn",
				uid: t.uid,
				turn: this.turn
			});
			for (let e of t.statuses.filter((e) => e.id === "poison")) {
				if (!t.alive) break;
				let n = Math.min(t.hp, e.value);
				t.hp = Math.max(0, t.hp - e.value);
				let r = this.unit(e.source);
				this.tally(r, t, n), this.note(r, t, n, !1), this.emit({
					t: "poison",
					uid: t.uid,
					amount: e.value,
					hp: t.hp
				}), t.hp <= 0 && (r && (this.stat(r).kills += 1), this.kill(t));
			}
			for (let e of t.statuses.filter((e) => e.id === "burn")) {
				if (!t.alive) break;
				let n = Math.min(t.hp, e.value);
				t.hp = Math.max(0, t.hp - e.value);
				let r = this.unit(e.source);
				this.tally(r, t, n), this.note(r, t, n, !1), this.emit({
					t: "poison",
					uid: t.uid,
					amount: e.value,
					hp: t.hp,
					kind: "burn"
				}), t.hp <= 0 && (r && (this.stat(r).kills += 1), this.kill(t));
			}
			if (t.alive && t.statuses.some((e) => e.id === "regen")) {
				let e = t.hp;
				t.hp = Math.min(t.stats.hp, t.hp + this.healAmount(t, t.stats.hp * L.regen)), t.hp > e && this.emit({
					t: "heal",
					uid: t.uid,
					amount: t.hp - e,
					hp: t.hp
				});
			}
			if (!t.alive) this.checkEnd();
			else if (t.statuses.some((e) => e.id === "stun")) this.emit({
				t: "stunned",
				uid: t.uid
			}), this.endTurn(t), this.afterTurn(t);
			else return t;
		}
		return null;
	}
	tieBreak(e, t) {
		let n = V(e).spd, r = V(t).spd;
		return n === r ? e.side === t.side ? e.slot < t.slot : e.side === "ally" : n > r;
	}
	previewOrder(e) {
		let t = this.units.filter((e) => e.alive).map((e) => ({
			u: e,
			tm: e.tm,
			spd: Math.max(1, V(e).spd)
		})), n = [];
		for (; n.length < e && t.length;) {
			let e = t[0], r = Infinity;
			for (let n of t) {
				let t = Math.max(0, (z - n.tm) / n.spd);
				(t < r - 1e-9 || Math.abs(t - r) <= 1e-9 && this.tieBreak(n.u, e.u)) && (r = t, e = n);
			}
			for (let e of t) e.tm += e.spd * r;
			e.tm = 0, n.push(e.u.uid);
		}
		return n;
	}
	isReady(e, t) {
		return t > 0 && e.statuses.some((e) => e.id === "silence") ? !1 : (e.cooldowns[t] ?? 1) <= 0;
	}
	healAmount(e, t) {
		let n = e.statuses.some((e) => e.id === "burn");
		return Math.round(t * (n ? 1 - L.burnHeal : 1));
	}
	validTargets(e, t) {
		if (t.target === "none") return [];
		let n = t.target === "enemy" ? e.side === "ally" ? "enemy" : "ally" : e.side, r = this.aliveOf(n);
		if (t.target === "enemy") {
			let e = r.filter((e) => e.statuses.some((e) => e.id === "taunt"));
			if (e.length) return e;
		}
		return r;
	}
	act(e, t, n) {
		let r = this.log.length, i = this.unit(e);
		if (!i || !i.alive || this.result) throw Error("act: этот боец не может ходить");
		i.side === "ally" && this.allyActions.push([t, n ?? null]);
		let a = i.skills[t];
		if (!a) throw Error("act: нет такого навыка");
		if (!this.isReady(i, t)) throw Error("act: навык на перезарядке");
		let o;
		if (a.target !== "none") {
			let e = this.validTargets(i, a);
			if (o = e.find((e) => e.uid === n) ?? e[0], !o) throw Error("act: нет доступной цели");
		}
		let s = /* @__PURE__ */ new Set(), c = (e) => this.resolveScope(i, e, o);
		for (let e of a.effects) for (let t of c(e.to ?? "target")) s.add(t.uid);
		this.emit({
			t: "skill",
			uid: i.uid,
			skill: a.id,
			skillIndex: t,
			targets: [...s],
			fx: a.fx
		}), this.curSkill = t;
		for (let e of a.effects) for (let t of c(e.to ?? "target")) (t.alive || e.kind === "heal" || e.kind === "revive") && this.applyEffect(i, t, e);
		return t > 0 && t === i.skills.length - 1 && (this.stat(i).ults += 1), t > 0 && t === i.skills.length - 1 && i.kind === "hero" && !this.result && this.duoFollowUp(i, o), i.cooldowns[t] = a.cooldown, this.endTurn(i), this.checkEnd(), this.afterTurn(i), this.log.slice(r);
	}
	resolveScope(e, t, n) {
		let r = this.aliveOf(e.side === "ally" ? "enemy" : "ally"), i = this.aliveOf(e.side);
		switch (t) {
			case "target": return n ? [n] : [];
			case "self": return [e];
			case "allEnemies": return r;
			case "allAllies": return i;
			case "otherAllies": return i.filter((t) => t !== e);
			case "lowestAlly": return i.length ? [i.reduce((e, t) => e.hp / e.stats.hp <= t.hp / t.stats.hp ? e : t)] : [];
			case "randomEnemies3": {
				let e = [];
				for (let t = 0; t < 3 && r.length; t++) e.push(this.rng.pick(r));
				return e;
			}
			case "deadAlly": {
				let t = this.units.filter((t) => t.side === e.side && !t.alive && !t.revived && !t.pooled);
				return t.length ? [t.reduce((e, t) => (e.diedAt ?? 0) >= (t.diedAt ?? 0) ? e : t)] : [];
			}
		}
	}
	applyEffect(e, t, n) {
		switch (n.kind) {
			case "damage": {
				let r = n.hits ?? 1, i = V(e), a = V(t), o = n.stat ?? "atk", s = o === "hp" ? e.stats.hp : i[o], c = this.passiveMult(e, t);
				if (t.statuses.some((e) => e.id === "mark") && (c *= 1 + L.mark), n.execute && t.hp / t.stats.hp < .35 && (c *= 1 + n.execute), e.side === "ally" && t.side === "enemy" && (t.boss && this.relic.bossDmg && (c *= 1 + this.relic.bossDmg), this.relic.execute && t.hp / t.stats.hp < .35 && (c *= 1 + this.relic.execute)), n.perDebuff) {
					let e = Math.min(4, t.statuses.filter((e) => I.includes(e.id)).length);
					c *= 1 + n.perDebuff * e;
				}
				let l = 0;
				for (let o = 0; o < r && t.alive; o++) {
					let o = Ye({
						power: s,
						multiplier: n.mult / r * c,
						def: a.def,
						critRate: i.critRate,
						critDmg: i.critDmg,
						affinity: j(e.element, t.element),
						defIgnore: n.defIgnore
					}, this.rng);
					l += this.dealDamage(e, t, o.amount, o.crit);
				}
				if (this.relic.lifesteal && e.side === "ally" && t.side === "enemy" && l > 0 && e.alive) {
					let t = e.hp;
					e.hp = Math.min(e.stats.hp, e.hp + this.healAmount(e, l * this.relic.lifesteal)), e.hp > t && (this.stat(e).healed += e.hp - t, this.emit({
						t: "heal",
						uid: e.uid,
						amount: e.hp - t,
						hp: e.hp
					}));
				}
				if (n.lifesteal && l > 0 && e.alive) {
					let t = e.hp;
					e.hp = Math.min(e.stats.hp, e.hp + this.healAmount(e, l * n.lifesteal)), e.hp > t && (this.stat(e).healed += e.hp - t, this.emit({
						t: "heal",
						uid: e.uid,
						amount: e.hp - t,
						hp: e.hp
					}));
				}
				let u = e.passive;
				if (u && e.alive && e.side !== t.side) {
					if (u.kind === "lifesteal" && l > 0) {
						let t = e.hp;
						e.hp = Math.min(e.stats.hp, e.hp + Math.round(l * (u.value ?? 0))), e.hp > t && (this.stat(e).healed += e.hp - t, this.emit({
							t: "heal",
							uid: e.uid,
							amount: e.hp - t,
							hp: e.hp
						}));
					}
					u.kind === "onHit" && u.status && this.curSkill === 0 && t.alive && (this.fromPassive = !0, this.applyStatus(e, t, u.status, u.turns ?? 2, u.chance ?? .3), this.fromPassive = !1);
				}
				return;
			}
			case "heal": {
				if (!t.alive) return;
				let r = e.passive?.kind === "healBoost" ? 1 + (e.passive.value ?? 0) : 1, i = this.healAmount(t, t.stats.hp * n.pct * r), a = t.hp;
				t.hp = Math.min(t.stats.hp, t.hp + i), this.stat(e).healed += t.hp - a, this.emit({
					t: "heal",
					uid: t.uid,
					amount: t.hp - a,
					hp: t.hp
				});
				return;
			}
			case "shield": {
				let r = Math.round(e.stats.hp * n.pct);
				this.stat(e).shielded += Math.max(0, r - t.shield), t.shield = Math.max(t.shield, r), t.shieldTurns = Math.max(t.shieldTurns, n.turns), this.emit({
					t: "shield",
					uid: t.uid,
					amount: t.shield
				});
				return;
			}
			case "status":
				this.applyStatus(e, t, n.status, n.turns, n.chance ?? 1);
				return;
			case "turnMeter": {
				let r = t.tm, i = n.amount * z;
				if (i < 0 && t.side !== e.side && t.ccImmune) {
					this.emit({
						t: "immune",
						uid: t.uid,
						what: "tm"
					});
					return;
				}
				if (i < 0 && t.side !== e.side) {
					let n = Xe(1, V(e).acc, V(t).res, j(e.element, t.element));
					this.rng.chance(n) || (i = 0);
				}
				t.tm = Math.max(0, Math.min(z, t.tm + i)), this.emit({
					t: "tm",
					uid: t.uid,
					delta: t.tm - r,
					tm: t.tm
				});
				return;
			}
			case "cleanse": {
				let e = t.statuses.filter((e) => I.includes(e.id)).map((e) => e.id);
				t.statuses = t.statuses.filter((e) => !I.includes(e.id)), e.length && this.emit({
					t: "cleanse",
					uid: t.uid,
					removed: e
				});
				return;
			}
			case "dispel": {
				if (!t.alive) return;
				let e = t.statuses.filter((e) => at.includes(e.id)).map((e) => e.id);
				t.statuses = t.statuses.filter((e) => !at.includes(e.id));
				let n = t.shield > 0;
				t.shield = 0, t.shieldTurns = 0, (e.length || n) && this.emit({
					t: "dispel",
					uid: t.uid,
					removed: e
				});
				return;
			}
			case "revive":
				if (t.alive || t.revived || t.side !== e.side) return;
				t.alive = !0, t.revived = !0, t.hp = Math.max(1, Math.round(t.stats.hp * n.pct)), t.tm = 0, this.stat(t).alive = !0, this.stat(e).healed += t.hp, this.emit({
					t: "revive",
					uid: t.uid,
					hp: t.hp
				});
				return;
		}
	}
	applyStatus(e, t, n, r, i) {
		if (!t.alive) return;
		if (n === "stun" && t.ccImmune && t.side !== e.side) {
			this.emit({
				t: "immune",
				uid: t.uid,
				what: "stun"
			});
			return;
		}
		let a = I.includes(n);
		if (a && t.side !== e.side && t.statuses.some((e) => e.id === "ward")) {
			this.emit({
				t: "status",
				uid: t.uid,
				status: n,
				turns: r,
				landed: !1
			});
			return;
		}
		if (a && t.side !== e.side) {
			let a = Xe(i, V(e).acc, V(t).res, j(e.element, t.element));
			if (!this.rng.chance(a)) {
				this.emit({
					t: "status",
					uid: t.uid,
					status: n,
					turns: r,
					landed: !1
				});
				return;
			}
		} else if (i < 1 && !this.rng.chance(i)) return;
		let o = e.uid === t.uid;
		if (n === "poison") {
			let i = t.statuses.filter((e) => e.id === "poison");
			if (i.length >= L.poisonStacks) {
				let e = i.reduce((e, t) => e.turns <= t.turns ? e : t);
				e.turns = Math.max(e.turns, r);
			} else t.statuses.push({
				id: n,
				turns: r,
				value: Math.max(1, Math.round((t.pooled || this.fromPassive && t.boss ? Math.min(t.stats.hp * L.poison, e.stats.atk * ft) : t.stats.hp * L.poison) * (this.fromPassive ? pt : 1))),
				source: e.uid,
				fresh: o
			});
		} else {
			let i = {
				atkUp: "atkDown",
				atkDown: "atkUp",
				defUp: "defDown",
				defDown: "defUp",
				haste: "slow",
				slow: "haste"
			}[n];
			i && (t.statuses = t.statuses.filter((e) => e.id !== i));
			let a = t.statuses.find((e) => e.id === n), s = n === "burn" ? Math.max(1, Math.round(e.stats.atk * L.burn)) : 0;
			a ? (a.turns = Math.max(a.turns, r), a.fresh = a.fresh || o, s > a.value && (a.value = s, a.source = e.uid)) : t.statuses.push({
				id: n,
				turns: r,
				value: s,
				source: e.uid,
				fresh: o
			});
		}
		a && t.side !== e.side && (this.stat(e).debuffs += 1), this.emit({
			t: "status",
			uid: t.uid,
			status: n,
			turns: r,
			landed: !0
		});
	}
	dealDamage(e, t, n, r, i = !1, a = !1) {
		let o = this.setup.mech;
		if (o === "dream" && t.mirage && !i && !a && e.side === "ally" && t.side === "enemy" && (t.mirage = !1, n = Math.max(1, Math.round(n * O.mirage)), this.emit({
			t: "mech",
			mech: o,
			uid: t.uid,
			what: "mirage"
		})), o === "glass" && !i && !a && t.side === "enemy" && e.side === "ally" && (n = Math.max(1, Math.round(n * (r ? O.glassCrit : O.glassNormal)))), o === "roots" && !i && !a && t.side === "enemy" && e.side === "ally") {
			let r = this.aliveOf("enemy").filter((e) => e !== t);
			if (r.length) {
				let t = Math.floor(n * O.split / r.length);
				if (t > 0) {
					n -= t * r.length;
					for (let n of r) this.dealDamage(e, n, t, !1, !1, !0);
				}
			}
		}
		if (!i && e.side !== t.side) {
			let e = this.guardOf(t);
			e > 0 && (n = Math.max(1, Math.round(n * (1 - e))));
		}
		let s = n, c = 0;
		t.shield > 0 && (c = Math.min(t.shield, s), t.shield -= c, s -= c, t.shield <= 0 && (t.shieldTurns = 0));
		let l = Math.min(t.hp, s);
		if (t.hp = Math.max(0, t.hp - s), this.tally(e, t, l), this.note(e, t, l + c, r), t.hp <= 0 && t.alive && (this.stat(e).kills += 1), this.emit({
			t: "damage",
			uid: t.uid,
			from: e.uid,
			amount: n,
			absorbed: c,
			crit: r,
			affinity: j(e.element, t.element),
			hp: t.hp,
			...i ? { reflect: !0 } : {}
		}), t.hp <= 0 && o === "drowned" && t.side === "enemy" && !t.boss && !t.rose && (t.rose = !0, t.hp = Math.max(1, Math.round(t.stats.hp * O.rise)), t.statuses = [], this.emit({
			t: "mech",
			mech: o,
			uid: t.uid,
			what: "rise"
		}), this.emit({
			t: "revive",
			uid: t.uid,
			hp: t.hp
		})), t.hp <= 0 && this.kill(t), o && t.boss && t.side === "enemy" && t.alive && !t.phased && t.hp / t.stats.hp < .5 && this.bossPhase(t), e.side === "ally" && t.side === "enemy" && !i && !a && (r && t.alive && this.relic.critBurn && this.applyStatus(e, t, "burn", 2, Math.min(1, this.relic.critBurn)), !t.alive && this.relic.killHeal)) for (let t of this.aliveOf("ally")) {
			let n = t.hp;
			t.hp = Math.min(t.stats.hp, t.hp + this.healAmount(t, t.stats.hp * this.relic.killHeal)), t.hp > n && (this.stat(e).healed += t.hp - n, this.emit({
				t: "heal",
				uid: t.uid,
				amount: t.hp - n,
				hp: t.hp
			}));
		}
		let u = t.passive;
		if (u?.kind === "lastStand" && !t.lastStandUsed && t.alive && t.hp / t.stats.hp < .35 && (t.lastStandUsed = !0, t.shield = Math.max(t.shield, Math.round(t.stats.hp * (u.value ?? .25))), t.shieldTurns = Math.max(t.shieldTurns, 2), this.emit({
			t: "shield",
			uid: t.uid,
			amount: t.shield
		}), this.applyStatus(t, t, "atkUp", 2, 1)), !t.alive && e.alive && e.side !== t.side && e.passive?.kind === "killRush") {
			let t = e.tm;
			e.tm = Math.min(z, e.tm + (e.passive.value ?? 0) * z), this.emit({
				t: "tm",
				uid: e.uid,
				delta: e.tm - t,
				tm: e.tm
			});
		}
		if (o && !i && !a && e.side === "enemy" && t.side === "ally" && l + c > 0 && this.mechOnHit(o, e, t, l + c), !i && !a && t.thorns > 0 && e.alive && e.side !== t.side && l + c > 0) {
			let n = Math.max(1, Math.round((l + c) * t.thorns));
			this.dealDamage(t, e, n, !1, !0);
		}
		return l + c;
	}
	track(e) {
		this.stats.set(e.uid, {
			uid: e.uid,
			name: e.name,
			art: e.art,
			side: e.side,
			element: e.element,
			dealt: 0,
			taken: 0,
			healed: 0,
			shielded: 0,
			crits: 0,
			maxCrit: 0,
			kills: 0,
			debuffs: 0,
			ults: 0,
			duos: 0,
			alive: !0
		});
	}
	stat(e) {
		return this.stats.has(e.uid) || this.track(e), this.stats.get(e.uid);
	}
	note(e, t, n, r) {
		if (this.stat(t).taken += n, !e || e.side === t.side) return;
		let i = this.stat(e);
		i.dealt += n, r && (i.crits += 1, i.maxCrit = Math.max(i.maxCrit, n));
	}
	report() {
		return [...this.stats.values()].map((e) => ({
			...e,
			alive: this.unit(e.uid)?.alive ?? !1
		}));
	}
	tally(e, t, n) {
		!e || e.side !== "ally" || t.side !== "enemy" || n <= 0 || (this.damage += n, this.damageBy[e.uid] = (this.damageBy[e.uid] ?? 0) + n);
	}
	afterTurn(e) {
		if (this.setup.mech === "storm" && e.side === "enemy" && !this.result) {
			let t = this.aliveOf("ally");
			if (t.length && this.rng.chance(O.stormChance)) {
				let n = this.rng.pick(t);
				this.emit({
					t: "mech",
					mech: "storm",
					uid: n.uid,
					what: "storm"
				}), this.dealDamage(e, n, Math.max(1, Math.round(n.stats.hp * O.storm)), !1, !1, !0), this.checkEnd();
			}
		}
		if (e.side === "enemy" && !this.result && this.mechRhythm(e), e.side !== "enemy" || !e.boss) return;
		this.bossTurns += 1, e.alive && e.enrage > 0 && (e.enrageStacks += 1, e.stats = {
			...e.stats,
			atk: Math.round(e.stats.atk * (1 + e.enrage))
		}, this.emit({
			t: "enrage",
			uid: e.uid,
			stacks: e.enrageStacks,
			atk: e.stats.atk
		}));
		let t = this.setup.bossTurns;
		t && this.bossTurns >= t && !this.result && this.finish("draw");
	}
	surrender() {
		this.result || this.finish("enemy", !0);
	}
	initRelics(e) {
		let t = this.allies;
		for (let n of e) {
			let e = n.effect, r = e.v * n.power;
			switch (e.kind) {
				case "stat":
					for (let n of t) {
						let t = n.hp / Math.max(1, n.stats.hp);
						n.stats = e.stat === "spd" ? {
							...n.stats,
							spd: n.stats.spd + Math.round(r)
						} : e.stat === "critRate" || e.stat === "critDmg" ? {
							...n.stats,
							[e.stat]: n.stats[e.stat] + r
						} : P(n.stats, { [e.stat]: r }), n.hp = Math.round(n.stats.hp * t);
					}
					break;
				case "startShield":
					for (let e of t) e.shield = Math.max(e.shield, Math.round(e.stats.hp * r)), e.shieldTurns = Math.max(e.shieldTurns, 2), this.emit({
						t: "shield",
						uid: e.uid,
						amount: e.shield
					});
					break;
				case "startTm":
					for (let e of t) e.tm = Math.min(z, e.tm + r * z);
					break;
				case "startRegen":
					for (let r of t) this.applyStatus(r, r, "regen", Math.round(e.v + (n.power - 1) * 2), 1);
					break;
				case "thorns":
					for (let e of t) e.thorns = Math.min(.8, e.thorns + r);
					break;
				default: this.relic[e.kind] += r;
			}
		}
	}
	initMech(e) {
		let t = this.setup.mech;
		if (t) for (let n of e) n.alive && n.side === "enemy" && (t === "veil" && (n.shield = Math.max(n.shield, Math.round(n.stats.hp * O.veil * (n.boss ? .7 : 1))), n.shieldTurns = 99, this.emit({
			t: "mech",
			mech: t,
			uid: n.uid,
			what: "veil"
		}), this.emit({
			t: "shield",
			uid: n.uid,
			amount: n.shield
		})), t === "molten" && !n.boss && (n.thorns = Math.max(n.thorns, O.thorns)), t === "dusk" && this.applyStatus(n, n, "regen", 99, 1), t === "dream" && !n.boss && (n.mirage = !0));
	}
	bossPhase(e) {
		let t = this.setup.mech;
		if (!t) return;
		e.phased = !0, this.emit({
			t: "mech",
			mech: t,
			uid: e.uid,
			what: "phase"
		});
		let n = this.aliveOf("ally"), r = (e) => {
			for (let t of this.units) t.side !== "enemy" || t.alive || t.boss || t.pooled || (t.alive = !0, t.hp = Math.max(1, Math.round(t.stats.hp * e)), t.tm = 0, t.statuses = [], this.stat(t).alive = !0, this.emit({
				t: "revive",
				uid: t.uid,
				hp: t.hp
			}));
		};
		switch (t) {
			case "veil":
			case "rift":
				e.shield = Math.max(e.shield, Math.round(e.stats.hp * (t === "veil" ? O.veilPhase : O.riftPhase))), e.shieldTurns = 99, this.emit({
					t: "shield",
					uid: e.uid,
					amount: e.shield
				});
				return;
			case "drowned": return r(O.raise);
			case "roots": return r(O.rootsRaise);
			case "molten":
				this.applyStatus(e, e, "atkUp", 3, 1);
				for (let t of n) this.applyStatus(e, t, "burn", 2, .8);
				return;
			case "dusk": {
				let t = e.statuses.filter((e) => I.includes(e.id)).map((e) => e.id);
				e.statuses = e.statuses.filter((e) => !I.includes(e.id)), t.length && this.emit({
					t: "cleanse",
					uid: e.uid,
					removed: t
				});
				let n = e.hp;
				e.hp = Math.min(e.stats.hp, e.hp + Math.round(e.stats.hp * O.duskPhaseHeal)), this.emit({
					t: "heal",
					uid: e.uid,
					amount: e.hp - n,
					hp: e.hp
				});
				return;
			}
			case "storm":
				this.applyStatus(e, e, "haste", 3, 1);
				for (let t of n) this.dealDamage(e, t, Math.max(1, Math.round(t.stats.hp * O.storm)), !1, !1, !0);
				return;
			case "glass":
				e.stats = {
					...e.stats,
					def: Math.round(e.stats.def * .6),
					atk: Math.round(e.stats.atk * 1.3)
				};
				return;
			case "frost":
				e.shield = Math.max(e.shield, Math.round(e.stats.hp * O.frostPhase)), e.shieldTurns = 99, this.emit({
					t: "shield",
					uid: e.uid,
					amount: e.shield
				});
				for (let t of n) this.applyStatus(e, t, "slow", 2, .9);
				n.length && this.applyStatus(e, this.rng.pick(n), "stun", 1, .8);
				return;
			case "memory":
				r(O.memoryRaise), this.applyStatus(e, e, "atkUp", 3, 1);
				return;
			case "rot":
				for (let t of n) this.applyStatus(e, t, "poison", 3, .9), this.applyStatus(e, t, "poison", 3, .9);
				this.applyStatus(e, e, "regen", 3, 1);
				return;
			case "clockwork":
				this.applyStatus(e, e, "haste", 3, 1), this.applyStatus(e, e, "atkUp", 3, 1), this.healMech(e, O.clockPhaseHeal);
				return;
			case "lunar": {
				let t = e.statuses.filter((e) => I.includes(e.id)).map((e) => e.id);
				e.statuses = e.statuses.filter((e) => !I.includes(e.id)), t.length && this.emit({
					t: "cleanse",
					uid: e.uid,
					removed: t
				}), this.applyStatus(e, e, "ward", 2, 1), this.healMech(e, O.lunarPhaseHeal);
				return;
			}
			case "tide":
				for (let t of n) this.dealDamage(e, t, Math.max(1, Math.round(t.stats.hp * O.tidePhase)), !1, !1, !0), this.applyStatus(e, t, "slow", 2, .8);
				return;
			case "dragonfire":
				for (let t of n) this.dealDamage(e, t, Math.max(1, Math.round(t.stats.hp * O.breath)), !1, !1, !0), this.applyStatus(e, t, "burn", 2, .9);
				return;
			case "dream":
				e.mirage = !0;
				for (let t of n) this.applyStatus(e, t, "silence", 1, .7);
				return;
			case "hunger": {
				let t = 0;
				for (let r of n) {
					let n = Math.max(1, Math.round(r.stats.hp * O.hungerPhase));
					t += this.dealDamage(e, r, n, !1, !1, !0);
				}
				this.healMech(e, 0, t);
				return;
			}
			case "end":
				e.shield = Math.max(e.shield, Math.round(e.stats.hp * O.endPhase)), e.shieldTurns = 99, this.emit({
					t: "shield",
					uid: e.uid,
					amount: e.shield
				}), r(O.endRaise), this.applyStatus(e, e, "haste", 3, 1);
				return;
		}
	}
	healMech(e, t, n = 0) {
		if (!e.alive) return;
		let r = e.hp;
		e.hp = Math.min(e.stats.hp, e.hp + Math.round(e.stats.hp * t + n)), e.hp > r && this.emit({
			t: "heal",
			uid: e.uid,
			amount: e.hp - r,
			hp: e.hp
		});
	}
	mechOnHit(e, t, n, r) {
		switch (e) {
			case "frost":
				n.alive && this.rng.chance(O.chill) && (this.emit({
					t: "mech",
					mech: e,
					uid: n.uid,
					what: "chill"
				}), this.applyStatus(t, n, "slow", 2, 1));
				return;
			case "rot":
				n.alive && this.rng.chance(O.rot) && (this.emit({
					t: "mech",
					mech: e,
					uid: n.uid,
					what: "rot"
				}), this.applyStatus(t, n, "poison", 2, 1));
				return;
			case "dragonfire":
				n.alive && this.rng.chance(O.ignite) && (this.emit({
					t: "mech",
					mech: e,
					uid: n.uid,
					what: "flame"
				}), this.applyStatus(t, n, "burn", 2, 1));
				return;
			case "lunar":
				t.alive && !t.boss ? this.healMech(t, 0, r * O.moonLeech) : t.alive && this.healMech(t, 0, r * O.moonLeech * .5);
				return;
			case "hunger": {
				let t = n.statuses.filter((e) => at.includes(e.id));
				if (n.alive && t.length && this.rng.chance(O.steal)) {
					let r = this.rng.pick(t);
					n.statuses = n.statuses.filter((e) => e !== r), this.emit({
						t: "mech",
						mech: e,
						uid: n.uid,
						what: "hunger"
					}), this.emit({
						t: "dispel",
						uid: n.uid,
						removed: [r.id]
					});
				}
				return;
			}
		}
	}
	mechRhythm(e) {
		let t = this.setup.mech;
		if (t !== "clockwork" && t !== "tide" && t !== "end") return;
		this.enemyTurns += 1;
		let n = this.aliveOf("enemy");
		if (t === "clockwork" && this.enemyTurns % O.clockEvery === 0) {
			this.emit({
				t: "mech",
				mech: t,
				uid: e.uid,
				what: "gear"
			});
			for (let e of n) {
				let t = e.tm;
				e.tm = Math.min(z, e.tm + O.clockTm * z), this.emit({
					t: "tm",
					uid: e.uid,
					delta: e.tm - t,
					tm: e.tm
				});
			}
		}
		if (t === "tide" && this.enemyTurns % O.tideEvery === 0) {
			let e = this.aliveOf("ally");
			e[0] && this.emit({
				t: "mech",
				mech: t,
				uid: e[0].uid,
				what: "wave"
			});
			for (let t of e) {
				let e = t.tm;
				t.tm = Math.max(0, t.tm - O.tideTm * z), this.emit({
					t: "tm",
					uid: t.uid,
					delta: t.tm - e,
					tm: t.tm
				});
			}
		}
		if (t === "end" && this.enemyTurns % O.doomEvery === 0) {
			this.emit({
				t: "mech",
				mech: t,
				uid: e.uid,
				what: "doom"
			});
			for (let e of n) e.stats = {
				...e.stats,
				atk: Math.round(e.stats.atk * (1 + O.doom))
			};
		}
	}
	kill(e) {
		if (e.alive) {
			if (e.diedAt = this.turn * 100 + this.log.length, e.alive = !1, e.hp = 0, e.statuses = [], e.shield = 0, e.tm = 0, this.emit({
				t: "death",
				uid: e.uid
			}), e.side === "ally" && this.relic.guardian && !this.guardianUsed && !e.revived && (this.guardianUsed = !0, e.alive = !0, e.revived = !0, e.hp = Math.max(1, Math.round(e.stats.hp * Math.min(1, this.relic.guardian))), this.stat(e).alive = !0, this.emit({
				t: "revive",
				uid: e.uid,
				hp: e.hp
			})), this.setup.mech === "memory" && e.side === "enemy" && !e.boss && !this.result) {
				let t = this.aliveOf("enemy");
				if (t.length) {
					this.emit({
						t: "mech",
						mech: "memory",
						uid: e.uid,
						what: "rage"
					});
					for (let e of t) e.stats = {
						...e.stats,
						atk: Math.round(e.stats.atk * (1 + O.memory))
					};
				}
			}
			if (this.setup.mech === "rift" && e.side === "enemy" && !e.boss && !this.result) {
				let t = this.aliveOf("ally");
				if (t.length) {
					this.emit({
						t: "mech",
						mech: "rift",
						uid: e.uid,
						what: "blast"
					});
					for (let n of t) this.dealDamage(e, n, Math.max(1, Math.round(n.stats.hp * O.blast)), !1, !1, !0);
				}
			}
		}
	}
	endTurn(e) {
		for (let t = 0; t < e.cooldowns.length; t++) e.cooldowns[t] = Math.max(0, (e.cooldowns[t] ?? 0) - 1);
		let t = [];
		for (let n of e.statuses) n.fresh ? (n.fresh = !1, t.push(n)) : (--n.turns, n.turns > 0 ? t.push(n) : this.emit({
			t: "statusEnd",
			uid: e.uid,
			status: n.id
		}));
		e.statuses = t, e.shieldTurns > 0 && (--e.shieldTurns, e.shieldTurns === 0 && e.shield > 0 && (e.shield = 0));
	}
	checkEnd() {
		if (!this.result) {
			if (this.aliveOf("ally").length === 0) return this.finish("enemy");
			if (this.aliveOf("enemy").length === 0) {
				if (this.wave + 1 < this.setup.waves.length) {
					this.spawnWave(this.wave + 1);
					for (let e of this.allies) e.tm = 0;
					return;
				}
				this.finish("ally");
			}
		}
	}
	finish(e, t = !1) {
		let n = this.aliveOf("ally").length, r = this.setup.allies.length - n, i = e === "ally" ? Math.max(1, 3 - r) : 0;
		this.result = {
			winner: e,
			stars: i,
			turns: this.turn,
			alliesAlive: n,
			damage: this.damage,
			damageBy: { ...this.damageBy },
			bossTurns: this.bossTurns,
			alliesHp: this.allies.map((e) => e.alive ? e.hp / Math.max(1, e.stats.hp) : 0),
			actions: this.allyActions.map((e) => [...e]),
			report: this.report(),
			...t ? { surrendered: t } : {}
		}, this.emit({
			t: "end",
			winner: e,
			stars: i,
			turns: this.turn
		});
	}
	run() {
		for (;;) {
			let e = this.nextActor();
			if (!e) break;
			let t = lt(this, e);
			this.act(e.uid, t.skillIndex, t.targetUid);
		}
		return this.result;
	}
};
function bt(e, t) {
	let n = new yt(e, t);
	return {
		result: n.run(),
		log: n.log,
		battle: n
	};
}
function xt(e, t, n, r = !1) {
	let i = new yt(e, t), a = 0;
	for (;;) {
		let e = i.nextActor();
		if (!e) break;
		if (e.side === "ally") {
			let t = n[a++];
			if (!t) {
				if (r) {
					i.surrender();
					break;
				}
				return {
					ok: !1,
					result: i.run(),
					reason: "short"
				};
			}
			let [o, s] = t;
			if (!i.isReady(e, o)) return {
				ok: !1,
				result: i.run(),
				reason: "cooldown"
			};
			try {
				i.act(e.uid, o, s ?? void 0);
			} catch {
				return {
					ok: !1,
					result: i.run(),
					reason: "act"
				};
			}
		} else {
			let t = lt(i, e);
			i.act(e.uid, t.skillIndex, t.targetUid);
		}
	}
	return a < n.length ? {
		ok: !1,
		result: i.result,
		reason: "long"
	} : {
		ok: !0,
		result: i.result
	};
}
Object.keys(Ee);
function St(e) {
	let t = Te[e.main];
	return t ? (t.base[ke[e.rarity]] ?? 0) * (1 + t.perLevel * e.level) : 0;
}
function Ct(e, t) {
	return e.items.filter((e) => e.heroUid === t);
}
function wt(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) t.set(n.set, (t.get(n.set) ?? 0) + 1);
	return t;
}
function H(e, t, n) {
	let r = Oe[t];
	if (r.pct) {
		let t = r.key;
		e.pct[t] = (e.pct[t] ?? 0) + n;
	} else e.flat[r.key] = (e.flat[r.key] ?? 0) + n;
}
function Tt(e) {
	let t = {
		flat: {},
		pct: {}
	};
	for (let n of e) {
		H(t, n.main, St(n));
		for (let e of n.subs) H(t, e.stat, e.value);
	}
	for (let [n, r] of wt(e)) {
		let e = De.find((e) => e.id === n);
		if (e) {
			if (r >= 2) for (let [n, r] of Object.entries(e.two)) H(t, n, r);
			if (r >= 4) for (let [n, r] of Object.entries(e.four)) H(t, n, r);
		}
	}
	for (let e of [
		"hp",
		"atk",
		"def",
		"spd",
		"acc",
		"res"
	]) t.flat[e] !== void 0 && (t.flat[e] = Math.round(t.flat[e]));
	return t;
}
var Et = [
	"xpTome",
	"starDust",
	"awakenStone",
	"scroll",
	"ancientScroll",
	"factionScroll",
	"voidScroll",
	"goldScroll",
	"skillBook",
	"ore",
	"soulEssence",
	"awakenSigil"
];
function Dt() {
	return {
		heat: {},
		bought: {},
		released: 0,
		forged: 0
	};
}
var Ot = [
	"rikht",
	"ivy",
	"grav",
	"chirk",
	"dorn"
];
function kt(e) {
	return Ot.map((t, n) => ({
		uid: `h${n + 1}`,
		heroId: t,
		level: 1,
		xp: 0,
		stars: 1,
		awaken: 0,
		obtainedAt: e
	}));
}
var U = {
	sound: !0,
	volume: .7,
	music: !0,
	musicVolume: .5,
	haptics: !0,
	battleSpeed: 1,
	autoBattle: !1,
	manualUlts: !1,
	notifications: !0,
	locale: "ru"
};
function At() {
	let e = globalThis.crypto;
	return e?.randomUUID ? e.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (e) => {
		let t = Math.random() * 16 | 0;
		return (e === "x" ? t : t & 3 | 8).toString(16);
	});
}
function jt(e = Date.now()) {
	return {
		version: 28,
		saveId: At(),
		createdAt: e,
		updatedAt: e,
		lastSeenAt: e,
		player: {
			name: "Хранитель",
			level: 1,
			xp: 0
		},
		currencies: {
			gold: 1e3,
			shards: 300,
			energy: 60,
			energyUpdatedAt: e
		},
		settings: { ...U },
		heroes: kt(e),
		team: Ot.map((e, t) => `h${t + 1}`),
		campaign: { stars: {} },
		seq: Ot.length + 1,
		materials: {
			xpTome: 5,
			starDust: 0,
			awakenStone: 0,
			scroll: 3,
			ore: 20,
			ancientScroll: 1,
			factionScroll: 0,
			voidScroll: 0,
			goldScroll: 0,
			skillBook: 2,
			soulEssence: 0,
			awakenSigil: 0
		},
		sanctum: Dt(),
		clan: {
			coins: 0,
			bought: {}
		},
		tutorial: {
			step: 0,
			done: !1
		},
		camp: { level: 1 },
		events: {
			key: "",
			points: 0,
			claimed: []
		},
		pass: {
			season: -1,
			xp: 0,
			premium: !1,
			free: [],
			prem: [],
			week: "",
			wprog: {},
			wdone: [],
			bonus: 0
		},
		achievements: [],
		training: { slots: [] },
		expeditions: {
			day: "",
			freeUsed: !1,
			paid: 0,
			seq: 0,
			board: []
		},
		story: {
			seen: [],
			flags: [],
			path: 0,
			picks: {}
		},
		mail: {
			items: [],
			seq: 0,
			sent: []
		},
		trial: {
			day: "",
			used: 0,
			best: {}
		},
		skins: [],
		raid: {
			week: "",
			damage: 0,
			best: 0,
			claimed: [],
			day: "",
			used: 0,
			extra: 0
		},
		presets: Mt(),
		idle: { lastClaimAt: e },
		summon: Nt(e),
		shop: { bought: {} },
		items: [],
		gearRng: (e ^ 1374496523) >>> 0,
		dungeons: {},
		tower: { floor: 0 },
		arena: Pt(),
		quests: {
			day: "",
			progress: {},
			claimed: [],
			chests: []
		},
		login: {
			lastClaimDay: "",
			claimed: 0
		},
		stats: {
			battlesWon: 0,
			battlesLost: 0
		},
		duos: {},
		relics: {
			levels: {},
			facet: {},
			slots: [
				null,
				null,
				null
			]
		},
		rift: {
			week: -1,
			run: null,
			best: 0,
			claimed: [],
			paid: [
				0,
				0,
				0
			],
			circle: 1,
			cleared: 0
		},
		research: {
			levels: {},
			active: null
		},
		tale: {
			week: -1,
			cleared: [],
			tokens: 0,
			bought: {}
		},
		seenFeatures: [],
		friendPoints: 0,
		friendShop: {}
	};
}
function Mt() {
	return [
		{
			name: "Состав 1",
			uids: []
		},
		{
			name: "Состав 2",
			uids: []
		},
		{
			name: "Состав 3",
			uids: []
		}
	];
}
function Nt(e) {
	return {
		rng: (e ^ 2654435769) >>> 0,
		sinceLegendary: 0,
		sinceEpic: 0,
		total: 0,
		pity: {},
		epicPity: {}
	};
}
function Pt() {
	return {
		rating: 1e3,
		wins: 0,
		losses: 0,
		day: "",
		battlesToday: 0,
		leagueClaimedDay: "",
		refresh: 0
	};
}
// src/game/busy.ts
function Ft(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e.heroes ?? []) n.awakenAt && t.add(n.uid);
	for (let n of e.training?.slots ?? []) t.add(n.heroUid);
	for (let n of e.expeditions?.board ?? []) if (!n.done) for (let e of n.party ?? []) t.add(e);
	return t;
}
// src/game/research.ts
function It(e, t) {
	return Math.max(0, Math.min(5, e.research?.levels[t] ?? 0));
}
function W(e, t) {
	let n = we(t);
	return n ? It(e, t) * n.per : 0;
}
// src/game/depth.ts
var Lt = [
	{
		id: "m1",
		branch: "might",
		tier: 1,
		pct: { atk: .04 }
	},
	{
		id: "m2",
		branch: "might",
		tier: 2,
		flat: { critRate: .04 }
	},
	{
		id: "m3",
		branch: "might",
		tier: 3,
		flat: { critDmg: .1 }
	},
	{
		id: "m4",
		branch: "might",
		tier: 4,
		pct: { atk: .07 }
	},
	{
		id: "g1",
		branch: "guard",
		tier: 1,
		pct: { hp: .04 }
	},
	{
		id: "g2",
		branch: "guard",
		tier: 2,
		pct: { def: .06 }
	},
	{
		id: "g3",
		branch: "guard",
		tier: 3,
		flat: { res: 15 }
	},
	{
		id: "g4",
		branch: "guard",
		tier: 4,
		pct: { hp: .07 }
	},
	{
		id: "a1",
		branch: "grace",
		tier: 1,
		flat: { spd: 3 }
	},
	{
		id: "a2",
		branch: "grace",
		tier: 2,
		flat: { acc: 15 }
	},
	{
		id: "a3",
		branch: "grace",
		tier: 3,
		pct: {
			hp: .03,
			def: .03
		}
	},
	{
		id: "a4",
		branch: "grace",
		tier: 4,
		flat: { spd: 5 }
	}
], Rt = [
	{
		need: 3,
		pct: .03
	},
	{
		need: 5,
		pct: .06
	},
	{
		need: 7,
		pct: .1
	}
];
function zt(e, t) {
	let n = i.filter((e) => e.faction === t && !e.pool), r = new Set(e.heroes.map((e) => e.heroId)), a = n.filter((e) => r.has(e.id)).length, o = 0;
	for (let e of Rt) a >= e.need && (o = e.pct);
	return {
		have: a,
		total: n.length,
		pct: o
	};
}
function Bt(e, t) {
	let n = {
		flat: {},
		pct: {}
	};
	for (let e of t.talents ?? []) {
		let t = Lt.find((t) => t.id === e);
		if (t) {
			for (let [e, r] of Object.entries(t.pct ?? {})) n.pct[e] = (n.pct[e] ?? 0) + r;
			for (let [e, r] of Object.entries(t.flat ?? {})) n.flat[e] = (n.flat[e] ?? 0) + r;
		}
	}
	let r = zt(e, Ue(t.heroId).faction).pct;
	if (r > 0) for (let e of [
		"hp",
		"atk",
		"def"
	]) n.pct[e] = (n.pct[e] ?? 0) + r;
	return n;
}
function Vt(e, t) {
	let n = {
		flat: { ...e.flat },
		pct: { ...e.pct }
	};
	for (let [e, r] of Object.entries(t.flat)) n.flat[e] = (n.flat[e] ?? 0) + r;
	for (let [e, r] of Object.entries(t.pct)) n.pct[e] = (n.pct[e] ?? 0) + r;
	return n;
}
// src/game/relics.ts
var Ht = (e, t) => (e.campaign.stars[t] ?? 0) > 0;
function Ut(e) {
	return x.filter((t) => t.stages.every((t) => Ht(e, t.id))).length;
}
function Wt(e, t) {
	let n = t.source;
	if (n.kind === "chapter") {
		let t = x.find((e) => e.id === n.chapter), r = t?.stages[t.stages.length - 1];
		return !!r && Ht(e, r.id);
	}
	if (n.kind === "branch") {
		let t = n.path === "dawn" ? "dawn" : "ember";
		return C.some((n) => n.path === t && n.stages.every((t) => Ht(e, t.id)));
	}
	return e.tower.floor >= n.floor;
}
function Gt(e) {
	let t = Ut(e);
	return ye.filter((e) => t >= e).length;
}
function Kt(e, t) {
	return Math.max(1, Math.min(5, e.relics.levels[t] ?? 1));
}
function qt(e, t) {
	return e.relics.facet[t] ?? "dawn";
}
function Jt(e, t) {
	return t === "dawn" ? e.story.path >= 4 : e.story.path <= -4;
}
function Yt(e) {
	let t = {};
	for (let n of e.relics.slots) {
		let e = n ? Ce(n) : void 0;
		e && (t[e.constellation] = (t[e.constellation] ?? 0) + 1);
	}
	return t;
}
function Xt(e) {
	let t = Gt(e), n = Yt(e), r = [];
	e.relics.slots.slice(0, t).forEach((t) => {
		let i = t ? Ce(t) : void 0;
		if (!i || !Wt(e, i)) return;
		let a = qt(e, i.id), o = (n[i.constellation] ?? 0) >= 3;
		r.push({
			id: i.id,
			effect: i[a],
			power: Se(Kt(e, i.id), Jt(e, a), o)
		});
	});
	let i = W(e, "bossDmg");
	i > 0 && r.push({
		id: "research:bossDmg",
		effect: {
			kind: "bossDmg",
			v: i
		},
		power: 1
	});
	for (let [e, t] of Object.entries(n)) {
		if (t < 2) continue;
		let n = xe[e];
		r.push({
			id: `const:${e}`,
			effect: {
				kind: "stat",
				stat: n.stat,
				v: n.v
			},
			power: t >= 3 ? 2 : 1
		});
	}
	return r;
}
// src/game/battleSetup.ts
function Zt(e, t) {
	let n = {
		defId: e.heroId,
		kind: "hero",
		level: e.level,
		stars: e.stars,
		awaken: e.awaken
	};
	if (e.bond && (n.bond = e.bond), t) {
		let r = Vt(Tt(Ct(t, e.uid)), Bt(t, e));
		if (n.bonus = r.flat, n.bonusPct = r.pct, t.research) {
			let e = {
				atk: W(t, "atk"),
				hp: W(t, "hp"),
				def: W(t, "def")
			};
			n.bonusPct = { ...n.bonusPct };
			for (let [t, r] of Object.entries(e)) r && (n.bonusPct[t] = (n.bonusPct[t] ?? 0) + r);
			let r = W(t, "crit");
			r && (n.bonus = {
				...n.bonus,
				critRate: (n.bonus?.critRate ?? 0) + r
			});
		}
	}
	if (e.skillLv?.some((e) => e > 1) && (n.skillLv = [...e.skillLv]), e.skin && (n.skin = e.skin), t) {
		let r = {};
		for (let n of ge(e.heroId)) t.duos?.[n.id] && (r[n.id] = pe(t.duos[n.id]));
		Object.keys(r).length && (n.duo = r);
	}
	return n;
}
function Qt(e) {
	let t = Ft(e);
	return e.team.filter((e) => !t.has(e)).map((t) => e.heroes.find((e) => e.uid === t)).filter((e) => !!e);
}
function $t(e) {
	return {
		defId: e.id,
		kind: "enemy",
		level: e.level,
		boss: e.boss,
		tier: e.tier,
		...e.ccImmune ? { ccImmune: !0 } : {},
		...e.enrage ? { enrage: e.enrage } : {},
		...e.thorns ? { thorns: e.thorns } : {}
	};
}
function en(e, t, n, r) {
	return {
		allies: e,
		waves: t.map((e) => e.map($t)),
		seed: n,
		...r ? { mech: r } : {}
	};
}
var tn = {
	attacker: {
		stat: "atk",
		pct: .08
	},
	defender: {
		stat: "def",
		pct: .12
	},
	support: {
		stat: "spd",
		pct: .06
	},
	healer: {
		stat: "hp",
		pct: .08
	}
};
function nn(e) {
	let t = Qt(e)[0];
	if (!t) return null;
	let n = Ue(t.heroId), r = tn[n.role], i = n.rarity === "legendary" || n.rarity === "mythic" ? 1.5 : 1;
	return {
		heroId: n.id,
		stat: r.stat,
		pct: Math.round(r.pct * i * 1e3) / 1e3
	};
}
function rn(e) {
	let t = nn(e), n = e.relics ? Xt(e) : [];
	return Qt(e).map((r, i) => {
		let a = Zt(r, e);
		return t && (a.bonusPct = {
			...a.bonusPct,
			[t.stat]: (a.bonusPct?.[t.stat] ?? 0) + t.pct
		}), i === 0 && n.length && (a.relics = n), a;
	});
}
// src/game/liveops.ts
var an = x.reduce((e, t) => e + t.stages.length * 3, 0), on = "astral";
Array.from({ length: 50 }, (e, t) => {
	let n = t + 1;
	return {
		level: n,
		free: n === 50 ? {
			shards: 300,
			materials: {
				ancientScroll: 2,
				soulEssence: 120
			}
		} : n % 10 == 0 ? {
			shards: 150,
			materials: {
				ancientScroll: 1,
				soulEssence: 40
			}
		} : n === 25 ? { materials: {
			awakenStone: 5,
			soulEssence: 40
		} } : n % 5 == 0 ? { materials: {
			skillBook: 1,
			starDust: 15
		} } : n % 2 == 0 ? { materials: { xpTome: 3 } } : { gold: 8e3 + 400 * n },
		premium: n === 50 ? {
			materials: {
				goldScroll: 1,
				awakenSigil: 3
			},
			shards: 300
		} : n % 10 == 0 ? {
			materials: {
				voidScroll: 1,
				awakenSigil: 2
			},
			shards: 100
		} : n % 5 == 0 ? { materials: {
			skillBook: 2,
			awakenStone: 3
		} } : n % 3 == 0 ? { materials: { ancientScroll: 1 } } : n % 4 == 0 ? { materials: { soulEssence: 60 } } : {
			shards: 40,
			materials: { ore: 20 }
		},
		...n % 10 == 0 ? { big: !0 } : {},
		...n === 50 ? { skin: on } : {}
	};
});
var sn = (e) => i.find((t) => t.id === e)?.rarity, G = (e, t) => new Set(e.heroes.filter((e) => t(e.heroId)).map((e) => e.heroId)).size, K = (e) => (t) => ({ shards: e * (t + 1) }), q = (e) => (t) => ({ materials: Object.fromEntries(Object.entries(e).map(([e, n]) => [e, (n ?? 0) * (t + 1)])) }), cn = (e, t) => (e.campaign.stars[t] ?? 0) > 0;
[
	{
		id: "wins",
		cat: "battle",
		steps: [
			10,
			50,
			200,
			1e3,
			3e3
		],
		reward: K(30),
		value: (e) => e.stats.battlesWon
	},
	{
		id: "tower",
		cat: "battle",
		steps: [
			10,
			25,
			50,
			75,
			100,
			150
		],
		reward: q({
			skillBook: 1,
			awakenStone: 1
		}),
		value: (e) => e.tower.floor
	},
	{
		id: "dungeonDeep",
		cat: "battle",
		steps: [
			5,
			10,
			20,
			30
		],
		reward: q({
			ore: 40,
			soulEssence: 20
		}),
		value: (e) => Math.max(0, ...Object.values(e.dungeons))
	},
	{
		id: "dungeonAll",
		cat: "battle",
		steps: [
			15,
			40,
			70,
			Ae.length * 30
		],
		reward: K(60),
		value: (e) => Object.values(e.dungeons).reduce((e, t) => e + t, 0)
	},
	{
		id: "arenaWins",
		cat: "battle",
		steps: [
			5,
			25,
			100,
			300
		],
		reward: K(40),
		value: (e) => e.arena.wins
	},
	{
		id: "arenaRating",
		cat: "battle",
		steps: [
			1100,
			1300,
			1600,
			2e3
		],
		reward: (e) => ({
			shards: 80 * (e + 1),
			materials: { ancientScroll: 1 }
		}),
		value: (e) => Math.max(e.arena.rating, e.arena.seasonBest ?? 0)
	},
	{
		id: "raidDiff",
		cat: "battle",
		steps: [
			1,
			2,
			3,
			4,
			5
		],
		reward: (e) => ({ materials: {
			awakenSigil: e + 1,
			soulEssence: 50 * (e + 1)
		} }),
		value: (e) => e.raid.unlocked ?? 0
	},
	{
		id: "raidBest",
		cat: "battle",
		steps: [
			2e5,
			1e6,
			5e6,
			2e7
		],
		reward: K(70),
		value: (e) => e.stats.raidBest ?? 0
	},
	{
		id: "summons",
		cat: "heroes",
		steps: [
			10,
			50,
			200,
			500,
			1e3
		],
		reward: (e) => ({ materials: { ancientScroll: e + 1 } }),
		value: (e) => e.summon.total
	},
	{
		id: "collection",
		cat: "heroes",
		steps: [
			10,
			20,
			30,
			40,
			50
		],
		reward: K(50),
		value: (e) => G(e, () => !0)
	},
	{
		id: "legendary",
		cat: "heroes",
		steps: [
			1,
			3,
			6,
			10
		],
		reward: K(100),
		value: (e) => G(e, (e) => sn(e) === "legendary")
	},
	{
		id: "mythic",
		cat: "heroes",
		steps: [
			1,
			2,
			4
		],
		reward: (e) => ({ shards: 200 * (e + 1) }),
		value: (e) => G(e, (e) => sn(e) === "mythic")
	},
	{
		id: "fusion",
		cat: "heroes",
		steps: [1, 2],
		reward: () => ({ materials: { voidScroll: 1 } }),
		value: (e) => G(e, (e) => i.find((t) => t.id === e)?.pool === "fusion")
	},
	{
		id: "sixstar",
		cat: "heroes",
		steps: [
			1,
			3,
			5,
			10
		],
		reward: (e) => ({ materials: { awakenStone: 3 * (e + 1) } }),
		value: (e) => e.heroes.filter((e) => e.stars >= 6).length
	},
	{
		id: "maxLevel",
		cat: "heroes",
		steps: [
			1,
			5,
			10,
			20
		],
		reward: q({ xpTome: 10 }),
		value: (e) => e.heroes.filter((e) => e.level >= 60).length
	},
	{
		id: "awaken",
		cat: "heroes",
		steps: [
			1,
			5,
			12,
			25
		],
		reward: (e) => ({ materials: { awakenSigil: 2 * (e + 1) } }),
		value: (e) => e.heroes.reduce((e, t) => e + (t.awaken ?? 0), 0)
	},
	{
		id: "awakenFull",
		cat: "heroes",
		steps: [
			1,
			3,
			6
		],
		reward: (e) => ({ shards: 250 * (e + 1) }),
		value: (e) => e.heroes.filter((e) => (e.awaken ?? 0) >= 3).length
	},
	{
		id: "bond",
		cat: "heroes",
		steps: [
			1,
			3,
			8
		],
		reward: q({ soulEssence: 120 }),
		value: (e) => e.heroes.filter((e) => (e.bond ?? 0) >= 5).length
	},
	{
		id: "skills",
		cat: "heroes",
		steps: [
			1,
			10,
			30,
			60
		],
		reward: (e) => ({ materials: { skillBook: 2 * (e + 1) } }),
		value: (e) => e.heroes.reduce((e, t) => e + (t.skillLv ?? []).filter((e) => e >= 4).length, 0)
	},
	{
		id: "skins",
		cat: "heroes",
		steps: [
			1,
			5,
			15
		],
		reward: K(60),
		value: (e) => e.skins.filter((e) => !e.startsWith("*:")).length
	},
	{
		id: "chapters",
		cat: "story",
		steps: [
			1,
			2,
			4,
			6,
			8,
			13,
			18
		],
		reward: (e) => ({ shards: 100 * (e + 1) }),
		value: (e) => x.filter((t) => t.stages.every((t) => cn(e, t.id))).length
	},
	{
		id: "stars",
		cat: "story",
		steps: [
			30,
			80,
			140,
			240,
			360,
			an
		],
		reward: K(40),
		value: (e) => x.reduce((t, n) => t + n.stages.reduce((t, n) => t + (e.campaign.stars[n.id] ?? 0), 0), 0)
	},
	{
		id: "choices",
		cat: "story",
		steps: [
			3,
			8,
			16,
			26,
			36
		],
		reward: K(50),
		value: (e) => Object.keys(e.story.picks).length
	},
	{
		id: "path",
		cat: "story",
		steps: [4, 8],
		reward: (e) => ({ materials: {
			ancientScroll: 1 + e,
			soulEssence: 80
		} }),
		value: (e) => Math.abs(e.story.path)
	},
	{
		id: "branches",
		cat: "story",
		steps: [
			1,
			4,
			9,
			new Set(C.map((e) => e.chapter)).size
		],
		reward: (e) => ({ shards: 120 * (e + 1) }),
		value: (e) => C.filter((t) => t.stages.every((t) => cn(e, t.id))).length
	},
	{
		id: "storyHeroes",
		cat: "story",
		steps: [
			1,
			2,
			4,
			8
		],
		reward: (e) => ({ materials: { awakenStone: 4 * (e + 1) } }),
		value: (e) => G(e, (e) => i.find((t) => t.id === e)?.pool === "story")
	},
	{
		id: "gear",
		cat: "gear",
		steps: [
			1,
			5,
			15,
			30
		],
		reward: q({ ore: 50 }),
		value: (e) => e.items.filter((e) => e.level >= 15).length
	},
	{
		id: "gearLegend",
		cat: "gear",
		steps: [
			1,
			6,
			18,
			36
		],
		reward: K(40),
		value: (e) => e.items.filter((e) => e.rarity === "legendary").length
	},
	{
		id: "fullSet",
		cat: "gear",
		steps: [
			1,
			3,
			5
		],
		reward: q({
			ore: 80,
			starDust: 10
		}),
		value: (e) => e.heroes.filter((t) => {
			let n = /* @__PURE__ */ new Map();
			for (let r of e.items) r.heroUid === t.uid && n.set(r.set, (n.get(r.set) ?? 0) + 1);
			return [...n.values()].some((e) => e >= 4);
		}).length
	},
	{
		id: "release",
		cat: "gear",
		steps: [
			10,
			50,
			200
		],
		reward: q({ soulEssence: 60 }),
		value: (e) => e.sanctum.released
	},
	{
		id: "forge",
		cat: "gear",
		steps: [
			1,
			5,
			20
		],
		reward: (e) => ({ materials: { awakenSigil: e + 1 } }),
		value: (e) => e.sanctum.forged
	},
	{
		id: "camp",
		cat: "world",
		steps: [
			3,
			6,
			10
		],
		reward: (e) => ({ gold: 5e4 * (e + 1) }),
		value: (e) => e.camp.level
	},
	{
		id: "expeditions",
		cat: "world",
		steps: [
			5,
			25,
			100,
			300
		],
		reward: (e) => ({ gold: 3e4 * (e + 1) }),
		value: (e) => e.stats.expeditions ?? 0
	},
	{
		id: "clan",
		cat: "world",
		steps: [
			5,
			30,
			100,
			300
		],
		reward: (e) => ({
			shards: 50 * (e + 1),
			materials: { soulEssence: 30 * (e + 1) }
		}),
		value: (e) => e.stats.clan ?? 0
	},
	{
		id: "login",
		cat: "world",
		steps: [
			7,
			28,
			90,
			180
		],
		reward: K(60),
		value: (e) => e.login.claimed
	}
].reduce((e, t) => e + t.steps.length, 0), T("basic").rates, T("basic").pity.at, T("basic").floor.every, T("basic").soft.from;
// src/game/clan.ts
var ln = {
	createCost: 25e3,
	createMinLevel: 5,
	nameMin: 3,
	nameMax: 20,
	tagMin: 2,
	tagMax: 4,
	descMax: 200,
	maxOfficers: 3,
	leaveCooldownH: 4,
	keysPerDay: 2,
	bossTurns: 30,
	enrage: .03,
	xp: {
		checkin: 10,
		attack: 5,
		kill: 100
	},
	checkinReward: {
		gold: 2e3,
		coins: 20
	},
	damageCap: {
		floor: 6e4,
		powerMult: 60
	},
	maxCarry: 3
};
function un(e) {
	return l[(e % 6 + 6) % 6];
}
function dn(e) {
	return Math.round(3e5 * 1.25 ** Math.max(0, e - 1));
}
function fn(e) {
	return Math.min(100, 4 + 5 * e);
}
function pn(e, t, n) {
	return {
		defId: p(t),
		kind: "enemy",
		level: fn(e),
		boss: !0,
		hpMax: dn(e),
		hpNow: Math.max(1, n),
		ccImmune: !0,
		enrage: ln.enrage
	};
}
// src/game/war.ts
var mn = {
	attacksPerDay: 2,
	winBonus: .25,
	garrison: {
		1: 3e4,
		2: 9e4,
		3: 22e4,
		4: 5e5
	},
	level: {
		1: 70,
		2: 100,
		3: 130,
		4: 160
	},
	income: {
		1: {
			gold: 3e3,
			coins: 10
		},
		2: {
			gold: 6e3,
			coins: 20,
			essence: 10
		},
		3: {
			gold: 1e4,
			coins: 35,
			essence: 25
		},
		4: {
			gold: 2e4,
			coins: 60,
			essence: 50,
			sigils: 1
		}
	},
	maxIncomeZones: 10
}, hn = {
	mist: [
		"wraith",
		"hound",
		"shade_archer",
		"gloom_knight",
		"colossus"
	],
	lake: [
		"drowned",
		"eel",
		"siren",
		"crab",
		"abbess"
	],
	forge: [
		"imp",
		"golem",
		"firedrake",
		"cultist",
		"emberlord"
	],
	dusk: [
		"dusk_wisp",
		"eclipse_wolf",
		"shard_golem",
		"dusk_priest",
		"eclipse_queen"
	],
	glass: [
		"glass_scorpion",
		"star_eater",
		"glass_knight",
		"dune_priest",
		"sun_eater"
	],
	sky: [
		"sky_sentinel",
		"storm_harpy",
		"sun_acolyte",
		"gilded_knight",
		"storm_king"
	],
	roots: [
		"root_horror",
		"heart_warden",
		"devourer_spawn",
		"star_eater",
		"devourer_avatar"
	]
};
function gn(e, t) {
	let n = Re(e), r = new _(v(`war:${e}:${t}`)), i = hn[n.region], a = i.slice(0, 4), o = mn.level[n.tier], s = (e) => Array.from({ length: 5 }, (t, i) => ({
		id: r.pick(a),
		level: o,
		tier: i === 0 && n.tier >= 2 ? "champion" : i < 1 + n.tier + e ? "elite" : "normal"
	})), c = n.tier >= 3 ? [
		{
			id: r.pick(a),
			level: o,
			tier: "champion"
		},
		{
			id: i[4],
			level: o + 4,
			boss: !0,
			ccImmune: !0
		},
		{
			id: r.pick(a),
			level: o,
			tier: "champion"
		}
	] : s(1);
	return [s(0), c];
}
// src/game/verify.ts
function _n(e, t, n, r) {
	return {
		allies: rn(e),
		waves: [[pn(t, un(n), dn(t))]],
		seed: r,
		bossTurns: ln.bossTurns
	};
}
function vn(e, t, n, r) {
	let i = Re(t);
	return en(rn(e), gn(t, n), r, _e[i.region]);
}
function yn(e, t, n) {
	return {
		allies: rn(e),
		waves: [t.map((e) => ({
			...e,
			kind: "hero"
		}))],
		seed: n
	};
}
var bn = 1.3;
function xn(e, t) {
	let n = xt(e, He, t.actions ?? [], !!t.surrendered);
	if (n.ok) {
		let e = n.result.damage ?? 0, r = t.damage <= e * 1.03 ? Math.min(t.damage, Math.round(e * 1.03)) : e;
		return {
			ok: !0,
			damage: Math.max(0, r),
			won: n.result.winner === "ally"
		};
	}
	let r = bt(e, He).result, i = Math.round((r.damage ?? 0) * bn);
	return {
		ok: !1,
		reason: n.reason,
		damage: Math.max(0, Math.min(t.damage, i)),
		won: t.won && r.winner === "ally"
	};
}
// src/game/features.ts
var Sn = [
	{
		id: "training",
		screen: "training",
		icon: "🏋",
		level: 3
	},
	{
		id: "dungeons",
		screen: "dungeons",
		icon: "🗝",
		level: 4
	},
	{
		id: "expeditions",
		screen: "expeditions",
		icon: "🧭",
		level: 6
	},
	{
		id: "tower",
		screen: "tower",
		icon: "🗼",
		level: 8
	},
	{
		id: "arena",
		screen: "arena",
		icon: "⚔",
		level: 10
	},
	{
		id: "research",
		screen: "research",
		icon: "📜",
		level: 12
	},
	{
		id: "clan",
		screen: "clan",
		icon: "🛡",
		level: 14
	},
	{
		id: "sanctum",
		screen: "sanctum",
		icon: "🔮",
		level: 16
	},
	{
		id: "raid",
		screen: "raid",
		icon: "🐉",
		level: 20
	},
	{
		id: "rift",
		screen: "rift",
		icon: "✴",
		level: 24
	},
	{
		id: "relics",
		screen: "relics",
		icon: "✦",
		level: 0
	}
], Cn = {
	1: (e) => ({
		...e,
		version: 1
	}),
	2: (e) => {
		let t = kt(typeof e.updatedAt == "number" ? e.updatedAt : Date.now());
		return {
			...e,
			version: 2,
			heroes: t,
			team: t.map((e) => e.uid),
			campaign: { stars: {} },
			seq: t.length + 1,
			stats: {
				battlesWon: 0,
				battlesLost: 0
			}
		};
	},
	3: (e) => ({
		...e,
		version: 3,
		materials: {
			xpTome: 5,
			starDust: 0,
			awakenStone: 0
		},
		presets: Mt()
	}),
	4: (e) => {
		let t = typeof e.updatedAt == "number" ? e.updatedAt : Date.now(), n = {
			...e.materials,
			scroll: 3
		};
		return {
			...e,
			version: 4,
			materials: n,
			idle: { lastClaimAt: t },
			summon: Nt(t),
			shop: { bought: {} }
		};
	},
	5: (e) => ({
		...e,
		version: 5,
		items: [],
		gearRng: ((typeof e.updatedAt == "number" ? e.updatedAt : 1) ^ 1374496523) >>> 0,
		dungeons: {}
	}),
	6: (e) => ({
		...e,
		version: 6,
		tower: { floor: 0 },
		arena: Pt(),
		quests: {
			day: "",
			progress: {},
			claimed: [],
			chests: []
		},
		login: {
			lastClaimDay: "",
			claimed: 0
		}
	}),
	7: (e) => ({
		...e,
		version: 7,
		materials: {
			...e.materials,
			ore: 20
		}
	}),
	8: (e) => ({
		...e,
		version: 8,
		clan: {
			coins: 0,
			bought: {}
		}
	}),
	9: (e) => ({
		...e,
		version: 9,
		items: Array.isArray(e.items) ? e.items.map((e) => e && typeof e == "object" ? {
			...e,
			locked: !1
		} : e) : []
	}),
	10: (e) => {
		let t = e.stats ?? {}, n = (t.battlesWon ?? 0) + (t.battlesLost ?? 0) > 0;
		return {
			...e,
			version: 10,
			tutorial: {
				step: 0,
				done: n
			}
		};
	},
	11: (e) => ({
		...e,
		version: 11,
		materials: {
			...e.materials,
			ancientScroll: 1,
			factionScroll: 0,
			voidScroll: 0,
			goldScroll: 0
		},
		summon: {
			...e.summon,
			pity: {},
			epicPity: {}
		}
	}),
	12: (e) => ({
		...e,
		version: 12,
		camp: { level: 1 }
	}),
	13: (e) => ({
		...e,
		version: 13,
		training: { slots: [] }
	}),
	14: (e) => ({
		...e,
		version: 14,
		materials: {
			...e.materials,
			skillBook: 2
		}
	}),
	15: (e) => ({
		...e,
		version: 15,
		events: {
			key: "",
			points: 0,
			claimed: []
		},
		pass: {
			season: -1,
			xp: 0,
			premium: !1,
			free: [],
			prem: []
		},
		achievements: []
	}),
	16: (e) => ({
		...e,
		version: 16,
		expeditions: {
			day: "",
			freeUsed: !1,
			paid: 0,
			seq: 0,
			board: []
		},
		raid: {
			week: "",
			damage: 0,
			best: 0,
			claimed: [],
			day: "",
			used: 0,
			extra: 0
		}
	}),
	17: (e) => ({
		...e,
		version: 17,
		story: { seen: [] },
		mail: {
			items: [],
			seq: 0,
			sent: []
		},
		trial: {
			day: "",
			used: 0,
			best: {}
		},
		skins: []
	}),
	18: (e) => ({
		...e,
		version: 18,
		heroes: Array.isArray(e.heroes) ? e.heroes.map((e) => {
			if (!e || typeof e != "object") return e;
			let { awakened: t, ...n } = e;
			return {
				...n,
				awaken: +(t === !0)
			};
		}) : e.heroes,
		materials: {
			...e.materials,
			soulEssence: 0,
			awakenSigil: 0
		},
		sanctum: {
			heat: {},
			bought: {},
			released: 0,
			forged: 0
		}
	}),
	19: (e) => ({
		...e,
		version: 19,
		story: {
			seen: e.story?.seen ?? [],
			flags: [],
			path: 0,
			picks: {}
		}
	}),
	20: (e) => ({
		...e,
		version: 20,
		pass: {
			...e.pass ?? {
				season: -1,
				xp: 0,
				premium: !1,
				free: [],
				prem: []
			},
			week: "",
			wprog: {},
			wdone: [],
			bonus: 0
		}
	}),
	21: (e) => ({
		...e,
		version: 21,
		duos: {}
	}),
	22: (e) => ({
		...e,
		version: 22,
		relics: {
			levels: {},
			facet: {},
			slots: [
				null,
				null,
				null
			]
		}
	}),
	23: (e) => ({
		...e,
		version: 23,
		rift: {
			week: -1,
			run: null,
			best: 0,
			claimed: []
		}
	}),
	24: (e) => ({
		...e,
		version: 24,
		research: {
			levels: {},
			active: null
		}
	}),
	25: (e) => ({
		...e,
		version: 25,
		tale: {
			week: -1,
			cleared: [],
			tokens: 0,
			bought: {}
		}
	}),
	26: (e) => {
		let t = Number(e.player?.level ?? 1), n = e.campaign?.stars ?? {}, r = Sn.filter((e) => e.id === "relics" ? (n["1-10"] ?? 0) > 0 : t >= e.level).map((e) => e.id);
		return {
			...e,
			version: 26,
			seenFeatures: r
		};
	},
	27: (e) => ({
		...e,
		version: 27,
		friendPoints: 0,
		friendShop: {}
	}),
	28: (e) => {
		let t = e.rift ?? {}, n = Array.isArray(t.claimed) ? t.claimed : [], r = t.run && typeof t.run == "object" ? {
			...t.run,
			circle: 1
		} : null;
		return {
			...e,
			version: 28,
			rift: {
				...t,
				run: r,
				paid: [
					0,
					1,
					2
				].map((e) => +!!n.includes(e)),
				circle: 1,
				cleared: 0
			}
		};
	}
}, wn = class extends Error {};
function Tn(e) {
	let t = e.version;
	if (t === void 0) return 0;
	if (typeof t != "number" || !Number.isInteger(t) || t < 0) throw new wn(`Некорректная версия сейва: ${String(t)}`);
	return t;
}
function En(e, t = 28, n = Cn) {
	let r = Tn(e);
	if (r > t) throw new wn(`Сейв из более новой версии игры (${r} > ${t}). Обновите игру.`);
	let i = e;
	for (; r < t;) {
		let e = n[r + 1];
		if (!e) throw new wn(`Нет миграции ${r} → ${r + 1}`);
		i = e(i), r += 1, Tn(i) !== r && (i = {
			...i,
			version: r
		});
	}
	return i;
}
// src/save/validate.ts
var J = (e) => typeof e == "object" && !!e && !Array.isArray(e), Y = (e, t, n = -Infinity, r = Infinity) => typeof e == "number" && Number.isFinite(e) ? Math.min(r, Math.max(n, e)) : t, X = (e, t) => typeof e == "string" && e.length > 0 ? e : t, Z = (e, t) => typeof e == "boolean" ? e : t, Dn = class extends Error {}, On = [
	"common",
	"rare",
	"epic",
	"legendary"
];
function Q(e) {
	return J(e) ? Object.fromEntries(Object.entries(e).filter(([, e]) => typeof e == "number" && Number.isFinite(e)).map(([e, t]) => [e, Math.max(0, Math.floor(t))])) : {};
}
function kn(e, t) {
	let n = J(e) ? e : {}, r = (e) => Array.isArray(e) ? e.filter((e) => typeof e == "string") : [], i = (Array.isArray(n.board) ? n.board : []).filter((e) => J(e) && typeof e.id == "string").slice(0, 24).map((e) => {
		let n = r(e.party).filter((e) => t.has(e)), i = {
			id: e.id,
			tier: Math.round(Y(e.tier, 1, 1, 5)),
			hours: Y(e.hours, 1, 0, 48),
			size: Math.round(Y(e.size, 1, 1, 5)),
			minStars: Math.round(Y(e.minStars, 1, 1, 7)),
			needs: (Array.isArray(e.needs) ? e.needs : []).filter(An),
			reward: J(e.reward) ? e.reward : {}
		};
		return An(e.bonus) && (i.bonus = e.bonus), e.done === !0 ? i.done = !0 : n.length && typeof e.startAt == "number" && typeof e.endAt == "number" && (i.party = n, i.startAt = e.startAt, i.endAt = e.endAt, e.bonusMet === !0 && (i.bonusMet = !0)), i;
	});
	return {
		day: typeof n.day == "string" ? n.day : "",
		freeUsed: n.freeUsed === !0,
		paid: Math.floor(Y(n.paid, 0, 0, 100)),
		seq: Math.floor(Y(n.seq, 0, 0)),
		board: i
	};
}
function An(e) {
	return J(e) && [
		"faction",
		"element",
		"role"
	].includes(e.kind) && typeof e.value == "string";
}
function jn(e) {
	let t = J(e) ? e : {};
	return {
		items: (Array.isArray(t.items) ? t.items : []).filter((e) => J(e) && typeof e.id == "string" && typeof e.title == "string").slice(-60).map((e) => ({
			id: e.id,
			title: e.title,
			body: typeof e.body == "string" ? e.body : "",
			...J(e.params) ? { params: e.params } : {},
			...J(e.reward) ? { reward: e.reward } : {},
			at: Y(e.at, 0, 0),
			...e.read === !0 ? { read: !0 } : {},
			...e.claimed === !0 ? { claimed: !0 } : {}
		})),
		seq: Math.floor(Y(t.seq, 0, 0)),
		sent: (Array.isArray(t.sent) ? t.sent : []).filter((e) => typeof e == "string").slice(-200)
	};
}
function Mn(e, t) {
	if (!Array.isArray(e)) return [];
	let n = [], r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set();
	for (let a of e) {
		if (!J(a) || typeof a.uid != "string" || r.has(a.uid) || typeof a.slot != "string" || typeof a.main != "string") continue;
		r.add(a.uid);
		let e = typeof a.heroUid == "string" && t.has(a.heroUid) ? a.heroUid : null;
		e && i.has(`${e}:${a.slot}`) && (e = null), e && i.add(`${e}:${a.slot}`), n.push({
			uid: a.uid,
			slot: a.slot,
			set: X(a.set, "fury"),
			rarity: On.includes(a.rarity) ? a.rarity : "common",
			level: Math.round(Y(a.level, 0, 0, 15)),
			main: a.main,
			subs: Array.isArray(a.subs) ? a.subs.filter((e) => J(e) && typeof e.stat == "string").slice(0, 4).map((e) => ({
				stat: e.stat,
				value: Y(e.value, 0, 0),
				rolls: Math.round(Y(e.rolls, 1, 1, 6)),
				...e.reforged === !0 ? { reforged: !0 } : {}
			})) : [],
			heroUid: e,
			locked: a.locked === !0
		});
	}
	return n;
}
function Nn(e, t) {
	if (!Array.isArray(e)) return null;
	let n = [], r = /* @__PURE__ */ new Set();
	for (let i of e) J(i) && typeof i.uid == "string" && typeof i.heroId == "string" && !r.has(i.uid) && (r.add(i.uid), n.push({
		uid: i.uid,
		heroId: i.heroId,
		level: Math.round(Y(i.level, 1, 1, 60)),
		xp: Math.floor(Y(i.xp, 0, 0)),
		stars: Math.round(Y(i.stars, 1, 1, 6)),
		awaken: Math.round(Y(i.awaken, 0, 0, 3)),
		...typeof i.awakenAt == "number" && i.awakenAt > 0 ? { awakenAt: i.awakenAt } : {},
		...typeof i.bond == "number" && i.bond > 0 ? { bond: Math.round(Y(i.bond, 0, 0, 5)) } : {},
		...i.locked === !0 ? { locked: !0 } : {},
		obtainedAt: Y(i.obtainedAt, t, 0),
		...Array.isArray(i.skillLv) ? { skillLv: i.skillLv.slice(0, 4).map((e) => Math.round(Y(e, 1, 1, 4))) } : {},
		...Array.isArray(i.talents) ? { talents: i.talents.filter((e) => typeof e == "string").slice(0, 12) } : {},
		...typeof i.skin == "string" && i.skin.length < 40 ? { skin: i.skin } : {}
	}));
	return n;
}
function Pn(e, t = Date.now()) {
	if (!J(e)) throw new Dn("Сейв должен быть объектом");
	let n = jt(t), r = J(e.player) ? e.player : {}, i = J(e.currencies) ? e.currencies : {}, a = J(e.settings) ? e.settings : {}, o = Y(a.battleSpeed, U.battleSpeed, 1, 3), s = Nn(e.heroes, t), c = new Set((s ?? n.heroes).map((e) => e.uid)), l = Array.isArray(e.team) ? [...new Set(e.team.filter((e) => typeof e == "string" && c.has(e)))].slice(0, 5) : null, u = J(e.campaign) && J(e.campaign.stars) ? e.campaign.stars : {}, d = {};
	for (let [e, t] of Object.entries(u)) typeof t == "number" && t >= 1 && t <= 3 && (d[e] = Math.round(t));
	let f = J(e.stats) ? e.stats : {}, p = J(e.materials) ? e.materials : {}, m = { ...n.materials };
	for (let e of Et) m[e] = Math.floor(Y(p[e], n.materials[e], 0));
	let h = Array.isArray(e.presets) ? e.presets.slice(0, 5).map((e, t) => ({
		name: X(J(e) ? e.name : void 0, `Состав ${t + 1}`).slice(0, 20),
		uids: J(e) && Array.isArray(e.uids) ? e.uids.filter((e) => typeof e == "string" && c.has(e)).slice(0, 5) : []
	})) : n.presets, g = a.locale === "en" || a.locale === "uk" || a.locale === "ru" ? a.locale : U.locale, _ = J(e.idle) ? e.idle : {}, v = J(e.summon) ? e.summon : {}, y = J(e.shop) && J(e.shop.bought) ? e.shop.bought : {}, b = {};
	for (let [e, t] of Object.entries(y)) J(t) && typeof t.period == "string" && (b[e] = {
		period: t.period,
		count: Math.floor(Y(t.count, 0, 0))
	});
	return {
		version: Y(e.version, n.version),
		saveId: X(e.saveId, n.saveId),
		createdAt: Y(e.createdAt, t, 0),
		updatedAt: Y(e.updatedAt, t, 0),
		lastSeenAt: Y(e.lastSeenAt, t, 0),
		player: {
			name: X(r.name, n.player.name).slice(0, 24),
			level: Math.round(Y(r.level, 1, 1, 999)),
			xp: Y(r.xp, 0, 0)
		},
		currencies: {
			gold: Math.floor(Y(i.gold, n.currencies.gold, 0)),
			shards: Math.floor(Y(i.shards, n.currencies.shards, 0)),
			energy: Math.floor(Y(i.energy, n.currencies.energy, 0)),
			energyUpdatedAt: Y(i.energyUpdatedAt, t, 0)
		},
		heroes: s ?? n.heroes,
		team: l ?? n.team,
		campaign: { stars: d },
		materials: m,
		presets: h,
		idle: { lastClaimAt: Math.min(t, Y(_.lastClaimAt, t, 0)) },
		summon: {
			rng: Math.floor(Y(v.rng, n.summon.rng, 0)) >>> 0,
			sinceLegendary: Math.floor(Y(v.sinceLegendary, 0, 0)),
			sinceEpic: Math.floor(Y(v.sinceEpic, 0, 0)),
			total: Math.floor(Y(v.total, 0, 0)),
			pity: Q(v.pity),
			epicPity: Q(v.epicPity)
		},
		shop: { bought: b },
		items: Mn(e.items, c),
		tower: { floor: Math.floor(Y(J(e.tower) ? e.tower.floor : 0, 0, 0)) },
		arena: (() => {
			let t = J(e.arena) ? e.arena : {};
			return {
				rating: Math.round(Y(t.rating, 1e3, 0, 5e3)),
				wins: Math.floor(Y(t.wins, 0, 0)),
				losses: Math.floor(Y(t.losses, 0, 0)),
				day: typeof t.day == "string" ? t.day : "",
				battlesToday: Math.floor(Y(t.battlesToday, 0, 0)),
				leagueClaimedDay: typeof t.leagueClaimedDay == "string" ? t.leagueClaimedDay : "",
				refresh: Math.floor(Y(t.refresh, 0, 0)),
				...typeof t.season == "number" ? { season: Math.floor(Y(t.season, 0, 0)) } : {},
				...typeof t.seasonBest == "number" ? { seasonBest: Math.round(Y(t.seasonBest, 1e3, 0, 5e3)) } : {}
			};
		})(),
		quests: (() => {
			let t = J(e.quests) ? e.quests : {}, n = J(t.progress) ? t.progress : {};
			return {
				day: typeof t.day == "string" ? t.day : "",
				progress: Object.fromEntries(Object.entries(n).filter(([, e]) => typeof e == "number").map(([e, t]) => [e, Math.floor(t)])),
				claimed: Array.isArray(t.claimed) ? t.claimed.filter((e) => typeof e == "string") : [],
				chests: Array.isArray(t.chests) ? t.chests.filter((e) => typeof e == "number") : []
			};
		})(),
		login: (() => {
			let t = J(e.login) ? e.login : {};
			return {
				lastClaimDay: typeof t.lastClaimDay == "string" ? t.lastClaimDay : "",
				claimed: Math.floor(Y(t.claimed, 0, 0))
			};
		})(),
		clan: (() => {
			let t = J(e.clan) ? e.clan : {}, n = J(t.bought) ? t.bought : {};
			return {
				coins: Math.floor(Y(t.coins, 0, 0)),
				bought: Object.fromEntries(Object.entries(n).filter(([, e]) => J(e) && typeof e.period == "string" && typeof e.count == "number").map(([e, t]) => {
					let n = t;
					return [e, {
						period: n.period,
						count: Math.floor(Y(n.count, 0, 0))
					}];
				}))
			};
		})(),
		training: { slots: (Array.isArray(J(e.training) ? e.training.slots : null) ? e.training.slots : []).filter((e) => J(e) && typeof e.heroUid == "string" && c.has(e.heroUid)).slice(0, 5).map((e) => ({
			heroUid: e.heroUid,
			startAt: Y(e.startAt, t, 0),
			endAt: Y(e.endAt, t, 0),
			xpPerHour: Math.floor(Y(e.xpPerHour, 0, 0, 1e5)),
			gold: Math.floor(Y(e.gold, 0, 0))
		})) },
		events: (() => {
			let t = J(e.events) ? e.events : {};
			return {
				key: typeof t.key == "string" ? t.key : "",
				points: Math.floor(Y(t.points, 0, 0)),
				claimed: Array.isArray(t.claimed) ? t.claimed.filter((e) => typeof e == "number") : []
			};
		})(),
		pass: (() => {
			let t = J(e.pass) ? e.pass : {}, n = (e) => Array.isArray(e) ? e.filter((e) => typeof e == "number") : [];
			return {
				season: Math.floor(Y(t.season, -1, -1)),
				xp: Math.floor(Y(t.xp, 0, 0)),
				premium: t.premium === !0,
				free: n(t.free),
				prem: n(t.prem),
				week: typeof t.week == "string" ? t.week : "",
				wprog: Object.fromEntries(Object.entries(J(t.wprog) ? t.wprog : {}).filter(([, e]) => typeof e == "number").map(([e, t]) => [e, Math.floor(Y(t, 0, 0))])),
				wdone: Array.isArray(t.wdone) ? t.wdone.filter((e) => typeof e == "string") : [],
				bonus: Math.floor(Y(t.bonus, 0, 0))
			};
		})(),
		achievements: Array.isArray(e.achievements) ? e.achievements.filter((e) => typeof e == "string") : [],
		expeditions: kn(e.expeditions, c),
		raid: (() => {
			let t = J(e.raid) ? e.raid : {};
			return {
				week: typeof t.week == "string" ? t.week : "",
				damage: Math.floor(Y(t.damage, 0, 0)),
				best: Math.floor(Y(t.best, 0, 0)),
				claimed: Array.isArray(t.claimed) ? t.claimed.filter((e) => typeof e == "number") : [],
				day: typeof t.day == "string" ? t.day : "",
				used: Math.floor(Y(t.used, 0, 0, 10)),
				extra: Math.floor(Y(t.extra, 0, 0, 10)),
				unlocked: Math.floor(Y(t.unlocked, 0, 0, 5)),
				...typeof t.diff == "number" ? { diff: Math.floor(Y(t.diff, 0, 0, 5)) } : {}
			};
		})(),
		story: (() => {
			let t = J(e.story) ? e.story : {}, n = (e, t) => (Array.isArray(e) ? e : []).filter((e) => typeof e == "string").slice(0, t), r = {};
			for (let [e, n] of Object.entries(J(t.picks) ? t.picks : {})) typeof n == "string" && e.length < 40 && (r[e] = n.slice(0, 40));
			return {
				seen: n(t.seen, 300),
				flags: n(t.flags, 200),
				path: Math.round(Y(t.path, 0, -50, 50)),
				picks: r
			};
		})(),
		mail: jn(e.mail),
		trial: (() => {
			let t = J(e.trial) ? e.trial : {}, n = J(t.best) ? t.best : {};
			return {
				day: typeof t.day == "string" ? t.day : "",
				used: Math.floor(Y(t.used, 0, 0, 20)),
				best: Object.fromEntries(Object.entries(n).filter(([, e]) => typeof e == "number").map(([e, t]) => [e, Math.round(Y(t, 0, 0, 20))]))
			};
		})(),
		skins: (Array.isArray(e.skins) ? e.skins : []).filter((e) => typeof e == "string").slice(0, 200),
		sanctum: (() => {
			let t = J(e.sanctum) ? e.sanctum : {}, n = {};
			for (let [e, r] of Object.entries(J(t.bought) ? t.bought : {})) J(r) && typeof r.period == "string" && (n[e] = {
				period: r.period,
				count: Math.floor(Y(r.count, 0, 0))
			});
			return {
				heat: Q(t.heat),
				bought: n,
				released: Math.floor(Y(t.released, 0, 0)),
				forged: Math.floor(Y(t.forged, 0, 0))
			};
		})(),
		camp: { level: Math.round(Y(J(e.camp) ? e.camp.level : 1, 1, 1, 10)) },
		tutorial: (() => {
			let t = J(e.tutorial) ? e.tutorial : {};
			return {
				step: Math.floor(Y(t.step, 0, 0, 100)),
				done: t.done === !0,
				...t.rewarded === !0 ? { rewarded: !0 } : {}
			};
		})(),
		gearRng: Math.floor(Y(e.gearRng, n.gearRng, 0)) >>> 0,
		dungeons: Object.fromEntries(Object.entries(J(e.dungeons) ? e.dungeons : {}).filter(([, e]) => typeof e == "number").map(([e, t]) => [e, Math.round(Y(t, 0, 0, 30))])),
		seq: Math.max(Math.round(Y(e.seq, n.seq, 1)), (s?.length ?? 0) + 1),
		friendPoints: Math.floor(Y(e.friendPoints, 0, 0, 1e5)),
		friendShop: Object.fromEntries(Object.entries(J(e.friendShop) ? e.friendShop : {}).filter(([, e]) => J(e) && typeof e.period == "string" && typeof e.count == "number").map(([e, t]) => [e, {
			period: t.period,
			count: Math.floor(Y(t.count, 0, 0))
		}])),
		seenFeatures: Array.isArray(e.seenFeatures) ? e.seenFeatures.filter((e) => typeof e == "string").slice(0, 50) : [],
		tale: (() => {
			let t = J(e.tale) ? e.tale : {};
			return {
				week: Math.floor(Y(t.week, -1, -1)),
				cleared: Array.isArray(t.cleared) ? t.cleared.filter((e) => typeof e == "number" && e >= 0 && e < 5) : [],
				tokens: Math.floor(Y(t.tokens, 0, 0)),
				bought: Object.fromEntries(Object.entries(J(t.bought) ? t.bought : {}).filter(([, e]) => typeof e == "number").map(([e, t]) => [e, Math.floor(Y(t, 0, 0))]))
			};
		})(),
		research: (() => {
			let t = J(e.research) ? e.research : {}, n = J(t.active) ? t.active : null;
			return {
				levels: Object.fromEntries(Object.entries(J(t.levels) ? t.levels : {}).filter(([e, t]) => typeof t == "number" && A.some((t) => t.id === e)).map(([e, t]) => [e, Math.round(Y(t, 0, 0, 5))])),
				active: n && typeof n.id == "string" && A.some((e) => e.id === n.id) ? {
					id: n.id,
					level: Math.round(Y(n.level, 1, 1, 5)),
					startAt: Y(n.startAt, 0, 0),
					endAt: Y(n.endAt, 0, 0)
				} : null
			};
		})(),
		rift: (() => {
			let t = J(e.rift) ? e.rift : {}, n = J(t.run) ? t.run : null;
			return {
				week: Math.floor(Y(t.week, -1, -1)),
				best: Math.floor(Y(t.best, 0, 0, 12)),
				claimed: Array.isArray(t.claimed) ? t.claimed.filter((e) => typeof e == "number") : [],
				paid: [
					0,
					1,
					2
				].map((e) => Math.floor(Y(Array.isArray(t.paid) ? t.paid[e] : 0, 0, 0, k))),
				circle: Math.floor(Y(t.circle, 1, 1, k)),
				cleared: Math.floor(Y(t.cleared, 0, 0, k)),
				run: n && Array.isArray(n.team) ? {
					seed: Math.floor(Y(n.seed, 1)),
					layer: Math.floor(Y(n.layer, -1, -1, 11)),
					lane: typeof n.lane == "number" ? n.lane : null,
					team: n.team.filter((e) => typeof e == "string").slice(0, 5),
					hp: Object.fromEntries(Object.entries(J(n.hp) ? n.hp : {}).filter(([, e]) => typeof e == "number").map(([e, t]) => [e, Y(t, 0, 0, 1)])),
					echoes: Array.isArray(n.echoes) ? n.echoes.filter((e) => typeof e == "string") : [],
					coins: Math.floor(Y(n.coins, 0, 0)),
					circle: Math.floor(Y(n.circle, 1, 1, k)),
					pending: J(n.pending) ? n.pending : null,
					...n.over === "lost" || n.over === "won" ? { over: n.over } : {}
				} : null
			};
		})(),
		relics: (() => {
			let t = J(e.relics) ? e.relics : {}, n = Object.fromEntries(Object.entries(J(t.levels) ? t.levels : {}).filter(([, e]) => typeof e == "number").map(([e, t]) => [e, Math.round(Y(t, 1, 1, 5))])), r = Object.fromEntries(Object.entries(J(t.facet) ? t.facet : {}).filter(([, e]) => e === "dawn" || e === "ash")), i = (Array.isArray(t.slots) ? t.slots : []).slice(0, 3).map((e) => typeof e == "string" ? e : null);
			for (; i.length < 3;) i.push(null);
			return {
				levels: n,
				facet: r,
				slots: i
			};
		})(),
		duos: Object.fromEntries(Object.entries(J(e.duos) ? e.duos : {}).filter(([, e]) => typeof e == "number").map(([e, t]) => [e, Math.floor(Y(t, 0, 0))])),
		stats: {
			battlesWon: Math.floor(Y(f.battlesWon, 0, 0)),
			battlesLost: Math.floor(Y(f.battlesLost, 0, 0)),
			...typeof f.expeditions == "number" ? { expeditions: Math.floor(Y(f.expeditions, 0, 0)) } : {},
			...typeof f.raidBest == "number" ? { raidBest: Math.floor(Y(f.raidBest, 0, 0)) } : {},
			...typeof f.clan == "number" ? { clan: Math.floor(Y(f.clan, 0, 0)) } : {}
		},
		settings: {
			sound: Z(a.sound, U.sound),
			volume: Y(a.volume, U.volume, 0, 1),
			music: Z(a.music, U.music),
			musicVolume: Y(a.musicVolume, U.musicVolume, 0, 1),
			haptics: Z(a.haptics, U.haptics),
			battleSpeed: Math.round(o),
			autoBattle: Z(a.autoBattle, U.autoBattle),
			manualUlts: Z(a.manualUlts, U.manualUlts),
			notifications: Z(a.notifications, U.notifications),
			locale: g
		}
	};
}
// tools/edge/verify-battle.ts
var Fn = {
	"Access-Control-Allow-Origin": "*",
	"Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
	"Access-Control-Allow-Methods": "POST, OPTIONS"
}, $ = (e, t = 200) => new Response(JSON.stringify(e), {
	status: t,
	headers: {
		...Fn,
		"Content-Type": "application/json"
	}
});
Deno.serve(async (t) => {
	if (t.method === "OPTIONS") return new Response("ok", { headers: Fn });
	try {
		let n = Deno.env.get("SUPABASE_URL"), r = Deno.env.get("SUPABASE_ANON_KEY"), i = Deno.env.get("KAELMOR_SERVICE_KEY") || ((e) => {
			try {
				let t = JSON.parse(Deno.env.get(e) ?? "");
				return typeof t == "object" && t ? t.default ?? Object.values(t)[0] : void 0;
			} catch {
				return;
			}
		})("SUPABASE_SECRET_KEYS") || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"), a = t.headers.get("Authorization") ?? "", o = e(n, r, { global: { headers: { Authorization: a } } }), { data: s } = await o.auth.getUser(), c = s?.user;
		if (!c) return $({ error: "auth" }, 401);
		let l = e(n, i, { auth: { persistSession: !1 } }), u = await t.json(), d = String(u.kind), f = Number(u.id), p = Array.isArray(u.actions) ? u.actions.slice(0, 3e3) : [];
		for (let e of p) if (!Array.isArray(e) || typeof e[0] != "number" || e[1] !== null && typeof e[1] != "string") return $({ error: "bad_actions" }, 400);
		let m = {
			damage: Math.max(0, Math.floor(Number(u.damage) || 0)),
			won: u.won === !0,
			actions: p,
			surrendered: u.surrendered === !0
		}, { data: h, error: g } = await l.from("saves").select("data").eq("user_id", c.id).maybeSingle();
		if (g || !h) {
			let e = await o.from("saves").select("data").eq("user_id", c.id).maybeSingle();
			if (e.data && (h = e.data), !h) return $({
				error: "no_save",
				detail: g?.message ?? e.error?.message ?? "нет строки"
			}, 400);
		}
		let _;
		try {
			_ = En(h.data);
		} catch {
			_ = h.data;
		}
		let v = Pn(_), y;
		if (d === "boss") {
			let { data: e, error: t } = await l.from("clan_attempts").select("user_id, boss_level, day, seed").eq("id", f).maybeSingle();
			if (!e || e.user_id !== c.id) return $({
				error: "not_found",
				detail: t?.message ?? "attempt"
			}, 400);
			y = _n(v, e.boss_level, e.day, Number(e.seed) >>> 0);
		} else if (d === "war") {
			let { data: e, error: t } = await l.from("war_attempts").select("user_id, zone, day, seed").eq("id", f).maybeSingle();
			if (!e || e.user_id !== c.id) return $({
				error: "not_found",
				detail: t?.message ?? "attempt"
			}, 400);
			y = vn(v, e.zone, e.day, Number(e.seed) >>> 0);
		} else if (d === "pvp") {
			let { data: e, error: t } = await l.from("pvp_battles").select("attacker, defender, seed").eq("id", f).maybeSingle();
			if (!e || e.attacker !== c.id) return $({
				error: "not_found",
				detail: t?.message ?? "battle"
			}, 400);
			let { data: n } = await l.from("player_stats").select("team").eq("user_id", e.defender).single();
			y = yn(v, n?.team ?? [], Number(e.seed) >>> 0);
		} else return $({ error: "bad_kind" }, 400);
		let b = xn(y, m), { data: x, error: S } = await (d === "boss" ? l.rpc("boss_finish_srv", {
			p_user: c.id,
			p_attempt: f,
			p_damage: b.damage
		}) : d === "war" ? l.rpc("war_finish_srv", {
			p_user: c.id,
			p_attempt: f,
			p_damage: b.damage,
			p_win: b.won
		}) : l.rpc("pvp_finish_srv", {
			p_user: c.id,
			p_battle: f,
			p_won: b.won
		}));
		return S ? $({
			error: S.message,
			detail: "rpc"
		}, 400) : $({
			outcome: x,
			verified: b.ok,
			reason: b.reason ?? null,
			damage: b.damage,
			won: b.won
		});
	} catch (e) {
		return $({
			error: "server",
			detail: String(e)
		}, 500);
	}
});
