import { Rng, hashSeed } from '@/core/rng';
import type { StageEnemy } from './campaign';
import type { MechId } from './mechanics';
import type { MaterialId } from '@/save/schema';

/**
 * Сказание недели — недельный ивент с мини-историей (по мотивам сюжетных ивентов Genshin Impact и Epic Seven).
 *
 * - Четыре сказания по кругу, каждое — неделю (с понедельника UTC). У каждого свой закон боя и свои враги.
 * - Пять актов: каждый день открывается следующий (последний — босс). Перед актом — короткая сцена героев.
 * - Знаки сказания: за первое прохождение акта и за повторы (повтор стоит энергии).
 * - Лавка сказания: облик-награда сказания для всех героев и материалы; лимиты на неделю.
 */
type L = { ru: string; en: string };
export interface TaleLine {
  /** Герой или враг (id) — портрет; null — рассказчик. */
  who: string | null;
  kind?: 'hero' | 'enemy';
  text: L;
}
export interface TaleAct {
  name: L;
  lines: TaleLine[];
  boss?: boolean;
}
export interface TaleDef {
  id: 'lighthouse' | 'fair' | 'drowned' | 'roses';
  name: L;
  intro: L;
  law: MechId;
  scene: 'sky' | 'forge' | 'cathedral' | 'glass';
  minions: string[];
  boss: string;
  /** Облик-награда сказания. */
  skin: string;
  acts: TaleAct[];
}

const h = (who: string, ru: string, en: string): TaleLine => ({ who, kind: 'hero', text: { ru, en } });
const e = (who: string, ru: string, en: string): TaleLine => ({ who, kind: 'enemy', text: { ru, en } });
const n = (ru: string, en: string): TaleLine => ({ who: null, text: { ru, en } });

