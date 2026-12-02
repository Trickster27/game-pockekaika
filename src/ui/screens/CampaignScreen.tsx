import { createPortal } from 'react-dom';
import { chronicle, missedChoice } from '@/state/story';
import { useEffect, useMemo, useState } from 'react';
import {
  CHAPTERS,
  PATH_THRESHOLD,
  branchDef,
  chapterBranches,
  enemyDef,
  heroDef,
  type StageDef,
} from '@/content';
import {
  chapterStars,
  currentStage,
  isBranchOpen,
  isStageUnlocked,
  pathBonus,
  stagePower,
  teamPower,
} from '@/game';
import { RewardChips } from '../components/RewardChips';
import { formatCompact, formatNumber, useI18n, useT } from '@/i18n';
import { useGame } from '@/state/store';
import { canSweepStage, startCampaignStage, sweepCampaignStage } from '@/state/actions';
import { SweepButtons } from '../components/SummaryModal';
import { platform } from '@/state/services';
import { unitStillUrl } from '@/assets/art';
import { IconEnergy, IconGold, IconShard } from '../components/icons';
import { RewardIcon } from '../components/RewardIcon';
import './screens.css';
import './campaign.css';
import { SheetBg } from '../components/SheetBg';
import { MechCard } from '../components/MechCard';
import { HelperButton } from '../components/HelperButton';
import { CHAPTER_MECH } from '@/content/mechanics';

const CHAPTER_COLOR = [
  '#a37cff',
  '#4fd6e0',
  '#ff7a2a',
  '#c79cff',
  '#7fb8ff',
  '#e0a0ff',
  '#ffd36b',
  '#5fb070',
  // Книги III–IV
  '#9fd8ff',
  '#f0d890',
  '#9be07a',
  '#f0b860',
  '#c8d0ff',
  '#4fd6e0',
  '#ff8a4a',
  '#ffa8e8',
  '#c88aff',
  '#ffd36b',
];

/** Книги кампании: вкладки глав показываются по книге, чтобы 18 глав не занимали полэкрана. */
const BOOKS = [
  { n: 1, from: 1, to: 6 },
  { n: 2, from: 7, to: 8 },
  { n: 3, from: 9, to: 13 },
  { n: 4, from: 14, to: 18 },
] as const;
const bookOf = (chapter: number) => BOOKS.find((b) => chapter >= b.from && chapter <= b.to) ?? BOOKS[0];

const Star = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M12 2 L14.6 9 L22 9 L16 13.5 L18.3 21 L12 16.5 L5.7 21 L8 13.5 L2 9 L9.4 9 Z"
      fill={on ? '#f0c860' : '#2a2236'}
      stroke="#0a0710"
      strokeWidth="1.8"
    />
  </svg>
);

