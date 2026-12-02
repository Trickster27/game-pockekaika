import { RIFT_MAX_CIRCLE } from '@/content/rift';
import type { ExpNeed, ExpeditionMission, ExpeditionState } from '@/game/expeditions';
import type { ShopReward } from '@/game/shop';
import {
  createNewSave,
  DEFAULT_SETTINGS,
  MATERIAL_IDS,
  MAX_TEAM,
  type Item,
  type MailItem,
  type OwnedHero,
  type SanctumState,
  type SaveData,
  type TeamPreset,
} from './schema';
import type { RawSave } from './migrations';
import { RESEARCH, type ResearchId } from '@/content/research';

const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const num = (v: unknown, d: number, min = -Infinity, max = Infinity) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : d;
const str = (v: unknown, d: string) => (typeof v === 'string' && v.length > 0 ? v : d);
const bool = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d);

export class SaveFormatError extends Error {}

const RARITIES = ['common', 'rare', 'epic', 'legendary'] as const;

function counters(v: unknown): Record<string, number> {
  if (!isObj(v)) return {};
  return Object.fromEntries(
    Object.entries(v)
      .filter(([, x]) => typeof x === 'number' && Number.isFinite(x))
      .map(([k, x]) => [k, Math.max(0, Math.floor(x as number))]),
  );
}

function normalizeExpeditions(v: unknown, heroUids: Set<string>): ExpeditionState {
  const e = isObj(v) ? v : {};
  const strs = (x: unknown) => (Array.isArray(x) ? x.filter((y): y is string => typeof y === 'string') : []);
  const board = (Array.isArray(e.board) ? e.board : [])
    .filter((m): m is Record<string, unknown> => isObj(m) && typeof m.id === 'string')
    .slice(0, 24)
    .map((m) => {
      const party = strs(m.party).filter((u) => heroUids.has(u));
      const out: ExpeditionMission = {
        id: m.id as string,
        tier: Math.round(num(m.tier, 1, 1, 5)),
        hours: num(m.hours, 1, 0, 48),
        size: Math.round(num(m.size, 1, 1, 5)),
        minStars: Math.round(num(m.minStars, 1, 1, 7)),
        needs: (Array.isArray(m.needs) ? m.needs : []).filter(isNeed),
        reward: isObj(m.reward) ? (m.reward as ShopReward) : {},
      };
      if (isNeed(m.bonus)) out.bonus = m.bonus;
      if (m.done === true) out.done = true;
      else if (party.length && typeof m.startAt === 'number' && typeof m.endAt === 'number') {
        out.party = party;
        out.startAt = m.startAt;
        out.endAt = m.endAt;
        if (m.bonusMet === true) out.bonusMet = true;
      }
      return out;
    });
  return {
    day: typeof e.day === 'string' ? e.day : '',
    freeUsed: e.freeUsed === true,
    paid: Math.floor(num(e.paid, 0, 0, 100)),
    seq: Math.floor(num(e.seq, 0, 0)),
    board,
  };
}

function isNeed(x: unknown): x is ExpNeed {
  return isObj(x) && ['faction', 'element', 'role'].includes(x.kind as string) && typeof x.value === 'string';
}

function normalizeMail(v: unknown): SaveData['mail'] {
  const m = isObj(v) ? v : {};
  const items = (Array.isArray(m.items) ? m.items : [])
    .filter(
      (x): x is Record<string, unknown> =>
        isObj(x) && typeof x.id === 'string' && typeof x.title === 'string',
    )
    .slice(-60)
    .map((x) => ({
      id: x.id as string,
      title: x.title as string,
      body: typeof x.body === 'string' ? x.body : '',
      ...(isObj(x.params) ? { params: x.params as Record<string, string | number> } : {}),
      ...(isObj(x.reward) ? { reward: x.reward as MailItem['reward'] } : {}),
      at: num(x.at, 0, 0),
      ...(x.read === true ? { read: true } : {}),
      ...(x.claimed === true ? { claimed: true } : {}),
    }));
  return {
    items,
    seq: Math.floor(num(m.seq, 0, 0)),
    sent: (Array.isArray(m.sent) ? m.sent : []).filter((x): x is string => typeof x === 'string').slice(-200),
  };
}