export const TALES: TaleDef[] = [
  {
    id: 'lighthouse',
    name: { ru: 'Последний маяк', en: 'The Last Lighthouse' },
    intro: {
      ru: 'Маяк, который Варкан зажёг для Пожирателя, снова горит. Кто-то поднялся на его вершину.',
      en: 'The lighthouse Varkan lit for the Devourer burns again. Someone has climbed to its top.',
    },
    law: 'storm',
    scene: 'sky',
    minions: ['sky_sentinel', 'storm_harpy', 'sun_acolyte', 'gilded_knight'],
    boss: 'storm_king',
    skin: 'thunder',
    acts: [
      {
        name: { ru: 'Огонь над водой', en: 'Fire over the Water' },
        lines: [
          n(
            'Ночью над морем вспыхнул свет — там, где его быть не должно.',
            'At night a light flared over the sea — where none should be.',
          ),
          h(
            'varkan',
            'Это мой маяк. Я сам гасил его. Кто-то зажёг снова.',
            'That is my lighthouse. I put it out myself. Someone lit it again.',
          ),
          h(
            'kaelen',
            'Звёзды над ним сбились с линий. Идём, пока они не погасли совсем.',
            'The stars above it have left their lines. Let us go before they go out.',
          ),
        ],
      },
      {
        name: { ru: 'Стражи берега', en: 'Shore Guardians' },
        lines: [
          h(
            'ardan',
            'На берегу — латники в золоте. Это гвардия Цитадели… или то, что от неё осталось.',
            'Gilded knights on the shore. The Citadel guard… or what is left of it.',
          ),
          h(
            'varkan',
            'Они служили мне. Теперь служат свету маяка. Не жалей их — они уже не здесь.',
            'They served me. Now they serve the lighthouse light. Do not spare them — they are gone.',
          ),
        ],
      },
      {
        name: { ru: 'Лестница бурь', en: 'Stair of Storms' },
        lines: [
          n(
            'Ступени маяка звенят от молний. Каждая третья — проломлена.',
            'The lighthouse stairs ring with lightning. Every third step is broken.',
          ),
          h(
            'kaelen',
            'Гарпии кружат над нами. Стреляю по звёздам — бью по ним.',
            'Harpies circle above. I aim at the stars — and hit them.',
          ),
        ],
      },
      {
        name: { ru: 'Голос в фонаре', en: 'A Voice in the Lantern' },
        lines: [
          e(
            'storm_king',
            'Ты отдал корону, Варкан. Но молнии всё ещё помнят мой голос.',
            'You gave up the crown, Varkan. But the lightning still remembers my voice.',
          ),
          h(
            'varkan',
            'Тень… Ты — то, что осталось от меня в короне. Я пришёл забрать и это.',
            'A shadow… You are what remained of me in the crown. I have come to take that too.',
          ),
        ],
      },
      {
        name: { ru: 'Тень Короля Бурь', en: 'Shadow of the Storm King' },
        boss: true,
        lines: [
          e(
            'storm_king',
            'Маяк будет гореть. Пожиратель увидит его снова.',
            'The lighthouse will burn. The Devourer will see it again.',
          ),
          h('ardan', 'Тогда мы потушим его вместе с тобой.', 'Then we will put it out — together with you.'),
          h(
            'varkan',
            'Бей, Хранитель. На этот раз я не буду мешать.',
            'Strike, Keeper. This time I will not stand in your way.',
          ),
        ],
      },
    ],
  },
  {
    id: 'fair',
    name: { ru: 'Ярмарка в Бездне', en: 'The Abyss Fair' },
    intro: {
      ru: 'Раз в год в Горниле открывается ярмарка. Чирк клянётся, что там продают пироги, которые сами себя едят.',
      en: 'Once a year a fair opens in the Forge. Chirk swears they sell pies that eat themselves.',
    },
    law: 'molten',
    scene: 'forge',
    minions: ['imp', 'golem', 'firedrake', 'cultist'],
    boss: 'emberlord',
    skin: 'infernal',
    acts: [
      {
        name: { ru: 'Входной билет', en: 'Entry Ticket' },
        lines: [
          h(
            'chirk',
            'Билет на ярмарку — один пирог! У меня их два. Значит, идём вдвоём!',
            'A fair ticket costs one pie! I have two. So two of us go!',
          ),
          h('grom', 'Я съел оба.', 'I ate both.'),
          h('chirk', '…Тогда пробиваемся.', '…Then we fight our way in.'),
        ],
      },
      {
        name: { ru: 'Ряды бесов', en: 'Imp Stalls' },
        lines: [
          n(
            'Бесы торгуют чем угодно — от чужих теней до прошлогоднего огня.',
            'Imps sell anything — from other people’s shadows to last year’s fire.',
          ),
          h(
            'ifrita',
            'Не трогайте ничего. Здесь всё покупается в долг. И долги взыскивают.',
            'Touch nothing. Everything here is sold on credit. And debts are collected.',
          ),
        ],
      },
      {
        name: { ru: 'Конкурс силачей', en: 'Strongman Contest' },
        lines: [
          h('grom', 'Голем против огра? Ставлю на огра.', 'Golem versus ogre? I bet on the ogre.'),
          h('chirk', 'Ты и есть огр.', 'You are the ogre.'),
          h('grom', 'Тем лучше.', 'All the better.'),
        ],
      },
      {
        name: { ru: 'Лавка культистов', en: 'Cultist Shop' },
        lines: [
          n(
            'За прилавком — культисты в масках. На витрине — осколок Солнца.',
            'Masked cultists behind the counter. On display — a shard of the Sun.',
          ),
          h(
            'ifrita',
            'Это не товар. Это приманка. Хозяин ярмарки ждёт, кто за ним придёт.',
            'That is not merchandise. It is bait. The fair’s master waits for whoever comes for it.',
          ),
        ],
      },
      {
        name: { ru: 'Хозяин ярмарки', en: 'Master of the Fair' },
        boss: true,
        lines: [
          e(
            'emberlord',
            'Добро пожаловать! Вход — пирог. Выход — всё остальное.',
            'Welcome! Entry costs a pie. Leaving costs everything else.',
          ),
          h('chirk', 'А можно сдачу?', 'Can I get change?'),
          h('grom', 'Сдачу дам я.', 'I will give him change.'),
        ],
      },
    ],
  },
  {
    id: 'drowned',
    name: { ru: 'Песня утонувших', en: 'Song of the Drowned' },
    intro: {
      ru: 'В затонувшем порту снова звонят колокола. Мирна и Марина узнают этот звон — так звали домой рыбаков.',
      en: 'Bells ring again in the drowned harbour. Mirna and Marina know the sound — it called fishermen home.',
    },
    law: 'drowned',
    scene: 'cathedral',
    minions: ['drowned', 'eel', 'siren', 'crab'],
    boss: 'abbess',
    skin: 'pearl',
    acts: [
      {
        name: { ru: 'Колокола под водой', en: 'Bells Beneath the Water' },
        lines: [
          h(
            'mirna',
            'Это наш колокол. С пристани. Он упал вместе с башней.',
            'That is our bell. From the pier. It fell with the tower.',
          ),
          h('marina', 'Значит, кто-то звонит в него на дне.', 'So someone is ringing it at the bottom.'),
        ],
      },
      {
        name: { ru: 'Улица рыбаков', en: 'Fishermen’s Street' },
        lines: [
          n(
            'Утопленники идут по улице, как будто возвращаются с лова.',
            'The drowned walk down the street as if coming home from a catch.',
          ),
          h(
            'veila',
            'Они не злые. Они просто не знают, что уже дома.',
            'They are not wicked. They just don’t know they are already home.',
          ),
        ],
      },
      {
        name: { ru: 'Сирены пристани', en: 'Sirens of the Pier' },
        lines: [
          h(
            'marina',
            'Сирены поют голосом наших матерей. Не слушайте!',
            'The sirens sing in our mothers’ voices. Don’t listen!',
          ),
          h('mirna', 'Я слушаю. И всё равно бью.', 'I am listening. And striking anyway.'),
        ],
      },
      {
        name: { ru: 'Хор без голоса', en: 'The Voiceless Choir' },
        lines: [
          h(
            'veila',
            'Здесь пели мёртвые. Я спою им в ответ — пусть уснут.',
            'The dead sang here. I will sing back — let them sleep.',
          ),
          n(
            'Песня Вейлы звучит над водой. Колокол на миг замолкает.',
            'Veila’s song rises over the water. For a moment the bell falls silent.',
          ),
        ],
      },
      {
        name: { ru: 'Звонарь глубин', en: 'Bell-Ringer of the Deep' },
        boss: true,
        lines: [
          e(
            'abbess',
            'Я звоню, чтобы они вернулись. Разве не этого хотели их дети?',
            'I ring so they come back. Isn’t that what their children wanted?',
          ),
          h('mirna', 'Мы хотели, чтобы они упокоились.', 'We wanted them to rest.'),
          h(
            'marina',
            'Отдай колокол. Мы сами позвоним — в последний раз.',
            'Give us the bell. We will ring it ourselves — one last time.',
          ),
        ],
      },
    ],
  },
  {
    id: 'roses',
    name: { ru: 'Сад стеклянных роз', en: 'The Garden of Glass Roses' },
    intro: {
      ru: 'Посреди Стеклянной пустыни расцвёл сад. Розы в нём звенят, а шипы режут свет.',
      en: 'A garden has bloomed amid the Glass Desert. Its roses chime, and the thorns cut light.',
    },
    law: 'glass',
    scene: 'glass',
    minions: ['glass_scorpion', 'star_eater', 'glass_knight', 'dune_priest'],
    boss: 'sun_eater',
    skin: 'rosequartz',
    acts: [
      {
        name: { ru: 'Звон в барханах', en: 'Chimes in the Dunes' },
        lines: [
          h(
            'sahra',
            'Караван слышал звон три ночи подряд. На четвёртую — караван не вернулся.',
            'The caravan heard chimes three nights running. On the fourth it did not return.',
          ),
          h(
            'aurel',
            'Моя лампа тянется туда. Там что-то держит последний полдень.',
            'My lamp pulls that way. Something there holds the last noon.',
          ),
        ],
      },
      {
        name: { ru: 'Стеклянная ограда', en: 'The Glass Fence' },
        lines: [
          n(
            'Ограду сада сторожат стеклянные рыцари. Они отражают каждый удар.',
            'Glass knights guard the garden fence. They reflect every blow.',
          ),
          h(
            'kaelen',
            'Бей точно. Стекло трескается только в одном месте.',
            'Strike true. Glass cracks in only one place.',
          ),
        ],
      },
      {
        name: { ru: 'Аллея роз', en: 'The Rose Walk' },
        lines: [
          h(
            'sahra',
            'Эти розы — из песка, что помнит Солнце. Их кто-то выращивает.',
            'These roses are made of sand that remembers the Sun. Someone is growing them.',
          ),
          h(
            'aurel',
            'Не кто-то. Что-то. Оно ест полдень и выдыхает стекло.',
            'Not someone. Something. It eats noon and breathes out glass.',
          ),
        ],
      },
      {
        name: { ru: 'Жрецы садовника', en: 'The Gardener’s Priests' },
        lines: [
          n(
            'Жрецы дюн поливают розы светом. Свет уходит из неба.',
            'Dune priests water the roses with light. The light drains from the sky.',
          ),
          h(
            'kaelen',
            'Если сад зацветёт целиком, пустыня навсегда останется в полдне.',
            'If the garden blooms fully, the desert will be stuck at noon forever.',
          ),
        ],
      },
      {
        name: { ru: 'Садовник Полудня', en: 'Gardener of Noon' },
        boss: true,
        lines: [
          e(
            'sun_eater',
            'Я сохраняю свет. Вы бы растратили его на закаты.',
            'I preserve the light. You would waste it on sunsets.',
          ),
          h(
            'sahra',
            'Закат — это не растрата. Это обещание утра.',
            'A sunset is not a waste. It is a promise of morning.',
          ),
          h(
            'aurel',
            'Отдай полдень, садовник. Мы сами решим, когда ему кончиться.',
            'Give back the noon, gardener. We will decide when it ends.',
          ),
        ],
      },
    ],
  },
];

