import { useEffect, useMemo, useRef, useState } from 'react';
import {
  STORY,
  branchDef,
  enemyDef,
  heroDef,
  sceneLines,
  type StoryLine,
  type StorySpeaker,
} from '@/content';
import { useI18n, useT } from '@/i18n';
import { useGame } from '@/state/store';
import { chooseStory, markStorySeen } from '@/state/story';
import { RewardChips } from './RewardChips';
import { platform } from '@/state/services';
import { unitArtUrl } from '@/assets/art';
import './story.css';

/** Кто говорит: имя, портрет и сторона (союзники слева, противники справа). */
function speaker(who: StorySpeaker, locale: string): { name: string; art?: string; side: 'l' | 'r' | 'n' } {
  const en = locale === 'en';
  switch (who) {
    case 'narrator':
      return { name: '', side: 'n' };
    case 'warden':
      return { name: en ? 'Warden' : 'Хранитель', art: 'knight', side: 'l' };
    case 'colossus':
      return { name: enemyDef('colossus').name, art: 'mglaboss', side: 'r' };
    case 'void_herald': {
      try {
        const d = enemyDef('void_herald');
        return { name: d.name, art: d.art, side: 'r' };
      } catch {
        return { name: en ? 'Herald' : 'Глашатай', art: 'star_devourer', side: 'r' };
      }
    }
    case 'abbess':
    case 'emberlord':
    case 'eclipse_queen':
    case 'storm_king':
    case 'star_devourer':
    case 'sun_eater':
    case 'devourer_avatar':
    case 'morana':
    case 'orvin':
    case 'rot_mother':
    case 'grand_engine':
    case 'irel':
    case 'kraken':
    case 'ignar':
    case 'nightmare_king':
    case 'void_prince':
    case 'devourer': {
      const d = enemyDef(who);
      return { name: d.name, art: d.art, side: 'r' };
    }
    default: {
      const d = heroDef(who);
      return { name: d.name, art: d.art, side: 'l' };
    }
  }
}

const BG: Record<string, string> = {
  mist: 'radial-gradient(120% 70% at 50% 30%, #3a2a5c, #120c1c 70%)',
  cathedral: 'radial-gradient(120% 70% at 50% 20%, #1f5a6a, #08161c 70%)',
  forge: 'radial-gradient(120% 70% at 50% 80%, #8a2a14, #1c0a08 70%)',
  dusk: 'radial-gradient(60% 40% at 50% 25%, #ffd36b33, transparent 60%), radial-gradient(120% 70% at 50% 30%, #3a2458, #0c0818 70%)',
  sky: 'radial-gradient(120% 70% at 50% 20%, #6a9ad0, #1a2a4a 75%)',
  rift: 'radial-gradient(120% 70% at 50% 40%, #2a1a5a, #05030c 70%)',
  glass: 'radial-gradient(120% 70% at 50% 20%, #c8904a, #2a1408 75%)',
  roots:
    'radial-gradient(80% 50% at 50% 75%, #9be07a55, transparent 70%), radial-gradient(120% 70% at 50% 40%, #1a3a1a, #050a05 75%)',
  frost: 'radial-gradient(120% 70% at 50% 20%, #8ab0d8, #141e30 75%)',
  ruins:
    'radial-gradient(60% 40% at 50% 30%, #f0d89033, transparent 70%), radial-gradient(120% 70% at 50% 30%, #3e3452, #120e18 75%)',
  swamp:
    'radial-gradient(80% 50% at 50% 70%, #c8f07033, transparent 70%), radial-gradient(120% 70% at 50% 40%, #24321e, #070a05 75%)',
  clock: 'radial-gradient(120% 70% at 50% 30%, #6a5238, #140e08 75%)',
  moon: 'radial-gradient(50% 35% at 50% 22%, #e8eeff66, transparent 70%), radial-gradient(120% 70% at 50% 30%, #202a56, #06081a 75%)',
  sea: 'radial-gradient(120% 70% at 50% 30%, #2a4662, #060e18 75%)',
  dragon:
    'radial-gradient(80% 50% at 50% 60%, #ff8a3a44, transparent 70%), radial-gradient(120% 70% at 50% 30%, #4a2218, #120604 75%)',
  dream: 'radial-gradient(120% 70% at 50% 30%, #4a2e66, #10081c 75%)',
  court:
    'radial-gradient(60% 40% at 50% 60%, #ff5d7a22, transparent 70%), radial-gradient(120% 70% at 50% 30%, #180f28, #030206 75%)',
  heart:
    'radial-gradient(80% 50% at 50% 70%, #ffd36b55, transparent 70%), radial-gradient(120% 70% at 50% 40%, #3a1440, #08020c 75%)',
};

