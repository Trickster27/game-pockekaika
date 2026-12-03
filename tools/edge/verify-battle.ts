// Исходник Edge Function verify-battle (Deno, Supabase). Собирается в supabase/functions/verify-battle/index.ts
// командой `node tools/edge/build.mjs` — вместе с движком боя и контентом игры.
// @ts-nocheck — Deno-окружение (Deno.serve, npm:-импорты) проверяется при сборке esbuild, а не tsc проекта.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { bossSetup, pvpSetup, verifyBattle, warSetup } from '@/game/verify';
import { migrate, normalizeSave } from '@/save';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    const url = Deno.env.get('SUPABASE_URL')!;
    const anon = Deno.env.get('SUPABASE_ANON_KEY')!;
    // Служебный ключ: в проектах с новыми ключами (sb_secret_…) Supabase кладёт их в SUPABASE_SECRET_KEYS (JSON),
    // старый JWT service_role может быть отключён. Можно задать и свой секрет функции KAELMOR_SERVICE_KEY.
    const fromJson = (name: string) => {
      try {
        const v = JSON.parse(Deno.env.get(name) ?? '');
        return (typeof v === 'object' && v ? (v.default ?? Object.values(v)[0]) : undefined) as string | undefined;
      } catch {
        return undefined;
      }
    };
    const service =
      Deno.env.get('KAELMOR_SERVICE_KEY') || fromJson('SUPABASE_SECRET_KEYS') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const auth = req.headers.get('Authorization') ?? '';
    const asUser = createClient(url, anon, { global: { headers: { Authorization: auth } } });
    const { data: u } = await asUser.auth.getUser();
    const user = u?.user;
    if (!user) return json({ error: 'auth' }, 401);
    const admin = createClient(url, service, { auth: { persistSession: false } });

    const body = await req.json();
    const kind = String(body.kind);
    const id = Number(body.id);
    const actions = Array.isArray(body.actions) ? body.actions.slice(0, 3000) : [];
    for (const a of actions)
      if (!Array.isArray(a) || typeof a[0] !== 'number' || (a[1] !== null && typeof a[1] !== 'string'))
        return json({ error: 'bad_actions' }, 400);
    const claim = {
      damage: Math.max(0, Math.floor(Number(body.damage) || 0)),
      won: body.won === true,
      actions,
      surrendered: body.surrendered === true,
    };

    let { data: sv, error: se } = await admin.from('saves').select('data').eq('user_id', user.id).maybeSingle();
    if (se || !sv) {
      // Свой сейв игроку читать можно и без служебного ключа.
      const own = await asUser.from('saves').select('data').eq('user_id', user.id).maybeSingle();
      if (own.data) sv = own.data;
      if (!sv) return json({ error: 'no_save', detail: se?.message ?? own.error?.message ?? 'нет строки' }, 400);
    }
    // Сейв из версии игры новее этой функции (функцию забыли пересобрать) не должен ронять проверку:
    // берём то, что функция понимает, — отряд, снаряжение и бонусы читаются из знакомых полей.
    let raw;
    try {
      raw = migrate(sv.data);
    } catch {
      raw = sv.data;
    }
    const save = normalizeSave(raw);

    let setup;
    if (kind === 'boss') {
      const { data: a, error: ae } = await admin.from('clan_attempts').select('user_id, boss_level, day, seed').eq('id', id).maybeSingle();
      if (!a || a.user_id !== user.id) return json({ error: 'not_found', detail: ae?.message ?? 'attempt' }, 400);
      setup = bossSetup(save, a.boss_level, a.day, Number(a.seed) >>> 0);
    } else if (kind === 'war') {
      const { data: a, error: ae } = await admin.from('war_attempts').select('user_id, zone, day, seed').eq('id', id).maybeSingle();
      if (!a || a.user_id !== user.id) return json({ error: 'not_found', detail: ae?.message ?? 'attempt' }, 400);
      setup = warSetup(save, a.zone, a.day, Number(a.seed) >>> 0);
    } else if (kind === 'pvp') {
      const { data: b, error: be } = await admin.from('pvp_battles').select('attacker, defender, seed').eq('id', id).maybeSingle();
      if (!b || b.attacker !== user.id) return json({ error: 'not_found', detail: be?.message ?? 'battle' }, 400);
      const { data: d } = await admin.from('player_stats').select('team').eq('user_id', b.defender).single();
      setup = pvpSetup(save, (d?.team ?? []) as never, Number(b.seed) >>> 0);
    } else return json({ error: 'bad_kind' }, 400);

    const v = verifyBattle(setup, claim);
    const rpc =
      kind === 'boss'
        ? admin.rpc('boss_finish_srv', { p_user: user.id, p_attempt: id, p_damage: v.damage })
        : kind === 'war'
          ? admin.rpc('war_finish_srv', { p_user: user.id, p_attempt: id, p_damage: v.damage, p_win: v.won })
          : admin.rpc('pvp_finish_srv', { p_user: user.id, p_battle: id, p_won: v.won });
    const { data, error } = await rpc;
    if (error) return json({ error: error.message, detail: 'rpc' }, 400);
    return json({ outcome: data, verified: v.ok, reason: v.reason ?? null, damage: v.damage, won: v.won });
  } catch (e) {
    return json({ error: 'server', detail: String(e) }, 500);
  }
});