export default function CampaignScreen() {
  const t = useT();
  const save = useGame((s) => s.save)!;
  const cur = currentStage(save);
  const [chapter, setChapter] = useState(cur.chapter);
  const [selId, setSelId] = useState<string>(cur.id);
  // Панель этапа свёрнута в полоску; раскрывается нажатием на этап на карте.
  const [panelOpen, setPanelOpen] = useState(false);
  const pick = (id: string) => {
    setPanelOpen((o) => (id === selId ? !o : true));
    setSelId(id);
  };
  const [chron, setChron] = useState(false);
  const ch = CHAPTERS[chapter - 1]!;
  const book = bookOf(chapter);
  const color = CHAPTER_COLOR[chapter - 1]!;
  const branches = chapterBranches(chapter);
  const sel = [...ch.stages, ...branches.flatMap((b) => b.stages)].find((s) => s.id === selId) ?? null;
  const tp = teamPower(save);

  const locale = useI18n((s) => s.locale);
  // Пропущенный выбор после босса главы — показать снова (без него не откроется тропа главы).
  const playStory = useGame((s) => s.playStory);
  const storyOpen = useGame((s) => !!s.story);
  const picks = Object.keys(save.story.picks).length;
  useEffect(() => {
    if (storyOpen) return;
    const m = missedChoice();
    if (m) playStory({ id: m.id });
  }, [picks, storyOpen, playStory]);

  const pickChapter = (n: number) => {
    setChapter(n);
    const first = CHAPTERS[n - 1]!.stages;
    const target =
      first.find((s) => s.id === cur.id) ??
      [...first].reverse().find((s) => isStageUnlocked(save, s.id)) ??
      first[0]!;
    setSelId(target.id);
    setPanelOpen(false);
  };

  return (
    <>
      <div className="book-tabs" role="tablist">
        {BOOKS.map((bk) => {
          const open = isStageUnlocked(save, `${bk.from}-1`);
          return (
            <button
              key={bk.n}
              type="button"
              role="tab"
              aria-selected={book.n === bk.n}
              disabled={!open}
              onClick={() =>
                pickChapter(Math.min(bk.to, Math.max(bk.from, book.n === bk.n ? chapter : bk.from)))
              }
            >
              {t('campaign.book', { n: ['I', 'II', 'III', 'IV'][bk.n - 1]! })}
              {!open && ' 🔒'}
            </button>
          );
        })}
      </div>
      <div className="chap-tabs">
        {CHAPTERS.filter((c) => c.id >= book.from && c.id <= book.to).map((c) => {
          const i = c.id - 1;
          const unlocked = isStageUnlocked(save, c.stages[0]!.id);
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={chapter === c.id}
              disabled={!unlocked}
              style={{ ['--c' as string]: CHAPTER_COLOR[i] }}
              onClick={() => pickChapter(c.id)}
            >
              <b>{t('campaign.chapter', { n: c.id })}</b>
              {unlocked ? t('campaign.stars', { n: chapterStars(save, c.id), max: 30 }) : '🔒'}
            </button>
          );
        })}
      </div>
      <section className="chap-head" style={{ ['--c' as string]: color }}>
        <h2>{ch.name}</h2>
        <p>{ch.desc}</p>
        <button type="button" className="btn chap-chron" onClick={() => setChron(true)}>
          📜 {t('story.chronicle')}
        </button>
      </section>
      <MechCard id={CHAPTER_MECH[ch.id]} compact />
      <PathMeter />
      {chron && <Chronicle onClose={() => setChron(false)} />}
      <div className="path">
        {ch.stages.map((s) => (
          <StageNode
            key={s.id}
            stage={s}
            color={color}
            selected={s.id === selId}
            current={s.id === cur.id}
            onPick={() => pick(s.id)}
          />
        ))}
      </div>
      {branches.length > 0 && (
        <section className="branches">
          <h3>{t('story.branches')}</h3>
          {branches.map((b) => {
            const open = isBranchOpen(save, b);
            const chosenOther = !open && branches.some((x) => x !== b && save.story.flags.includes(x.flag));
            const done = (save.campaign.stars[`${b.id}-3`] ?? 0) > 0;
            return (
              <div
                key={b.id}
                className={`branch branch--${b.path}${open ? ' is-open' : ''}${chosenOther ? ' is-closed' : ''}`}
              >
                <div className="branch__head">
                  <b>{locale === 'en' ? b.name.en : b.name.ru}</b>
                  <span>{b.path === 'dawn' ? t('story.dawn') : t('story.ember')}</span>
                </div>
                {open ? (
                  <div className="path path--branch">
                    {b.stages.map((s) => (
                      <StageNode
                        key={s.id}
                        stage={s}
                        color={b.path === 'dawn' ? '#f0c860' : '#ff6a4a'}
                        selected={s.id === selId}
                        current={false}
                        onPick={() => pick(s.id)}
                      />
                    ))}
                  </div>
                ) : (
                  <small>{chosenOther ? t('story.branchLocked') : t('story.branchWait')}</small>
                )}
                <div className="branch__rw">
                  <small>{t('story.branchReward')}:</small>
                  {b.hero && <span className="branch__hero">{heroDef(b.hero).name}</span>}
                  <RewardChips r={b.reward} />
                  {done && <span className="branch__done">✓</span>}
                </div>
              </div>
            );
          })}
        </section>
      )}
      {sel && (
        <StagePanel
          key={sel.id}
          stage={sel}
          teamPow={tp}
          open={panelOpen}
          onToggle={() => setPanelOpen((o) => !o)}
        />
      )}
    </>
  );
}