export function StoryOverlay() {
  const t = useT();
  const locale = useI18n((s) => s.locale);
  const req = useGame((s) => s.story);
  const playStory = useGame((s) => s.playStory);
  const scene = useMemo(() => STORY.find((s) => s.id === req?.id), [req?.id]);
  const save = useGame((s) => s.save);
  const flags = save?.story.flags;
  const pick = scene && save ? save.story.picks[scene.id] : undefined;
  // Реплики с учётом прошлых выборов; после выбора — ответ на него.
  const base = useMemo(() => (scene ? sceneLines(scene, flags ?? []) : []), [scene, flags]);
  const [extra, setExtra] = useState<StoryLine[]>([]);
  const lines = useMemo(() => [...base, ...extra], [base, extra]);
  const [i, setI] = useState(-1); // -1 — заставка с названием
  const [shown, setShown] = useState(0);
  const [choosing, setChoosing] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const line = scene && i >= 0 && !choosing ? lines[i] : undefined;
  const text = line ? (locale === 'en' ? line.en : line.ru) : '';

  // Заставка → первая реплика.
  useEffect(() => {
    if (!scene) return;
    const id = setTimeout(() => {
      setI(0);
      setShown(0);
    }, 1600);
    return () => clearTimeout(id);
  }, [scene]);

  // Печать текста по буквам.
  useEffect(() => {
    if (!line) return;
    timer.current = setInterval(() => {
      setShown((n) => {
        if (n >= text.length) {
          if (timer.current) clearInterval(timer.current);
          return n;
        }
        return n + 2;
      });
    }, 22);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [line, text]);

  if (!req || !scene) return null;

  const close = () => {
    if (!req.replay || pick) markStorySeen(scene.id);
    playStory(null);
    setI(-1);
    setShown(0);
    setExtra([]);
    setChoosing(false);
    req.then?.();
  };
  // Выбор в конце сцены: в повторе из «Летописи» показываем сделанный выбор, вновь выбирать нельзя.
  const needChoice = !!scene.choice && extra.length === 0;
  const reachEnd = () => {
    if (needChoice) {
      const done = scene.choice!.options.find((o) => o.id === pick);
      if (done) {
        setExtra([{ who: 'narrator', ru: `— ${done.ru}`, en: `— ${done.en}` }, ...done.reply]);
        setI(i + 1);
        setShown(0);
        return;
      }
      // В повторе из «Летописи» выбрать можно, только если выбор ещё не сделан (сцену когда-то пропустили).
      setChoosing(true);
      return;
    }
    close();
  };
  const onPick = (id: string) => {
    const o = scene.choice!.options.find((x) => x.id === id)!;
    const reward = chooseStory(scene.id, id);
    platform().audio.play('reward');
    platform().haptics.notify('success');
    setChoosing(false);
    setExtra(o.reply.length ? o.reply : [{ who: 'narrator', ru: o.ru, en: o.en }]);
    setI(lines.length);
    setShown(0);
    if (reward) useGame.getState().showToast(t('story.gotReward'));
  };
  const tap = () => {
    if (i < 0) {
      setI(0);
      setShown(0);
      return;
    }
    if (shown < text.length) {
      setShown(text.length);
      return;
    }
    platform().audio.play('tap');
    if (i + 1 >= lines.length) return reachEnd();
    setI(i + 1);
    setShown(0);
  };

  // Кто на сцене слева и справа: последние говорившие с каждой стороны.
  const upto = lines.slice(0, Math.max(0, Math.min(i, lines.length - 1)) + 1);
  const left = [...upto].reverse().find((l) => speaker(l.who, locale).side === 'l');
  const right = [...upto].reverse().find((l) => speaker(l.who, locale).side === 'r');
  const cur = line ? speaker(line.who, locale) : null;

  return (
    <div className="story" style={{ background: BG[scene.scene] ?? BG.mist }} onClick={tap}>
      <div className="story__vignette" />
      <button
        type="button"
        className="story__skip"
        onClick={(e) => {
          e.stopPropagation();
          // Пропуск не пропускает выбор: сразу к нему.
          if (scene.choice && !pick && extra.length === 0) {
            setI(Math.max(0, lines.length - 1));
            setShown(Number.MAX_SAFE_INTEGER);
            setChoosing(true);
            return;
          }
          close();
        }}
      >
        {t('story.skip')} ›
      </button>

      {i < 0 ? (
        <div className="story__title">
          <small>{t('story.chapter', { n: scene.chapter })}</small>
          <h2>{locale === 'en' ? scene.title.en : scene.title.ru}</h2>
        </div>
      ) : (
        <>
          <div className="story__stage">
            {left && (
              <img
                key={`l-${left.who}`}
                className={`story__por story__por--l${line?.who === left.who ? ' is-on' : ''}`}
                src={unitArtUrl(speaker(left.who, locale).art!)}
                alt=""
              />
            )}
            {right && (
              <img
                key={`r-${right.who}`}
                className={`story__por story__por--r${line?.who === right.who ? ' is-on' : ''}`}
                src={unitArtUrl(speaker(right.who, locale).art!)}
                alt=""
              />
            )}
          </div>
          <div
            className={`story__box${cur?.side === 'n' ? ' is-narr' : ''}${cur?.side === 'r' ? ' is-foe' : ''}`}
          >
            {cur && cur.side !== 'n' && <b className="story__name">{cur.name}</b>}
            <p>
              {text.slice(0, shown)}
              <span className="story__rest">{text.slice(shown)}</span>
            </p>
            <div className="story__foot">
              <span>
                {Math.min(i + 1, lines.length)}/{lines.length}
              </span>
              {shown >= text.length && <i className="story__next">▼</i>}
            </div>
          </div>
        </>
      )}
      {choosing && scene.choice && (
        <div className="story__choice" onClick={(e) => e.stopPropagation()}>
          <b>{locale === 'en' ? scene.choice.prompt.en : scene.choice.prompt.ru}</b>
          {scene.choice.options.map((o) => {
            const b = o.branch ? branchDef(o.branch) : undefined;
            return (
              <button
                key={o.id}
                type="button"
                className={`story__opt ${o.path > 0 ? 'is-dawn' : 'is-ember'}`}
                onClick={() => onPick(o.id)}
              >
                <span className="story__path">{o.path > 0 ? t('story.dawn') : t('story.ember')}</span>
                <span>{locale === 'en' ? o.en : o.ru}</span>
                {b && (
                  <small>
                    {t('story.opensBranch', { name: locale === 'en' ? b.name.en : b.name.ru })}
                    {b.hero ? ` · ${t('story.heroJoins', { name: heroDef(b.hero).name })}` : ''}
                  </small>
                )}
                {o.reward && <RewardChips r={o.reward} />}
              </button>
            );
          })}
          <small className="story__warn">{t('story.final')}</small>
        </div>
      )}
    </div>
  );
}
