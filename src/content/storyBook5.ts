import { L, LIf, LNot, type StoryScene } from './storyKit';

/**
 * Книга IV «Последний рассвет»: главы 14–18.
 * Цепи Луны рвутся, и Пожиратель идёт в мир сам: через море, через драконьи сны, через сны людей —
 * к своему двору и сердцу, сложенному из проглоченных солнц. Финал зависит от последнего выбора:
 * зажечь новое Солнце из проглоченных (Заря) или забрать силу сердца себе (Пепел).
 */
export const CHAPTER_STORY_5: StoryScene[] = [
  // ═════════════ Глава 14. Море бурь ═════════════
  {
    id: 'c14-intro',
    chapter: 14,
    trigger: 'intro',
    stage: '14-1',
    scene: 'sea',
    title: { ru: 'Книга IV. Последний рассвет', en: 'Book IV. The Last Dawn' },
    lines: [
      L(
        'narrator',
        'Звенья лунных цепей упали в море — и море закипело. Корабли тонут в штиль, а маяки светят в обратную сторону.',
        'The links of the moon’s chains fell into the sea — and the sea began to boil. Ships sink in dead calm, and lighthouses shine the wrong way.',
      ),
      LIf(
        'c13.lift',
        'irel_dawn',
        'Пожиратель тянется по звеньям, как по следам. Где упала цепь — там он ближе всего.',
        'The Devourer follows the links like footprints. Where a chain fell — that is where he is closest.',
      ),
      L(
        'drake',
        'Капитан Дрейк, к услугам. Бывший капитан: мой «Буревестник» лежит на дне вместе с командой. Его утащило щупальце размером с мачту.',
        'Captain Drake, at your service. Former captain: my “Stormpetrel” lies on the bottom with all hands. A tentacle the size of a mast dragged it down.',
      ),
      L(
        'drake',
        'Кракен проснулся, когда в воду упало первое звено. Я знаю, где его логово. И у меня к нему счёт.',
        'The Kraken woke when the first link hit the water. I know where its lair is. And I have a score to settle.',
      ),
    ],
  },
  {
    id: 'c14-mid',
    chapter: 14,
    trigger: 'mid',
    stage: '14-5',
    scene: 'sea',
    title: { ru: 'Кладбище кораблей', en: 'The Ship Graveyard' },
    lines: [
      L(
        'narrator',
        'Среди обломков держится шлюпка с моряками. Рядом медленно тонет сундук, полный осколков зари.',
        'Among the wreckage a boat of sailors stays afloat. Nearby, a chest full of dawn shards is slowly sinking.',
      ),
      L(
        'drake',
        'Двоих не вытащим — волна близко. Люди или осколки, Хранитель?',
        'We can’t save both — the wave is close. People or shards, Warden?',
      ),
    ],
    choice: {
      prompt: { ru: 'Кого спасать?', en: 'What to save?' },
      options: [
        {
          id: 'sailors',
          ru: 'Моряков',
          en: 'The sailors',
          path: 1,
          flag: 'c14.sailors',
          reward: { materials: { soulEssence: 180 } },
          reply: [
            L(
              'drake',
              'Вот это по-морскому. Эти парни будут драться за тебя на любой палубе — уж я позабочусь.',
              'Now that’s the sailor’s way. These lads will fight for you on any deck — I’ll make sure of it.',
            ),
          ],
        },
        {
          id: 'chest',
          ru: 'Сундук с осколками',
          en: 'The chest of shards',
          path: -1,
          flag: 'c14.chest',
          reward: { gold: 65000 },
          reply: [
            L(
              'drake',
              '…Понял. Осколки согреют больше людей, чем шлюпка. Только не проси меня смотреть назад.',
              '…Understood. The shards will warm more people than one boat. Just don’t ask me to look back.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'c14-boss',
    chapter: 14,
    trigger: 'boss',
    stage: '14-10',
    scene: 'sea',
    title: { ru: 'Кракен', en: 'The Kraken' },
    lines: [
      L(
        'kraken',
        '…Глубина зовёт… голос в глубине обещал, что я больше не буду голоден… ВСЁ МОРЕ — МНЕ…',
        '…The deep calls… the voice in the deep promised I would never hunger again… ALL THE SEA — MINE…',
      ),
      L(
        'drake',
        'Это за «Буревестник». И за каждую верёвку, что ты порвал.',
        'This is for the “Stormpetrel”. And for every rope you tore.',
      ),
    ],
  },
  {
    id: 'c14-outro',
    chapter: 14,
    trigger: 'outro',
    stage: '14-10',
    scene: 'sea',
    title: { ru: 'Тихая вода', en: 'Still Water' },
    lines: [
      L(
        'narrator',
        'Кракен уходит под воду, оставляя на волнах чёрный след. В его глазах больше нет пустоты — только усталость.',
        'The Kraken sinks beneath the water, leaving a black trail on the waves. There is no void in its eyes any more — only weariness.',
      ),
      L(
        'drake',
        'Он тоже был пленником, да? Голос сделал его голодным. Можно вытащить из него остаток пустоты — пусть спит на дне, как раньше. Или созвать флот и добить его, пока слаб.',
        'He was a prisoner too, wasn’t he? The voice made him hungry. We could pull the last of the void out of him — let him sleep on the bottom as before. Or call the fleet and finish him while he’s weak.',
      ),
    ],
    choice: {
      prompt: { ru: 'Судьба Кракена', en: 'The Kraken’s fate' },
      options: [
        {
          id: 'calm',
          ru: 'Вытащить пустоту и отпустить',
          en: 'Draw out the void and let him go',
          path: 1,
          flag: 'c14.calm',
          branch: 'b14d',
          reply: [
            L(
              'drake',
              'Пустота сидит в щупальцах — по одному на каждый риф. Ну что ж, нырнём.',
              'The void sits in the tentacles — one on each reef. Well then, let’s dive.',
            ),
          ],
        },
        {
          id: 'fleet',
          ru: 'Созвать флот и добить',
          en: 'Call the fleet and finish him',
          path: -1,
          flag: 'c14.fleet',
          branch: 'b14e',
          reply: [
            L(
              'drake',
              'Флот поднимется к утру. А пока — расчистим путь от его слуг. Корсары-утопленники не любят живых капитанов.',
              'The fleet will rise by morning. Until then — clear the way of his servants. Drowned corsairs don’t like living captains.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'b14d-intro',
    chapter: 14,
    trigger: 'intro',
    stage: 'b14d-1',
    scene: 'sea',
    title: { ru: 'Тихая вода', en: 'Still Water' },
    lines: [
      L(
        'drake',
        'Три рифа — три щупальца. Держись за меня, под водой свет осколка видно издалека.',
        'Three reefs — three tentacles. Hold on to me; underwater the shard’s light can be seen from far away.',
      ),
    ],
  },
  {
    id: 'b14d-end',
    chapter: 14,
    trigger: 'outro',
    stage: 'b14d-3',
    scene: 'sea',
    title: { ru: 'Колыбельная глубины', en: 'Lullaby of the Deep' },
    lines: [
      L(
        'narrator',
        'Кракен засыпает на дне, свернувшись вокруг затонувшего «Буревестника», как кот вокруг печки. Море стихает.',
        'The Kraken falls asleep on the bottom, curled around the sunken “Stormpetrel” like a cat around a stove. The sea goes calm.',
      ),
      L(
        'drake',
        'Сторожи мой корабль, старик. Раз уж ты его так любишь.',
        'Guard my ship, old boy. Since you love it so much.',
      ),
    ],
  },
  {
    id: 'b14e-intro',
    chapter: 14,
    trigger: 'intro',
    stage: 'b14e-1',
    scene: 'sea',
    title: { ru: 'Флот Дрейка', en: 'Drake’s Fleet' },
    lines: [
      L(
        'narrator',
        'К утру на горизонте белеют паруса. Утопленники лезут на борта — чуют, что их хозяину конец.',
        'By morning white sails appear on the horizon. The drowned climb the hulls — they sense their master’s end.',
      ),
    ],
  },
  {
    id: 'b14e-end',
    chapter: 14,
    trigger: 'outro',
    stage: 'b14e-3',
    scene: 'sea',
    title: { ru: 'Бортовой залп', en: 'Broadside' },
    lines: [
      L(
        'drake',
        'Все пушки — огонь! …Вот и всё, старый кальмар. Море снова наше. Правда, теперь ему некого бояться — кроме нас.',
        'All guns — fire! …That’s it, old squid. The sea is ours again. Only now it has no one to fear — except us.',
      ),
    ],
  },

  // ═════════════ Глава 15. Драконий хребет ═════════════
  {
    id: 'c15-intro',
    chapter: 15,
    trigger: 'intro',
    stage: '15-1',
    scene: 'dragon',
    title: { ru: 'Сон дракона', en: 'The Dragon’s Dream' },
    lines: [
      L(
        'narrator',
        'На Драконьем хребте спят последние драконы. Их огонь греет горы — без него весь восток стал бы вторым Ледяным пределом.',
        'The last dragons sleep on the Dragon Spine. Their fire warms the mountains — without it the whole east would become a second Frozen Reach.',
      ),
      L(
        'raksar',
        'Я Раксар. Меня вырастил Игнар, старейший из драконов. Месяц назад он проснулся и не узнал меня. Пустота шепчет ему, что он последний, что он один.',
        'I am Raksar. Ignar, eldest of the dragons, raised me. A month ago he woke and didn’t know me. The void whispers that he is the last, that he is alone.',
      ),
      LIf(
        'c9.warm',
        'morana_dawn',
        'Я знаю этот шёпот. Мне он тоже говорил, что я одна. Он лжёт.',
        'I know that whisper. It told me I was alone too. It lies.',
      ),
    ],
  },
  {
    id: 'c15-mid',
    chapter: 15,
    trigger: 'mid',
    stage: '15-5',
    scene: 'dragon',
    title: { ru: 'Кладка', en: 'The Clutch' },
    lines: [
      L(
        'narrator',
        'В пещере — драконьи яйца, тёплые, как угли. Вокруг ходят драконьи стражи. Один из них давно сошёл с ума от шёпота.',
        'In the cave lie dragon eggs, warm as coals. Dragon guards pace around them. One of them went mad from the whisper long ago.',
      ),
      L(
        'raksar',
        'Яйца можно увести в безопасное место — тогда стражи пойдут за нами. Или забрать одно: огонь неродившегося дракона — сильнейшее оружие против пустоты.',
        'We can lead the eggs to safety — then the guards will follow us. Or take one: the fire of an unborn dragon is the strongest weapon against the void.',
      ),
    ],
    choice: {
      prompt: { ru: 'Драконьи яйца', en: 'The dragon eggs' },
      options: [
        {
          id: 'protect',
          ru: 'Увести кладку в безопасность',
          en: 'Lead the clutch to safety',
          path: 1,
          flag: 'c15.protect',
          reward: { materials: { awakenStone: 30 } },
          reply: [
            L(
              'raksar',
              'Отец бы гордился. …Если вспомнит, кто он. Идём — стражи уже почуяли нас.',
              'Father would be proud. …If he remembers who he is. Let’s go — the guards have already caught our scent.',
            ),
          ],
        },
        {
          id: 'take',
          ru: 'Забрать одно яйцо',
          en: 'Take one egg',
          path: -1,
          flag: 'c15.take',
          reward: { gold: 70000 },
          reply: [
            L(
              'raksar',
              'Одно. Только одно. И если Игнар спросит — я не смогу соврать.',
              'One. Only one. And if Ignar asks — I won’t be able to lie.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'c15-boss',
    chapter: 15,
    trigger: 'boss',
    stage: '15-10',
    scene: 'dragon',
    title: { ru: 'Игнар', en: 'Ignar' },
    lines: [
      L(
        'ignar',
        'ОДИН. Я ПОСЛЕДНИЙ. ВСЕ УШЛИ, ВСЕ ПОГАСЛИ… ГОЛОС ГОВОРИТ: СОЖГИ ВСЁ — И НЕ БУДЕШЬ ОДИН В ТЕМНОТЕ.',
        'ALONE. I AM THE LAST. ALL HAVE GONE, ALL HAVE DIED OUT… THE VOICE SAYS: BURN EVERYTHING — AND YOU WON’T BE ALONE IN THE DARK.',
      ),
      L(
        'raksar',
        'Отец! Это я! …Он не слышит. Значит, придётся заставить.',
        'Father! It’s me! …He can’t hear. Then we’ll have to make him.',
      ),
    ],
  },
  {
    id: 'c15-outro',
    chapter: 15,
    trigger: 'outro',
    stage: '15-10',
    scene: 'dragon',
    title: { ru: 'Пламя и пепел', en: 'Flame and Ash' },
    lines: [
      L(
        'narrator',
        'Игнар рушится на скалы. Пламя в его пасти дрожит — то золотое, то лиловое. Шёпот ещё внутри.',
        'Ignar crashes onto the rocks. The flame in his maw flickers — now golden, now violet. The whisper is still inside.',
      ),
      L(
        'raksar',
        'Его можно вернуть — если кто-то зайдёт в его сон и выгонит голос. Или… забрать его огонь, пока он слаб. Тогда шёпоту нечего будет жечь.',
        'He can be brought back — if someone enters his dream and drives out the voice. Or… take his fire while he’s weak. Then the whisper will have nothing to burn.',
      ),
      LIf(
        'c15.take',
        'raksar',
        'Он чует яйцо у тебя в сумке. Даже сейчас.',
        'He smells the egg in your pack. Even now.',
      ),
    ],
    choice: {
      prompt: { ru: 'Судьба Игнара', en: 'Ignar’s fate' },
      options: [
        {
          id: 'dream',
          ru: 'Войти в его сон и выгнать голос',
          en: 'Enter his dream and cast out the voice',
          path: 1,
          flag: 'c15.dream',
          branch: 'b15d',
          reply: [
            L(
              'raksar',
              'Я пойду с тобой. В его сне я ещё маленький — может, он узнает меня там.',
              'I’ll come with you. In his dream I’m still small — maybe he’ll recognise me there.',
            ),
          ],
        },
        {
          id: 'fire',
          ru: 'Забрать огонь дракона',
          en: 'Take the dragon’s fire',
          path: -1,
          flag: 'c15.fire',
          branch: 'b15e',
          reply: [
            L(
              'raksar',
              'Огонь живёт в сердце гнезда, на пике бури. Шёпот будет защищать его — ему тоже нужен этот огонь.',
              'The fire lives in the heart of the nest, on Storm Peak. The whisper will defend it — it wants that fire too.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'b15d-intro',
    chapter: 15,
    trigger: 'intro',
    stage: 'b15d-1',
    scene: 'dream',
    title: { ru: 'Сон дракона', en: 'Inside the Dragon’s Dream' },
    lines: [
      L(
        'narrator',
        'Во сне Игнара горы ещё зелёные, и над ними летит стая драконов. Среди них — чёрная тень с лиловыми глазами.',
        'In Ignar’s dream the mountains are still green, and a flight of dragons soars above them. Among them is a black shadow with violet eyes.',
      ),
    ],
  },
  {
    id: 'b15d-end',
    chapter: 15,
    trigger: 'outro',
    stage: 'b15d-3',
    scene: 'dragon',
    title: { ru: 'Отец', en: 'Father' },
    lines: [
      L(
        'ignar_dawn',
        'Раксар… сын. Я видел тебя маленьким — и пустота говорила, что тебя нет. Ты есть.',
        'Raksar… son. I saw you small — and the void said you didn’t exist. You do.',
      ),
      L(
        'ignar_dawn',
        'Хранитель, мои крылья — твои. Пустота шепчет не только драконам. Она идёт в сны всех людей.',
        'Warden, my wings are yours. The void whispers not only to dragons. It is coming into the dreams of all people.',
      ),
    ],
  },
  {
    id: 'b15e-intro',
    chapter: 15,
    trigger: 'intro',
    stage: 'b15e-1',
    scene: 'dragon',
    title: { ru: 'Пик бури', en: 'Storm Peak' },
    lines: [
      L(
        'narrator',
        'На пике бури огонь гнезда горит лиловым. Драконьи стражи стоят вокруг, не мигая.',
        'On Storm Peak the nest-fire burns violet. Dragon guards stand around it, unblinking.',
      ),
    ],
  },
  {
    id: 'b15e-end',
    chapter: 15,
    trigger: 'outro',
    stage: 'b15e-3',
    scene: 'dragon',
    title: { ru: 'Огонь в руках', en: 'Fire in Hand' },
    lines: [
      L(
        'narrator',
        'Огонь гнезда гаснет в горах — и разгорается в руках Хранителя. Игнар засыпает простым, тихим сном. Горы начинают остывать.',
        'The nest-fire goes out in the mountains — and flares in the Warden’s hands. Ignar falls into a simple, quiet sleep. The mountains begin to cool.',
      ),
      L(
        'raksar',
        'Он больше не услышит шёпот. Но и меня — тоже.',
        'He will never hear the whisper again. Nor me.',
      ),
    ],
  },

  // ═════════════ Глава 16. Чертоги Сна ═════════════
  {
    id: 'c16-intro',
    chapter: 16,
    trigger: 'intro',
    stage: '16-1',
    scene: 'dream',
    title: { ru: 'Дорога через сны', en: 'The Road Through Dreams' },
    lines: [
      L(
        'narrator',
        'Пожиратель не может войти в мир, пока мир не спит. Поэтому он пришёл в сны — и строит там дорогу из чужих кошмаров.',
        'The Devourer cannot enter the world while the world is awake. So it came into dreams — and is building a road of other people’s nightmares there.',
      ),
      L(
        'somnia',
        'Я Сомния. Сто лет я стерегу сны детей Каэлмора. Теперь в них пришёл Король Кошмаров — и сны стали дверью.',
        'I am Somnia. For a hundred years I have guarded the dreams of Kaelmor’s children. Now the Nightmare King has come into them — and the dreams have become a door.',
      ),
      LIf(
        'c13.sleep',
        'mirel',
        'Паломники, которых мы оставили спать… Их сны — первые кирпичи этой дороги.',
        'The pilgrims we left asleep… Their dreams are the first bricks of this road.',
      ),
      LIf(
        'c13.wake',
        'mirel',
        'Хорошо, что мы разбудили паломников. Их сны теперь пусты — Королю нечем мостить дорогу.',
        'Good thing we woke the pilgrims. Their dreams are empty now — the King has nothing to pave his road with.',
      ),
    ],
  },
  {
    id: 'c16-mid',
    chapter: 16,
    trigger: 'mid',
    stage: '16-5',
    scene: 'dream',
    title: { ru: 'Сад чужих снов', en: 'The Garden of Strangers’ Dreams' },
    lines: [
      L(
        'somnia',
        'Здесь две двери. За одной — сны детей: Король ворует из них страх. За другой — твой собственный кошмар, Хранитель. Через него дорога короче.',
        'There are two doors here. Behind one — the children’s dreams: the King steals fear from them. Behind the other — your own nightmare, Warden. The road through it is shorter.',
      ),
    ],
    choice: {
      prompt: { ru: 'Какую дверь открыть?', en: 'Which door to open?' },
      options: [
        {
          id: 'children',
          ru: 'Сны детей: защитить их',
          en: 'The children’s dreams: protect them',
          path: 1,
          flag: 'c16.children',
          reward: { materials: { soulEssence: 200 } },
          reply: [
            L(
              'somnia',
              'Они спят спокойно. Одна девочка во сне улыбнулась тебе — она будет помнить тебя всю жизнь, хоть и не знает почему.',
              'They sleep peacefully. One girl smiled at you in her sleep — she’ll remember you all her life, though she won’t know why.',
            ),
          ],
        },
        {
          id: 'own',
          ru: 'Свой кошмар: короче путь',
          en: 'My own nightmare: the shorter road',
          path: -1,
          flag: 'c16.own',
          reward: { gold: 75000 },
          reply: [
            L(
              'somnia',
              'Ты прошёл сквозь свой страх и даже не обернулся. Это смело. Или страшно — я ещё не решила.',
              'You walked through your fear without looking back. That is brave. Or frightening — I haven’t decided yet.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'c16-boss',
    chapter: 16,
    trigger: 'boss',
    stage: '16-10',
    scene: 'dream',
    title: { ru: 'Король Кошмаров', en: 'The Nightmare King' },
    lines: [
      L(
        'nightmare_king',
        'Вы все спите, Хранитель. Всегда спали. Сто лет без Солнца — разве это жизнь? Это дурной сон, и я — его хозяин.',
        'You are all asleep, Warden. You always were. A hundred years without the Sun — is that life? It is a bad dream, and I am its master.',
      ),
      L(
        'somnia',
        'Не верь ему. Во сне больно, только если веришь.',
        'Don’t believe him. In a dream it only hurts if you believe it.',
      ),
    ],
  },
  {
    id: 'c16-outro',
    chapter: 16,
    trigger: 'outro',
    stage: '16-10',
    scene: 'dream',
    title: { ru: 'Пробуждение', en: 'Awakening' },
    lines: [
      L(
        'narrator',
        'Корона Короля Кошмаров катится по полу и останавливается у ног Хранителя. Дорога из снов дрожит — она ведёт прямо ко двору Пожирателя.',
        'The Nightmare King’s crown rolls across the floor and stops at the Warden’s feet. The dream road trembles — it leads straight to the Devourer’s court.',
      ),
      L(
        'somnia',
        'Можно разбудить всех спящих Каэлмора разом — дорога рухнет, и Пожирателю останется только один путь, прямой. Или надеть корону: кошмары будут служить тебе, и по их дороге мы пройдём незаметно.',
        'We can wake every sleeper in Kaelmor at once — the road will collapse, leaving the Devourer only one path, the direct one. Or put on the crown: nightmares will serve you, and we’ll walk their road unseen.',
      ),
    ],
    choice: {
      prompt: { ru: 'Сны Каэлмора', en: 'The dreams of Kaelmor' },
      options: [
        {
          id: 'wakeall',
          ru: 'Разбудить всех',
          en: 'Wake everyone',
          path: 1,
          flag: 'c16.wakeall',
          branch: 'b16d',
          reply: [
            L(
              'somnia',
              'Тогда я спою самую громкую колыбельную наоборот. Кошмары будут цепляться за сны — помоги их стряхнуть.',
              'Then I will sing the loudest lullaby in reverse. The nightmares will cling to the dreams — help me shake them off.',
            ),
          ],
        },
        {
          id: 'crownnm',
          ru: 'Надеть корону кошмаров',
          en: 'Wear the crown of nightmares',
          path: -1,
          flag: 'c16.crown',
          branch: 'b16e',
          reply: [
            L(
              'somnia',
              'Корона тяжёлая — и шепчет. Кошмары подчинятся не сразу: сначала проверят, достоин ли ты.',
              'The crown is heavy — and it whispers. The nightmares won’t obey at once: first they’ll test whether you are worthy.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'b16d-intro',
    chapter: 16,
    trigger: 'intro',
    stage: 'b16d-1',
    scene: 'dream',
    title: { ru: 'Колыбельная наоборот', en: 'A Lullaby in Reverse' },
    lines: [
      L(
        'somnia',
        'Слышишь? Где-то просыпается первый город. Кошмары кидаются на нас — не отпускай мою руку.',
        'Hear that? Somewhere the first city is waking. The nightmares are throwing themselves at us — don’t let go of my hand.',
      ),
    ],
  },
  {
    id: 'b16d-end',
    chapter: 16,
    trigger: 'outro',
    stage: 'b16d-3',
    scene: 'dream',
    title: { ru: 'Доброе утро', en: 'Good Morning' },
    lines: [
      L(
        'narrator',
        'По всему Каэлмору люди открывают глаза в один и тот же миг. Дорога снов рушится. Остаётся одна — прямая, через пустоту, ко двору.',
        'All across Kaelmor people open their eyes at the very same moment. The dream road collapses. Only one road remains — straight, through the void, to the court.',
      ),
    ],
  },
  {
    id: 'b16e-intro',
    chapter: 16,
    trigger: 'intro',
    stage: 'b16e-1',
    scene: 'dream',
    title: { ru: 'Трон кошмаров', en: 'The Throne of Nightmares' },
    lines: [
      L(
        'narrator',
        'Корона холодит лоб. Кошмары выстраиваются в ряд — и бросаются на нового хозяина, чтобы проверить его.',
        'The crown chills the brow. The nightmares form a line — and charge their new master to test him.',
      ),
    ],
  },
  {
    id: 'b16e-end',
    chapter: 16,
    trigger: 'outro',
    stage: 'b16e-3',
    scene: 'dream',
    title: { ru: 'Хозяин снов', en: 'Master of Dreams' },
    lines: [
      L(
        'somnia',
        'Они склонились. Дорога кошмаров теперь твоя — и Пожиратель не заметит, как по ней пройдёт его враг. Только сними корону, когда всё кончится. Обещай.',
        'They have bowed. The road of nightmares is yours now — and the Devourer won’t notice his enemy walking it. Just take off the crown when this is over. Promise.',
      ),
    ],
  },

  // ═════════════ Глава 17. Пустотный двор ═════════════
  {
    id: 'c17-intro',
    chapter: 17,
    trigger: 'intro',
    stage: '17-1',
    scene: 'court',
    title: { ru: 'Двор Пожирателя', en: 'The Devourer’s Court' },
    lines: [
      L(
        'narrator',
        'За краем снов — двор без стен. Пустые рамы на стенах, накрытые столы без еды, придворные без лиц. Все они когда-то были съедены.',
        'Beyond the edge of dreams lies a court without walls. Empty frames on the walls, laid tables without food, courtiers without faces. All of them were eaten once.',
      ),
      L(
        'kain',
        'Каин. Я был здесь придворным, пока меня не выплюнули — слишком горький. Князь Пустоты правит двором, пока хозяин спит в своём сердце.',
        'Kain. I was a courtier here until they spat me out — too bitter. The Void Prince rules the court while the master sleeps in his heart.',
      ),
      LIf(
        'c16.crown',
        'kain',
        'Корона кошмаров на тебе… Двор примет тебя за своего. Ненадолго.',
        'The crown of nightmares is on you… The court will take you for one of its own. For a while.',
      ),
    ],
  },
  {
    id: 'c17-mid',
    chapter: 17,
    trigger: 'mid',
    stage: '17-5',
    scene: 'court',
    title: { ru: 'Галерея пустых рам', en: 'The Gallery of Empty Frames' },
    lines: [
      L(
        'narrator',
        'В каждой раме — душа, съеденная Пожирателем. Их тысячи. Они смотрят на свет осколка и тянутся к нему.',
        'In every frame is a soul the Devourer has eaten. Thousands of them. They look at the shard’s light and reach for it.',
      ),
      L(
        'kain',
        'Их можно выпустить — пусть уходят домой, куда бы это ни было. А можно сжечь в осколке: сила тысячи душ пробьёт любую стену двора.',
        'They can be released — let them go home, wherever that is. Or burned in the shard: the power of a thousand souls would break any wall of the court.',
      ),
    ],
    choice: {
      prompt: { ru: 'Души в рамах', en: 'The souls in the frames' },
      options: [
        {
          id: 'release',
          ru: 'Отпустить души домой',
          en: 'Let the souls go home',
          path: 1,
          flag: 'c17.release',
          reward: { materials: { soulEssence: 220 } },
          reply: [
            L(
              'kain',
              'Смотри — они уходят светлыми. Я думал, отсюда не уходят. …Может, и мне ещё можно.',
              'Look — they leave shining. I thought no one leaves this place. …Maybe there’s still a chance for me.',
            ),
          ],
        },
        {
          id: 'burn',
          ru: 'Сжечь их силу в осколке',
          en: 'Burn their power in the shard',
          path: -1,
          flag: 'c17.burnsouls',
          reward: { gold: 80000 },
          reply: [
            L(
              'kain',
              'Осколок стал тяжелее. И горячее. Тысяча душ — неплохое топливо. Надеюсь, оно того стоит.',
              'The shard has grown heavier. And hotter. A thousand souls — decent fuel. I hope it’s worth it.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'c17-boss',
    chapter: 17,
    trigger: 'boss',
    stage: '17-10',
    scene: 'court',
    title: { ru: 'Князь Пустоты', en: 'The Void Prince' },
    lines: [
      L(
        'void_prince',
        'Гость! Как давно у нас не было гостей с собственным светом. Хозяин голоден, Хранитель. А вы — десерт.',
        'A guest! How long since we had guests with their own light. The master is hungry, Warden. And you are dessert.',
      ),
      L(
        'kain',
        'Он мой. Я сто лет мечтал о том, как скажу ему «нет».',
        'He’s mine. For a hundred years I’ve dreamed of telling him “no”.',
      ),
    ],
  },
  {
    id: 'c17-outro',
    chapter: 17,
    trigger: 'outro',
    stage: '17-10',
    scene: 'court',
    title: { ru: 'Дорога к сердцу', en: 'The Road to the Heart' },
    lines: [
      L(
        'narrator',
        'Князь Пустоты рассыпается чёрным пеплом. Пол двора трескается — внизу бьётся что-то огромное и светлое. Сердце.',
        'The Void Prince crumbles into black ash. The court’s floor cracks — below, something huge and bright is beating. The heart.',
      ),
      L(
        'kain',
        'К сердцу два пути. Через залы, где ещё держат пленников, — их можно вывести по дороге. Или через пиршественный зал: короче, но там охрана сытая и злая.',
        'There are two ways to the heart. Through the halls where prisoners are still held — we could lead them out on the way. Or through the feasting hall: shorter, but the guards there are well-fed and angry.',
      ),
    ],
    choice: {
      prompt: { ru: 'Путь к сердцу', en: 'The way to the heart' },
      options: [
        {
          id: 'prisoners',
          ru: 'Через залы пленников — вывести их',
          en: 'Through the prisoners’ halls — lead them out',
          path: 1,
          flag: 'c17.prisoners',
          branch: 'b17d',
          reply: [
            L(
              'kain',
              'Тогда я пойду первым. Я знаю каждую клетку — сам в них сидел.',
              'Then I’ll go first. I know every cell — I sat in them myself.',
            ),
          ],
        },
        {
          id: 'feast',
          ru: 'Через пиршественный зал — быстрее',
          en: 'Through the feasting hall — faster',
          path: -1,
          flag: 'c17.feast',
          branch: 'b17e',
          reply: [
            L(
              'kain',
              'Пир так пир. Только не садись за их стол — даже если очень предложат.',
              'A feast it is. Just don’t sit at their table — however nicely they ask.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'b17d-intro',
    chapter: 17,
    trigger: 'intro',
    stage: 'b17d-1',
    scene: 'court',
    title: { ru: 'Души домой', en: 'Souls Going Home' },
    lines: [
      L(
        'kain',
        'Клетки здесь — из чужих снов. Ломай уверенно: они держатся, только пока в них верят.',
        'The cells here are made of other people’s dreams. Break them with confidence: they only hold while someone believes in them.',
      ),
    ],
  },
  {
    id: 'b17d-end',
    chapter: 17,
    trigger: 'outro',
    stage: 'b17d-3',
    scene: 'court',
    title: { ru: 'Свободные', en: 'The Freed' },
    lines: [
      L(
        'narrator',
        'Пленники двора уходят по светлой тропе. Последним оборачивается старик и говорит: «Внутри сердца светит звезда. Она не погасла. Она ждёт».',
        'The court’s prisoners leave along a bright path. The last to turn is an old man who says: “A star shines inside the heart. It hasn’t gone out. It is waiting.”',
      ),
    ],
  },
  {
    id: 'b17e-intro',
    chapter: 17,
    trigger: 'intro',
    stage: 'b17e-1',
    scene: 'court',
    title: { ru: 'Пир', en: 'The Feast' },
    lines: [
      L(
        'narrator',
        'За бесконечным столом пируют душееды. Блюда пусты, но они жуют. Увидев свет, они встают.',
        'Soul eaters feast at an endless table. The dishes are empty, but they chew. Seeing the light, they rise.',
      ),
    ],
  },
  {
    id: 'b17e-end',
    chapter: 17,
    trigger: 'outro',
    stage: 'b17e-3',
    scene: 'court',
    title: { ru: 'Пустой стол', en: 'An Empty Table' },
    lines: [
      L(
        'kain',
        'Стол опустел совсем. Сердце прямо под нами — я слышу, как оно бьётся. И слышу ещё кое-что: внутри него кто-то поёт.',
        'The table is truly empty now. The heart is right below us — I can hear it beating. And I hear something else: someone is singing inside it.',
      ),
    ],
  },

  // ═════════════ Глава 18. Сердце Пожирателя ═════════════
  {
    id: 'c18-intro',
    chapter: 18,
    trigger: 'intro',
    stage: '18-1',
    scene: 'heart',
    title: { ru: 'Внутри бога', en: 'Inside a God' },
    lines: [
      L(
        'narrator',
        'Сердце Пожирателя — это сотни проглоченных солнц, сжатые в одно. Они бьются вразнобой, и каждый удар отдаётся во всём Каэлморе.',
        'The Devourer’s heart is hundreds of swallowed suns, crushed into one. They beat out of step, and every beat echoes through all of Kaelmor.',
      ),
      LIf(
        'c8.seal',
        'selesta',
        'Печать держала его снаружи. Теперь мы внутри. Странно — здесь светлее, чем дома.',
        'The seal held him outside. Now we are inside. Strange — it’s brighter here than at home.',
      ),
      LIf(
        'c8.strike',
        'kharras',
        'Рана, что мы нанесли, ещё не затянулась. Видишь шрам? Туда и ударим.',
        'The wound we dealt hasn’t closed yet. See the scar? That’s where we strike.',
      ),
      L(
        'astrea',
        'Наконец-то… Я Астрея. Звезда, которую он проглотил последней. Сто лет я светила здесь, чтобы он не забыл, каково это — быть светом.',
        'At last… I am Astrea. The star he swallowed last. For a hundred years I have shone here, so he would not forget what it is to be light.',
      ),
    ],
  },
  {
    id: 'c18-mid',
    chapter: 18,
    trigger: 'mid',
    stage: '18-5',
    scene: 'heart',
    title: { ru: 'Пастбище звёзд', en: 'The Pasture of Stars' },
    lines: [
      L(
        'astrea',
        'Здесь пасутся мёртвые звёзды. Их можно оживить — они станут светом нового неба. Но на это уйдёт часть моего огня, и в бою я буду слабее.',
        'Dead stars graze here. They can be revived — they will become the light of a new sky. But it will take part of my fire, and I will be weaker in battle.',
      ),
    ],
    choice: {
      prompt: { ru: 'Мёртвые звёзды', en: 'The dead stars' },
      options: [
        {
          id: 'revive',
          ru: 'Оживить звёзды',
          en: 'Revive the stars',
          path: 1,
          flag: 'c18.stars',
          reward: { materials: { soulEssence: 250 } },
          reply: [
            L(
              'astrea',
              'Смотри — они поднимаются. Когда всё кончится, у Каэлмора будет небо, полное звёзд. Ради этого не жалко.',
              'Look — they’re rising. When this is over, Kaelmor will have a sky full of stars. That is worth it.',
            ),
          ],
        },
        {
          id: 'save',
          ru: 'Сберечь силы для боя',
          en: 'Save your strength for the battle',
          path: -1,
          flag: 'c18.strength',
          reward: { gold: 90000 },
          reply: [
            L(
              'astrea',
              'Ты прав. Сначала — победить. Звёзды подождут. Они умеют ждать лучше всех.',
              'You’re right. First — win. The stars can wait. They wait better than anyone.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'c18-boss',
    chapter: 18,
    trigger: 'boss',
    stage: '18-10',
    scene: 'heart',
    title: { ru: 'Пожиратель звёзд', en: 'The Star Devourer' },
    lines: [
      L(
        'devourer',
        'МАЛЕНЬКИЙ ОГОНЁК. ТЫ ПРОШЁЛ ЧЕРЕЗ МОРЕ, СНЫ И МОЙ ДВОР, ЧТОБЫ СПРОСИТЬ, ЗАЧЕМ. Я ЕМ ЗВЁЗДЫ, ПОТОМУ ЧТО В ПУСТОТЕ ХОЛОДНО. ВОТ И ВСЁ.',
        'LITTLE FLAME. YOU CROSSED THE SEA, THE DREAMS AND MY COURT TO ASK WHY. I EAT STARS BECAUSE THE VOID IS COLD. THAT IS ALL.',
      ),
      LIf(
        'c9.warm',
        'morana_dawn',
        'Мне тоже было холодно. Холод — не повод есть чужое тепло.',
        'I was cold too. Cold is no excuse to eat other people’s warmth.',
      ),
      LIf(
        'c10.forgive',
        'orvin_dawn',
        'Сто лет назад я разбил Солнце, чтобы спрятаться от тебя. Сегодня я пришёл, чтобы больше не прятаться.',
        'A hundred years ago I shattered the Sun to hide from you. Today I have come to hide no longer.',
      ),
      L(
        'astrea',
        'Хранитель — всё, что у нас есть. Всё, что мы собирали по дороге. Сейчас.',
        'Warden — everything we have. Everything we gathered on the way. Now.',
      ),
    ],
  },
  {
    id: 'c18-outro',
    chapter: 18,
    trigger: 'outro',
    stage: '18-10',
    scene: 'heart',
    title: { ru: 'Последний рассвет', en: 'The Last Dawn' },
    lines: [
      L(
        'narrator',
        'Пожиратель затихает. Сердце из проглоченных солнц бьётся всё медленнее — и всё ярче. В нём сила, чтобы зажечь новое небо. Или чтобы стать богом самому.',
        'The Devourer falls silent. The heart of swallowed suns beats slower and slower — and brighter and brighter. It holds the power to light a new sky. Or to become a god yourself.',
      ),
      L(
        'astrea',
        'Из этих солнц можно собрать новое — целое, как до раскола. Или забрать сердце себе, Хранитель: ты станешь новой звездой, и никто больше не посмеет есть наш свет.',
        'From these suns a new one can be made — whole, as before the shattering. Or you can take the heart for yourself, Warden: you will become a new star, and no one will ever dare eat our light again.',
      ),
      LNot(
        'c10.forgive',
        'edmund',
        'Орвин разбил Солнце. Тебе выбирать, кто его соберёт — или заменит.',
        'Orvin shattered the Sun. It’s your choice who will rebuild it — or replace it.',
      ),
    ],
    choice: {
      prompt: { ru: 'Сердце из солнц', en: 'The heart of suns' },
      options: [
        {
          id: 'newsun',
          ru: 'Зажечь новое Солнце для всех',
          en: 'Light a new Sun for everyone',
          path: 1,
          flag: 'c18.newsun',
          branch: 'b18d',
          reply: [
            L(
              'astrea',
              'Тогда понесём сердце наверх — через жилы пустоты, к самому небу. Пожиратель ещё дышит. Он попробует нас остановить.',
              'Then we carry the heart upward — through the veins of the void, to the sky itself. The Devourer still breathes. He will try to stop us.',
            ),
          ],
        },
        {
          id: 'star',
          ru: 'Забрать сердце и стать звездой самому',
          en: 'Take the heart and become a star yourself',
          path: -1,
          flag: 'c18.star',
          branch: 'b18e',
          reply: [
            L(
              'astrea',
              'Сердце не отдастся без боя. Каждое солнце в нём будет сопротивляться — их ведь уже однажды съели.',
              'The heart won’t give itself up without a fight. Every sun in it will resist — they’ve already been eaten once.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'b18d-intro',
    chapter: 18,
    trigger: 'intro',
    stage: 'b18d-1',
    scene: 'heart',
    title: { ru: 'Новое Солнце', en: 'A New Sun' },
    lines: [
      L(
        'astrea',
        'Держи сердце обеими руками. Оно горячее, но не обжигает тех, кто несёт его не для себя.',
        'Hold the heart with both hands. It’s hot, but it doesn’t burn those who carry it for others.',
      ),
    ],
  },
  {
    id: 'b18d-end',
    chapter: 18,
    trigger: 'outro',
    stage: 'b18d-3',
    scene: 'sky',
    title: { ru: 'Финал. Целое Солнце', en: 'Ending. The Whole Sun' },
    lines: [
      L(
        'narrator',
        'Над Каэлмором встаёт Солнце — целое, круглое, как в сказках, которые рассказывают старики. Впервые за сто лет у мира есть настоящий полдень.',
        'The Sun rises over Kaelmor — whole and round, like in the old folks’ tales. For the first time in a hundred years the world has a true noon.',
      ),
      LIf(
        'c10.forgive',
        'orvin_dawn',
        'Я разбил его. Ты собрал. Теперь я могу спать спокойно.',
        'I shattered it. You rebuilt it. Now I can rest.',
      ),
      LIf(
        'c9.warm',
        'morana_dawn',
        'Тепло. Везде. Даже на севере.',
        'Warmth. Everywhere. Even in the north.',
      ),
      LIf(
        'c18.stars',
        'astrea',
        'А ночью — смотри. Звёзды. Все, что мы спасли.',
        'And at night — look. Stars. All the ones we saved.',
      ),
      L('selesta', 'Я вижу его. Целое. Хранитель… спасибо.', 'I see it. Whole. Warden… thank you.'),
      L(
        'narrator',
        'Конец «Каэлмора». Путь Зари завершён: Солнце снова целое. Но Разлом ещё дышит, Стражи бродят по миру — и Хранителю всегда найдётся кого защищать.',
        'The end of “Kaelmor”. The Path of Dawn is complete: the Sun is whole again. But the Rift still breathes, the Wardens still roam — and the Warden will always have someone to protect.',
      ),
    ],
  },
  {
    id: 'b18e-intro',
    chapter: 18,
    trigger: 'intro',
    stage: 'b18e-1',
    scene: 'heart',
    title: { ru: 'Голодная звезда', en: 'The Hungry Star' },
    lines: [
      L(
        'narrator',
        'Солнца внутри сердца поворачиваются к Хранителю. Они уже видели, как их едят. Второй раз они не дадутся.',
        'The suns inside the heart turn toward the Warden. They have already seen themselves eaten. They won’t submit a second time.',
      ),
    ],
  },
  {
    id: 'b18e-end',
    chapter: 18,
    trigger: 'outro',
    stage: 'b18e-3',
    scene: 'heart',
    title: { ru: 'Финал. Новая звезда', en: 'Ending. A New Star' },
    lines: [
      L(
        'narrator',
        'Хранитель поднимается над Каэлмором новой звездой — яркой, жаркой и ничьей. Пожирателя больше нет. Есть только тот, кто его победил.',
        'The Warden rises over Kaelmor as a new star — bright, fierce and answerable to no one. The Devourer is gone. There is only the one who defeated it.',
      ),
      LIf(
        'c8.strike',
        'kharras',
        'Не прятаться — бить. Ты довёл это до конца. Теперь небо боится тебя.',
        'Not hiding — striking. You saw it through to the end. Now the sky fears you.',
      ),
      LIf(
        'c16.crown',
        'somnia',
        'Ты так и не снял корону кошмаров… Свети мягче, Хранитель. Люди помнят, что бывает со звёздами, которые слишком голодны.',
        'You never took off the crown of nightmares… Shine gently, Warden. People remember what becomes of stars that are too hungry.',
      ),
      L(
        'astrea',
        'Мы будем рядом. Чтобы ты не забыл, каково это — быть светом для других.',
        'We will be near. So you won’t forget what it is to be a light for others.',
      ),
      L(
        'narrator',
        'Конец «Каэлмора». Путь Пепла завершён: у мира новое солнце — и у этого солнца есть имя. Разлом ещё дышит, и новая звезда знает, кого сжечь первым.',
        'The end of “Kaelmor”. The Path of Ember is complete: the world has a new sun — and that sun has a name. The Rift still breathes, and the new star knows whom to burn first.',
      ),
    ],
  },
];