const DAY = 86_400_000;
/** Неделя (с понедельника UTC) и день недели 0..6. */
export function taleWeek(now: number): { week: number; day: number; endsAt: number } {
  const d = Math.floor(now / DAY);
  const week = Math.floor((d + 3) / 7);
  return { week, day: d + 3 - week * 7, endsAt: ((week + 1) * 7 - 3) * DAY };
}
export function currentTale(now: number): TaleDef {
  return TALES[taleWeek(now).week % TALES.length]!;
}

/** Знаки за первое прохождение акта и за повтор. */
export const TALE_FIRST = [60, 80, 100, 120, 200];
export const TALE_REPLAY = 15;
export const TALE_REPLAY_ENERGY = 8;

export interface TaleShopItem {
  id: string;
  price: number;
  limit: number;
  reward: { gold?: number; shards?: number; materials?: Partial<Record<MaterialId, number>>; skin?: boolean };
}
export const TALE_SHOP: TaleShopItem[] = [
  { id: 'skin', price: 900, limit: 1, reward: { skin: true } },
  { id: 'sigil', price: 160, limit: 3, reward: { materials: { awakenSigil: 1 } } },
  { id: 'ancient', price: 120, limit: 3, reward: { materials: { ancientScroll: 1 } } },
  { id: 'essence', price: 80, limit: 5, reward: { materials: { soulEssence: 60 } } },
  { id: 'dust', price: 60, limit: 5, reward: { materials: { starDust: 15 } } },
  { id: 'gold', price: 40, limit: 10, reward: { gold: 30_000 } },
];

