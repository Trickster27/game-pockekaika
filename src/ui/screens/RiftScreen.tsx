import { useEffect, useRef, useState } from 'react';
import { heroDef } from '@/content';
import {
  CAMP_HEAL,
  CAMP_REVIVE,
  RIFT_LAYERS,
  RIFT_MAX_CIRCLE,
  RIFT_MILESTONES,
  RIFT_SHOP,
  echoDef,
  riftCircle,
  riftLaw,
  type RiftNode,
} from '@/content/rift';
import {
  abandonRift,
  pickEcho,
  riftCamp,
  riftEventChoose,
  riftNodes,
  riftReachable,
  riftRoll,
  riftShopBuy,
  riftShopLeave,
  scaleReward,
  startRiftRun,
  teamHeroes,
  type RiftRun,
} from '@/game';
import { useI18n, useT } from '@/i18n';
import { useGame } from '@/state/store';
import { goRiftNode } from '@/state/rift';
import { platform } from '@/state/services';
import { unitStillUrl } from '@/assets/art';
import type { SaveData } from '@/save/schema';
import { SheetBg } from '../components/SheetBg';
import { MechCard } from '../components/MechCard';
import { RewardChips } from '../components/RewardChips';
import { formatDuration, useNow } from '../hooks';
import './screens.css';
import './rift.css';

const ICON: Record<RiftNode['kind'], string> = {
  battle: '⚔',
  elite: '💀',
  event: '❓',
  camp: '🔥',
  shop: '🛒',
  treasure: '🎁',
  guardian: '👹',
  heart: '✴',
};
const WEEK = 7 * 86_400_000;

/** Глубины Разлома: недельная вылазка с развилками, отголосками и законом недели. */
export default function RiftScreen() {
  const t = useT();
  const save = useGame((s) => s.save)!;
  const updateSave = useGame((s) => s.updateSave);
  const showToast = useGame((s) => s.showToast);
  const now = useNow(30_000);
  const st = riftRoll(save, now);
  const run = st.run;
  const law = riftLaw(st.week);
  // Выбранный круг: по умолчанию — самый высокий открытый; во время вылазки — её круг.
  const [pickCircle, setPickCircle] = useState(st.circle ?? 1);
  const circle = run ? (run.circle ?? 1) : Math.min(pickCircle, st.circle ?? 1);
  const cc = riftCircle(circle);
  const resetIn = (Math.floor((Math.floor(now / 86_400_000) + 3) / 7) + 1) * WEEK - 3 * 86_400_000 - now;

  const act = (fn: (s: SaveData) => unknown) => {
    let r: unknown;
    updateSave((s) => {
      r = fn(s);
    });
    return r;
  };

  return (
    <div className="rift">
      <h2 className="screen-title">{t('rift.title')}</h2>
      <p className="screen-sub">{t('rift.hint')}</p>
      <div className="rift__week">
        <span>{t('rift.resetIn', { time: formatDuration(resetIn) })}</span>
        <span>{t('rift.best', { n: st.best, max: RIFT_LAYERS })}</span>
      </div>
      <MechCard id={law} compact />
      <div className="rift__miles">
        {RIFT_MILESTONES.map((m, i) => {
          // Награда за глубину на выбранном круге; если на этой неделе уже взята на круге ниже — доплата разницы.
          const paid = st.paid?.[i] ?? 0;
          const done = paid >= circle;
          const k = cc.mult - (paid ? riftCircle(paid).mult : 0);
          return (
            <div key={m.depth} className={`rift__mile${done ? ' is-done' : ''}`}>
              <b>
                {done ? '✓ ' : ''}
                {t('rift.depth', { n: m.depth })}
              </b>
              <RewardChips r={done ? scaleReward(m.reward, cc.mult) : scaleReward(m.reward, k)} />
            </div>
          );
        })}
      </div>

      {!run ? (
        <Start
          circle={circle}
          maxCircle={st.circle ?? 1}
          cleared={st.cleared ?? 0}
          onCircle={setPickCircle}
          onStart={() => {
            const r = act((s) => startRiftRun(s, Date.now(), circle));
            if (r !== true) showToast(t(`rift.err.${r as string}`));
            else platform().haptics.impact('medium');
          }}
        />
      ) : (
        <>
          <RunBar run={run} save={save} />
          <RiftMap run={run} now={now} />
          <button
            type="button"
            className="btn rift__abandon"
            onClick={() => {
              if (run.over || window.confirm(t('rift.abandonAsk'))) act((s) => abandonRift(s, Date.now()));
            }}
          >
            {run.over ? t('rift.close') : t('rift.abandon')}
          </button>
          <Pending run={run} />
        </>
      )}
    </div>
  );
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

function Start({
  onStart,
  circle,
  maxCircle,
  cleared,
  onCircle,
}: {
  onStart: () => void;
  circle: number;
  maxCircle: number;
  cleared: number;
  onCircle: (n: number) => void;
}) {
  const t = useT();
  const save = useGame((s) => s.save)!;
  const team = teamHeroes(save);
  const cc = riftCircle(circle);
  return (
    <section className="card rift__start">
      <b>{t('rift.circleTitle')}</b>
      <p>{t('rift.circleHint')}</p>
      <div className="rift__circles" role="tablist">
        {Array.from({ length: RIFT_MAX_CIRCLE }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            role="tab"
            aria-selected={n === circle}
            disabled={n > maxCircle}
            className={n <= cleared ? 'is-cleared' : ''}
            onClick={() => onCircle(n)}
          >
            {ROMAN[n - 1]}
            {n > maxCircle ? <small>🔒</small> : n <= cleared ? <small>✓</small> : null}
          </button>
        ))}
      </div>
      <p className="rift__circle-info">
        {t('rift.circleInfo', {
          n: ROMAN[circle - 1]!,
          lv: cc.base,
          k: `×${cc.mult.toLocaleString(undefined, { maximumFractionDigits: 1 })}`,
        })}
      </p>
      {circle > cleared && (
        <div className="rift__first">
          <small>{t('rift.firstClear')}</small>
          <RewardChips r={cc.first} />
        </div>
      )}
      <b>{t('rift.startTitle')}</b>
      <p>{t('rift.startText')}</p>
      <div className="rift__team">
        {team.map((h) => (
          <img key={h.uid} src={unitStillUrl(heroDef(h.heroId).art)} alt="" />
        ))}
      </div>
      <button type="button" className="btn btn--gold" disabled={!team.length} onClick={onStart}>
        {t('rift.start')}
      </button>
    </section>
  );
}