/** Путь Хранителя: шкала от Пепла до Зари и действующий бонус. */
function PathMeter() {
  const t = useT();
  const save = useGame((s) => s.save)!;
  const p = save.story.path;
  const b = pathBonus(save);
  const pct = Math.max(0, Math.min(100, 50 + (p / (PATH_THRESHOLD * 3)) * 50));
  return (
    <section className="pathm">
      <div className="pathm__row">
        <span className="pathm__e">{t('story.ember')}</span>
        <div className="pathm__bar">
          <i style={{ left: `${pct}%` }} />
        </div>
        <span className="pathm__d">{t('story.dawn')}</span>
      </div>
      <small className={b.kind ? `pathm__on pathm__on--${b.kind}` : undefined}>
        {b.kind === 'dawn'
          ? t('story.pathDawn')
          : b.kind === 'ember'
            ? t('story.pathEmber')
            : t('story.pathNone', { n: PATH_THRESHOLD - Math.abs(p) })}
      </small>
    </section>
  );
}

function Chronicle({ onClose }: { onClose: () => void }) {
  const t = useT();
  const locale = useI18n((s) => s.locale);
  const playStory = useGame((s) => s.playStory);
  const list = chronicle();
  const chapters = [...new Set(list.map((x) => x.scene.chapter))];
  return createPortal(
    <SheetBg onClick={onClose}>
      <div className="sheet2" onClick={(e) => e.stopPropagation()}>
        <h3 style={{ margin: 0 }}>📜 {t('story.chronicle')}</h3>
        <p className="screen-sub" style={{ margin: 0 }}>
          {t('story.chronicleHint')}
        </p>
        <div className="chron">
          {chapters.map((c) => (
            <div key={c} className="chron">
              <div className="chron__ch">{t('story.chapter', { n: c })}</div>
              {list
                .filter((x) => x.scene.chapter === c)
                .map(({ scene, open }) => (
                  <button
                    key={scene.id}
                    type="button"
                    disabled={!open}
                    onClick={() => {
                      onClose();
                      playStory({ id: scene.id, replay: true });
                    }}
                  >
                    <b>
                      {open ? (locale === 'en' ? scene.title.en : scene.title.ru) : '🔒 ' + t('story.locked')}
                    </b>
                    <small>{t(`story.trigger.${scene.trigger}`)}</small>
                  </button>
                ))}
            </div>
          ))}
        </div>
      </div>
    </SheetBg>,
    document.querySelector('.app') ?? document.body,
  );
}

function StageNode(props: {
  stage: StageDef;
  color: string;
  selected: boolean;
  current: boolean;
  onPick: () => void;
}) {
  const save = useGame((s) => s.save)!;
  const { stage } = props;
  const unlocked = isStageUnlocked(save, stage.id);
  const stars = save.campaign.stars[stage.id] ?? 0;
  const cls = [
    'node',
    stage.boss && 'node--boss',
    !unlocked && 'node--locked',
    props.current && 'node--cur',
    props.selected && 'node--sel',
  ]
    .filter(Boolean)
    .join(' ');
  const bossArt = stage.boss ? stage.waves.at(-1)!.find((e) => e.boss)!.id : null;
  return (
    <div className="node-row">
      <button
        type="button"
        className={cls}
        style={{ ['--c' as string]: props.color }}
        aria-label={`${stage.id} ${stage.name}`}
        onClick={() => {
          platform().audio.play('tap');
          props.onPick();
        }}
      >
        {bossArt ? <img src={unitStillUrl(enemyDef(bossArt).art)} alt="" /> : stage.index}
        {!unlocked && (
          <svg className="node__lock" viewBox="0 0 24 24" aria-hidden="true">
            <rect
              x="5"
              y="10"
              width="14"
              height="11"
              rx="2"
              fill="#8a8094"
              stroke="#0a0710"
              strokeWidth="1.5"
            />
            <path d="M8 10 V7 a4 4 0 0 1 8 0 V10" fill="none" stroke="#8a8094" strokeWidth="2.4" />
          </svg>
        )}
        {unlocked && (
          <span className="node__stars">
            {[1, 2, 3].map((n) => (
              <Star key={n} on={stars >= n} />
            ))}
          </span>
        )}
      </button>
    </div>
  );
}

