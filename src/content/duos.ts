import type { EffectDef } from '@/core/content';
import type { Stats } from '@/core/types';

/**
 * Парные связки героев (по мотивам «бондов» лучших RPG жанра): герои, чьи истории переплетены.
 *
 * - Оба в отряде — оба получают бонус к характеристике.
 * - Когда один из пары применяет ульту, напарник тут же отвечает совместным приёмом (раз в 3 хода связки).
 * - Близость (1–5) растёт от побед, где пара сражалась вместе, и усиливает и бонус, и приём.
 */
export interface DuoDef {
  id: string;
  heroes: [string, string];
  name: { ru: string; en: string };
  /** Короткая история пары. */
  lore: { ru: string; en: string };
  /** Описание приёма. */
  combo: { ru: string; en: string };
  stat: keyof Pick<Stats, 'hp' | 'atk' | 'def' | 'spd' | 'critRate'>;
  /** Бонус на 1-й близости (доля; для скорости — очки). */
  value: number;
  /** Эффекты приёма напарника. 'target' — цель ульты (или самый слабый враг). */
  effects: EffectDef[];
  fx: 'strike' | 'guard' | 'mend' | 'haste' | 'hex';
}

export const DUOS: DuoDef[] = [
  {
    id: 'last_dawn',
    heroes: ['ardan', 'selesta'],
    name: { ru: 'Последний рассвет', en: 'The Last Dawn' },
    lore: {
      ru: 'Рыцарь видел целое Солнце, жрица — слышит, где Мгла тоньше. Вместе они помнят, каким был день.',
      en: 'The knight saw the whole Sun; the priestess hears where the Mist is thin. Together they remember the day.',
    },
    combo: {
      ru: 'Щит на всех союзников (14% здоровья напарника)',
      en: 'Shield all allies (14% of partner HP)',
    },
    stat: 'def',
    value: 0.08,
    effects: [{ kind: 'shield', to: 'allAllies', pct: 0.14, turns: 2 }],
    fx: 'guard',
  },
  {
    id: 'sunken_port',
    heroes: ['mirna', 'marina'],
    name: { ru: 'Затонувший порт', en: 'The Sunken Port' },
    lore: {
      ru: 'Две девочки из порта, ушедшего под воду. Одна взяла копьё, другая — жемчужину со дна.',
      en: 'Two girls from a drowned harbour. One took a spear, the other a pearl from the seabed.',
    },
    combo: {
      ru: 'Удар прилива по цели (120% атаки) и лечение слабейшего',
      en: 'Tidal strike (120% ATK) and heal the weakest',
    },
    stat: 'atk',
    value: 0.07,
    effects: [
      { kind: 'damage', to: 'target', mult: 1.2 },
      { kind: 'heal', to: 'lowestAlly', pct: 0.1 },
    ],
    fx: 'strike',
  },
  {
    id: 'reborn_grove',
    heroes: ['olkha', 'verdis'],
    name: { ru: 'Роща возрождённая', en: 'The Grove Reborn' },
    lore: {
      ru: 'Мгла сожгла рощу Ольхи. Корни Вердис проросли сквозь пепел — и роща встала снова.',
      en: "The Mist burned Olkha's grove. Verdis's roots grew through the ash, and the grove stood again.",
    },
    combo: {
      ru: 'Лечение всех союзников (12%) и восстановление',
      en: 'Heal all allies (12%) and regeneration',
    },
    stat: 'hp',
    value: 0.08,
    effects: [
      { kind: 'heal', to: 'allAllies', pct: 0.12 },
      { kind: 'status', to: 'allAllies', status: 'regen', turns: 2 },
    ],
    fx: 'mend',
  },
  {
    id: 'anvil_shield',
    heroes: ['torvald', 'brum'],
    name: { ru: 'Наковальня и щит', en: 'Anvil and Shield' },
    lore: {
      ru: 'Торвальд выковал первую печать, Брум сто лет стоял перед кузней. Гномы держат строй вдвоём.',
      en: 'Torvald forged the first seal; Brum stood before the forge for a century. Dwarves hold the line in pairs.',
    },
    combo: { ru: 'Щит слабейшему (25%) и защита всем', en: 'Shield the weakest (25%) and DEF up for all' },
    stat: 'def',
    value: 0.1,
    effects: [
      { kind: 'shield', to: 'lowestAlly', pct: 0.25, turns: 2 },
      { kind: 'status', to: 'allAllies', status: 'defUp', turns: 2 },
    ],
    fx: 'guard',
  },
  {
    id: 'abyss_deserters',
    heroes: ['kharras', 'sirra'],
    name: { ru: 'Беглецы Бездны', en: 'Deserters of the Abyss' },
    lore: {
      ru: 'Князь и надсмотрщица ушли из Бездны в одну ночь. Обратной дороги нет — только вперёд, сквозь огонь.',
      en: 'The prince and the overseer fled the Abyss the same night. No way back — only forward, through fire.',
    },
    combo: { ru: 'Огненный хлыст по цели (140%) с горением', en: 'Fire lash (140%) that burns' },
    stat: 'atk',
    value: 0.08,
    effects: [
      { kind: 'damage', to: 'target', mult: 1.4 },
      { kind: 'status', to: 'target', status: 'burn', turns: 2 },
    ],
    fx: 'strike',
  },
  {
    id: 'forge_children',
    heroes: ['ifrita', 'skarn'],
    name: { ru: 'Дети Горнила', en: 'Children of the Forge' },
    lore: {
      ru: 'Дочь Горнила и тот, кого Горнило выковало. Пламя узнаёт своих.',
      en: 'The daughter of the Forge and the one it forged. Flame knows its own.',
    },
    combo: { ru: 'Поджог всех врагов и снижение защиты цели', en: 'Burn all enemies and lower target DEF' },
    stat: 'critRate',
    value: 0.06,
    effects: [
      { kind: 'status', to: 'allEnemies', status: 'burn', turns: 2, chance: 0.8 },
      { kind: 'status', to: 'target', status: 'defDown', turns: 2 },
    ],
    fx: 'hex',
  },
  {
    id: 'sun_daughters',
    heroes: ['irma', 'nyxara'],
    name: { ru: 'Дочери Солнца', en: 'Daughters of the Sun' },
    lore: {
      ru: 'Одна сто лет прятала свет под водой, другая — держала тень. Теперь они держат их вместе.',
      en: 'One hid the light beneath the water for a century; the other held the shadow. Now they hold both together.',
    },
    combo: {
      ru: 'Затмение: удар по всем (70%) и лечение всех (8%)',
      en: 'Eclipse: hit all (70%) and heal all (8%)',
    },
    stat: 'atk',
    value: 0.08,
    effects: [
      { kind: 'damage', to: 'allEnemies', mult: 0.7 },
      { kind: 'heal', to: 'allAllies', pct: 0.08 },
    ],
    fx: 'strike',
  },
  {
    id: 'crown_oath',
    heroes: ['solarion', 'ilia'],
    name: { ru: 'Корона и клятва', en: 'Crown and Oath' },
    lore: {
      ru: 'Император павшего Солнца и та, в ком слились клятвы Ордена. Пока они вместе, рассвет ещё возможен.',
      en: 'The emperor of the fallen Sun and the one who embodies the Order’s oaths. Together, dawn is still possible.',
    },
    combo: { ru: 'Шкала хода всем +25% и усиление атаки', en: 'All allies +25% turn meter and ATK up' },
    stat: 'spd',
    value: 6,
    effects: [
      { kind: 'turnMeter', to: 'otherAllies', amount: 0.25 },
      { kind: 'status', to: 'allAllies', status: 'atkUp', turns: 2 },
    ],
    fx: 'haste',
  },
  {
    id: 'deep_songs',
    heroes: ['veila', 'thalassa'],
    name: { ru: 'Песни глубин', en: 'Songs of the Deep' },
    lore: {
      ru: 'Плакальщица поёт утонувшим, владычица приливов отвечает. Море помнит обеих.',
      en: 'The mourner sings to the drowned, the tide queen answers. The sea remembers them both.',
    },
    combo: { ru: 'Очищение и лечение всех (10%)', en: 'Cleanse and heal all (10%)' },
    stat: 'hp',
    value: 0.08,
    effects: [
      { kind: 'cleanse', to: 'allAllies' },
      { kind: 'heal', to: 'allAllies', pct: 0.1 },
    ],
    fx: 'mend',
  },
  {
    id: 'beyond_oath',
    heroes: ['ragna', 'grav'],
    name: { ru: 'Клятва за гранью', en: 'Oath Beyond Death' },
    lore: {
      ru: 'Рыцарь, сдержавшая клятву после смерти, и страж склепа, забывший, чей он. Оба не уходят с поста.',
      en: 'A knight who kept her oath past death, and a crypt guard who forgot whose crypt it was. Neither leaves the post.',
    },
    combo: { ru: 'Провокация на себя и щит (20%)', en: 'Taunt and shield self (20%)' },
    stat: 'def',
    value: 0.1,
    effects: [
      { kind: 'status', to: 'self', status: 'taunt', turns: 1 },
      { kind: 'shield', to: 'self', pct: 0.2, turns: 2 },
    ],
    fx: 'guard',
  },
  {
    id: 'constellation',
    heroes: ['iren', 'kaelen'],
    name: { ru: 'Созвездие', en: 'Constellation' },
    lore: {
      ru: 'Она стреляет в сумерках, он — по линиям звёзд. Две стрелы, одна линия.',
      en: 'She shoots at dusk, he along the lines of stars. Two arrows, one line.',
    },
    combo: { ru: 'Звёздный выстрел (130%) с меткой', en: 'Star shot (130%) with a mark' },
    stat: 'critRate',
    value: 0.07,
    effects: [
      { kind: 'status', to: 'target', status: 'mark', turns: 2 },
      { kind: 'damage', to: 'target', mult: 1.3 },
    ],
    fx: 'strike',
  },
  {
    id: 'dusk_dance',
    heroes: ['nocta', 'whisper'],
    name: { ru: 'Сумеречный танец', en: 'Dusk Dance' },
    lore: {
      ru: 'Вдова танцует на границе света, Тень ходит за ней след в след. Никто не видел, где кончается одна и начинается другой.',
      en: 'The widow dances on the edge of light, the Shadow steps in her footsteps. No one knows where one ends.',
    },
    combo: { ru: 'Три теневых удара (по 50%)', en: 'Three shadow strikes (50% each)' },
    stat: 'atk',
    value: 0.08,
    effects: [{ kind: 'damage', to: 'randomEnemies3', mult: 0.5 }],
    fx: 'strike',
  },
  {
    id: 'fire_support',
    heroes: ['grimsa', 'vint'],
    name: { ru: 'Огневая поддержка', en: 'Fire Support' },
    lore: {
      ru: 'Пушка Гримсы и турель Винта. Где не достанет одна, достанет другая.',
      en: "Grimsa's cannon and Vint's turret. Where one can't reach, the other will.",
    },
    combo: { ru: 'Залп по всем врагам (60%)', en: 'Volley at all enemies (60%)' },
    stat: 'atk',
    value: 0.07,
    effects: [{ kind: 'damage', to: 'allEnemies', mult: 0.6 }],
    fx: 'strike',
  },
  {
    id: 'broken_crowns',
    heroes: ['ashkar', 'varkan'],
    name: { ru: 'Сломанные короны', en: 'Broken Crowns' },
    lore: {
      ru: 'Оба носили короны Пожирателя — и оба их сбросили. Теперь бьют по тем, кто их надел.',
      en: 'Both wore the Devourer’s crowns, and both cast them off. Now they strike at those who put them on.',
    },
    combo: {
      ru: 'Молот и молния: оглушение цели и удар (100%)',
      en: 'Hammer and lightning: stun and strike (100%)',
    },
    stat: 'hp',
    value: 0.08,
    effects: [
      { kind: 'damage', to: 'target', mult: 1.0 },
      { kind: 'status', to: 'target', status: 'stun', turns: 1, chance: 0.7 },
    ],
    fx: 'strike',
  },
  {
    id: 'junior_ranks',
    heroes: ['tobias', 'rikht'],
    name: { ru: 'Младшие чины', en: 'Junior Ranks' },
    lore: {
      ru: 'Арбалетчик и оруженосец: ни осколков, ни титулов — зато друг за друга горой.',
      en: 'A crossbowman and a squire: no shards, no titles — but they have each other’s backs.',
    },
    combo: { ru: 'Выстрел (110%) и ускорение напарника', en: 'Shot (110%) and haste for the partner' },
    stat: 'spd',
    value: 5,
    effects: [
      { kind: 'damage', to: 'target', mult: 1.1 },
      { kind: 'status', to: 'allAllies', status: 'haste', turns: 1 },
    ],
    fx: 'haste',
  },
  {
    id: 'pride_hunt',
    heroes: ['taira', 'aerin'],
    name: { ru: 'Охота прайда', en: 'Pride Hunt' },
    lore: {
      ru: 'Вожак амазонок не любит наёмников, но Аэрин не промахивается. На охоте это важнее.',
      en: 'The pride leader dislikes mercenaries, but Aerin never misses. On a hunt, that matters more.',
    },
    combo: { ru: 'Удар по раненой цели (120%, казнь)', en: 'Strike the wounded (120%, execute)' },
    stat: 'critRate',
    value: 0.06,
    effects: [{ kind: 'damage', to: 'target', mult: 1.2, execute: 0.6 }],
    fx: 'strike',
  },
  {
    id: 'noon_banner',
    heroes: ['aurel', 'valeria'],
    name: { ru: 'Знамя полудня', en: 'Banner of Noon' },
    lore: {
      ru: 'Лампа последнего полдня и знамя последнего рассвета. Пока горит одно и реет другое — строй держится.',
      en: 'The lamp of the last noon and the banner of the last dawn. While one burns and one flies, the line holds.',
    },
    combo: { ru: 'Защита всем и лечение слабейшего (18%)', en: 'DEF up for all and heal the weakest (18%)' },
    stat: 'def',
    value: 0.08,
    effects: [
      { kind: 'status', to: 'allAllies', status: 'defUp', turns: 2 },
      { kind: 'heal', to: 'lowestAlly', pct: 0.18 },
    ],
    fx: 'guard',
  },
  {
    id: 'nightmare_laugh',
    heroes: ['lilith', 'morok'],
    name: { ru: 'Кошмар и смех', en: 'Nightmare and Laughter' },
    lore: {
      ru: 'Она продаёт кошмары, он украл у Мглы смех. Враги не знают, бояться им или смеяться.',
      en: 'She sells nightmares; he stole the Mist’s laughter. Foes don’t know whether to fear or laugh.',
    },
    combo: {
      ru: 'Немота цели и снижение атаки всем врагам',
      en: 'Silence target and lower ATK of all enemies',
    },
    stat: 'spd',
    value: 5,
    effects: [
      { kind: 'status', to: 'target', status: 'silence', turns: 1 },
      { kind: 'status', to: 'allEnemies', status: 'atkDown', turns: 2, chance: 0.7 },
    ],
    fx: 'hex',
  },
  {
    id: 'abyss_tavern',
    heroes: ['chirk', 'grom'],
    name: { ru: 'Таверна Бездны', en: 'The Abyss Tavern' },
    lore: {
      ru: 'Вышибала и воришка пирогов. Когда в таверне драка, они всегда на одной стороне — той, где пироги.',
      en: 'A bouncer and a pie thief. In a tavern brawl they are always on the same side — the one with the pies.',
    },
    combo: { ru: 'Пинок (100%) и сбив шкалы хода цели', en: 'Kick (100%) and knock back target turn meter' },
    stat: 'hp',
    value: 0.08,
    effects: [
      { kind: 'damage', to: 'target', mult: 1.0 },
      { kind: 'turnMeter', to: 'target', amount: -0.3 },
    ],
    fx: 'strike',
  },
  {
    id: 'sprout_stream',
    heroes: ['ivy', 'tirn'],
    name: { ru: 'Росток и ручей', en: 'Sprout and Stream' },
    lore: {
      ru: 'Трёхсотлетний «росток» и дриада, у которой трава растёт быстрее. Им не нужно слов.',
      en: 'A three-hundred-year-old “sprout” and a dryad who makes grass grow faster. They need no words.',
    },
    combo: { ru: 'Лечение всех (10%) и щит слабейшему', en: 'Heal all (10%) and shield the weakest' },
    stat: 'hp',
    value: 0.08,
    effects: [
      { kind: 'heal', to: 'allAllies', pct: 0.1 },
      { kind: 'shield', to: 'lowestAlly', pct: 0.12, turns: 2 },
    ],
    fx: 'mend',
  },
  {
    id: 'halls_guide',
    heroes: ['sigrun', 'dorn'],
    name: { ru: 'Провожатая чертогов', en: 'Guide of the Halls' },
    lore: {
      ru: 'Валькирия провожает павших гномов, подмастерье варит им эль на дорогу. Иногда они возвращаются — за добавкой.',
      en: 'The valkyrie guides fallen dwarves; the apprentice brews ale for the road. Sometimes they come back for more.',
    },
    combo: { ru: 'Воскрешение павшего (30%) или лечение всех', en: 'Revive the fallen (30%) or heal all' },
    stat: 'hp',
    value: 0.07,
    effects: [
      { kind: 'revive', to: 'deadAlly', pct: 0.3 },
      { kind: 'heal', to: 'allAllies', pct: 0.06 },
    ],
    fx: 'mend',
  },
  {
    id: 'caravan_mountain',
    heroes: ['sahra', 'gorran'],
    name: { ru: 'Караван и гора', en: 'Caravan and Mountain' },
    lore: {
      ru: 'Сахра водит караваны по осколкам, Горран — гора, у подножия которой они отдыхают.',
      en: 'Sahra leads caravans across the shards; Gorran is the mountain where they rest.',
    },
    combo: {
      ru: 'Песчаная буря: снижение защиты всех врагов и щит всем',
      en: 'Sandstorm: lower all enemies DEF and shield all',
    },
    stat: 'def',
    value: 0.08,
    effects: [
      { kind: 'status', to: 'allEnemies', status: 'defDown', turns: 2, chance: 0.7 },
      { kind: 'shield', to: 'allAllies', pct: 0.08, turns: 2 },
    ],
    fx: 'guard',
  },
  // ═════════ Книги III–IV ═════════
  {
    id: 'thaw',
    heroes: ['ingrid', 'morana_dawn'],
    name: { ru: 'Оттепель', en: 'The Thaw' },
    lore: {
      ru: 'Охотница пришла убить ведьму, что увела её деревню в метель. Ведьма вернула деревню — и теперь они идут вместе.',
      en: 'The huntress came to kill the witch who led her village into the blizzard. The witch gave the village back — now they walk together.',
    },
    combo: {
      ru: 'Ледяной залп по цели (130% атаки) и замедление врагов',
      en: 'Icy volley at the target (130% ATK) and slow the foes',
    },
    stat: 'critRate',
    value: 0.05,
    effects: [
      { kind: 'damage', to: 'target', mult: 1.3 },
      { kind: 'status', to: 'allEnemies', status: 'slow', turns: 1, chance: 0.5 },
    ],
    fx: 'strike',
  },
  {
    id: 'chronicle',
    heroes: ['edmund', 'orvin_dawn'],
    name: { ru: 'Недописанная летопись', en: 'The Unfinished Chronicle' },
    lore: {
      ru: 'Летописец нашёл правду о расколотом Солнце. Тот, кто его расколол, попросил дописать её до конца.',
      en: 'The chronicler found the truth about the shattered Sun. The one who shattered it asked him to finish writing it.',
    },
    combo: {
      ru: 'Атака и защита всем союзникам',
      en: 'Attack and defence for all allies',
    },
    stat: 'atk',
    value: 0.07,
    effects: [
      { kind: 'status', to: 'allAllies', status: 'atkUp', turns: 2 },
      { kind: 'status', to: 'allAllies', status: 'defUp', turns: 2 },
    ],
    fx: 'guard',
  },
  {
    id: 'two_herbs',
    heroes: ['yagna', 'somnia'],
    name: { ru: 'Сон-трава', en: 'Sleepwort' },
    lore: {
      ru: 'Ягна варит сон-траву для тех, кому снятся кошмары. Сомния следит, чтобы после отвара снилось хорошее.',
      en: 'Yagna brews sleepwort for those plagued by nightmares. Somnia makes sure the dreams after it are good ones.',
    },
    combo: {
      ru: 'Лечение всех союзников (12%) и регенерация',
      en: 'Heal all allies (12%) and regeneration',
    },
    stat: 'hp',
    value: 0.08,
    effects: [
      { kind: 'heal', to: 'allAllies', pct: 0.12 },
      { kind: 'status', to: 'allAllies', status: 'regen', turns: 2 },
    ],
    fx: 'mend',
  },
  {
    id: 'moon_sisters',
    heroes: ['mirel', 'irel_dawn'],
    name: { ru: 'Сёстры серебра', en: 'Sisters of Silver' },
    lore: {
      ru: 'Послушница сбежала из храма, когда владычица решила усыпить мир. Вернулась — чтобы разбудить саму владычицу.',
      en: 'The novice fled the temple when the sovereign chose to put the world to sleep. She came back — to wake the sovereign herself.',
    },
    combo: {
      ru: 'Серебряная стрела по цели (140% атаки) и немота',
      en: 'Silver arrow at the target (140% ATK) and silence',
    },
    stat: 'spd',
    value: 5,
    effects: [
      { kind: 'damage', to: 'target', mult: 1.4 },
      { kind: 'status', to: 'target', status: 'silence', turns: 1, chance: 0.6 },
    ],
    fx: 'hex',
  },
  {
    id: 'clockwork_heart',
    heroes: ['freya', 'edmund'],
    name: { ru: 'Чертежи и летописи', en: 'Blueprints and Chronicles' },
    lore: {
      ru: 'Фрея знает, как машина собрана. Эдмунд знает, зачем её строили. Вместе они знают, как её остановить.',
      en: 'Freya knows how the machine was built. Edmund knows why. Together they know how to stop it.',
    },
    combo: {
      ru: '20% шкалы хода и ускорение союзникам',
      en: '20% turn meter and haste for allies',
    },
    stat: 'spd',
    value: 5,
    effects: [
      { kind: 'turnMeter', to: 'allAllies', amount: 0.2 },
      { kind: 'status', to: 'allAllies', status: 'haste', turns: 1 },
    ],
    fx: 'haste',
  },
  {
    id: 'dragon_blood',
    heroes: ['raksar', 'ignar_dawn'],
    name: { ru: 'Драконья кровь', en: 'Dragon Blood' },
    lore: {
      ru: 'Дракон вырастил рыцаря, рыцарь вернул дракону рассудок. Отец и сын снова летят в одну сторону.',
      en: 'The dragon raised the knight; the knight gave the dragon back his mind. Father and son fly the same way again.',
    },
    combo: {
      ru: 'Огонь по всем врагам (70% атаки) и горение',
      en: 'Fire on all foes (70% ATK) and burn',
    },
    stat: 'def',
    value: 0.08,
    effects: [
      { kind: 'damage', to: 'allEnemies', mult: 0.7 },
      { kind: 'status', to: 'allEnemies', status: 'burn', turns: 2, chance: 0.5 },
    ],
    fx: 'strike',
  },
  {
    id: 'sea_and_void',
    heroes: ['drake', 'kain'],
    name: { ru: 'Утонувшие', en: 'The Drowned Ones' },
    lore: {
      ru: 'Одного утащило море, другого — пустота. Оба вернулись злее, чем ушли, и оба знают, каково на дне.',
      en: 'The sea took one, the void took the other. Both came back angrier than they left, and both know what the bottom is like.',
    },
    combo: {
      ru: 'Двойной удар по цели (150% атаки), снижение защиты',
      en: 'Double strike at the target (150% ATK), defence-down',
    },
    stat: 'atk',
    value: 0.07,
    effects: [
      { kind: 'damage', to: 'target', mult: 1.5 },
      { kind: 'status', to: 'target', status: 'defDown', turns: 2, chance: 0.7 },
    ],
    fx: 'strike',
  },
  {
    id: 'last_light',
    heroes: ['astrea', 'selesta'],
    name: { ru: 'Последний свет', en: 'The Last Light' },
    lore: {
      ru: 'Жрица всю жизнь молилась свету, которого не видела. Звезда из сердца Пожирателя оказалась ответом на эти молитвы.',
      en: 'The priestess prayed all her life to a light she had never seen. The star from the Devourer’s heart turned out to be the answer.',
    },
    combo: {
      ru: 'Щит всем союзникам (12%) и очищение',
      en: 'Shield all allies (12%) and cleanse',
    },
    stat: 'hp',
    value: 0.08,
    effects: [
      { kind: 'shield', to: 'allAllies', pct: 0.12, turns: 2 },
      { kind: 'cleanse', to: 'allAllies' },
    ],
    fx: 'guard',
  },
];

