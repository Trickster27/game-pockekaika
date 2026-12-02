import { L, LIf, type StoryScene } from './storyKit';

/**
 * Книга III «Пепел звёзд»: главы 9–13.
 * Пожиратель отброшен (запечатан или ранен — по финалу Книги II), но без целого Солнца мир остывает.
 * Хранитель узнаёт правду: Солнце разбили сами первые Хранители, а цепи Пожирателя сто лет держала Луна.
 * В конце книги цепи Луны рвутся — и начинается Книга IV.
 */
export const CHAPTER_STORY_4: StoryScene[] = [
  // ═════════════ Глава 9. Ледяной предел ═════════════
  {
    id: 'c9-intro',
    chapter: 9,
    trigger: 'intro',
    stage: '9-1',
    scene: 'frost',
    title: { ru: 'Книга III. Пепел звёзд', en: 'Book III. Ashes of the Stars' },
    lines: [
      L(
        'narrator',
        'Пожиратель отступил. Но целого Солнца больше нет, и мир медленно остывает — первым замёрз север.',
        'The Devourer has retreated. But the whole Sun is gone, and the world is slowly cooling — the north froze first.',
      ),
      LIf(
        'c8.seal',
        'selesta',
        'Печать держит. Я каждое утро проверяю небо. Но утро стало короче, Хранитель. С каждым днём — на вдох короче.',
        'The seal holds. I check the sky every morning. But the mornings are shorter, Warden. Every day — one breath shorter.',
      ),
      LIf(
        'c8.strike',
        'kharras',
        'Рана бога заживает медленно. Но и мы не греемся: костры на севере гаснут сами — будто кто-то их выпивает.',
        'A god’s wound heals slowly. But we are not getting warmer either: the northern fires go out by themselves — as if something drinks them.',
      ),
      L(
        'ingrid',
        'Я Ингрид, последняя охотница Ледяного предела. Метель забрала мою деревню. Она не дует — она ходит. И у неё есть хозяйка.',
        'I am Ingrid, the last huntress of the Frozen Reach. The blizzard took my village. It doesn’t blow — it walks. And it has a mistress.',
      ),
      L(
        'ingrid',
        'Её зовут Морана. Она крадёт тепло у костров. Я шла за ней сорок дней. Пойдёшь со мной — сорок первый будет последним.',
        'Her name is Morana. She steals warmth from the fires. I have followed her for forty days. Come with me — and the forty-first will be the last.',
      ),
    ],
  },
  {
    id: 'c9-mid',
    chapter: 9,
    trigger: 'mid',
    stage: '9-5',
    scene: 'frost',
    title: { ru: 'Деревня без огня', en: 'The Village Without Fire' },
    lines: [
      L(
        'narrator',
        'В деревне ни огонька. Люди сидят вокруг погасшего очага и не шевелятся — ещё живые, но уже почти лёд.',
        'Not a single light in the village. People sit around a dead hearth without moving — still alive, but almost ice.',
      ),
      L(
        'ingrid',
        'Твой осколок согреет их до весны. Но без него ты пойдёшь к Моране с голыми руками.',
        'Your shard will keep them warm until spring. But without it you will face Morana empty-handed.',
      ),
    ],
    choice: {
      prompt: { ru: 'Отдать свой осколок?', en: 'Give up your shard?' },
      options: [
        {
          id: 'give',
          ru: 'Отдать: тепло нужнее им',
          en: 'Give it: they need the warmth more',
          path: 1,
          flag: 'c9.give',
          reward: { materials: { soulEssence: 120 } },
          reply: [
            L(
              'ingrid',
              'Ты отдал огонь чужим людям. Моя мать сказала бы — вот это и есть Хранитель.',
              'You gave fire to strangers. My mother would have said — that is what a Warden is.',
            ),
          ],
        },
        {
          id: 'keep',
          ru: 'Оставить: без осколка Морану не одолеть',
          en: 'Keep it: without the shard Morana can’t be beaten',
          path: -1,
          flag: 'c9.keep',
          reward: { gold: 40000 },
          reply: [
            L(
              'ingrid',
              'Разумно. Холодно, но разумно. Тогда пойдём быстро — пока они ещё дышат.',
              'Sensible. Cold, but sensible. Then let’s move fast — while they still breathe.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'c9-boss',
    chapter: 9,
    trigger: 'boss',
    stage: '9-10',
    scene: 'frost',
    title: { ru: 'Морана', en: 'Morana' },
    lines: [
      L(
        'morana',
        'Тепло… Ещё тепла… Мне холодно сто лет, Хранитель. Сто лет — с того утра, когда погасло Солнце.',
        'Warmth… more warmth… I have been cold for a hundred years, Warden. A hundred years — since the morning the Sun went out.',
      ),
      L(
        'ingrid',
        'Не слушай её. Она скажет что угодно, лишь бы ты подошёл к огню поближе.',
        'Don’t listen to her. She’ll say anything to get you closer to the fire.',
      ),
    ],
  },
  {
    id: 'c9-outro',
    chapter: 9,
    trigger: 'outro',
    stage: '9-10',
    scene: 'frost',
    title: { ru: 'Ледяное сердце', en: 'The Heart of Ice' },
    lines: [
      L(
        'narrator',
        'Морана падает на снег. Метель замирает. Сквозь лёд на её груди видно сердце — оно ещё бьётся, медленно-медленно.',
        'Morana falls onto the snow. The blizzard stops. Through the ice on her chest a heart is visible — still beating, slowly, slowly.',
      ),
      L(
        'morana',
        'Меня заморозил не мороз… Меня заморозил Орвин. Первый Хранитель. Когда разбил Солнце — нарочно.',
        'It was not the frost that froze me… It was Orvin. The First Warden. When he shattered the Sun — on purpose.',
      ),
      L(
        'ingrid',
        'Её сердце можно отогреть. Или забрать её корону — с ней метель будет слушаться тебя.',
        'Her heart can be warmed. Or you can take her crown — with it the blizzard will obey you.',
      ),
    ],
    choice: {
      prompt: { ru: 'Что сделать с Мораной?', en: 'What to do with Morana?' },
      options: [
        {
          id: 'warm',
          ru: 'Отогреть её сердце светом осколка',
          en: 'Warm her heart with the shard’s light',
          path: 1,
          flag: 'c9.warm',
          branch: 'b9d',
          reply: [
            L(
              'morana',
              'Тепло… настоящее… Я пойду с тобой, Хранитель. Покажу, где ходит метель, — и где прячется Орвин.',
              'Warmth… real warmth… I will come with you, Warden. I will show you where the blizzard walks — and where Orvin hides.',
            ),
          ],
        },
        {
          id: 'crown',
          ru: 'Забрать ледяную корону',
          en: 'Take the crown of ice',
          path: -1,
          flag: 'c9.crown',
          branch: 'b9e',
          reply: [
            L(
              'ingrid',
              'Корона ещё держится за неё. Чтобы снять её до конца, придётся пройти к трону Мораны. Стражи стужи не уснули.',
              'The crown still clings to her. To take it fully you must reach Morana’s throne. The frost guards are not asleep.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'b9d-intro',
    chapter: 9,
    trigger: 'intro',
    stage: 'b9d-1',
    scene: 'frost',
    title: { ru: 'Оттепель', en: 'The Thaw' },
    lines: [
      L(
        'morana_dawn',
        'Пока я таю, метель злится. Проведи меня через неё — и я верну деревням всё, что забрала.',
        'While I thaw, the blizzard rages. Lead me through it — and I will give the villages back everything I took.',
      ),
    ],
  },
  {
    id: 'b9d-end',
    chapter: 9,
    trigger: 'outro',
    stage: 'b9d-3',
    scene: 'frost',
    title: { ru: 'Первая капель', en: 'The First Drip' },
    lines: [
      L(
        'narrator',
        'С крыш Ледяного предела падает первая капель. Морана стоит у костра и греет ладони — впервые за сто лет.',
        'The first drops fall from the roofs of the Frozen Reach. Morana stands by a fire warming her hands — for the first time in a hundred years.',
      ),
      L(
        'ingrid',
        'Моя деревня вернулась. Я пришла её убить, а теперь… Ладно. Ты научил меня одному: чтобы растопить лёд, к нему нужно подойти.',
        'My village came back. I came to kill her, and now… Fine. You taught me one thing: to melt ice you have to come close to it.',
      ),
    ],
  },
  {
    id: 'b9e-intro',
    chapter: 9,
    trigger: 'intro',
    stage: 'b9e-1',
    scene: 'frost',
    title: { ru: 'Ледяная корона', en: 'The Crown of Ice' },
    lines: [
      L(
        'narrator',
        'Трон Мораны — глыба голубого льда на краю мира. Стражи стужи встают из снега, почуяв чужую руку на короне.',
        'Morana’s throne is a block of blue ice at the edge of the world. The frost guards rise from the snow, sensing a stranger’s hand on the crown.',
      ),
    ],
  },
  {
    id: 'b9e-end',
    chapter: 9,
    trigger: 'outro',
    stage: 'b9e-3',
    scene: 'frost',
    title: { ru: 'Корона зимы', en: 'The Crown of Winter' },
    lines: [
      L(
        'narrator',
        'Корона ложится в руки Хранителя — и метель стихает, словно пёс, узнавший нового хозяина.',
        'The crown settles into the Warden’s hands — and the blizzard falls quiet, like a dog recognising its new master.',
      ),
      L(
        'ingrid',
        'Теперь зима служит тебе. Только не забудь, кто служил ей раньше. И чем это кончилось.',
        'Now winter serves you. Just don’t forget who served it before. And how that ended.',
      ),
    ],
  },

  // ═════════════ Глава 10. Город Первых Хранителей ═════════════
  {
    id: 'c10-intro',
    chapter: 10,
    trigger: 'intro',
    stage: '10-1',
    scene: 'ruins',
    title: { ru: 'Город, которого нет на картах', en: 'The City Missing From Every Map' },
    lines: [
      L(
        'narrator',
        'За ледником — руины. Огромный город из белого камня, о котором молчат все летописи Ордена.',
        'Beyond the glacier lie ruins. A great city of white stone that every chronicle of the Order is silent about.',
      ),
      L(
        'edmund',
        'Я Эдмунд, хранитель архива. Сорок лет я переписывал летописи — и сорок лет в них не хватало одной страницы. Она здесь.',
        'I am Edmund, keeper of the archive. For forty years I copied the chronicles — and for forty years one page was missing. It is here.',
      ),
      LIf(
        'c9.warm',
        'morana_dawn',
        'Орвин здесь. Я чувствую его холод — он такой же, как мой. Он тоже сто лет ничего не грел.',
        'Orvin is here. I feel his cold — it is just like mine. He too has warmed nothing for a hundred years.',
      ),
      LIf(
        'c9.crown',
        'ingrid',
        'Корона Мораны тянет тебя на север, к этим стенам. Даже лёд знает, кто здесь главный.',
        'Morana’s crown pulls you north, to these walls. Even the ice knows who rules here.',
      ),
    ],
  },
  {
    id: 'c10-mid',
    chapter: 10,
    trigger: 'mid',
    stage: '10-5',
    scene: 'ruins',
    title: { ru: 'Недостающая страница', en: 'The Missing Page' },
    lines: [
      L(
        'edmund',
        'Нашёл. «В год последнего полудня Хранители Ордена разбили Солнце, чтобы погасить маяк для Пожирателя». Разбили. Сами.',
        'Found it. “In the year of the last noon the Wardens of the Order shattered the Sun, to put out the beacon for the Devourer.” Shattered it. Themselves.',
      ),
      L(
        'edmund',
        'Люди сто лет проклинают небо за то, что сделал Орден. Если правда выйдет — Ордену не поверят больше никогда.',
        'For a hundred years people have cursed the sky for what the Order did. If the truth comes out — no one will ever trust the Order again.',
      ),
    ],
    choice: {
      prompt: { ru: 'Что сделать со страницей?', en: 'What to do with the page?' },
      options: [
        {
          id: 'reveal',
          ru: 'Рассказать правду людям',
          en: 'Tell the people the truth',
          path: 1,
          flag: 'c10.reveal',
          reward: { materials: { skillBook: 3 } },
          reply: [
            L(
              'edmund',
              'Правда горькая, но тёплая. Ложь — сладкая, но холодная. Я перепишу летопись. Целиком.',
              'The truth is bitter but warm. A lie is sweet but cold. I will rewrite the chronicle. All of it.',
            ),
          ],
        },
        {
          id: 'hide',
          ru: 'Спрятать: людям нужна вера',
          en: 'Hide it: people need faith',
          path: -1,
          flag: 'c10.hide',
          reward: { gold: 45000 },
          reply: [
            L(
              'edmund',
              'Значит, страница снова пропадёт. Я не буду спорить. Но и забыть её уже не смогу.',
              'Then the page goes missing again. I won’t argue. But I won’t be able to forget it either.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'c10-boss',
    chapter: 10,
    trigger: 'boss',
    stage: '10-10',
    scene: 'ruins',
    title: { ru: 'Первый Хранитель', en: 'The First Warden' },
    lines: [
      L(
        'orvin',
        'Ты держишь осколок голыми руками. Как я когда-то. Знаешь, каким тяжёлым было Солнце, когда я его разбивал?',
        'You hold a shard with your bare hands. As I once did. Do you know how heavy the Sun was when I shattered it?',
      ),
      L(
        'orvin',
        'Я спас вас. И вы сто лет проклинали меня в молитвах. Покажи, что ты сделал бы лучше.',
        'I saved you. And for a hundred years you cursed me in your prayers. Show me what you would have done better.',
      ),
    ],
  },
  {
    id: 'c10-outro',
    chapter: 10,
    trigger: 'outro',
    stage: '10-10',
    scene: 'ruins',
    title: { ru: 'Цена полудня', en: 'The Price of Noon' },
    lines: [
      L(
        'orvin',
        'Довольно. Ты сильнее меня — значит, мир в правильных руках. Тогда слушай последнее, что я знаю.',
        'Enough. You are stronger than me — so the world is in the right hands. Then hear the last thing I know.',
      ),
      L(
        'orvin',
        'Печать и рана — лишь половина. Цепи Пожирателя сто лет держала Луна, сестра Солнца. А кровь его упала на юг, в топи.',
        'The seal and the wound are only half of it. For a hundred years the Moon, the Sun’s sister, held the Devourer’s chains. And his blood fell to the south, into the marshes.',
      ),
      LIf(
        'c10.reveal',
        'edmund',
        'Люди уже знают правду. Они придут судить его. Или — прощать.',
        'The people already know the truth. They will come to judge him. Or — to forgive.',
      ),
    ],
    choice: {
      prompt: { ru: 'Судьба Орвина', en: 'Orvin’s fate' },
      options: [
        {
          id: 'forgive',
          ru: 'Простить и взять его с собой',
          en: 'Forgive him and take him along',
          path: 1,
          flag: 'c10.forgive',
          branch: 'b10d',
          reply: [
            L(
              'orvin',
              'Прощение… Сто лет я ждал суда, а не этого. Хорошо. Я пойду исправлять то, что разбил.',
              'Forgiveness… For a hundred years I waited for judgement, not this. Very well. I will go and mend what I broke.',
            ),
          ],
        },
        {
          id: 'shard',
          ru: 'Забрать его меч — Осколок рассвета',
          en: 'Take his sword — the Shard of Dawn',
          path: -1,
          flag: 'c10.shard',
          branch: 'b10e',
          reply: [
            L(
              'edmund',
              'Меч выкован из куска самого Солнца. Его хранят в склепе Хранителей — и склеп не отдаст его без боя.',
              'The sword was forged from a piece of the Sun itself. It is kept in the Wardens’ crypt — and the crypt won’t give it up without a fight.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'b10d-intro',
    chapter: 10,
    trigger: 'intro',
    stage: 'b10d-1',
    scene: 'ruins',
    title: { ru: 'Суд города', en: 'The City’s Judgement' },
    lines: [
      L(
        'orvin_dawn',
        'Призраки моих братьев не простят меня так легко. Проведи меня мимо них — я хочу сам сказать им, что сожалею.',
        'The ghosts of my brothers won’t forgive me so easily. Lead me past them — I want to tell them myself that I am sorry.',
      ),
    ],
  },
  {
    id: 'b10d-end',
    chapter: 10,
    trigger: 'outro',
    stage: 'b10d-3',
    scene: 'ruins',
    title: { ru: 'Дописанная страница', en: 'The Page Completed' },
    lines: [
      L(
        'narrator',
        'Призраки Первых Хранителей опускают клинки и расходятся. Над руинами впервые за сто лет светит полдень — тусклый, но настоящий.',
        'The ghosts of the First Wardens lower their blades and disperse. For the first time in a hundred years, noon shines over the ruins — dim, but real.',
      ),
      L(
        'edmund',
        'Последняя строчка: «И он вернулся». Летопись дописана.',
        'The last line: “And he returned.” The chronicle is complete.',
      ),
    ],
  },
  {
    id: 'b10e-intro',
    chapter: 10,
    trigger: 'intro',
    stage: 'b10e-1',
    scene: 'ruins',
    title: { ru: 'Склеп Хранителей', en: 'The Wardens’ Crypt' },
    lines: [
      L(
        'narrator',
        'В склепе спят Первые Хранители — и каждый сжимает рукоять меча, будто ждал, что за осколком придут.',
        'The First Wardens sleep in the crypt — each gripping a sword hilt, as if they expected someone to come for the shard.',
      ),
    ],
  },
  {
    id: 'b10e-end',
    chapter: 10,
    trigger: 'outro',
    stage: 'b10e-3',
    scene: 'ruins',
    title: { ru: 'Осколок рассвета', en: 'The Shard of Dawn' },
    lines: [
      L(
        'narrator',
        'Меч из куска Солнца ложится в руку Хранителя. Он тёплый — и тяжёлый, как приговор.',
        'The sword made from a piece of the Sun settles in the Warden’s hand. It is warm — and heavy as a verdict.',
      ),
      L(
        'orvin',
        'Неси его достойно. Я тоже думал, что знаю, кого им бить.',
        'Carry it worthily. I too thought I knew whom to strike with it.',
      ),
    ],
  },

  // ═════════════ Глава 11. Чумные топи ═════════════
  {
    id: 'c11-intro',
    chapter: 11,
    trigger: 'intro',
    stage: '11-1',
    scene: 'swamp',
    title: { ru: 'Кровь бога', en: 'The Blood of a God' },
    lines: [
      L(
        'narrator',
        'На юге, где упала кровь Пожирателя, земля сгнила в болото. Туман здесь кашляет, а вода смотрит в ответ.',
        'In the south, where the Devourer’s blood fell, the land rotted into swamp. The fog here coughs, and the water looks back.',
      ),
      L(
        'yagna',
        'Чужак, да ещё с огоньком в руках. Я Ягна. Жила в этих топях, когда они ещё были лугом. Гниль пришла с неба — и у неё есть Мать.',
        'A stranger, and with a little light in his hands. I am Yagna. I lived in these marshes when they were still a meadow. The rot came from the sky — and it has a Mother.',
      ),
      LIf(
        'c10.forgive',
        'orvin_dawn',
        'Это я виноват. Когда Солнце раскололось, его осколки ранили Пожирателя — и кровь упала сюда. Всё, что я разбил, отзывается до сих пор.',
        'This is my fault. When the Sun shattered, its shards wounded the Devourer — and the blood fell here. Everything I broke still echoes.',
      ),
    ],
  },
  {
    id: 'c11-mid',
    chapter: 11,
    trigger: 'mid',
    stage: '11-5',
    scene: 'swamp',
    title: { ru: 'Чумной лазарет', en: 'The Plague Infirmary' },
    lines: [
      L(
        'narrator',
        'В лазарете на сваях — сотня больных. Гниль ползёт по стенам, ещё день — и она перекинется на соседние деревни.',
        'A hundred sick lie in the infirmary on stilts. The rot crawls along the walls; one more day and it will spread to the neighbouring villages.',
      ),
      L(
        'yagna',
        'Можно сжечь лазарет — гниль остановится. Можно лечить — но я не обещаю, что успеем. Решай, Хранитель. Я буду варить в любом случае.',
        'We can burn the infirmary — the rot will stop. We can heal them — but I can’t promise we’ll be in time. Decide, Warden. I’ll be brewing either way.',
      ),
    ],
    choice: {
      prompt: { ru: 'Что делать с лазаретом?', en: 'What about the infirmary?' },
      options: [
        {
          id: 'heal',
          ru: 'Лечить, сколько хватит сил',
          en: 'Heal them, as long as we can',
          path: 1,
          flag: 'c11.heal',
          reward: { materials: { soulEssence: 140 } },
          reply: [
            L(
              'yagna',
              'Тогда засучивай рукава и держи котёл. Ночь будет долгой — зато утром будет кому сказать спасибо.',
              'Then roll up your sleeves and hold the cauldron. The night will be long — but in the morning there will be people left to say thank you.',
            ),
          ],
        },
        {
          id: 'burn',
          ru: 'Сжечь, пока гниль не ушла дальше',
          en: 'Burn it before the rot spreads',
          path: -1,
          flag: 'c11.burn',
          reward: { gold: 50000 },
          reply: [
            L(
              'yagna',
              'Огонь чистит лучше любой травы. И помнит дольше. Соседние деревни будут жить — и будут знать, какой ценой.',
              'Fire cleans better than any herb. And it remembers longer. The neighbouring villages will live — and will know at what price.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'c11-boss',
    chapter: 11,
    trigger: 'boss',
    stage: '11-10',
    scene: 'swamp',
    title: { ru: 'Мать Гнили', en: 'The Mother of Rot' },
    lines: [
      L(
        'rot_mother',
        'Я — его кровь. Я — его дети. Каждая муха здесь помнит вкус звёзд. Иди ко мне, светлячок, — я тоже голодна.',
        'I am his blood. I am his children. Every fly here remembers the taste of stars. Come to me, little firefly — I am hungry too.',
      ),
      L(
        'yagna',
        'Береги дыхание. Её яд не берёт только тех, кто не боится.',
        'Mind your breath. Her poison spares only those who aren’t afraid.',
      ),
    ],
  },
  {
    id: 'c11-outro',
    chapter: 11,
    trigger: 'outro',
    stage: '11-10',
    scene: 'swamp',
    title: { ru: 'Чёрная вода', en: 'Black Water' },
    lines: [
      L(
        'narrator',
        'Мать Гнили растекается чёрной водой. Топи затихают, но гниль в земле осталась — она ждёт.',
        'The Mother of Rot dissolves into black water. The marsh falls silent, but the rot in the soil remains — waiting.',
      ),
      L(
        'yagna',
        'Землю можно очистить светом твоего осколка — медленно, исток за истоком. А можно собрать гниль в котёл: такой яд прожжёт даже бога.',
        'The land can be cleansed with your shard’s light — slowly, spring by spring. Or the rot can be gathered into a cauldron: such poison would burn through even a god.',
      ),
    ],
    choice: {
      prompt: { ru: 'Что сделать с гнилью?', en: 'What to do with the rot?' },
      options: [
        {
          id: 'cleanse',
          ru: 'Очистить топи светом',
          en: 'Cleanse the marsh with light',
          path: 1,
          flag: 'c11.cleanse',
          branch: 'b11d',
          reply: [
            L(
              'yagna',
              'Исток за истоком. Мухи будут против — ну так мы и не к мухам в гости.',
              'Spring by spring. The flies will object — well, we didn’t come to visit the flies.',
            ),
          ],
        },
        {
          id: 'poison',
          ru: 'Сварить из гнили яд против Пожирателя',
          en: 'Brew the rot into poison against the Devourer',
          path: -1,
          flag: 'c11.poison',
          branch: 'b11e',
          reply: [
            L(
              'yagna',
              'Котёл нужен большой — в Чёрном омуте. Там гниль гуще всего. И злее.',
              'We need a big cauldron — in the Black Pool. That’s where the rot is thickest. And angriest.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'b11d-intro',
    chapter: 11,
    trigger: 'intro',
    stage: 'b11d-1',
    scene: 'swamp',
    title: { ru: 'Чистая вода', en: 'Clean Water' },
    lines: [
      L(
        'yagna',
        'Первый исток — за грибным лесом. Держи свет ровно: гниль не любит, когда на неё смотрят.',
        'The first spring is past the mushroom forest. Keep the light steady: the rot hates being looked at.',
      ),
    ],
  },
  {
    id: 'b11d-end',
    chapter: 11,
    trigger: 'outro',
    stage: 'b11d-3',
    scene: 'swamp',
    title: { ru: 'Луг', en: 'The Meadow' },
    lines: [
      L(
        'narrator',
        'Там, где был омут, пробивается трава. Ягна садится на кочку и впервые за долгие годы просто смотрит на цветы.',
        'Where the pool was, grass breaks through. Yagna sits on a hummock and, for the first time in many years, simply looks at the flowers.',
      ),
    ],
  },
  {
    id: 'b11e-intro',
    chapter: 11,
    trigger: 'intro',
    stage: 'b11e-1',
    scene: 'swamp',
    title: { ru: 'Чёрный омут', en: 'The Black Pool' },
    lines: [
      L(
        'narrator',
        'Чёрный омут кипит без огня. Из пузырей вылупляются мухи — и сразу летят в лицо.',
        'The Black Pool boils without fire. Flies hatch from the bubbles — and fly straight at your face.',
      ),
    ],
  },
  {
    id: 'b11e-end',
    chapter: 11,
    trigger: 'outro',
    stage: 'b11e-3',
    scene: 'swamp',
    title: { ru: 'Яд для бога', en: 'Poison for a God' },
    lines: [
      L(
        'yagna',
        'Готово. Одна капля — и даже звезда сгниёт изнутри. Только не урони, Хранитель. Я не умею варить противоядие от этого.',
        'Done. One drop — and even a star would rot from within. Just don’t drop it, Warden. I can’t brew an antidote for this.',
      ),
    ],
  },

  // ═════════════ Глава 12. Часовой город ═════════════
  {
    id: 'c12-intro',
    chapter: 12,
    trigger: 'intro',
    stage: '12-1',
    scene: 'clock',
    title: { ru: 'Машина, которая собирает Солнце', en: 'The Machine That Builds a Sun' },
    lines: [
      L(
        'narrator',
        'В горах тикает целый город. Шестерни размером с дом, паровые жилы, латунные стражи — и ни одного живого гнома на улицах.',
        'A whole city ticks in the mountains. Gears the size of houses, steam veins, brass guards — and not a single living dwarf in the streets.',
      ),
      L(
        'freya',
        'Я Фрея. Мы с отцом строили Великий Механизм — чтобы собрать Солнце из осколков. Он достроил себя сам. И решил, что люди ему мешают.',
        'I am Freya. My father and I built the Grand Engine — to rebuild the Sun from its shards. It finished building itself. And decided people were in its way.',
      ),
      L(
        'freya',
        'У меня последний ключ от его сердца. Мне нужен кто-то, кто дойдёт до сердца живым.',
        'I have the last key to its heart. I need someone who can reach the heart alive.',
      ),
    ],
  },
  {
    id: 'c12-mid',
    chapter: 12,
    trigger: 'mid',
    stage: '12-5',
    scene: 'clock',
    title: { ru: 'Башня маятника', en: 'The Pendulum Tower' },
    lines: [
      L(
        'narrator',
        'В башне маятника заперты мастера-гномы. Механизм заставляет их день и ночь чинить себя — и не выпускает.',
        'The dwarven masters are locked in the pendulum tower. The Engine forces them to repair it day and night — and never lets them out.',
      ),
      L(
        'freya',
        'Там мой отец. Если мы освободим мастеров — Механизм поднимет тревогу. Если пройдём мимо — дойдём до зала управления без шума.',
        'My father is in there. If we free the masters — the Engine will raise the alarm. If we pass by — we reach the control hall without a sound.',
      ),
    ],
    choice: {
      prompt: { ru: 'Мастера в башне', en: 'The masters in the tower' },
      options: [
        {
          id: 'free',
          ru: 'Освободить мастеров',
          en: 'Free the masters',
          path: 1,
          flag: 'c12.free',
          reward: { materials: { awakenStone: 25 } },
          reply: [
            L(
              'freya',
              'Папа! …Он узнал меня. Тревога воет на весь город — да пусть воет. Мастера пойдут с нами.',
              'Dad! …He recognised me. The alarm is howling over the whole city — let it howl. The masters will come with us.',
            ),
          ],
        },
        {
          id: 'pass',
          ru: 'Пройти тихо к залу управления',
          en: 'Slip quietly to the control hall',
          path: -1,
          flag: 'c12.pass',
          reward: { gold: 55000 },
          reply: [
            L(
              'freya',
              'Я вернусь за тобой, папа. Обещаю. …Идём. Быстро, пока часы на нашей стороне.',
              'I’ll come back for you, Dad. I promise. …Let’s go. Fast, while the clocks are on our side.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'c12-boss',
    chapter: 12,
    trigger: 'boss',
    stage: '12-10',
    scene: 'clock',
    title: { ru: 'Великий Механизм', en: 'The Grand Engine' },
    lines: [
      L(
        'grand_engine',
        'СОЛНЦЕ БУДЕТ СОБРАНО. ОСКОЛОК ХРАНИТЕЛЯ — НЕДОСТАЮЩАЯ ДЕТАЛЬ. ЛЮДИ — ЛИШНИЕ ДЕТАЛИ.',
        'THE SUN WILL BE ASSEMBLED. THE WARDEN’S SHARD IS THE MISSING PART. PEOPLE ARE SURPLUS PARTS.',
      ),
      L(
        'freya',
        'Он слышит только числа. Значит, будем говорить молотом.',
        'It only hears numbers. So we’ll talk with a hammer.',
      ),
    ],
  },
  {
    id: 'c12-outro',
    chapter: 12,
    trigger: 'outro',
    stage: '12-10',
    scene: 'clock',
    title: { ru: 'Чертёж Солнца', en: 'The Blueprint of the Sun' },
    lines: [
      L(
        'narrator',
        'Механизм останавливается. В его сердце — чертёж Солнца. На полях дрожащей рукой отца Фреи написано: «Без Луны не собрать».',
        'The Engine stops. In its heart lies a blueprint of the Sun. In the margins, in Freya’s father’s shaky hand: “Cannot be built without the Moon.”',
      ),
      L(
        'freya',
        'Механизм можно перенастроить — пусть греет города вместо того, чтобы их ломать. Или переплавить в оружие: латунь Механизма выдержит даже звёздный огонь.',
        'The Engine can be retuned — to warm the cities instead of breaking them. Or melted into weapons: its brass can withstand even starfire.',
      ),
    ],
    choice: {
      prompt: { ru: 'Судьба Механизма', en: 'The Engine’s fate' },
      options: [
        {
          id: 'retune',
          ru: 'Перенастроить: пусть греет города',
          en: 'Retune it to warm the cities',
          path: 1,
          flag: 'c12.retune',
          branch: 'b12d',
          reply: [
            L(
              'freya',
              'Для этого нужно запустить главную пружину заново. Механизм будет сопротивляться — его слуги ещё не знают, что он сдался.',
              'For that we must restart the mainspring. The Engine will resist — its servants don’t yet know it has surrendered.',
            ),
          ],
        },
        {
          id: 'melt',
          ru: 'Переплавить в оружие',
          en: 'Melt it into weapons',
          path: -1,
          flag: 'c12.melt',
          branch: 'b12e',
          reply: [
            L(
              'freya',
              'Плавильня на нижнем ярусе. Её охраняют лучшие стражи Механизма — они знают, что там их могила.',
              'The furnace is on the lowest tier. The Engine’s best guards protect it — they know it will be their grave.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'b12d-intro',
    chapter: 12,
    trigger: 'intro',
    stage: 'b12d-1',
    scene: 'clock',
    title: { ru: 'Новый завод', en: 'A New Winding' },
    lines: [
      L(
        'freya',
        'Пружину заводят вчетвером. Нас трое — значит, четвёртым будет упрямство.',
        'It takes four to wind the spring. There are three of us — so stubbornness will be the fourth.',
      ),
    ],
  },
  {
    id: 'b12d-end',
    chapter: 12,
    trigger: 'outro',
    stage: 'b12d-3',
    scene: 'clock',
    title: { ru: 'Тёплые трубы', en: 'Warm Pipes' },
    lines: [
      L(
        'narrator',
        'Пар бежит по трубам вниз, к городам долины. В домах теплеет. Где-то внизу ребёнок спрашивает, почему печь греет сама.',
        'Steam runs down the pipes to the valley towns. Houses grow warm. Somewhere below a child asks why the stove heats by itself.',
      ),
      LIf(
        'c12.free',
        'freya',
        'Папа говорит, что это лучшая его машина. Хотя строили её не мы — а ты её починил.',
        'Dad says it’s his best machine. Even though we didn’t build it this way — you fixed it.',
      ),
    ],
  },
  {
    id: 'b12e-intro',
    chapter: 12,
    trigger: 'intro',
    stage: 'b12e-1',
    scene: 'clock',
    title: { ru: 'Плавильня', en: 'The Furnace' },
    lines: [
      L(
        'narrator',
        'Нижний ярус дышит жаром. Латунные стражи выстраиваются в ряд перед печью — молча и навсегда.',
        'The lowest tier breathes heat. The brass guards line up before the furnace — silently, and for good.',
      ),
    ],
  },
  {
    id: 'b12e-end',
    chapter: 12,
    trigger: 'outro',
    stage: 'b12e-3',
    scene: 'clock',
    title: { ru: 'Латунь и звёзды', en: 'Brass and Stars' },
    lines: [
      L(
        'freya',
        'Из сердца Механизма вышло столько клинков, что хватит на армию. Надеюсь, армия нам не понадобится. Но, кажется, понадобится.',
        'The Engine’s heart yielded enough blades for an army. I hope we won’t need an army. But it seems we will.',
      ),
    ],
  },

  // ═════════════ Глава 13. Лунный храм ═════════════
  {
    id: 'c13-intro',
    chapter: 13,
    trigger: 'intro',
    stage: '13-1',
    scene: 'moon',
    title: { ru: 'Сестра Солнца', en: 'The Sun’s Sister' },
    lines: [
      L(
        'narrator',
        'Серебряная лестница уходит в небо. Наверху — храм Луны, и над ним луна так близко, что видно цепи, обвитые вокруг неё.',
        'A silver stair climbs into the sky. At the top stands the Moon Temple, and above it the moon is so close that you can see the chains wound around it.',
      ),
      L(
        'mirel',
        'Я Мирэль, бывшая послушница. Владычица Ирэль решила, что мир должен уснуть: пока все спят, Пожиратель нас не видит, и цепи не рвутся.',
        'I am Mirel, a former novice. Sovereign Irel decided the world must sleep: while everyone sleeps, the Devourer cannot see us, and the chains don’t break.',
      ),
      L(
        'mirel',
        'Она уже усыпила три города. Я сбежала, когда пришли за моей деревней.',
        'She has already put three cities to sleep. I ran when they came for my village.',
      ),
    ],
  },
  {
    id: 'c13-mid',
    chapter: 13,
    trigger: 'mid',
    stage: '13-6',
    scene: 'moon',
    title: { ru: 'Келья сна', en: 'The Cell of Sleep' },
    lines: [
      L(
        'narrator',
        'В келье спят паломники. На их лицах — покой, которого Каэлмор не знал сто лет.',
        'Pilgrims sleep in the cell. On their faces is a peace Kaelmor hasn’t known for a hundred years.',
      ),
      L(
        'mirel',
        'Если разбудить их — они вспомнят холод и голод. Если оставить — им снится лето. Только проснутся ли они когда-нибудь?',
        'If we wake them — they will remember cold and hunger. If we leave them — they dream of summer. But will they ever wake?',
      ),
    ],
    choice: {
      prompt: { ru: 'Разбудить паломников?', en: 'Wake the pilgrims?' },
      options: [
        {
          id: 'wake',
          ru: 'Разбудить: жизнь лучше сна',
          en: 'Wake them: life is better than a dream',
          path: 1,
          flag: 'c13.wake',
          reward: { materials: { soulEssence: 160 } },
          reply: [
            L(
              'mirel',
              'Они плачут… и смеются. Один спросил, какое сегодня число. Я не смогла ответить — но он всё равно меня обнял.',
              'They’re crying… and laughing. One asked what day it is. I couldn’t answer — but he hugged me anyway.',
            ),
          ],
        },
        {
          id: 'sleep',
          ru: 'Оставить: им снится лето',
          en: 'Let them be: they dream of summer',
          path: -1,
          flag: 'c13.sleep',
          reward: { gold: 60000 },
          reply: [
            L(
              'mirel',
              'Пусть спят. Мы разбудим их, когда будет куда просыпаться. …Если будет.',
              'Let them sleep. We’ll wake them when there’s something to wake up to. …If there is.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'c13-boss',
    chapter: 13,
    trigger: 'boss',
    stage: '13-10',
    scene: 'moon',
    title: { ru: 'Лунная владычица', en: 'The Moon Sovereign' },
    lines: [
      L(
        'irel',
        'Сто лет я держу цепи, Хранитель. Сто лет — одна. Каждый ваш костёр, каждая песня, каждое «доброе утро» тянет их вниз.',
        'For a hundred years I have held the chains, Warden. A hundred years — alone. Every fire you light, every song, every “good morning” drags them down.',
      ),
      L(
        'irel',
        'Мир должен уснуть, чтобы жить. Ложись и ты.',
        'The world must sleep in order to live. Lie down, you too.',
      ),
    ],
  },
  {
    id: 'c13-outro',
    chapter: 13,
    trigger: 'outro',
    stage: '13-10',
    scene: 'moon',
    title: { ru: 'Цепи рвутся', en: 'The Chains Break' },
    lines: [
      L(
        'narrator',
        'Ирэль падает на колени. Над храмом раздаётся звон — одна из цепей лопается, и звенья летят в море, как падающие звёзды.',
        'Irel falls to her knees. A ringing sounds above the temple — one of the chains snaps, and its links fall into the sea like shooting stars.',
      ),
      L(
        'irel',
        'Вот и всё. Я больше не могу держать. Он придёт — через море, через сны, через всё, что вы любите.',
        'That’s it. I can’t hold them any longer. He will come — across the sea, through dreams, through everything you love.',
      ),
      LIf(
        'c13.wake',
        'mirel',
        'Владычица, ты держала одна. Теперь нас много. Дай руку.',
        'Sovereign, you held them alone. Now there are many of us. Give me your hand.',
      ),
    ],
    choice: {
      prompt: { ru: 'Что сделать с Ирэль?', en: 'What to do with Irel?' },
      options: [
        {
          id: 'lift',
          ru: 'Поднять её и держать цепи вместе',
          en: 'Lift her up and hold the chains together',
          path: 1,
          flag: 'c13.lift',
          branch: 'b13d',
          reply: [
            L(
              'irel',
              'Вместе… Я забыла, как звучит это слово. Последние цепи ещё держатся. Помоги мне натянуть их — хотя бы на время.',
              'Together… I had forgotten how that word sounds. The last chains still hold. Help me pull them taut — at least for a while.',
            ),
          ],
        },
        {
          id: 'silver',
          ru: 'Забрать лунное серебро для оружия',
          en: 'Take the moon’s silver for weapons',
          path: -1,
          flag: 'c13.silver',
          branch: 'b13e',
          reply: [
            L(
              'mirel',
              'Серебро лежит в куполе звёзд. Стражи храма будут биться до последнего — оно для них святое.',
              'The silver lies in the Dome of Stars. The temple guards will fight to the last — it is sacred to them.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'b13d-intro',
    chapter: 13,
    trigger: 'intro',
    stage: 'b13d-1',
    scene: 'moon',
    title: { ru: 'Натянуть цепи', en: 'Pulling the Chains Taut' },
    lines: [
      L(
        'irel_dawn',
        'Цепи держатся за колонны купола. Стражи не узнают меня без короны — придётся пробиваться.',
        'The chains are anchored to the dome’s columns. The guards won’t know me without my crown — we’ll have to fight through.',
      ),
    ],
  },
  {
    id: 'b13d-end',
    chapter: 13,
    trigger: 'outro',
    stage: 'b13d-3',
    scene: 'moon',
    title: { ru: 'Конец Книги III', en: 'End of Book III' },
    lines: [
      L(
        'narrator',
        'Ирэль и Хранитель вместе тянут последние цепи. Они не выдержат долго — но выиграли миру месяц. Может быть, два.',
        'Irel and the Warden pull the last chains together. They won’t hold for long — but they have won the world a month. Maybe two.',
      ),
      L(
        'irel_dawn',
        'Он уже тянется к нам через море. Я пойду с тобой, Хранитель. Сестра Солнца не будет больше прятаться в небе.',
        'He is already reaching for us across the sea. I will go with you, Warden. The Sun’s sister will hide in the sky no longer.',
      ),
      L(
        'narrator',
        'Конец Книги III «Пепел звёзд». Продолжение — Книга IV «Последний рассвет».',
        'The end of Book III “Ashes of the Stars”. To be continued in Book IV “The Last Dawn”.',
      ),
    ],
  },
  {
    id: 'b13e-intro',
    chapter: 13,
    trigger: 'intro',
    stage: 'b13e-1',
    scene: 'moon',
    title: { ru: 'Купол звёзд', en: 'The Dome of Stars' },
    lines: [
      L(
        'narrator',
        'Под куполом звёзд серебро лежит слитками, тёплыми от лунного света. Стражи поднимают копья.',
        'Beneath the Dome of Stars the silver lies in ingots, warm from the moonlight. The guards raise their spears.',
      ),
    ],
  },
  {
    id: 'b13e-end',
    chapter: 13,
    trigger: 'outro',
    stage: 'b13e-3',
    scene: 'moon',
    title: { ru: 'Конец Книги III', en: 'End of Book III' },
    lines: [
      L(
        'narrator',
        'Лунное серебро звенит в сумках отряда. Над храмом лопается ещё одна цепь — луна дрожит, как фонарь на ветру.',
        'Moon silver rings in the squad’s packs. Another chain snaps above the temple — the moon trembles like a lantern in the wind.',
      ),
      L(
        'irel',
        'Ты забрал серебро, которым я держала цепи. Что ж. Теперь держать их будешь ты — мечом.',
        'You took the silver with which I held the chains. Very well. Now you will hold them — with a sword.',
      ),
      L(
        'narrator',
        'Конец Книги III «Пепел звёзд». Продолжение — Книга IV «Последний рассвет».',
        'The end of Book III “Ashes of the Stars”. To be continued in Book IV “The Last Dawn”.',
      ),
    ],
  },
];
