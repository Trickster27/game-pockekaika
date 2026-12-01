import { L, LIf, LNot, type StoryScene } from './storyKit';

/** Книга II: главы 7–8 — Стеклянная пустыня и Корни мира, финал по Пути Хранителя. */
export const CHAPTER_STORY_3: StoryScene[] = [
  // ═════════════ Глава 7. Стеклянная пустыня ═════════════
  {
    id: 'c7-intro',
    chapter: 7,
    trigger: 'intro',
    stage: '7-1',
    scene: 'glass',
    title: { ru: 'Книга II. Песок, который помнит', en: 'Book II. The Sand That Remembers' },
    lines: [
      L(
        'narrator',
        'Прошёл год. Пожиратель каждую неделю бьётся о небо — и с каждым разом трещит чуть громче.',
        'A year has passed. Every week the Devourer crashes against the sky — and each time it cracks a little louder.',
      ),
      LIf(
        'c6.hide',
        'selesta',
        'Костры горят тихо, как мы договорились. Но с юга пришла весть: там песок светится по ночам.',
        'The fires burn quietly, as we agreed. But word came from the south: the sand glows there at night.',
      ),
      LIf(
        'c6.lure',
        'kharras',
        'Ложный маяк ещё держит его взгляд. Но с юга несёт жаром — будто кто-то зажёг второй.',
        'The false beacon still holds his gaze. But heat blows from the south — as if someone lit a second one.',
      ),
      L(
        'sahra',
        'Я Сахра, дочь дюн. Мои караваны видели, как звездоеды пьют свет из стекла. А за ними идёт что-то большое — Солнцеед.',
        'I am Sahra, daughter of the dunes. My caravans saw star eaters drinking light from the glass. And behind them walks something huge — the Sun Eater.',
      ),
      L(
        'kaelen',
        'Звёзды над пустыней сдвинулись. Пожиратель ищет ядро Солнца — то, что не раскололось. Оно где-то под нами.',
        'The stars over the desert have shifted. The Devourer seeks the Sun’s core — the part that never shattered. It is somewhere beneath us.',
      ),
    ],
  },
  {
    id: 'c7-mid',
    chapter: 7,
    trigger: 'mid',
    stage: '7-5',
    scene: 'glass',
    title: { ru: 'Оазис миражей', en: 'The Mirage Oasis' },
    lines: [
      L(
        'narrator',
        'В оазисе — последний колодец пустыни. Караван Сахры просит воды, но у колодца стоят беженцы-кочевники.',
        'In the oasis is the desert’s last well. Sahra’s caravan begs for water, but nomad refugees stand at the well.',
      ),
      L(
        'sahra',
        'Воды хватит одним. Мои люди несут осколки для твоих костров. Их — только себя.',
        'There is water for one group only. My people carry shards for your fires. Theirs carry only themselves.',
      ),
    ],
    choice: {
      prompt: { ru: 'Кому отдать воду?', en: 'Who gets the water?' },
      options: [
        {
          id: 'nomads',
          ru: 'Кочевникам: без воды они не дойдут',
          en: 'The nomads: without water they won’t make it',
          path: 1,
          flag: 'c7.nomads',
          reward: { materials: { soulEssence: 80 } },
          reply: [
            L(
              'sahra',
              'Мои люди дойдут и с пересохшими губами. Ты выбрал тех, кому труднее. Я запомню.',
              'My people will make it even with parched lips. You chose those who had it harder. I will remember.',
            ),
          ],
        },
        {
          id: 'caravan',
          ru: 'Каравану: осколки важнее',
          en: 'The caravan: the shards matter more',
          path: -1,
          flag: 'c7.caravan',
          reward: { gold: 25000 },
          reply: [
            L(
              'narrator',
              'Кочевники уходят в пески. Караван, напоенный, щедро платит Хранителю.',
              'The nomads walk off into the sands. The caravan, refreshed, pays the Warden generously.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'c7-boss',
    chapter: 7,
    trigger: 'boss',
    stage: '7-10',
    scene: 'glass',
    title: { ru: 'Солнцеед', en: 'The Sun Eater' },
    lines: [
      L('sun_eater', 'СВЕТ… СЛАДКИЙ… ХОЗЯИН ОБЕЩАЛ ВЕСЬ…', 'LIGHT… SWEET… MASTER PROMISED ALL OF IT…'),
      L(
        'kaelen',
        'Он проглотил сотни осколков. Внутри него — карта к ядру. Вскроем его — найдём дорогу.',
        'He has swallowed hundreds of shards. Inside him is a map to the core. Open him up — and we’ll find the way.',
      ),
    ],
  },
  {
    id: 'c7-outro',
    chapter: 7,
    trigger: 'outro',
    stage: '7-10',
    scene: 'glass',
    title: { ru: 'Проглоченный свет', en: 'Swallowed Light' },
    lines: [
      L(
        'narrator',
        'Солнцеед рушится, и из его пасти льётся свет сотен осколков. Песок вокруг плавится в зеркало.',
        'The Sun Eater collapses, and the light of hundreds of shards pours from its maw. The sand around melts into a mirror.',
      ),
      L(
        'sahra',
        'Эти осколки можно раздать кострам пустыни — люди переживут зиму. Или сплавить в ключ: он откроет дорогу к ядру быстрее.',
        'These shards can be given to the desert fires — people will survive the winter. Or fused into a key: it will open the way to the core faster.',
      ),
    ],
    choice: {
      prompt: { ru: 'Свет Солнцееда', en: 'The Sun Eater’s light' },
      options: [
        {
          id: 'share',
          ru: 'Раздать свет кострам пустыни',
          en: 'Give the light to the desert fires',
          path: 1,
          flag: 'c7.share',
          branch: 'b7d',
          reply: [
            L(
              'sahra',
              'Тогда разнесём его по караванным тропам. Звездоеды учуют — придётся отбиваться.',
              'Then we carry it along the caravan trails. The star eaters will smell it — we’ll have to fight them off.',
            ),
          ],
        },
        {
          id: 'key',
          ru: 'Сплавить свет в ключ к ядру',
          en: 'Fuse the light into a key to the core',
          path: -1,
          flag: 'c7.key',
          branch: 'b7e',
          reply: [
            L(
              'kaelen',
              'Ключ откроет врата корней. Но плавить его придётся в храме дюн — его стерегут жрецы.',
              'The key will open the gates of the roots. But it must be forged in the dune temple — the priests guard it.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'b7d-intro',
    chapter: 7,
    trigger: 'intro',
    stage: 'b7d-1',
    scene: 'glass',
    title: { ru: 'Караванные тропы', en: 'The Caravan Trails' },
    lines: [
      L(
        'sahra',
        'Каждый костёр на тропе — дом для двадцати семей. Звездоеды уже кружат.',
        'Every fire on the trail is home for twenty families. The star eaters are already circling.',
      ),
    ],
  },
  {
    id: 'b7d-end',
    chapter: 7,
    trigger: 'outro',
    stage: 'b7d-3',
    scene: 'glass',
    title: { ru: 'Пустыня зажигает огни', en: 'The Desert Lights Its Fires' },
    lines: [
      L(
        'narrator',
        'Вдоль караванных троп загораются костры. Кочевники приносят Хранителю дары — и обещают стоять, когда придёт время.',
        'Fires light up along the caravan trails. The nomads bring the Warden gifts — and promise to stand when the time comes.',
      ),
    ],
  },
  {
    id: 'b7e-intro',
    chapter: 7,
    trigger: 'intro',
    stage: 'b7e-1',
    scene: 'glass',
    title: { ru: 'Храм дюн', en: 'The Dune Temple' },
    lines: [
      L(
        'kaelen',
        'Жрецы поклоняются Солнцееду. Ключ из его света они сочтут кощунством.',
        'The priests worship the Sun Eater. A key made from its light they will call sacrilege.',
      ),
    ],
  },
  {
    id: 'b7e-end',
    chapter: 7,
    trigger: 'outro',
    stage: 'b7e-3',
    scene: 'glass',
    title: { ru: 'Ключ из солнца', en: 'A Key of Sun' },
    lines: [
      L(
        'narrator',
        'Ключ горит в руке Хранителя, как маленькое солнце. Песок под ногами дрожит — корни мира почуяли его.',
        'The key burns in the Warden’s hand like a small sun. The sand underfoot trembles — the roots of the world have sensed it.',
      ),
    ],
  },

  // ═════════════ Глава 8. Корни мира ═════════════
  {
    id: 'c8-intro',
    chapter: 8,
    trigger: 'intro',
    stage: '8-1',
    scene: 'roots',
    title: { ru: 'Сердце, которое не раскололось', en: 'The Heart That Never Shattered' },
    lines: [
      L(
        'narrator',
        'Под Каэлмором растут корни толщиной с башню. Они держат землю — и светятся изнутри.',
        'Beneath Kaelmor grow roots as thick as towers. They hold up the earth — and glow from within.',
      ),
      L(
        'selesta',
        'Я слышу ядро. Оно поёт тише, чем осколки, но глубже. Это сердце Солнца — его не смогли разбить.',
        'I hear the core. It sings quieter than the shards, but deeper. It is the Sun’s heart — they couldn’t break it.',
      ),
      LIf(
        'c7.key',
        'kaelen',
        'Ключ открыл нам путь. Но и Пожиратель шёл по его свету следом.',
        'The key opened the way for us. But the Devourer followed its light behind us.',
      ),
      LIf(
        'c7.share',
        'sahra',
        'Мы шли долго, зато за нами не тянется свет. Пожиратель пришёл сюда сам — значит, он знал дорогу давно.',
        'It was a long road, but no light trails behind us. The Devourer came here on his own — so he knew the way all along.',
      ),
      LIf(
        'c4.share',
        'nyxara',
        'Здесь я впервые увидела его глаз. Здесь всё и закончится.',
        'Here I first saw his eye. Here it will all end.',
      ),
    ],
  },
  {
    id: 'c8-mid',
    chapter: 8,
    trigger: 'mid',
    stage: '8-5',
    scene: 'roots',
    title: { ru: 'Колыбель семян', en: 'The Seed Cradle' },
    lines: [
      L(
        'narrator',
        'В колыбели корней зреют светящиеся семена — будущие деревья мира. Отродья Пожирателя грызут их одно за другим.',
        'In the cradle of the roots glowing seeds ripen — the world’s future trees. The Devourer’s spawn gnaw them one by one.',
      ),
      L(
        'kaelen',
        'Защитим семена — потеряем время, ядро ближе к пасти. Пройдём мимо — успеем раньше.',
        'If we defend the seeds — we lose time, the core gets closer to his maw. If we pass by — we arrive sooner.',
      ),
    ],
    choice: {
      prompt: { ru: 'Семена мира', en: 'The world’s seeds' },
      options: [
        {
          id: 'seeds',
          ru: 'Защитить семена',
          en: 'Defend the seeds',
          path: 1,
          flag: 'c8.seeds',
          reward: { materials: { awakenStone: 6 } },
          reply: [
            L(
              'narrator',
              'Отродья отступают. Одно семя раскрывается прямо в ладони Хранителя и оставляет камень пробуждения.',
              'The spawn retreat. One seed opens right in the Warden’s palm and leaves behind an awakening stone.',
            ),
          ],
        },
        {
          id: 'haste',
          ru: 'Спешить к ядру',
          en: 'Rush to the core',
          path: -1,
          flag: 'c8.haste',
          reward: { materials: { awakenSigil: 2 } },
          reply: [
            L(
              'narrator',
              'Позади хрустят семена. Впереди, на корне, светится печать пробуждения — подарок спешащим.',
              'Seeds crunch behind. Ahead, on a root, an awakening sigil glows — a gift for those in a hurry.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'c8-boss',
    chapter: 8,
    trigger: 'boss',
    stage: '8-10',
    scene: 'roots',
    title: { ru: 'Аватар Пожирателя', en: 'Avatar of the Devourer' },
    lines: [
      L(
        'devourer_avatar',
        'НАКОНЕЦ. СЕРДЦЕ. СТО ЛЕТ Я СТУЧАЛ В ВАШЕ НЕБО — А ДВЕРЬ БЫЛА ВНИЗУ.',
        'AT LAST. THE HEART. FOR A HUNDRED YEARS I KNOCKED ON YOUR SKY — AND THE DOOR WAS BELOW.',
      ),
      L(
        'selesta',
        'Это не он сам — только его рука, просунутая в наш мир. Отруби её, Хранитель.',
        'This isn’t him himself — only his hand, thrust into our world. Cut it off, Warden.',
      ),
      LIf(
        'c1.free',
        'selesta',
        'Помнишь девочку из первого осколка? Её свет тоже здесь. Все отпущенные души — здесь, с нами.',
        'Remember the girl from the first shard? Her light is here too. All the freed souls are here, with us.',
      ),
    ],
  },
  {
    id: 'c8-outro',
    chapter: 8,
    trigger: 'outro',
    stage: '8-10',
    scene: 'roots',
    title: { ru: 'Сердце в твоих руках', en: 'The Heart in Your Hands' },
    lines: [
      L(
        'narrator',
        'Аватар распадается, и корни мира вздыхают. Ядро Солнца лежит перед Хранителем — тёплое, живое, огромное.',
        'The Avatar falls apart, and the roots of the world sigh. The Sun’s core lies before the Warden — warm, alive, enormous.',
      ),
      L(
        'selesta',
        'С ним можно запечатать трещину навсегда — ядро станет печатью, и Солнце уже никогда не соберётся. Или взять его силу и ударить по самому Пожирателю.',
        'With it the crack can be sealed forever — the core will become a seal, and the Sun will never be whole again. Or take its power and strike at the Devourer himself.',
      ),
      LIf(
        'c5.crown',
        'kharras',
        'Корона из семи осколков всё ещё у нас. С ядром она станет оружием против бога.',
        'The crown of seven shards is still ours. With the core it will become a weapon against a god.',
      ),
    ],
    choice: {
      prompt: { ru: 'Судьба ядра Солнца', en: 'The fate of the Sun’s core' },
      options: [
        {
          id: 'seal',
          ru: 'Запечатать трещину навсегда',
          en: 'Seal the crack forever',
          path: 1,
          flag: 'c8.seal',
          branch: 'b8d',
          reply: [
            L(
              'selesta',
              'Мы никогда не увидим целого Солнца. Но увидим утро. Каждое утро.',
              'We will never see a whole Sun. But we will see the morning. Every morning.',
            ),
          ],
        },
        {
          id: 'strike',
          ru: 'Взять силу ядра и ударить по Пожирателю',
          en: 'Take the core’s power and strike the Devourer',
          path: -1,
          flag: 'c8.strike',
          branch: 'b8e',
          reply: [
            L(
              'kharras',
              'Наконец-то. Не прятаться — бить. Веди нас за край неба, Хранитель.',
              'At last. Not hiding — striking. Lead us beyond the edge of the sky, Warden.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'b8d-intro',
    chapter: 8,
    trigger: 'intro',
    stage: 'b8d-1',
    scene: 'roots',
    title: { ru: 'Печать корней', en: 'The Seal of Roots' },
    lines: [
      L(
        'narrator',
        'Ядро надо донести до самой трещины в небе — снизу вверх, сквозь весь мир. Отродья не дадут сделать это тихо.',
        'The core must be carried to the very crack in the sky — from below to above, through the whole world. The spawn won’t let it happen quietly.',
      ),
    ],
  },
  {
    id: 'b8d-end',
    chapter: 8,
    trigger: 'outro',
    stage: 'b8d-3',
    scene: 'roots',
    title: { ru: 'Финал. Утро', en: 'Ending. Morning' },
    lines: [
      L(
        'narrator',
        'Трещина в небе затягивается светом ядра. Над Каэлмором встаёт утро — без целого Солнца, но настоящее.',
        'The crack in the sky closes with the core’s light. Morning rises over Kaelmor — without a whole Sun, but real.',
      ),
      LIf(
        'c1.fire',
        'rikht',
        'Тот хутор… Знаете, они до сих пор рассказывают про Хранителя, который отдал им свой свет.',
        'That hamlet… You know, they still tell stories about the Warden who gave them his light.',
      ),
      L('selesta', 'Я вижу его. Утро. Немного. Но вижу.', 'I see it. The morning. A little. But I see it.'),
      L(
        'narrator',
        'Конец «Осколков зари». Путь Зари завершён — но Стражи Разлома ещё бродят по миру, и Хранителю есть кого защищать.',
        'The end of “Dawn Shards”. The Path of Dawn is complete — but the Rift Wardens still roam the world, and the Warden still has people to protect.',
      ),
    ],
  },
  {
    id: 'b8e-intro',
    chapter: 8,
    trigger: 'intro',
    stage: 'b8e-1',
    scene: 'roots',
    title: { ru: 'За край неба', en: 'Beyond the Edge of the Sky' },
    lines: [
      L(
        'narrator',
        'С силой ядра в руках Хранитель поднимается по корням прямо в трещину — туда, где ждёт сам Пожиратель.',
        'With the core’s power in hand, the Warden climbs the roots straight into the crack — where the Devourer himself waits.',
      ),
    ],
  },
  {
    id: 'b8e-end',
    chapter: 8,
    trigger: 'outro',
    stage: 'b8e-3',
    scene: 'rift',
    title: { ru: 'Финал. Рана бога', en: 'Ending. A God’s Wound' },
    lines: [
      L(
        'narrator',
        'Удар ядра пробивает Пожирателя насквозь. Он отползает в пустоту — раненый, впервые за вечность.',
        'The core’s strike pierces the Devourer through. He crawls back into the void — wounded, for the first time in eternity.',
      ),
      LNot(
        'c4.share',
        'selesta',
        'Он вернётся, когда залечит рану. Но теперь он знает: здесь его ждут с оружием.',
        'He will return once his wound heals. But now he knows: here he is awaited with weapons.',
      ),
      LIf(
        'c4.share',
        'nyxara',
        'Отец, если ты видишь… мы больше не прячемся.',
        'Father, if you can see… we hide no longer.',
      ),
      L(
        'narrator',
        'Конец «Осколков зари». Путь Пепла завершён — сила ядра теперь в руках Хранителя, и Каэлмор готовится к войне с небом.',
        'The end of “Dawn Shards”. The Path of Ember is complete — the core’s power is now in the Warden’s hands, and Kaelmor prepares for war with the sky.',
      ),
    ],
  },
];