function normalizeItems(v: unknown, heroUids: Set<string>): Item[] {
  if (!Array.isArray(v)) return [];
  const out: Item[] = [];
  const seen = new Set<string>();
  const slotTaken = new Set<string>();
  for (const it of v) {
    if (
      !isObj(it) ||
      typeof it.uid !== 'string' ||
      seen.has(it.uid) ||
      typeof it.slot !== 'string' ||
      typeof it.main !== 'string'
    )
      continue;
    seen.add(it.uid);
    let heroUid = typeof it.heroUid === 'string' && heroUids.has(it.heroUid) ? it.heroUid : null;
    // Один предмет на слот героя.
    if (heroUid && slotTaken.has(`${heroUid}:${it.slot}`)) heroUid = null;
    if (heroUid) slotTaken.add(`${heroUid}:${it.slot}`);
    out.push({
      uid: it.uid,
      slot: it.slot,
      set: str(it.set, 'fury'),
      rarity: (RARITIES as readonly unknown[]).includes(it.rarity) ? (it.rarity as Item['rarity']) : 'common',
      level: Math.round(num(it.level, 0, 0, 15)),
      main: it.main,
      subs: Array.isArray(it.subs)
        ? it.subs
            .filter((x): x is Record<string, unknown> => isObj(x) && typeof x.stat === 'string')
            .slice(0, 4)
            .map((x) => ({
              stat: x.stat as string,
              value: num(x.value, 0, 0),
              rolls: Math.round(num(x.rolls, 1, 1, 6)),
              ...(x.reforged === true ? { reforged: true } : {}),
            }))
        : [],
      heroUid,
      locked: it.locked === true,
    });
  }
  return out;
}

function normalizeHeroes(v: unknown, now: number): OwnedHero[] | null {
  if (!Array.isArray(v)) return null;
  const out: OwnedHero[] = [];
  const seen = new Set<string>();
  for (const h of v) {
    if (!isObj(h) || typeof h.uid !== 'string' || typeof h.heroId !== 'string' || seen.has(h.uid)) continue;
    seen.add(h.uid);
    out.push({
      uid: h.uid,
      heroId: h.heroId,
      level: Math.round(num(h.level, 1, 1, 60)),
      xp: Math.floor(num(h.xp, 0, 0)),
      stars: Math.round(num(h.stars, 1, 1, 6)),
      awaken: Math.round(num(h.awaken, 0, 0, 3)),
      ...(typeof h.awakenAt === 'number' && h.awakenAt > 0 ? { awakenAt: h.awakenAt } : {}),
      ...(typeof h.bond === 'number' && h.bond > 0 ? { bond: Math.round(num(h.bond, 0, 0, 5)) } : {}),
      ...(h.locked === true ? { locked: true } : {}),
      obtainedAt: num(h.obtainedAt, now, 0),
      ...(Array.isArray(h.skillLv)
        ? { skillLv: h.skillLv.slice(0, 4).map((x) => Math.round(num(x, 1, 1, 4))) }
        : {}),
      ...(Array.isArray(h.talents)
        ? { talents: h.talents.filter((x): x is string => typeof x === 'string').slice(0, 12) }
        : {}),
      ...(typeof h.skin === 'string' && h.skin.length < 40 ? { skin: h.skin } : {}),
    });
  }
  return out;
}

/**
 * Превращает уже смигрированные сырые данные в SaveData.
 * Битые или отсутствующие поля заменяются значениями по умолчанию, поэтому повреждённый сейв не роняет игру.
 */