function RunBar({ run, save }: { run: RiftRun; save: SaveData }) {
  const t = useT();
  const locale = useI18n((s) => s.locale);
  const showToast = useGame((s) => s.showToast);
  return (
    <section className="card rift__bar">
      <div className="rift__heroes">
        {run.team.map((uid) => {
          const h = save.heroes.find((x) => x.uid === uid);
          if (!h) return null;
          const hp = run.hp[uid] ?? 0;
          return (
            <span key={uid} className={`rift__hero${hp <= 0 ? ' is-dead' : ''}`}>
              <img src={unitStillUrl(heroDef(h.heroId).art)} alt="" />
              <i>
                <em style={{ width: `${Math.round(hp * 100)}%` }} />
              </i>
            </span>
          );
        })}
      </div>
      <div className="rift__echoes">
        <span className="rift__coins">
          {t('rift.circleShort', { n: ROMAN[(run.circle ?? 1) - 1]! })} · ◈ {run.coins}
        </span>
        {run.echoes.map((id) => {
          const e = echoDef(id);
          if (!e) return null;
          return (
            <button
              key={id}
              type="button"
              className={`rift__echo ${e.rarity}`}
              onClick={() => showToast(`${locale === 'en' ? e.name.en : e.name.ru}`)}
            >
              {e.icon}
            </button>
          );
        })}
        {!run.echoes.length && <small>{t('rift.noEchoes')}</small>}
      </div>
    </section>
  );
}