/** Подобрано симуляцией: месячный отряд проходит всё, недельный — первые акты, босс для него испытание. */
export const TALE_SCALE = { base: 0, perAct: 6, boss: 10, enrage: 0.07 };

/** Враги акта: от уровня отряда, к боссу — сильнее. */
export function taleWaves(tale: TaleDef, act: number, teamLevel: number): StageEnemy[][] {
  const rng = new Rng(hashSeed(`tale:${tale.id}:${act}`));
  // teamLevel — ранг отряда (уровень + звёзды + пробуждение, см. riftTeamRank): сказание по силам любому,
  // первые акты — разминка, босс — испытание (подобрано симуляцией).
  const lv = Math.max(8, Math.round(teamLevel + TALE_SCALE.base + act * TALE_SCALE.perAct));
  const pick = () => rng.pick(tale.minions);
  const wave = (k: number, tier: StageEnemy['tier']): StageEnemy[] =>
    Array.from({ length: k }, () => ({ id: pick(), level: lv, tier }));
  if (tale.acts[act]?.boss)
    return [
      wave(3, 'elite'),
      [
        { id: pick(), level: lv, tier: 'champion' },
        { id: tale.boss, level: lv + TALE_SCALE.boss, boss: true, ccImmune: true, enrage: TALE_SCALE.enrage },
        { id: pick(), level: lv, tier: 'champion' },
      ],
    ];
  return [wave(3, act >= 2 ? 'elite' : 'normal'), wave(act >= 1 ? 4 : 3, act >= 3 ? 'elite' : 'normal')];
}