export function normalizeSave(raw: RawSave, now: number = Date.now()): SaveData {
  if (!isObj(raw)) throw new SaveFormatError('Сейв должен быть объектом');
  const base = createNewSave(now);
  const p = isObj(raw.player) ? raw.player : {};
  const c = isObj(raw.currencies) ? raw.currencies : {};
  const s = isObj(raw.settings) ? raw.settings : {};
  const speed = num(s.battleSpeed, DEFAULT_SETTINGS.battleSpeed, 1, 3);
  const heroes = normalizeHeroes(raw.heroes, now);
  const heroUids = new Set((heroes ?? base.heroes).map((h) => h.uid));
  const team = Array.isArray(raw.team)
    ? [...new Set(raw.team.filter((u): u is string => typeof u === 'string' && heroUids.has(u)))].slice(
        0,
        MAX_TEAM,
      )
    : null;
  const camp = isObj(raw.campaign) && isObj(raw.campaign.stars) ? raw.campaign.stars : {};
  const campStars: Record<string, number> = {};
  for (const [k, v] of Object.entries(camp))
    if (typeof v === 'number' && v >= 1 && v <= 3) campStars[k] = Math.round(v);
  const st = isObj(raw.stats) ? raw.stats : {};
  const matRaw = isObj(raw.materials) ? raw.materials : {};
  const materials = { ...base.materials };
  for (const id of MATERIAL_IDS) materials[id] = Math.floor(num(matRaw[id], base.materials[id], 0));
  const presets: TeamPreset[] = Array.isArray(raw.presets)
    ? raw.presets.slice(0, 5).map((p, i) => ({
        name: str(isObj(p) ? p.name : undefined, `Состав ${i + 1}`).slice(0, 20),
        uids:
          isObj(p) && Array.isArray(p.uids)
            ? p.uids.filter((u): u is string => typeof u === 'string' && heroUids.has(u)).slice(0, MAX_TEAM)
            : [],
      }))
    : base.presets;
  const locale =
    s.locale === 'en' || s.locale === 'uk' || s.locale === 'ru' ? s.locale : DEFAULT_SETTINGS.locale;
  const idleRaw = isObj(raw.idle) ? raw.idle : {};
  const sm = isObj(raw.summon) ? raw.summon : {};
  const shopRaw = isObj(raw.shop) && isObj(raw.shop.bought) ? raw.shop.bought : {};
  const bought: SaveData['shop']['bought'] = {};
  for (const [k, v] of Object.entries(shopRaw))
    if (isObj(v) && typeof v.period === 'string')
      bought[k] = { period: v.period, count: Math.floor(num(v.count, 0, 0)) };
  return {
    version: num(raw.version, base.version),
    saveId: str(raw.saveId, base.saveId),
    createdAt: num(raw.createdAt, now, 0),
    updatedAt: num(raw.updatedAt, now, 0),
    lastSeenAt: num(raw.lastSeenAt, now, 0),
    player: {
      name: str(p.name, base.player.name).slice(0, 24),
      level: Math.round(num(p.level, 1, 1, 999)),
      xp: num(p.xp, 0, 0),
    },
    currencies: {
      gold: Math.floor(num(c.gold, base.currencies.gold, 0)),
      shards: Math.floor(num(c.shards, base.currencies.shards, 0)),
      energy: Math.floor(num(c.energy, base.currencies.energy, 0)),
      energyUpdatedAt: num(c.energyUpdatedAt, now, 0),
    },
    heroes: heroes ?? base.heroes,
    team: team ?? base.team,
    campaign: { stars: campStars },
    materials,
    presets,
    idle: { lastClaimAt: Math.min(now, num(idleRaw.lastClaimAt, now, 0)) },
    summon: {
      rng: Math.floor(num(sm.rng, base.summon.rng, 0)) >>> 0,
      sinceLegendary: Math.floor(num(sm.sinceLegendary, 0, 0)),
      sinceEpic: Math.floor(num(sm.sinceEpic, 0, 0)),
      total: Math.floor(num(sm.total, 0, 0)),
      pity: counters(sm.pity),
      epicPity: counters(sm.epicPity),
    },
    shop: { bought },
    items: normalizeItems(raw.items, heroUids),
    tower: { floor: Math.floor(num(isObj(raw.tower) ? raw.tower.floor : 0, 0, 0)) },
    arena: (() => {
      const a = isObj(raw.arena) ? raw.arena : {};
      return {
        rating: Math.round(num(a.rating, 1000, 0, 5000)),
        wins: Math.floor(num(a.wins, 0, 0)),
        losses: Math.floor(num(a.losses, 0, 0)),
        day: typeof a.day === 'string' ? a.day : '',
        battlesToday: Math.floor(num(a.battlesToday, 0, 0)),
        leagueClaimedDay: typeof a.leagueClaimedDay === 'string' ? a.leagueClaimedDay : '',
        refresh: Math.floor(num(a.refresh, 0, 0)),
        ...(typeof a.season === 'number' ? { season: Math.floor(num(a.season, 0, 0)) } : {}),
        ...(typeof a.seasonBest === 'number'
          ? { seasonBest: Math.round(num(a.seasonBest, 1000, 0, 5000)) }
          : {}),
      };
    })(),
    quests: (() => {
      const q = isObj(raw.quests) ? raw.quests : {};
      const pr = isObj(q.progress) ? q.progress : {};
      return {
        day: typeof q.day === 'string' ? q.day : '',
        progress: Object.fromEntries(
          Object.entries(pr)
            .filter(([, v]) => typeof v === 'number')
            .map(([k, v]) => [k, Math.floor(v as number)]),
        ),
        claimed: Array.isArray(q.claimed) ? q.claimed.filter((x): x is string => typeof x === 'string') : [],
        chests: Array.isArray(q.chests) ? q.chests.filter((x): x is number => typeof x === 'number') : [],
      };
    })(),
    login: (() => {
      const l = isObj(raw.login) ? raw.login : {};
      return {
        lastClaimDay: typeof l.lastClaimDay === 'string' ? l.lastClaimDay : '',
        claimed: Math.floor(num(l.claimed, 0, 0)),
      };
    })(),
    clan: (() => {
      const c = isObj(raw.clan) ? raw.clan : {};
      const b = isObj(c.bought) ? c.bought : {};
      return {
        coins: Math.floor(num(c.coins, 0, 0)),
        bought: Object.fromEntries(
          Object.entries(b)
            .filter(([, v]) => isObj(v) && typeof v.period === 'string' && typeof v.count === 'number')
            .map(([k, v]) => {
              const r = v as { period: string; count: number };
              return [k, { period: r.period, count: Math.floor(num(r.count, 0, 0)) }];
            }),
        ),
      };
    })(),
    training: {
      slots: (Array.isArray(isObj(raw.training) ? raw.training.slots : null)
        ? (raw.training as { slots: unknown[] }).slots
        : []
      )
        .filter(
          (x): x is Record<string, unknown> =>
            isObj(x) && typeof x.heroUid === 'string' && heroUids.has(x.heroUid),
        )
        .slice(0, 5)
        .map((x) => ({
          heroUid: x.heroUid as string,
          startAt: num(x.startAt, now, 0),
          endAt: num(x.endAt, now, 0),
          xpPerHour: Math.floor(num(x.xpPerHour, 0, 0, 100_000)),
          gold: Math.floor(num(x.gold, 0, 0)),
        })),
    },
    events: (() => {
      const e = isObj(raw.events) ? raw.events : {};
      return {
        key: typeof e.key === 'string' ? e.key : '',
        points: Math.floor(num(e.points, 0, 0)),
        claimed: Array.isArray(e.claimed) ? e.claimed.filter((x): x is number => typeof x === 'number') : [],
      };
    })(),
    pass: (() => {
      const p = isObj(raw.pass) ? raw.pass : {};
      const nums = (v: unknown) =>
        Array.isArray(v) ? v.filter((x): x is number => typeof x === 'number') : [];
      return {
        season: Math.floor(num(p.season, -1, -1)),
        xp: Math.floor(num(p.xp, 0, 0)),
        premium: p.premium === true,
        free: nums(p.free),
        prem: nums(p.prem),
        week: typeof p.week === 'string' ? p.week : '',
        wprog: Object.fromEntries(
          Object.entries(isObj(p.wprog) ? p.wprog : {})
            .filter(([, v]) => typeof v === 'number')
            .map(([k, v]) => [k, Math.floor(num(v, 0, 0))]),
        ),
        wdone: Array.isArray(p.wdone) ? p.wdone.filter((x): x is string => typeof x === 'string') : [],
        bonus: Math.floor(num(p.bonus, 0, 0)),
      };
    })(),
    achievements: Array.isArray(raw.achievements)
      ? raw.achievements.filter((x): x is string => typeof x === 'string')
      : [],
    expeditions: normalizeExpeditions(raw.expeditions, heroUids),
    raid: (() => {
      const r = isObj(raw.raid) ? raw.raid : {};
      return {
        week: typeof r.week === 'string' ? r.week : '',
        damage: Math.floor(num(r.damage, 0, 0)),
        best: Math.floor(num(r.best, 0, 0)),
        claimed: Array.isArray(r.claimed) ? r.claimed.filter((x): x is number => typeof x === 'number') : [],
        day: typeof r.day === 'string' ? r.day : '',
        used: Math.floor(num(r.used, 0, 0, 10)),
        extra: Math.floor(num(r.extra, 0, 0, 10)),
        unlocked: Math.floor(num(r.unlocked, 0, 0, 5)),
        ...(typeof r.diff === 'number' ? { diff: Math.floor(num(r.diff, 0, 0, 5)) } : {}),
      };
    })(),
    story: (() => {
      const st = isObj(raw.story) ? raw.story : {};
      const strs = (v: unknown, n: number) =>
        (Array.isArray(v) ? v : []).filter((x): x is string => typeof x === 'string').slice(0, n);
      const picks: Record<string, string> = {};
      for (const [k, v] of Object.entries(isObj(st.picks) ? st.picks : {}))
        if (typeof v === 'string' && k.length < 40) picks[k] = v.slice(0, 40);
      return {
        seen: strs(st.seen, 300),
        flags: strs(st.flags, 200),
        path: Math.round(num(st.path, 0, -50, 50)),
        picks,
      };
    })(),
    mail: normalizeMail(raw.mail),
    trial: (() => {
      const t = isObj(raw.trial) ? raw.trial : {};
      const best = isObj(t.best) ? t.best : {};
      return {
        day: typeof t.day === 'string' ? t.day : '',
        used: Math.floor(num(t.used, 0, 0, 20)),
        best: Object.fromEntries(
          Object.entries(best)
            .filter(([, v]) => typeof v === 'number')
            .map(([k, v]) => [k, Math.round(num(v, 0, 0, 20))]),
        ),
      };
    })(),
    skins: (Array.isArray(raw.skins) ? raw.skins : [])
      .filter((x): x is string => typeof x === 'string')
      .slice(0, 200),
    sanctum: (() => {
      const sc = isObj(raw.sanctum) ? raw.sanctum : {};
      const sb: SanctumState['bought'] = {};
      for (const [k, v] of Object.entries(isObj(sc.bought) ? sc.bought : {}))
        if (isObj(v) && typeof v.period === 'string')
          sb[k] = { period: v.period, count: Math.floor(num(v.count, 0, 0)) };
      return {
        heat: counters(sc.heat),
        bought: sb,
        released: Math.floor(num(sc.released, 0, 0)),
        forged: Math.floor(num(sc.forged, 0, 0)),
      };
    })(),
    camp: { level: Math.round(num(isObj(raw.camp) ? raw.camp.level : 1, 1, 1, 10)) },
    tutorial: (() => {
      const tu = isObj(raw.tutorial) ? raw.tutorial : {};
      return {
        step: Math.floor(num(tu.step, 0, 0, 100)),
        done: tu.done === true,
        ...(tu.rewarded === true ? { rewarded: true } : {}),
      };
    })(),
    gearRng: Math.floor(num(raw.gearRng, base.gearRng, 0)) >>> 0,
    dungeons: Object.fromEntries(
      Object.entries(isObj(raw.dungeons) ? raw.dungeons : {})
        .filter(([, v]) => typeof v === 'number')
        .map(([k, v]) => [k, Math.round(num(v, 0, 0, 30))]),
    ),
    seq: Math.max(Math.round(num(raw.seq, base.seq, 1)), (heroes?.length ?? 0) + 1),
    friendPoints: Math.floor(num(raw.friendPoints, 0, 0, 100_000)),
    friendShop: Object.fromEntries(
      Object.entries(isObj(raw.friendShop) ? raw.friendShop : {})
        .filter(([, v]) => isObj(v) && typeof v.period === 'string' && typeof v.count === 'number')
        .map(([k, v]) => [
          k,
          {
            period: (v as { period: string }).period,
            count: Math.floor(num((v as { count: number }).count, 0, 0)),
          },
        ]),
    ),
    seenFeatures: Array.isArray(raw.seenFeatures)
      ? raw.seenFeatures.filter((x): x is string => typeof x === 'string').slice(0, 50)
      : [],
    tale: (() => {
      const r = isObj(raw.tale) ? raw.tale : {};
      return {
        week: Math.floor(num(r.week, -1, -1)),
        cleared: Array.isArray(r.cleared)
          ? r.cleared.filter((x): x is number => typeof x === 'number' && x >= 0 && x < 5)
          : [],
        tokens: Math.floor(num(r.tokens, 0, 0)),
        bought: Object.fromEntries(
          Object.entries(isObj(r.bought) ? r.bought : {})
            .filter(([, v]) => typeof v === 'number')
            .map(([k, v]) => [k, Math.floor(num(v, 0, 0))]),
        ),
      };
    })(),
    research: (() => {
      const r = isObj(raw.research) ? raw.research : {};
      const a = isObj(r.active) ? r.active : null;
      return {
        levels: Object.fromEntries(
          Object.entries(isObj(r.levels) ? r.levels : {})
            .filter(([k, v]) => typeof v === 'number' && RESEARCH.some((d) => d.id === k))
            .map(([k, v]) => [k, Math.round(num(v, 0, 0, 5))]),
        ),
        active:
          a && typeof a.id === 'string' && RESEARCH.some((d) => d.id === a.id)
            ? {
                id: a.id as ResearchId,
                level: Math.round(num(a.level, 1, 1, 5)),
                startAt: num(a.startAt, 0, 0),
                endAt: num(a.endAt, 0, 0),
              }
            : null,
      };
    })(),
    rift: (() => {
      const r = isObj(raw.rift) ? raw.rift : {};
      const run = isObj(r.run) ? r.run : null;
      return {
        week: Math.floor(num(r.week, -1, -1)),
        best: Math.floor(num(r.best, 0, 0, 12)),
        claimed: Array.isArray(r.claimed) ? r.claimed.filter((x): x is number => typeof x === 'number') : [],
        paid: [0, 1, 2].map((i) =>
          Math.floor(num(Array.isArray(r.paid) ? r.paid[i] : 0, 0, 0, RIFT_MAX_CIRCLE)),
        ),
        circle: Math.floor(num(r.circle, 1, 1, RIFT_MAX_CIRCLE)),
        cleared: Math.floor(num(r.cleared, 0, 0, RIFT_MAX_CIRCLE)),
        run:
          run && Array.isArray(run.team)
            ? {
                seed: Math.floor(num(run.seed, 1)),
                layer: Math.floor(num(run.layer, -1, -1, 11)),
                lane: typeof run.lane === 'number' ? run.lane : null,
                team: run.team.filter((x): x is string => typeof x === 'string').slice(0, 5),
                hp: Object.fromEntries(
                  Object.entries(isObj(run.hp) ? run.hp : {})
                    .filter(([, v]) => typeof v === 'number')
                    .map(([k, v]) => [k, num(v, 0, 0, 1)]),
                ),
                echoes: Array.isArray(run.echoes)
                  ? run.echoes.filter((x): x is string => typeof x === 'string')
                  : [],
                coins: Math.floor(num(run.coins, 0, 0)),
                circle: Math.floor(num(run.circle, 1, 1, RIFT_MAX_CIRCLE)),
                pending: isObj(run.pending) ? (run.pending as never) : null,
                ...(run.over === 'lost' || run.over === 'won' ? { over: run.over } : {}),
              }
            : null,
      };
    })(),
    relics: (() => {
      const r = isObj(raw.relics) ? raw.relics : {};
      const nums = Object.fromEntries(
        Object.entries(isObj(r.levels) ? r.levels : {})
          .filter(([, v]) => typeof v === 'number')
          .map(([k, v]) => [k, Math.round(num(v, 1, 1, 5))]),
      );
      const facet = Object.fromEntries(
        Object.entries(isObj(r.facet) ? r.facet : {}).filter(([, v]) => v === 'dawn' || v === 'ash'),
      ) as Record<string, 'dawn' | 'ash'>;
      const slots = (Array.isArray(r.slots) ? r.slots : [])
        .slice(0, 3)
        .map((x) => (typeof x === 'string' ? x : null));
      while (slots.length < 3) slots.push(null);
      return { levels: nums, facet, slots };
    })(),
    duos: Object.fromEntries(
      Object.entries(isObj(raw.duos) ? raw.duos : {})
        .filter(([, v]) => typeof v === 'number')
        .map(([k, v]) => [k, Math.floor(num(v, 0, 0))]),
    ),
    stats: {
      battlesWon: Math.floor(num(st.battlesWon, 0, 0)),
      battlesLost: Math.floor(num(st.battlesLost, 0, 0)),
      ...(typeof st.expeditions === 'number' ? { expeditions: Math.floor(num(st.expeditions, 0, 0)) } : {}),
      ...(typeof st.raidBest === 'number' ? { raidBest: Math.floor(num(st.raidBest, 0, 0)) } : {}),
      ...(typeof st.clan === 'number' ? { clan: Math.floor(num(st.clan, 0, 0)) } : {}),
    },
    settings: {
      sound: bool(s.sound, DEFAULT_SETTINGS.sound),
      volume: num(s.volume, DEFAULT_SETTINGS.volume, 0, 1),
      music: bool(s.music, DEFAULT_SETTINGS.music),
      musicVolume: num(s.musicVolume, DEFAULT_SETTINGS.musicVolume, 0, 1),
      haptics: bool(s.haptics, DEFAULT_SETTINGS.haptics),
      battleSpeed: Math.round(speed) as 1 | 2 | 3,
      autoBattle: bool(s.autoBattle, DEFAULT_SETTINGS.autoBattle),
      manualUlts: bool(s.manualUlts, DEFAULT_SETTINGS.manualUlts),
      notifications: bool(s.notifications, DEFAULT_SETTINGS.notifications),
      locale,
    },
  };
}
