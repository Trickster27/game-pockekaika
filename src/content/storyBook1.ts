import { L, LIf, type StoryScene } from './storyKit';

/** Главы 1–3: Мглистые пустоши, Затонувший собор, Горнило Бездны. */
export const CHAPTER_STORY_1: StoryScene[] = [
  // ═════════════ Глава 1. Мглистые пустоши ═════════════
  {
    id: 'c1-intro',
    chapter: 1,
    trigger: 'intro',
    stage: '1-1',
    scene: 'mist',
    title: { ru: 'Пролог. Тот, кого не жжёт свет', en: 'Prologue. The One the Light Does Not Burn' },
    lines: [
      L(
        'narrator',
        'Сто лет назад Солнце раскололось. Осколки упали на землю, а из трещины в небе пришла Мгла.',
        'A hundred years ago the Sun shattered. Its shards fell to the earth, and through the crack in the sky came the Mist.',
      ),
      L(
        'narrator',
        'Люди живут у костров, зажжённых от осколков зари. Всё, что остаётся во тьме, Мгла съедает без следа.',
        'People live around fires lit from dawn shards. Whatever is left in the dark, the Mist devours without a trace.',
      ),
      L(
        'selesta',
        'Ты держишь осколок голыми руками — и он не жжёт тебя. Я слепа, но слышу: твоя кожа поёт, как струна.',
        'You hold a shard with bare hands — and it does not burn you. I am blind, but I hear it: your skin sings like a string.',
      ),
      L(
        'rikht',
        'Хранитель? Настоящий? Тогда мы наконец можем дать сдачи! Я понесу ваш щит. Или мешок. Что угодно!',
        'A Warden? A real one? Then we can finally hit back! I’ll carry your shield. Or your bag. Anything!',
      ),
      L(
        'selesta',
        'Мгла стала смелее: раньше обходила костры, теперь гасит их. Что-то её зовёт. Пройди за Врата Мглы — и узнай, что.',
        'The Mist grew bold: it used to avoid the fires, now it puts them out. Something is calling it. Go past the Mist Gates — and find out what.',
      ),
    ],
  },
  {
    id: 'c1-mid',
    chapter: 1,
    trigger: 'mid',
    stage: '1-5',
    scene: 'mist',
    title: { ru: 'Последний костёр хутора', en: 'The Hamlet’s Last Fire' },
    lines: [
      L(
        'narrator',
        'На сгоревшем хуторе дымится единственный костёр. Вокруг — двадцать человек, старики и дети. Огонь едва тлеет.',
        'At the burned hamlet a single fire still smokes. Around it — twenty people, the old and the young. The flame barely glows.',
      ),
      L(
        'rikht',
        'Их осколок треснул. К утру костёр погаснет, и Мгла придёт за ними. У нас ведь есть свой осколок, Хранитель…',
        'Their shard has cracked. By dawn the fire will die and the Mist will come for them. We have our own shard, Warden…',
      ),
      L(
        'selesta',
        'Без осколка дальше нам будет тяжело. С ним — им. Решай, Хранитель. Я пойду за тобой при любом ответе.',
        'Without the shard the road ahead will be hard for us. Without it — for them. Decide, Warden. I will follow you either way.',
      ),
    ],
    choice: {
      prompt: { ru: 'Отдать осколок хутору?', en: 'Give the shard to the hamlet?' },
      options: [
        {
          id: 'give',
          ru: 'Отдать осколок: пусть костёр горит',
          en: 'Give the shard: let the fire burn',
          path: 1,
          flag: 'c1.fire',
          reward: { materials: { xpTome: 3 } },
          reply: [
            L(
              'narrator',
              'Огонь вспыхивает до самого неба. Старуха в платке молча вкладывает в твою ладонь три потрёпанные книги — всё, что у неё было.',
              'The fire flares up to the sky. An old woman in a shawl silently puts three worn books into your palm — all she had.',
            ),
            L(
              'rikht',
              'Я запомню это. Правда запомню. Мой отец тоже отдал бы.',
              'I’ll remember this. I really will. My father would have given it too.',
            ),
          ],
        },
        {
          id: 'keep',
          ru: 'Оставить осколок: впереди он спасёт больше',
          en: 'Keep the shard: ahead it will save more',
          path: -1,
          flag: 'c1.keep',
          reward: { gold: 3000 },
          reply: [
            L(
              'narrator',
              'Хуторяне отводят глаза. Староста протягивает мешочек серебра: «Возьмите. Нам оно уже не понадобится».',
              'The villagers look away. The elder holds out a pouch of silver: “Take it. We won’t need it anymore.”',
            ),
            L(
              'selesta',
              'Это тоже выбор, Хранитель. Тяжёлый. Неси его — не роняй.',
              'That is a choice too, Warden. A heavy one. Carry it — don’t drop it.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'c1-boss',
    chapter: 1,
    trigger: 'boss',
    stage: '1-10',
    scene: 'mist',
    title: { ru: 'Сердце Колосса', en: 'The Colossus’s Heart' },
    lines: [
      L(
        'narrator',
        'В сердце пустошей Мгла сгустилась в великана из камня и тумана. В его груди горит свет.',
        'In the heart of the wastes the Mist has thickened into a giant of stone and fog. Light burns in its chest.',
      ),
      L(
        'rikht',
        'Это… осколок? У Мглы внутри осколок зари?!',
        'Is that… a shard? A dawn shard inside the Mist?!',
      ),
      L(
        'selesta',
        'Мгла гасит свет, а не носит его. Если только она не собирает осколки… для кого-то.',
        'The Mist puts out light, it doesn’t carry it. Unless it is gathering shards… for someone.',
      ),
      L(
        'colossus',
        'СВЕТ… К СВЕТУ… СОБРАТЬ… ВЕРНУТЬ… ГЛАЗУ…',
        'LIGHT… TO THE LIGHT… GATHER… RETURN… TO THE EYE…',
      ),
    ],
  },
  {
    id: 'c1-outro',
    chapter: 1,
    trigger: 'outro',
    stage: '1-10',
    scene: 'mist',
    title: { ru: 'Голос в осколке', en: 'The Voice in the Shard' },
    lines: [
      L(
        'narrator',
        'Колосс рассыпается. Осколок из его груди тёплый, как ладонь ребёнка, — и из него звучит тонкий голос.',
        'The Colossus crumbles. The shard from its chest is warm as a child’s palm — and a thin voice sounds from it.',
      ),
      L(
        'narrator',
        '«Мне холодно. Мгла взяла меня вместе со светом. Я не хочу быть камнем…»',
        '“I’m cold. The Mist took me together with the light. I don’t want to be stone…”',
      ),
      L(
        'selesta',
        'Мгла не только гасит огни. Она забирает души вместе с осколками. Если отпустить девочку — осколок померкнет.',
        'The Mist doesn’t only put out fires. It takes souls together with the shards. If we free the girl — the shard will dim.',
      ),
      LIf(
        'c1.keep',
        'rikht',
        'Мы уже один раз выбрали осколок, а не людей…',
        'We already chose a shard over people once…',
      ),
      LIf('c1.fire', 'rikht', 'Хутор мы спасли. Спасём и её?', 'We saved the hamlet. Will we save her too?'),
    ],
    choice: {
      prompt: { ru: 'Что сделать с душой в осколке?', en: 'What to do with the soul in the shard?' },
      options: [
        {
          id: 'free',
          ru: 'Отпустить душу девочки',
          en: 'Free the girl’s soul',
          path: 1,
          flag: 'c1.free',
          branch: 'b1d',
          reply: [
            L(
              'narrator',
              'Свет срывается с осколка и уходит в туман — показывая дорогу к деревне, откуда девочку забрала Мгла.',
              'The light slips from the shard into the fog — showing the way to the village the Mist took the girl from.',
            ),
            L(
              'selesta',
              'Она ведёт нас. Там, где Мгла брала души, остались и другие. Тропа памяти, Хранитель.',
              'She is leading us. Where the Mist took souls, others remain. The Path of Memory, Warden.',
            ),
          ],
        },
        {
          id: 'take',
          ru: 'Оставить осколок целым — его сила нужнее',
          en: 'Keep the shard whole — its power is needed more',
          path: -1,
          flag: 'c1.take',
          branch: 'b1e',
          reply: [
            L(
              'narrator',
              'Осколок вспыхивает и умолкает. В его глубине — карта: Мгла свозит осколки в кристальные копи на востоке.',
              'The shard flares and falls silent. Deep inside — a map: the Mist hauls shards to the crystal mines in the east.',
            ),
            L(
              'rikht',
              'Целая копь осколков… Мы могли бы зажечь сотню костров. Или… понять, кто их копит.',
              'A whole mine of shards… We could light a hundred fires. Or… find out who is hoarding them.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'b1d-intro',
    chapter: 1,
    trigger: 'intro',
    stage: 'b1d-1',
    scene: 'mist',
    title: { ru: 'Тропа памяти', en: 'The Path of Memory' },
    lines: [
      L(
        'narrator',
        'Туман на тропе шепчет голосами. Здесь Мгла держит тех, кого забрала, — и не отдаёт без боя.',
        'The fog on the path whispers in voices. Here the Mist holds those it took — and won’t give them up without a fight.',
      ),
      L(
        'selesta',
        'Каждый призрак здесь кого-то ждёт. Освободи их — и они уйдут к своим кострам.',
        'Every ghost here is waiting for someone. Free them — and they’ll go back to their fires.',
      ),
    ],
  },
  {
    id: 'b1d-end',
    chapter: 1,
    trigger: 'outro',
    stage: 'b1d-3',
    scene: 'mist',
    title: { ru: 'Деревня, которая вспомнила', en: 'The Village That Remembered' },
    lines: [
      L(
        'narrator',
        'Призраки уходят в рассвет. В брошенной деревне вновь горит огонь — и жители приносят Хранителю то, что сберегли.',
        'The ghosts walk into the dawn. In the abandoned village a fire burns again — and the villagers bring the Warden what they kept safe.',
      ),
      L(
        'selesta',
        'Мгла не всесильна. Она боится памяти. Запомни это, Хранитель.',
        'The Mist is not almighty. It fears memory. Remember that, Warden.',
      ),
    ],
  },
  {
    id: 'b1e-intro',
    chapter: 1,
    trigger: 'intro',
    stage: 'b1e-1',
    scene: 'mist',
    title: { ru: 'Кристальные копи', en: 'The Crystal Mines' },
    lines: [
      L(
        'narrator',
        'В копях стучат кирки: мертвецы Мглы выбивают из скалы осколки и складывают их в повозки без возниц.',
        'Picks clatter in the mines: the Mist’s dead hew shards from the rock and stack them on driverless carts.',
      ),
      L(
        'rikht',
        'Куда они их везут? Повозки уходят на запад… к озеру с затонувшим собором.',
        'Where are they taking them? The carts head west… to the lake with the sunken cathedral.',
      ),
    ],
  },
  {
    id: 'b1e-end',
    chapter: 1,
    trigger: 'outro',
    stage: 'b1e-3',
    scene: 'mist',
    title: { ru: 'Добыча Хранителя', en: 'The Warden’s Haul' },
    lines: [
      L(
        'narrator',
        'Копи пусты. Осколки, свезённые Мглой, теперь принадлежат Хранителю — и кто-то по ту сторону тумана это почувствовал.',
        'The mines are empty. The shards the Mist hauled now belong to the Warden — and someone beyond the fog felt it.',
      ),
      L(
        'selesta',
        'Сила — это тоже долг. Не забудь, у кого ты её взял.',
        'Power is a debt too. Don’t forget whom you took it from.',
      ),
    ],
  },

  // ═════════════ Глава 2. Затонувший собор ═════════════
  {
    id: 'c2-intro',
    chapter: 2,
    trigger: 'intro',
    stage: '2-1',
    scene: 'cathedral',
    title: { ru: 'Песня утонувших', en: 'The Song of the Drowned' },
    lines: [
      L(
        'narrator',
        'Собор стоит на дне холодного озера. Сквозь окно-розу падает зелёный свет, в нефах медленно плавают угри.',
        'The cathedral rests at the bottom of a cold lake. Green light falls through the rose window; eels drift through the naves.',
      ),
      LIf(
        'c1.fire',
        'rikht',
        'Знаете, тот хутор… я видел их дым с холма. Костёр горит. Держится.',
        'You know, that hamlet… I saw their smoke from the hill. The fire is burning. Holding on.',
      ),
      LIf(
        'c1.keep',
        'rikht',
        'Я видел с холма место, где был хутор. Дыма нет.',
        'From the hill I saw where the hamlet was. There’s no smoke.',
      ),
      L(
        'veila',
        'Не бойтесь воды, живые. Бойтесь тишины. Здесь каждый утопленник ещё помнит своё имя — я пою им, чтобы не забыли.',
        'Don’t fear the water, living ones. Fear the silence. Every drowned soul here still remembers its name — I sing to them so they don’t forget.',
      ),
      L(
        'veila',
        'Настоятельнице Ирме тоже пою. Мы утонули вместе — добровольно. Держали свет под водой, чтобы небо его не увидело.',
        'I sing to Abbess Irma too. We drowned together — willingly. We held the light underwater so the sky wouldn’t see it.',
      ),
    ],
  },
  {
    id: 'c2-mid',
    chapter: 2,
    trigger: 'mid',
    stage: '2-5',
    scene: 'cathedral',
    title: { ru: 'Хор без голоса', en: 'The Voiceless Choir' },
    lines: [
      L(
        'narrator',
        'В хоре собора стоят утопленники в истлевших рясах. Они не нападают — смотрят на свет в руке Хранителя.',
        'In the cathedral choir stand the drowned in rotted robes. They don’t attack — they stare at the light in the Warden’s hand.',
      ),
      L(
        'veila',
        'Они чуют осколок. Могут уснуть навсегда — если им спеть. Могут пойти за тобой — если им приказать.',
        'They sense the shard. They can sleep forever — if sung to. They can follow you — if commanded.',
      ),
    ],
    choice: {
      prompt: { ru: 'Как поступить с хором?', en: 'What to do with the choir?' },
      options: [
        {
          id: 'lull',
          ru: 'Спеть им колыбельную вместе с Вейлой',
          en: 'Sing them a lullaby with Veila',
          path: 1,
          flag: 'c2.lull',
          reward: { materials: { starDust: 15 } },
          reply: [
            L(
              'veila',
              'Спите. Вы держали свет сто лет. Теперь его держим мы.',
              'Sleep. You held the light for a hundred years. Now we hold it.',
            ),
            L(
              'narrator',
              'Утопленники ложатся на дно, как листья. Вода вокруг светлеет.',
              'The drowned settle on the bottom like leaves. The water around grows clearer.',
            ),
          ],
        },
        {
          id: 'command',
          ru: 'Приказать им сражаться за тебя',
          en: 'Command them to fight for you',
          path: -1,
          flag: 'c2.command',
          reward: { gold: 6000 },
          reply: [
            L(
              'narrator',
              'Хор поворачивается к нефу — туда, откуда идут слуги Мглы. Глаза утопленников загораются твоим светом.',
              'The choir turns to the nave — where the Mist’s servants come from. The eyes of the drowned light up with your light.',
            ),
            L(
              'veila',
              'Они пойдут. Но спать им уже не придётся… никогда.',
              'They will go. But they won’t get to sleep… ever.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'c2-boss',
    chapter: 2,
    trigger: 'boss',
    stage: '2-10',
    scene: 'cathedral',
    title: { ru: 'Утопленная Настоятельница', en: 'The Drowned Abbess' },
    lines: [
      L(
        'abbess',
        'Кто несёт свет в мою обитель? Погасите. ПОГАСИТЕ. Он увидит.',
        'Who brings light into my abbey? Put it out. PUT IT OUT. He will see.',
      ),
      L(
        'selesta',
        'Матушка Ирма, это я. Селеста. Ты учила меня читать молитвы на ощупь — помнишь?',
        'Mother Irma, it’s me. Selesta. You taught me to read prayers by touch — remember?',
      ),
      L(
        'abbess',
        'Я помню только глаз. Огромный глаз за краем неба. Уходите, дети. Или станьте водой.',
        'I remember only the eye. A huge eye beyond the edge of the sky. Leave, children. Or become water.',
      ),
      LIf(
        'c2.command',
        'veila',
        'Она чувствует, что ты сделал с хором. Она злится.',
        'She feels what you did to the choir. She is angry.',
      ),
    ],
  },
  {
    id: 'c2-outro',
    chapter: 2,
    trigger: 'outro',
    stage: '2-10',
    scene: 'cathedral',
    title: { ru: 'Солнце не раскололось', en: 'The Sun Did Not Shatter' },
    lines: [
      L(
        'abbess',
        'Селеста… девочка моя. Ты выросла. И ослепла — как я велела тебе в ту ночь.',
        'Selesta… my girl. You’ve grown. And gone blind — as I told you to that night.',
      ),
      L(
        'abbess',
        'Солнце не раскололось само. Мы разбили его. Целое Солнце видно из пустоты за небом — там живёт Пожиратель звёзд.',
        'The Sun did not shatter by itself. We broke it. A whole Sun can be seen from the void beyond the sky — where the Star Devourer lives.',
      ),
      L(
        'abbess',
        'Мгла — его щупальца. Она собирает осколки. Кто-то хочет собрать Солнце обратно… Ищите Горнило. Демоны куют ключ.',
        'The Mist is his tentacles. It gathers the shards. Someone wants to put the Sun back together… Seek the Forge. The demons are forging a key.',
      ),
      L(
        'narrator',
        'Вода отпускает её. Ирма может уйти в покой — или, если вытащить её на поверхность, жить снова. Её огромный осколок светится в ладонях.',
        'The water lets her go. Irma can pass into rest — or, if pulled to the surface, live again. Her great shard glows in her hands.',
      ),
    ],
    choice: {
      prompt: { ru: 'Судьба Ирмы', en: 'Irma’s fate' },
      options: [
        {
          id: 'save',
          ru: 'Вытащить Ирму на поверхность — пусть живёт',
          en: 'Pull Irma to the surface — let her live',
          path: 1,
          flag: 'c2.save',
          branch: 'b2d',
          reply: [
            L(
              'selesta',
              'Держись, матушка. Нам нужен твой свет — не под водой, а рядом.',
              'Hold on, Mother. We need your light — not underwater, but beside us.',
            ),
            L(
              'veila',
              'Путь наверх стерегут её же страхи. Пройди сквозь них — и она откроет глаза под небом.',
              'Her own fears guard the way up. Get through them — and she will open her eyes under the sky.',
            ),
          ],
        },
        {
          id: 'shard',
          ru: 'Отпустить её в покой и забрать её осколок',
          en: 'Let her rest and take her shard',
          path: -1,
          flag: 'c2.shard',
          branch: 'b2e',
          reply: [
            L(
              'abbess',
              'Бери. Только не дай ему засиять целиком… обещай…',
              'Take it. Just don’t let it shine whole… promise…',
            ),
            L(
              'narrator',
              'Ирма растворяется в воде, как соль. В глубине собора открывается сокровищница, которую она стерегла сто лет.',
              'Irma dissolves in the water like salt. Deep in the cathedral a vault opens — the one she guarded for a hundred years.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'b2d-intro',
    chapter: 2,
    trigger: 'intro',
    stage: 'b2d-1',
    scene: 'cathedral',
    title: { ru: 'Путь фонаря', en: 'The Lantern’s Way' },
    lines: [
      L(
        'narrator',
        'Фонарь Ирмы поднимается к поверхности, и вода вокруг сгущается тенями её страхов.',
        'Irma’s lantern rises toward the surface, and the water around it thickens with the shadows of her fears.',
      ),
      L(
        'veila',
        'Это не враги. Это её сто лет одиночества. Не жалей их — они не настоящие.',
        'These aren’t enemies. They are her hundred years of loneliness. Don’t pity them — they aren’t real.',
      ),
    ],
  },
  {
    id: 'b2d-end',
    chapter: 2,
    trigger: 'outro',
    stage: 'b2d-3',
    scene: 'cathedral',
    title: { ru: 'Ирма видит небо', en: 'Irma Sees the Sky' },
    lines: [
      L(
        'irma',
        'Небо… серое. Я думала, оно навсегда будет зелёным, как вода. Спасибо, Хранитель.',
        'The sky… grey. I thought it would be green forever, like water. Thank you, Warden.',
      ),
      L(
        'irma',
        'Я сто лет прятала свет. Теперь научусь им лечить. Возьми меня с собой.',
        'For a hundred years I hid the light. Now I’ll learn to heal with it. Take me with you.',
      ),
    ],
  },
  {
    id: 'b2e-intro',
    chapter: 2,
    trigger: 'intro',
    stage: 'b2e-1',
    scene: 'cathedral',
    title: { ru: 'Глубинная сокровищница', en: 'The Deep Vault' },
    lines: [
      L(
        'narrator',
        'Сокровищница собора уходит под дно озера. Её стерегут угри размером с лодку.',
        'The cathedral vault goes beneath the lakebed. Eels the size of boats guard it.',
      ),
      L(
        'rikht',
        'Тут золото всего ордена, да? Ну… им оно уже правда не понадобится.',
        'This is the whole order’s gold, right? Well… they really won’t need it anymore.',
      ),
    ],
  },
  {
    id: 'b2e-end',
    chapter: 2,
    trigger: 'outro',
    stage: 'b2e-3',
    scene: 'cathedral',
    title: { ru: 'Сокровище утонувших', en: 'Treasure of the Drowned' },
    lines: [
      L(
        'narrator',
        'В сундуках — золото ордена и запечатанный свиток с солнечной печатью. Вода над ними больше не светится.',
        'In the chests — the order’s gold and a sealed scroll with a solar seal. The water above them no longer glows.',
      ),
    ],
  },

  // ═════════════ Глава 3. Горнило Бездны ═════════════
  {
    id: 'c3-intro',
    chapter: 3,
    trigger: 'intro',
    stage: '3-1',
    scene: 'forge',
    title: { ru: 'Князь, который ушёл', en: 'The Prince Who Walked Away' },
    lines: [
      L(
        'narrator',
        'Горнило Бездны дышит жаром. По земле текут лавовые реки, и в каждой кузне стучат молоты.',
        'The Abyssal Forge breathes heat. Rivers of lava flow across the ground, and hammers pound in every smithy.',
      ),
      LIf(
        'c2.save',
        'irma',
        'Жар здесь как в проповеди о конце света. Держитесь ближе ко мне — я умею лечить ожоги.',
        'The heat here is like a sermon about the end of the world. Stay close — I know how to heal burns.',
      ),
      L(
        'kharras',
        'Да, я демон. Да, это мой дом. Мой отец, Владыка Углей Ашкар, год не выходит из главной кузни. Куёт что-то из осколков.',
        'Yes, I’m a demon. Yes, this is my home. My father, Ashkar the Ember Lord, hasn’t left the great forge in a year. He’s forging something from shards.',
      ),
      L(
        'torvald',
        'Сто лет назад я выковал первую печать против Мглы. Если демоны тронули мою работу — хочу видеть своими глазами.',
        'A hundred years ago I forged the first seal against the Mist. If the demons touched my work — I want to see it with my own eyes.',
      ),
    ],
  },
  {
    id: 'c3-mid',
    chapter: 3,
    trigger: 'mid',
    stage: '3-5',
    scene: 'forge',
    title: { ru: 'Кузнецы в цепях', en: 'Smiths in Chains' },
    lines: [
      L(
        'narrator',
        'У раскалённых наковален работают кузнецы-бесы, прикованные за ноги. Надсмотрщик сбежал при виде Хранителя.',
        'Chained imp smiths toil at red-hot anvils. Their overseer fled at the sight of the Warden.',
      ),
      L(
        'kharras',
        'Отец заставил их ковать без сна. Они сделают всё, что скажешь. Всё.',
        'Father made them forge without sleep. They’ll do whatever you say. Anything.',
      ),
    ],
    choice: {
      prompt: { ru: 'Кузнецы ждут твоего слова', en: 'The smiths await your word' },
      options: [
        {
          id: 'free',
          ru: 'Сбить с них цепи',
          en: 'Strike off their chains',
          path: 1,
          flag: 'c3.free',
          reward: { materials: { ore: 80 } },
          reply: [
            L(
              'narrator',
              'Бесы разбегаются, но один возвращается и ставит у ног Хранителя короб с рудой: «Это — за свободу».',
              'The imps scatter, but one comes back and sets a crate of ore at the Warden’s feet: “This — for freedom.”',
            ),
          ],
        },
        {
          id: 'forge',
          ru: 'Пусть куют оружие для твоих героев',
          en: 'Let them forge weapons for your heroes',
          path: -1,
          flag: 'c3.forge',
          reward: { gold: 9000 },
          reply: [
            L(
              'kharras',
              'Как отец. Только цепи держишь теперь ты.',
              'Just like father. Only now you hold the chains.',
            ),
            L(
              'narrator',
              'К вечеру кузнецы приносят мешок золота с продажи клинков. Молоты не умолкают.',
              'By evening the smiths bring a sack of gold from selling the blades. The hammers never stop.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'c3-boss',
    chapter: 3,
    trigger: 'boss',
    stage: '3-10',
    scene: 'forge',
    title: { ru: 'Владыка в цепях', en: 'The Lord in Chains' },
    lines: [
      L(
        'torvald',
        'Клянусь горном… Это моя руна. Только вывернутая — она не запирает, а отпирает.',
        'By the forge… That is my rune. Only turned inside out — it doesn’t lock, it unlocks.',
      ),
      L(
        'emberlord',
        'Он приходит каждую ночь, сын. Огромный. Тёплый. Обещает: соберите Солнце — и Мгла уйдёт навсегда.',
        'He comes every night, son. Huge. Warm. He promises: put the Sun back together — and the Mist will be gone forever.',
      ),
      L(
        'kharras',
        'Отец, это ложь! Ты прикован к наковальне собственными цепями!',
        'Father, it’s a lie! You’re chained to the anvil with your own chains!',
      ),
      LIf(
        'c3.forge',
        'emberlord',
        'Ты сам держишь моих кузнецов на цепи, гость. Чем ты лучше?',
        'You keep my smiths in chains yourself, guest. How are you any better?',
      ),
    ],
  },
  {
    id: 'c3-outro',
    chapter: 3,
    trigger: 'outro',
    stage: '3-10',
    scene: 'forge',
    title: { ru: 'Ключ увезли на север', en: 'The Key Was Taken North' },
    lines: [
      L(
        'narrator',
        'Цепи лопаются. Ашкар падает на колени, и впервые за год в его глазах — не пламя, а усталость.',
        'The chains snap. Ashkar falls to his knees, and for the first time in a year his eyes hold not flame, but weariness.',
      ),
      L(
        'emberlord',
        'Корону из семи осколков забрали неделю назад. Люди в небесных доспехах, с молниями. Увезли на север, за край света.',
        'The crown of seven shards was taken a week ago. People in sky armor, with lightning. Taken north, beyond the edge of the world.',
      ),
      L(
        'kharras',
        'Отец… Хранитель, его разум ещё в огне. Его можно вытащить — или забрать его молот и узнать всё про корону самим.',
        'Father… Warden, his mind is still on fire. He can be pulled out — or we can take his hammer and learn about the crown ourselves.',
      ),
    ],
    choice: {
      prompt: { ru: 'Владыка Углей', en: 'The Ember Lord' },
      options: [
        {
          id: 'heal',
          ru: 'Вытащить Ашкара из огня — вернуть Кхаррасу отца',
          en: 'Pull Ashkar out of the fire — give Kharras his father back',
          path: 1,
          flag: 'c3.heal',
          branch: 'b3d',
          reply: [
            L(
              'kharras',
              'Ты… правда? Тогда я пойду с тобой хоть в Пустоту.',
              'You… really? Then I’ll follow you into the Void itself.',
            ),
            L(
              'torvald',
              'Его разум держит моя вывернутая руна. Надо разбить её по всему Горнилу. Знаю, где.',
              'My twisted rune holds his mind. We must break it all across the Forge. I know where.',
            ),
          ],
        },
        {
          id: 'hammer',
          ru: 'Забрать молот и чертежи короны',
          en: 'Take the hammer and the crown’s blueprints',
          path: -1,
          flag: 'c3.hammer',
          branch: 'b3e',
          reply: [
            L(
              'emberlord',
              'Бери. Молот всё равно не слушается сломанных рук.',
              'Take it. The hammer won’t obey broken hands anyway.',
            ),
            L(
              'kharras',
              '…Ладно. Чертежи хранятся в кладовой Горнила. Её стерегут големы.',
              '…Fine. The blueprints are kept in the Forge vault. Golems guard it.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'b3d-intro',
    chapter: 3,
    trigger: 'intro',
    stage: 'b3d-1',
    scene: 'forge',
    title: { ru: 'Разбитые руны', en: 'Broken Runes' },
    lines: [
      L(
        'torvald',
        'Три кузни, три руны. Разобьём их — и огонь отпустит Ашкара.',
        'Three smithies, three runes. Break them — and the fire will let Ashkar go.',
      ),
    ],
  },
  {
    id: 'b3d-end',
    chapter: 3,
    trigger: 'outro',
    stage: 'b3d-3',
    scene: 'forge',
    title: { ru: 'Отец и сын', en: 'Father and Son' },
    lines: [
      L(
        'ashkar',
        'Кхаррас. Ты вырос, пока я ковал чужую волю. Прости.',
        'Kharras. You grew up while I was forging someone else’s will. Forgive me.',
      ),
      L(
        'ashkar',
        'Хранитель, мой молот теперь служит тебе. Я буду стоять впереди — так я привык.',
        'Warden, my hammer serves you now. I’ll stand in front — I’m used to it.',
      ),
    ],
  },
  {
    id: 'b3e-intro',
    chapter: 3,
    trigger: 'intro',
    stage: 'b3e-1',
    scene: 'forge',
    title: { ru: 'Кладовая Горнила', en: 'The Forge Vault' },
    lines: [
      L(
        'narrator',
        'В кладовой хранятся слитки, печати и чертежи. Големы просыпаются от шагов.',
        'The vault holds ingots, seals and blueprints. The golems wake at the sound of footsteps.',
      ),
    ],
  },
  {
    id: 'b3e-end',
    chapter: 3,
    trigger: 'outro',
    stage: 'b3e-3',
    scene: 'forge',
    title: { ru: 'Чертежи короны', en: 'The Crown’s Blueprints' },
    lines: [
      L(
        'torvald',
        'Семь гнёзд под семь осколков. Тот, кто наденет корону на целое Солнце, зажжёт его на весь мир.',
        'Seven sockets for seven shards. Whoever puts the crown on a whole Sun will light it for the whole world.',
      ),
      L(
        'kharras',
        'А мы теперь знаем, как она устроена. И как её сломать.',
        'And now we know how it’s built. And how to break it.',
      ),
    ],
  },
];
