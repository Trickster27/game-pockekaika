import { L, LIf, LNot, type StoryScene } from './storyKit';

/** Главы 4–6: Сумрачный предел, Небесная цитадель, Звёздный разлом. */
export const CHAPTER_STORY_2: StoryScene[] = [
  // ═════════════ Глава 4. Сумрачный предел ═════════════
  {
    id: 'c4-intro',
    chapter: 4,
    trigger: 'intro',
    stage: '4-1',
    scene: 'dusk',
    title: { ru: 'Край, где не бывает утра', en: 'The Edge Where Morning Never Comes' },
    lines: [
      L(
        'narrator',
        'На краю мира солнце висит чёрным диском в огненном кольце. Затмение длится сто лет.',
        'At the edge of the world the sun hangs as a black disc in a ring of fire. The eclipse has lasted a hundred years.',
      ),
      LIf(
        'c3.heal',
        'ashkar',
        'Я ковал для Короны осколки отсюда. Простите, люди Сумрака.',
        'I forged the Crown from shards taken here. Forgive me, people of the Dusk.',
      ),
      LIf(
        'c3.hammer',
        'kharras',
        'Молот отца тянет на север. Он помнит, куда ушла корона.',
        'Father’s hammer pulls north. It remembers where the crown went.',
      ),
      L(
        'morok',
        'Добро пожаловать в Сумрачный предел! Утро здесь не наступает сто лет. И знаете — никто не жалуется.',
        'Welcome to the Dusk Reach! Morning hasn’t come here in a hundred years. And you know — nobody complains.',
      ),
      L(
        'aurel',
        'Не слушайте шута. Я храню последний полдень мира в этой лампе. Чтобы помнить, от чего мы отказались.',
        'Don’t listen to the jester. I keep the world’s last noon in this lamp. To remember what we gave up.',
      ),
    ],
  },
  {
    id: 'c4-mid',
    chapter: 4,
    trigger: 'mid',
    stage: '4-5',
    scene: 'dusk',
    title: { ru: 'Лампа полудня', en: 'The Noon Lamp' },
    lines: [
      L(
        'aurel',
        'Впереди — Ночные волки Королевы. В темноте они непобедимы. Я могу зажечь лампу — но Королева увидит свет.',
        'Ahead are the Queen’s Night Wolves. In darkness they’re invincible. I can light the lamp — but the Queen will see it.',
      ),
      L(
        'nocta',
        'Или пройдём тенью, как стража. Волки нас не учуют — но и мы их не увидим.',
        'Or we go as shadows, like the guard. The wolves won’t smell us — but we won’t see them either.',
      ),
    ],
    choice: {
      prompt: { ru: 'Как пройти волков?', en: 'How to pass the wolves?' },
      options: [
        {
          id: 'lamp',
          ru: 'Зажечь лампу полудня',
          en: 'Light the noon lamp',
          path: 1,
          flag: 'c4.lamp',
          reward: { materials: { skillBook: 1 } },
          reply: [
            L(
              'narrator',
              'Полдень заливает ущелье. Волки воют и разбегаются, а у стены находится забытая книга стражи.',
              'Noon floods the gorge. The wolves howl and scatter, and by the wall lies a forgotten guard’s book.',
            ),
            L(
              'aurel',
              'Она увидела. Пусть видит — нам нечего прятать.',
              'She saw. Let her — we have nothing to hide.',
            ),
          ],
        },
        {
          id: 'shade',
          ru: 'Пройти тенью',
          en: 'Pass as shadows',
          path: -1,
          flag: 'c4.shade',
          reward: { materials: { awakenStone: 2 } },
          reply: [
            L('nocta', 'Тише. Вот так. Тень — лучший доспех.', 'Quiet. Like that. Shadow is the best armor.'),
            L(
              'narrator',
              'В логове волков, пока они спят, лежат камни пробуждения — дары Королевы своей страже.',
              'In the wolves’ lair, while they sleep, lie awakening stones — the Queen’s gifts to her guard.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'c4-boss',
    chapter: 4,
    trigger: 'boss',
    stage: '4-10',
    scene: 'dusk',
    title: { ru: 'Та, что разбила Солнце', en: 'She Who Broke the Sun' },
    lines: [
      L(
        'eclipse_queen',
        'Ещё один огонёк у моего трона. Ты несёшь свет, Хранитель, и не понимаешь, что ведёшь Его к нам.',
        'Another little flame at my throne. You carry light, Warden, and don’t understand that you lead Him to us.',
      ),
      L(
        'selesta',
        'Это ты разбила Солнце сто лет назад.',
        'It was you who broke the Sun a hundred years ago.',
      ),
      L(
        'eclipse_queen',
        'Я его дочь, Никсара. Я любила его больше всех — и ударила первой, когда увидела, кто смотрит из пустоты.',
        'I am his daughter, Nyxara. I loved him most of all — and struck first when I saw who watches from the void.',
      ),
      LIf(
        'c4.lamp',
        'eclipse_queen',
        'И ты зажёг полдень в моём ущелье. Глупец. Храбрый глупец.',
        'And you lit noon in my gorge. Fool. Brave fool.',
      ),
    ],
  },
  {
    id: 'c4-outro',
    chapter: 4,
    trigger: 'outro',
    stage: '4-10',
    scene: 'dusk',
    title: { ru: 'Тень не удержится', en: 'The Shadow Will Not Hold' },
    lines: [
      L(
        'eclipse_queen',
        'Ты сильнее, чем я думала. Король Бурь собирает Солнце в небесной цитадели. Он хочет спасти вас — и погубит.',
        'You’re stronger than I thought. The Storm King is gathering the Sun in his sky citadel. He wants to save you — and will doom you.',
      ),
      L(
        'eclipse_queen',
        'Я сто лет держала тень одна. Больше не могу. Мою тень можно разделить — или забрать как оружие.',
        'I held the shadow alone for a hundred years. I can’t anymore. My shadow can be shared — or taken as a weapon.',
      ),
      L(
        'nocta',
        'Если её тень уйдёт с ней, Сумрак увидит утро. Если с тобой — у тебя будет сила, которой нет ни у кого.',
        'If her shadow goes with her, the Dusk will see morning. If with you — you’ll have a power no one else has.',
      ),
    ],
    choice: {
      prompt: { ru: 'Тень Королевы', en: 'The Queen’s shadow' },
      options: [
        {
          id: 'share',
          ru: 'Разделить с ней тень — и позвать её с собой',
          en: 'Share the shadow with her — and ask her to come',
          path: 1,
          flag: 'c4.share',
          branch: 'b4d',
          reply: [
            L(
              'eclipse_queen',
              'Разделить? Никто не предлагал мне этого сто лет. Ведите. Но мою тень стерегут мои же стражи.',
              'Share? No one has offered me that in a hundred years. Lead on. But my own guards watch over my shadow.',
            ),
          ],
        },
        {
          id: 'take',
          ru: 'Забрать тень как оружие',
          en: 'Take the shadow as a weapon',
          path: -1,
          flag: 'c4.take',
          branch: 'b4e',
          reply: [
            L(
              'eclipse_queen',
              'Бери. И помни: тень всегда тянется к тому, кто её отбросил.',
              'Take it. And remember: a shadow always reaches for the one who cast it.',
            ),
            L(
              'narrator',
              'Никсара тает, как дым. Над пределом сереет край неба — впервые за сто лет.',
              'Nyxara melts like smoke. Over the Reach the edge of the sky turns grey — for the first time in a hundred years.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'b4d-intro',
    chapter: 4,
    trigger: 'intro',
    stage: 'b4d-1',
    scene: 'dusk',
    title: { ru: 'Стража тени', en: 'The Shadow Guard' },
    lines: [
      L(
        'nocta',
        'Это моя бывшая стража. Они верны Королеве — и не поверят, что она уходит сама. Придётся доказать.',
        'This is my former guard. They’re loyal to the Queen — and won’t believe she’s leaving willingly. We’ll have to prove it.',
      ),
    ],
  },
  {
    id: 'b4d-end',
    chapter: 4,
    trigger: 'outro',
    stage: 'b4d-3',
    scene: 'dusk',
    title: { ru: 'Утро над Сумраком', en: 'Morning Over the Dusk' },
    lines: [
      L(
        'narrator',
        'Над Сумрачным пределом встаёт бледное, неуверенное утро. Люди выходят из домов и щурятся.',
        'A pale, uncertain morning rises over the Dusk Reach. People step out of their houses, squinting.',
      ),
      L(
        'nyxara',
        'Я разбила одно Солнце. Помогу не дать собрать другое. Моя тень — твоя тень, Хранитель.',
        'I broke one Sun. I’ll help stop another from being made. My shadow is your shadow, Warden.',
      ),
    ],
  },
  {
    id: 'b4e-intro',
    chapter: 4,
    trigger: 'intro',
    stage: 'b4e-1',
    scene: 'dusk',
    title: { ru: 'Тень, отброшенная назад', en: 'The Shadow Cast Back' },
    lines: [
      L(
        'narrator',
        'Взятая тень рвётся назад, к трону. На пути — всё, что Королева держала во тьме сто лет.',
        'The taken shadow strains back toward the throne. On its way — everything the Queen kept in darkness for a hundred years.',
      ),
    ],
  },
  {
    id: 'b4e-end',
    chapter: 4,
    trigger: 'outro',
    stage: 'b4e-3',
    scene: 'dusk',
    title: { ru: 'Сила тени', en: 'The Power of Shadow' },
    lines: [
      L(
        'aurel',
        'Ты держишь тень мира в кулаке. Надеюсь, ты помнишь, зачем она тебе.',
        'You hold the world’s shadow in your fist. I hope you remember why you need it.',
      ),
    ],
  },

  // ═════════════ Глава 5. Небесная цитадель ═════════════
  {
    id: 'c5-intro',
    chapter: 5,
    trigger: 'intro',
    stage: '5-1',
    scene: 'sky',
    title: { ru: 'Песня собранного Солнца', en: 'The Song of the Gathered Sun' },
    lines: [
      L(
        'narrator',
        'Цитадель Короля Бурь парит над облаками. По облачным мостам ходят часовые, в каждом шпиле гудят молнии.',
        'The Storm King’s citadel floats above the clouds. Sentinels walk the cloud bridges; lightning hums in every spire.',
      ),
      L(
        'selesta',
        'Я слышу Солнце. Оно поёт, как колокол, у которого почти не осталось трещин.',
        'I hear the Sun. It sings like a bell with almost no cracks left.',
      ),
      LIf(
        'c4.share',
        'nyxara',
        'Варкан был моим лучшим учеником. Он поклялся вернуть свет любой ценой. Я сама научила его клятвам.',
        'Varkan was my best student. He swore to bring back the light at any cost. I taught him oaths myself.',
      ),
      L(
        'solarion',
        'Когда-то я носил последний луч в короне. Пусть Король Бурь посмотрит мне в глаза.',
        'Once I wore the last ray in my crown. Let the Storm King look me in the eye.',
      ),
    ],
  },
  {
    id: 'c5-mid',
    chapter: 5,
    trigger: 'mid',
    stage: '5-5',
    scene: 'sky',
    title: { ru: 'Узники облаков', en: 'Prisoners of the Clouds' },
    lines: [
      L(
        'narrator',
        'В клетках из молний висят пленники — смотрители костров, которые отказались отдать свои осколки.',
        'In cages of lightning hang prisoners — fire-keepers who refused to give up their shards.',
      ),
      L(
        'valeria',
        'Если разбить клетки, тревога поднимет всю цитадель. Если идти тихо — дойдём до Короля, но они останутся.',
        'If we break the cages, the alarm will rouse the whole citadel. If we go quietly — we’ll reach the King, but they’ll stay.',
      ),
    ],
    choice: {
      prompt: { ru: 'Пленники', en: 'The prisoners' },
      options: [
        {
          id: 'free',
          ru: 'Разбить клетки, даже ценой тревоги',
          en: 'Break the cages, even at the cost of alarm',
          path: 1,
          flag: 'c5.free',
          reward: { materials: { soulEssence: 60 } },
          reply: [
            L(
              'narrator',
              'Тревога воет над облаками. Освобождённые смотрители отдают Хранителю всё, что сберегли в плену.',
              'The alarm howls over the clouds. The freed keepers give the Warden everything they saved in captivity.',
            ),
          ],
        },
        {
          id: 'quiet',
          ru: 'Идти тихо — к Королю',
          en: 'Go quietly — to the King',
          path: -1,
          flag: 'c5.quiet',
          reward: { gold: 15000 },
          reply: [
            L('valeria', 'Мы вернёмся за ними. Обязательно вернёмся.', 'We’ll come back for them. We will.'),
          ],
        },
      ],
    },
  },
  {
    id: 'c5-boss',
    chapter: 5,
    trigger: 'boss',
    stage: '5-10',
    scene: 'sky',
    title: { ru: 'Король Бурь', en: 'The Storm King' },
    lines: [
      L(
        'storm_king',
        'Сто лет мы живём в темноте из страха перед тем, чего никто не видел!',
        'For a hundred years we’ve lived in darkness out of fear of something no one has seen!',
      ),
      L('selesta', 'Я видела. Я ослепла, потому что видела.', 'I saw it. I went blind because I saw.'),
      L(
        'storm_king',
        'Тогда пусть приходит! Лучше умереть при свете, чем гнить во тьме!',
        'Then let it come! Better to die in the light than rot in the dark!',
      ),
      LIf(
        'c5.free',
        'storm_king',
        'Ты освободил моих пленников. Они бы отдали осколки… ради всех.',
        'You freed my prisoners. They would have given their shards… for everyone.',
      ),
    ],
  },
  {
    id: 'c5-outro',
    chapter: 5,
    trigger: 'outro',
    stage: '5-10',
    scene: 'sky',
    title: { ru: 'Две луны', en: 'Two Moons' },
    lines: [
      L(
        'narrator',
        'Король Бурь падает, и корона из семи осколков катится по мраморному полу. На мгновение она вспыхивает, как полдень.',
        'The Storm King falls, and the crown of seven shards rolls across the marble floor. For an instant it flares like noon.',
      ),
      L('star_devourer', '…ВИЖУ…', '…I SEE…'),
      L(
        'narrator',
        'В ту ночь над Каэлмором впервые взошли две луны. Одна из них моргнула.',
        'That night two moons rose over Kaelmor for the first time. One of them blinked.',
      ),
      L(
        'storm_king',
        'Я хотел света. Простите. Моя жизнь — ваша. Или моя корона. Выбирай, Хранитель.',
        'I wanted light. Forgive me. My life is yours. Or my crown. Choose, Warden.',
      ),
    ],
    choice: {
      prompt: { ru: 'Король Бурь у твоих ног', en: 'The Storm King at your feet' },
      options: [
        {
          id: 'spare',
          ru: 'Пощадить Варкана: пусть искупит',
          en: 'Spare Varkan: let him atone',
          path: 1,
          flag: 'c5.spare',
          branch: 'b5d',
          reply: [
            L(
              'storm_king',
              'Тогда мои молнии будут бить за тебя. Но сначала — мои же часовые. Они не простят предательства.',
              'Then my lightning will strike for you. But first — my own sentinels. They won’t forgive betrayal.',
            ),
          ],
        },
        {
          id: 'crown',
          ru: 'Забрать корону из семи осколков',
          en: 'Take the crown of seven shards',
          path: -1,
          flag: 'c5.crown',
          branch: 'b5e',
          reply: [
            L(
              'narrator',
              'Корона холодна, как лёд. Король Бурь исчезает в облаках, а сокровищница цитадели открывается перед новым владельцем.',
              'The crown is cold as ice. The Storm King vanishes into the clouds, and the citadel’s vault opens before its new owner.',
            ),
            L(
              'selesta',
              'Ни за что не надевай её. Слышишь? Ни за что.',
              'Never put it on. Do you hear me? Never.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'b5d-intro',
    chapter: 5,
    trigger: 'intro',
    stage: 'b5d-1',
    scene: 'sky',
    title: { ru: 'Часовые облаков', en: 'Sentinels of the Clouds' },
    lines: [
      L(
        'storm_king',
        'Они клялись мне. Теперь клятва велит им убить меня. Прорвёмся.',
        'They swore to me. Now the oath tells them to kill me. We’ll break through.',
      ),
    ],
  },
  {
    id: 'b5d-end',
    chapter: 5,
    trigger: 'outro',
    stage: 'b5d-3',
    scene: 'sky',
    title: { ru: 'Король без короны', en: 'A King Without a Crown' },
    lines: [
      L(
        'varkan',
        'Корона мне больше не нужна. Нужна молния — и тот, ради кого её метать. Веди, Хранитель.',
        'I don’t need the crown anymore. I need lightning — and someone to throw it for. Lead on, Warden.',
      ),
    ],
  },
  {
    id: 'b5e-intro',
    chapter: 5,
    trigger: 'intro',
    stage: 'b5e-1',
    scene: 'sky',
    title: { ru: 'Сокровищница бурь', en: 'The Storm Vault' },
    lines: [
      L(
        'narrator',
        'Сокровищница цитадели заряжена молниями. Её стражи не знают, что у короны новый хозяин.',
        'The citadel vault crackles with lightning. Its guardians don’t know the crown has a new master.',
      ),
    ],
  },
  {
    id: 'b5e-end',
    chapter: 5,
    trigger: 'outro',
    stage: 'b5e-3',
    scene: 'sky',
    title: { ru: 'Корона в мешке', en: 'A Crown in a Sack' },
    lines: [
      L(
        'rikht',
        'Самая опасная вещь в мире у нас в мешке. Я теперь не усну.',
        'The most dangerous thing in the world is in our sack. I’ll never sleep again.',
      ),
    ],
  },

  // ═════════════ Глава 6. Звёздный разлом ═════════════
  {
    id: 'c6-intro',
    chapter: 6,
    trigger: 'intro',
    stage: '6-1',
    scene: 'rift',
    title: { ru: 'Внутри трещины', en: 'Inside the Crack' },
    lines: [
      L(
        'narrator',
        'За троном Короля Бурь небо разорвано, как старая ткань. Внутри — пустота, мёртвые звёзды и шипастые тени.',
        'Behind the Storm King’s throne the sky is torn like old cloth. Inside — void, dead stars and spiked shadows.',
      ),
      L(
        'selesta',
        'Здесь всё отражает удар. Твари Разлома сотканы из чужой боли — будь осторожен.',
        'Everything here reflects a blow. The Rift’s creatures are woven from others’ pain — be careful.',
      ),
      LIf(
        'c5.spare',
        'varkan',
        'Я открыл эту трещину. Мне её и закрывать.',
        'I opened this crack. It’s mine to close.',
      ),
      LIf(
        'c5.crown',
        'kharras',
        'Корона в мешке гудит. Ей здесь нравится. Мне — нет.',
        'The crown in the sack hums. It likes it here. I don’t.',
      ),
    ],
  },
  {
    id: 'c6-mid',
    chapter: 6,
    trigger: 'mid',
    stage: '6-5',
    scene: 'rift',
    title: { ru: 'Звезда, которая умирает', en: 'A Dying Star' },
    lines: [
      L(
        'narrator',
        'В пустоте горит последняя живая звезда Разлома. Её свет режет тварей, как нож, — но гаснет.',
        'In the void burns the Rift’s last living star. Its light cuts the creatures like a knife — but it is fading.',
      ),
      L(
        'selesta',
        'Её можно отпустить — она вспыхнет и выжжет тварей впереди. Или забрать в осколок. Она будет жить в нём… как пленница.',
        'We can let it go — it will flare and burn the creatures ahead. Or take it into a shard. It will live inside… as a prisoner.',
      ),
    ],
    choice: {
      prompt: { ru: 'Последняя звезда', en: 'The last star' },
      options: [
        {
          id: 'release',
          ru: 'Отпустить звезду',
          en: 'Let the star go',
          path: 1,
          flag: 'c6.release',
          reward: { materials: { starDust: 40 } },
          reply: [
            L(
              'narrator',
              'Звезда вспыхивает и осыпает путь звёздной пылью. Твари впереди — пепел.',
              'The star flares and showers the path with stardust. The creatures ahead are ash.',
            ),
          ],
        },
        {
          id: 'bind',
          ru: 'Заключить звезду в осколок',
          en: 'Bind the star into a shard',
          path: -1,
          flag: 'c6.bind',
          reward: { materials: { awakenSigil: 1 } },
          reply: [
            L(
              'narrator',
              'Осколок тяжелеет и тихо звенит. Печать пробуждения проступает на его гранях.',
              'The shard grows heavy and rings softly. An awakening sigil appears on its facets.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'c6-boss',
    chapter: 6,
    trigger: 'boss',
    stage: '6-10',
    scene: 'rift',
    title: { ru: 'Глашатай Пожирателя', en: 'The Devourer’s Herald' },
    lines: [
      L(
        'void_herald',
        'Маленький огонёк. Ты пришёл закрыть дверь, которую сам же открыл. Господин благодарит тебя за маяк.',
        'Little flame. You came to close the door you opened yourself. The Master thanks you for the beacon.',
      ),
      L(
        'selesta',
        'Мы не впустим его. Мы сто лет учились прятаться. Научимся и закрывать двери.',
        'We won’t let him in. We spent a hundred years learning to hide. We’ll learn to close doors too.',
      ),
      L(
        'void_herald',
        'Каждый твой удар — мой удар. Бей, Хранитель. Бей сильнее.',
        'Every blow of yours is mine. Strike, Warden. Strike harder.',
      ),
    ],
  },
  {
    id: 'c6-outro',
    chapter: 6,
    trigger: 'outro',
    stage: '6-10',
    scene: 'rift',
    title: { ru: 'Свет, который прячут вместе', en: 'A Light Hidden Together' },
    lines: [
      L(
        'narrator',
        'Глашатай рассыпается звёздной пылью, и края трещины медленно сходятся.',
        'The Herald crumbles into stardust, and the edges of the crack slowly close.',
      ),
      L(
        'selesta',
        'Трещина закроется не до конца. Пожиратель знает, где мы. Но теперь можно решить, что он увидит.',
        'The crack won’t close completely. The Devourer knows where we are. But now we can decide what he will see.',
      ),
      LIf(
        'c5.crown',
        'kharras',
        'Корона. Мы можем повесить её в Разломе, как ложный маяк. Пусть Пожиратель летит не к нам, а в ловушку.',
        'The crown. We can hang it in the Rift like a false beacon. Let the Devourer fly not to us, but into a trap.',
      ),
      LIf(
        'c4.share',
        'nyxara',
        'Или спрятать свет вместе — все костры Каэлмора, как один. Тогда он будет искать нас вслепую.',
        'Or hide the light together — all of Kaelmor’s fires as one. Then he will search for us blind.',
      ),
      LNot(
        'c4.share',
        'selesta',
        'Или спрятать свет вместе — все костры Каэлмора, как один. Тогда он будет искать нас вслепую.',
        'Or hide the light together — all of Kaelmor’s fires as one. Then he will search for us blind.',
      ),
    ],
    choice: {
      prompt: { ru: 'Что увидит Пожиратель?', en: 'What will the Devourer see?' },
      options: [
        {
          id: 'hide',
          ru: 'Спрятать свет всем миром',
          en: 'Hide the light with the whole world',
          path: 1,
          flag: 'c6.hide',
          branch: 'b6d',
          reply: [
            L(
              'selesta',
              'Каждый костёр — немного тише. Вместе — темнота, в которой мы видим друг друга.',
              'Every fire a little quieter. Together — a darkness in which we can see each other.',
            ),
          ],
        },
        {
          id: 'lure',
          ru: 'Зажечь в Разломе ложный маяк-ловушку',
          en: 'Light a false beacon-trap in the Rift',
          path: -1,
          flag: 'c6.lure',
          branch: 'b6e',
          reply: [
            L(
              'kharras',
              'Ловушка для бога. Мне нравится. Только бы не попасться самим.',
              'A trap for a god. I like it. As long as we don’t get caught in it ourselves.',
            ),
          ],
        },
      ],
    },
  },
  {
    id: 'b6d-intro',
    chapter: 6,
    trigger: 'intro',
    stage: 'b6d-1',
    scene: 'rift',
    title: { ru: 'Тропа Хранителей', en: 'The Wardens’ Path' },
    lines: [
      L(
        'narrator',
        'Чтобы приглушить костры, нужно пройти к сердцу Разлома — туда, где сходятся все лучи.',
        'To dim the fires, one must reach the heart of the Rift — where all the rays converge.',
      ),
    ],
  },
  {
    id: 'b6d-end',
    chapter: 6,
    trigger: 'outro',
    stage: 'b6d-3',
    scene: 'rift',
    title: { ru: 'Тихий свет', en: 'Quiet Light' },
    lines: [
      L(
        'narrator',
        'По всему Каэлмору костры горят ровно и тихо. С неба их не видно — но люди видят друг друга.',
        'All across Kaelmor the fires burn steady and quiet. They can’t be seen from the sky — but people can see each other.',
      ),
      L(
        'narrator',
        'Конец первой книги «Осколков зари». Пожиратель будет возвращаться каждую неделю — его встретят вместе.',
        'The end of the first book of “Dawn Shards”. The Devourer will return every week — and will be met together.',
      ),
    ],
  },
  {
    id: 'b6e-intro',
    chapter: 6,
    trigger: 'intro',
    stage: 'b6e-1',
    scene: 'rift',
    title: { ru: 'Ложный маяк', en: 'The False Beacon' },
    lines: [
      L(
        'narrator',
        'Корону надо поднять на вершину Разлома. Твари пустоты уже чувствуют её свет — и сходятся отовсюду.',
        'The crown must be raised to the top of the Rift. Void creatures already sense its light — and converge from everywhere.',
      ),
    ],
  },
  {
    id: 'b6e-end',
    chapter: 6,
    trigger: 'outro',
    stage: 'b6e-3',
    scene: 'rift',
    title: { ru: 'Маяк в пустоте', en: 'A Beacon in the Void' },
    lines: [
      L(
        'narrator',
        'В Разломе сияет ложное Солнце. Пожиратель повернул к нему — и Каэлмор получил время.',
        'A false Sun shines in the Rift. The Devourer turned toward it — and Kaelmor gained time.',
      ),
      L(
        'narrator',
        'Конец первой книги «Осколков зари». Ловушка не удержит бога вечно — но каждую неделю он будет биться о неё.',
        'The end of the first book of “Dawn Shards”. The trap won’t hold a god forever — but every week he will crash against it.',
      ),
    ],
  },
];