function StagePanel({
  stage,
  teamPow,
  open,
  onToggle,
}: {
  stage: StageDef;
  teamPow: number;
  open: boolean;
  onToggle: () => void;
}) {
  const t = useT();
  const save = useGame((s) => s.save)!;
  const go = useGame((s) => s.go);
  const showToast = useGame((s) => s.showToast);
  const unlocked = isStageUnlocked(save, stage.id);
  const need = stagePower(stage);
  const first = !save.campaign.stars[stage.id];
  const foes = useMemo(() => {
    const m = new Map<string, { id: string; level: number; boss: boolean }>();
    for (const w of stage.waves)
      for (const e of w) if (!m.has(e.id)) m.set(e.id, { id: e.id, level: e.level, boss: !!e.boss });
    return [...m.values()];
  }, [stage]);
  const fight = () => {
    if (!unlocked) return showToast(t('campaign.stageLocked'));
    platform().haptics.impact('medium');
    startCampaignStage(stage.id);
  };
  const head = (
    <button
      type="button"
      className="stage-panel__head"
      aria-expanded={open}
      aria-label={open ? t('campaign.collapse') : t('campaign.expand')}
      onClick={onToggle}
    >
      <span>
        <small>
          {stage.id} · {t('campaign.wave', { n: stage.waves.length })}
          {stage.boss ? ` · ${t('campaign.boss')}` : ''}
        </small>
        <h3>{stage.name}</h3>
      </span>
      <i
        className={teamPow >= need ? 'ok' : 'low'}
        title={t('campaign.needPower', { n: formatNumber(need) })}
      >
        ⚔ {formatCompact(need)}
      </i>
      <b className="stage-panel__chev">{open ? '▾' : '▴'}</b>
    </button>
  );
  if (!open)
    return (
      <section className="stage-panel stage-panel--mini">
        {head}
        <button type="button" className="btn btn--gold" disabled={!unlocked} onClick={fight}>
          <IconEnergy /> {stage.energy}
        </button>
      </section>
    );
  return (
    <section className="stage-panel">
      {head}
      <div className="foes">
        {foes.map((f) => {
          const d = enemyDef(f.id);
          return (
            <span className={`foe${f.boss ? ' foe--boss' : ''}`} key={f.id} title={d.name}>
              <img src={unitStillUrl(d.art)} alt={d.name} />
              {t('ui.lvl', { n: f.level })}
            </span>
          );
        })}
      </div>
      <div className="pw">
        {t('campaign.power')} <b className={teamPow >= need ? 'ok' : 'low'}>{formatNumber(teamPow)}</b> ·{' '}
        {t('campaign.needPower', { n: formatNumber(need) })}
      </div>
      <div className="rw-inline">
        <span>
          <IconGold />
          {formatNumber(stage.rewards.gold)}
        </span>
        <span>
          <RewardIcon icon="xp" />
          {formatNumber(stage.rewards.heroXp)}
        </span>
        {first && (
          <span title={t('campaign.firstClear')}>
            <IconShard />+{stage.firstClear.shards}
          </span>
        )}
      </div>
      {stage.branch && stage.boss && first && branchDef(stage.branch) && (
        <div className="pw">
          {t('story.branchReward')}:{' '}
          {branchDef(stage.branch)!.hero ? `${heroDef(branchDef(stage.branch)!.hero!).name} · ` : ''}
          <RewardChips r={branchDef(stage.branch)!.reward} />
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 8 }}>
        <button type="button" className="btn" onClick={() => go('team')}>
          {t('campaign.team')}
        </button>
        <button type="button" className="btn btn--gold" disabled={!unlocked} onClick={fight}>
          {t('campaign.fight')} · <IconEnergy /> {stage.energy}
        </button>
      </div>
      <HelperButton disabled={!unlocked} onStart={(hp) => startCampaignStage(stage.id, { helper: hp })} />
      {canSweepStage(stage.id) && (
        <SweepButtons
          hint={t('sweep.hint')}
          cost={stage.energy}
          onSweep={(n) => sweepCampaignStage(stage.id, n)}
        />
      )}
    </section>
  );
}