export const DUO_RANKS = [0, 10, 30, 70, 150] as const;
export const DUO_MAX_RANK = DUO_RANKS.length;
/** Ходов связки между совместными приёмами. */
export const DUO_COOLDOWN = 3;

/** Близость пары по числу совместных побед (1..5). */
export function duoRank(wins: number): number {
  let r = 1;
  for (let i = 1; i < DUO_RANKS.length; i++) if (wins >= DUO_RANKS[i]!) r = i + 1;
  return r;
}
/** Множитель силы на близости: бонус +25%/ранг, приём +15%/ранг. */
export function duoStatMult(rank: number) {
  return 1 + 0.25 * (Math.max(1, rank) - 1);
}
export function duoComboMult(rank: number) {
  return 1 + 0.15 * (Math.max(1, rank) - 1);
}

export function duosOf(heroId: string): DuoDef[] {
  return DUOS.filter((d) => d.heroes.includes(heroId));
}
export function duoDef(id: string): DuoDef | undefined {
  return DUOS.find((d) => d.id === id);
}
/** Активные пары в составе (по id героев). */
export function activeDuos(heroIds: readonly string[]): DuoDef[] {
  const set = new Set(heroIds);
  return DUOS.filter((d) => set.has(d.heroes[0]) && set.has(d.heroes[1]));
}