function RiftMap({ run, now }: { run: RiftRun; now: number }) {
  const t = useT();
  const save = useGame((s) => s.save)!;
  const nodes = riftNodes(now);
  const reach = new Set(riftReachable(save, now));
  const ROW = 70;
  const H = RIFT_LAYERS * ROW + 20;
  const x = (n: RiftNode) => (n.lane + 0.5) * (100 / 3);
  const y = (n: RiftNode) => H - 30 - n.layer * ROW;
  const cur = nodes.find((n) => n.layer === run.layer && n.lane === run.lane);
  const box = useRef<HTMLDivElement>(null);
  // Показать, куда можно идти: прокрутить карту к доступным узлам.
  useEffect(() => {
    box.current
      ?.querySelector('.rift__node.is-reach, .rift__node.is-here')
      ?.scrollIntoView({ block: 'center' });
  }, [run.layer]);
  return (
    <div className="rift__map" style={{ height: H }} ref={box}>
      <svg className="rift__lines" viewBox={`0 0 100 ${H}`} preserveAspectRatio="none">
        {nodes.flatMap((n) =>
          n.next.map((id) => {
            const m = nodes.find((k) => k.id === id)!;
            const on = cur?.id === n.id && reach.has(id);
            return (
              <line
                key={`${n.id}-${id}`}
                x1={x(n)}
                y1={y(n)}
                x2={x(m)}
                y2={y(m)}
                className={on ? 'on' : n.layer <= run.layer ? 'past' : ''}
                vectorEffect="non-scaling-stroke"
              />
            );
          }),
        )}
      </svg>
      {nodes.map((n) => {
        const passed = n.layer <= run.layer;
        const here = cur?.id === n.id;
        const can = reach.has(n.id);
        return (
          <button
            key={n.id}
            type="button"
            className={`rift__node k-${n.kind}${here ? ' is-here' : ''}${can ? ' is-reach' : ''}${passed && !here ? ' is-past' : ''}`}
            style={{ left: `${x(n)}%`, top: y(n) }}
            disabled={!can}
            title={t(`rift.kind.${n.kind}`)}
            onClick={() => goRiftNode(n.id)}
          >
            <span>{ICON[n.kind]}</span>
            {(can || n.kind === 'guardian' || n.kind === 'heart') && (
              <small>{t(`rift.kind.${n.kind}`)}</small>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** Ожидающее решение: отголосок, событие, привал, лавка, итог вылазки. */
function Pending({ run }: { run: RiftRun }) {
  const t = useT();
  const locale = useI18n((s) => s.locale);
  const save = useGame((s) => s.save)!;
  const updateSave = useGame((s) => s.updateSave);
  const showToast = useGame((s) => s.showToast);
  const [revive, setRevive] = useState<string | null>(null);
  const p = run.pending;
  const act = (fn: (s: SaveData) => unknown) => {
    let r: unknown;
    updateSave((s) => {
      r = fn(s);
    });
    return r;
  };
  const L = (x: { ru: string; en: string }) => (locale === 'en' ? x.en : x.ru);

  if (run.over)
    return (
      <SheetBg>
        <div className="sheet2 rift__sheet" onClick={(e) => e.stopPropagation()}>
          <h3>{run.over === 'won' ? `✴ ${t('rift.wonTitle')}` : `☠ ${t('rift.lostTitle')}`}</h3>
          <p>{t(run.over === 'won' ? 'rift.wonText' : 'rift.lostText', { n: run.layer + 1 })}</p>
          <button
            type="button"
            className="btn btn--gold"
            onClick={() => act((s) => abandonRift(s, Date.now()))}
          >
            {t('rift.close')}
          </button>
        </div>
      </SheetBg>
    );
  if (!p) return null;

  if (p.kind === 'pick')
    return (
      <SheetBg>
        <div className="sheet2 rift__sheet" onClick={(e) => e.stopPropagation()}>
          <h3>{t('rift.pickTitle')}</h3>
          <p className="screen-sub">{t('rift.pickHint')}</p>
          <div className="rift__picks">
            {p.options.map((id) => {
              const e = echoDef(id)!;
              return (
                <button
                  key={id}
                  type="button"
                  className={`rift__pick ${e.rarity}`}
                  onClick={() => {
                    act((s) => pickEcho(s, id, Date.now()));
                    platform().audio.play('reward');
                  }}
                >
                  <i>{e.icon}</i>
                  <b>{L(e.name)}</b>
                  <small>{t(`rift.rarity.${e.rarity}`)}</small>
                  <span>{relicLine(t, e.effect)}</span>
                </button>
              );
            })}
          </div>
          <button type="button" className="btn" onClick={() => act((s) => pickEcho(s, null, Date.now()))}>
            {t('rift.skipPick')}
          </button>
        </div>
      </SheetBg>
    );

  if (p.kind === 'event')
    return (
      <SheetBg>
        <div className="sheet2 rift__sheet" onClick={(e) => e.stopPropagation()}>
          <h3>❓ {t(`rift.ev.${p.id}.title`)}</h3>
          <p className="rift__evtext">{t(`rift.ev.${p.id}.text`)}</p>
          {([0, 1] as const).map((c) => (
            <button
              key={c}
              type="button"
              className={`btn${c === 0 ? ' btn--gold' : ''}`}
              onClick={() => {
                const r = act((s) => riftEventChoose(s, c, Date.now())) as { ok: boolean; note: string };
                if (!r.ok) showToast(t('rift.err.coins'));
                else if (r.note.startsWith('echo:') && r.note.length > 5)
                  showToast(t('rift.gotEcho', { name: L(echoDef(r.note.slice(5))!.name) }));
                else if (r.note && !r.note.startsWith('echo:')) showToast(t(`rift.note.${r.note}`));
              }}
            >
              {t(`rift.ev.${p.id}.${c === 0 ? 'a' : 'b'}`)}
            </button>
          ))}
        </div>
      </SheetBg>
    );

  if (p.kind === 'camp') {
    const dead = run.team.filter((u) => (run.hp[u] ?? 0) <= 0 && save.heroes.some((h) => h.uid === u));
    return (
      <SheetBg>
        <div className="sheet2 rift__sheet" onClick={(e) => e.stopPropagation()}>
          <h3>🔥 {t('rift.kind.camp')}</h3>
          <p>{t('rift.campText')}</p>
          <button
            type="button"
            className="btn btn--gold"
            onClick={() => act((s) => riftCamp(s, 'heal', Date.now()))}
          >
            {t('rift.campHeal', { n: Math.round(CAMP_HEAL * 100) })}
          </button>
          {dead.length > 0 && (
            <>
              <div className="rift__team">
                {dead.map((u) => {
                  const h = save.heroes.find((x) => x.uid === u)!;
                  return (
                    <button
                      key={u}
                      type="button"
                      className={`rift__deadpick${revive === u ? ' on' : ''}`}
                      onClick={() => setRevive(u)}
                    >
                      <img src={unitStillUrl(heroDef(h.heroId).art)} alt="" />
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                className="btn"
                onClick={() => act((s) => riftCamp(s, 'revive', Date.now(), revive ?? undefined))}
              >
                {t('rift.campRevive', { n: Math.round(CAMP_REVIVE * 100) })}
              </button>
            </>
          )}
        </div>
      </SheetBg>
    );
  }

  if (p.kind === 'shop')
    return (
      <SheetBg>
        <div className="sheet2 rift__sheet" onClick={(e) => e.stopPropagation()}>
          <h3>🛒 {t('rift.kind.shop')}</h3>
          <p className="screen-sub">◈ {run.coins}</p>
          {p.offer.map((it) => {
            const item = it as keyof typeof RIFT_SHOP;
            const bought = p.bought.includes(it);
            return (
              <button
                key={it}
                type="button"
                className="btn rift__shopitem"
                disabled={bought}
                onClick={() => {
                  const r = act((s) => riftShopBuy(s, item, Date.now()));
                  if (r !== true) showToast(t(`rift.err.${r as string}`));
                }}
              >
                <span>{t(`rift.shop.${it}`)}</span>
                <b>{bought ? '✓' : `◈ ${RIFT_SHOP[item]}`}</b>
              </button>
            );
          })}
          <button
            type="button"
            className="btn btn--gold"
            onClick={() => act((s) => riftShopLeave(s, Date.now()))}
          >
            {t('rift.leave')}
          </button>
        </div>
      </SheetBg>
    );
  return null;
}

function relicLine(t: ReturnType<typeof useT>, e: import('@/content/relics').RelicEffect): string {
  const pct = (x: number) => `${Math.round(x * 100)}%`;
  if (e.kind === 'stat')
    return t('relic.fx.stat', {
      stat: t(`labels.stat.${e.stat}`),
      v: e.stat === 'spd' ? `+${Math.round(e.v)}` : `+${pct(e.v)}`,
    });
  if (e.kind === 'startRegen') return t('relic.fx.startRegen', { n: e.v });
  return t(`relic.fx.${e.kind}`, { v: pct(e.v) });
}
