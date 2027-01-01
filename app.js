"use strict";
/* ============ Constants ============ */
const ORDER = ["q", "c", "e", "n", "s", "v"];
const SK = {
  q: { name: "Questions", tag: "Ask the right question" },
  c: { name: "Comms", tag: "Be understood" },
  e: { name: "Execution", tag: "Get it done" },
  n: { name: "Negotiation", tag: "Grow the pie, then claim" },
  s: { name: "Sales", tag: "Move people to yes" },
  v: { name: "Have a View", tag: "Form it fast, say it clearly" }
};
const KEY = "intersection.state.v1";
const MODEL = "claude-haiku-5-5";
const APP_VERSION = "70";
const TIER = { 1: "Foundations", 2: "Practitioner", 3: "Advanced" };

/* ============ Curriculum queue ============ */
// Interleave skills by tier; each technique gets a learn session, then a spoken session ~4 sessions later;
// a cross-skill challenge every 7th slot.
function buildQueue() {
  const learn = [];
  for (let tier = 1; tier <= 3; tier++)
    for (let i = 0; i < 8; i++)
      for (const sk of ORDER) {
        const t = IX.lib.find(l => l.sk === sk && l.tier === tier && IX.lib.filter(x => x.sk === sk && x.tier === tier).indexOf(l) === i);
        if (t) learn.push(t.id);
      }
  // v24: the path is new material only. Spoken practice of each technique now comes through revisits
  // (in a new scenario each time), so the path no longer spends a slot replaying what you just learned.
  const q = [];
  let li = 0, ci = 0, slot = 0;
  while (li < learn.length) {
    slot++;
    if (slot % 4 === 0 && ci < IX.ch.length) q.push({ type: "challenge", id: IX.ch[ci++].id });
    else q.push({ type: "learn", id: learn[li++] });
  }
  while (ci < IX.ch.length) q.push({ type: "challenge", id: IX.ch[ci++].id });
  return q;
}
const QUEUE = buildQueue();
// Path position is derived from what you've actually done, so it survives queue changes and device merges.
const qDone = q => q.type === "learn" ? !!S.learned[q.id] : !!S.chDone[q.id];
function pathNext() { return QUEUE.findIndex(q => !qDone(q)); }
// Available = not done and not behind a checkpoint you haven't passed yet (see Checkpoints below).
const qAvail = q => !qDone(q) && !(q.type === "learn" && heldBack(q.id));
// A skill added after you started (View, in v26) would otherwise fill every new slot until it caught up.
// Instead it takes every other new topic: the next new item alternates between it and the rest of the path.
const LATE = "v";
const isLate = q => q.type === "learn" && T(q.id) && T(q.id).sk === LATE;
/* ---- Focus weeks (v31): a week of new topics from one skill, then the next skill ---- */
// The week moves on after 7 days once you've done at least 3 new plays in it (so a missed week isn't skipped),
// or straight away when that skill has nothing new left. Revisits of weak spots still mix in from any skill.
const FOCUS_DAYS = 7, FOCUS_MIN = 3;
const skLeft = sk => QUEUE.some(q => q.type === "learn" && qAvail(q) && T(q.id).sk === sk) || !!readyTest(sk);
const skLearned = sk => IX.lib.filter(t => t.sk === sk && S.learned[t.id]).length;
const dayGap = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
function focusOn() { return (S.settings.path || "focus") === "focus"; }
function focusSkill() {
  if (!focusOn()) return null;
  const f = S.focus, ok = f && SK[f.sk];
  const over = !ok || !skLeft(f.sk) || (dayGap(f.start, today()) >= FOCUS_DAYS && (f.n || 0) >= FOCUS_MIN);
  if (over) {
    let sk;
    if (ok) { const i = ORDER.indexOf(f.sk); sk = ORDER.slice(i + 1).concat(ORDER.slice(0, i + 1)).find(skLeft); }
    else sk = ORDER.filter(skLeft).sort((a, b) => skLearned(a) - skLearned(b))[0]; // start with the least covered skill
    if (!sk) return null;
    S.focus = { sk, start: today(), n: 0 };
  }
  return S.focus.sk;
}
function setFocus(sk) { S.focus = { sk, start: today(), n: 0 }; save(); syncSoon(); }
function focusPick(sk) {
  const n = (S.focus && S.focus.n) || 0;
  // Every 4th new play in the week is a challenge that uses this skill, once you have a couple of its techniques
  // and at least one technique from each other skill it mixes in.
  if (n % 4 === 3 && skLearned(sk) >= 2) {
    const ci = QUEUE.findIndex(q => q.type === "challenge" && qAvail(q) && CH(q.id).sk.includes(sk) && CH(q.id).sk.every(k => k === sk || skLearned(k) > 0));
    if (ci >= 0) return ci;
  }
  return QUEUE.findIndex(q => q.type === "learn" && qAvail(q) && T(q.id).sk === sk);
}
function pathPick() {
  const ni = QUEUE.findIndex(qAvail); if (ni < 0) return -1;
  const fs = focusSkill(); if (fs) { const fi = focusPick(fs); if (fi >= 0) return fi; if (readyTest(fs)) return -1; }
  const li = QUEUE.findIndex(q => qAvail(q) && isLate(q)), oi = QUEUE.findIndex(q => qAvail(q) && !isLate(q));
  if (li < 0 || oi < 0) return ni;
  const lastNew = [...(S.history || [])].reverse().find(h => h.type === "learn" || h.type === "challenge");
  const lastWasLate = !!lastNew && lastNew.type === "learn" && T(lastNew.id) && T(lastNew.id).sk === LATE;
  return lastWasLate ? oi : li;
}
function syncPos() { S.pos = QUEUE.filter(qDone).length; return S.pos; }
const T = id => IX.lib.find(l => l.id === id);
// Quiz levels: 1 = the original recall check, 2 = apply it to a real situation, 3 = judgment (near misses, subtle misuse).
// The first check after learning is level 2; a right answer moves the technique up, a miss at level 3 drops it back to 2.
// Levels: 2 Apply, 3 Judgment, 4 Expert. Each question carries a note on every option (x), so a miss shows why your pick was wrong
// and why the others were. Your skill level sets the floor: from skill level 3 you start at Judgment, from 7 at Expert.
function qSet(t) {
  if (t._qs) return t._qs;
  const fx = IX.qfx || {}, e2 = (IX.qx2 || {})[t.t] || {};
  const x = ((IX.qx || {})[t.t] || []).map(a => { const o = a[2].slice(), k = t.t + "|" + a[0]; if (fx[k]) o[a[3]] = fx[k]; return { l: a[0], q: a[1], o, a: a[3], w: a[4], x: (e2.x || {})[a[0]] || null }; });
  (e2.more || []).forEach((m, j) => { const o = m[2].slice(), f = (IX.qx2f || {})[t.t + "|" + j] || {};
    for (const [i, v] of Object.entries(f)) { if (i === "c") o[m[3]] = v; else if (+i !== m[3]) o[+i] = v; }
    x.push({ l: m[0], q: m[1], o, a: m[3], w: m[4], x: m[5] || null }); });
  return (t._qs = { base: t.q.map(a => ({ l: 1, q: a[0], o: a[1], a: a[2], w: a[3], x: null })), x });
}
const qFloor = t => { const L = lvl((S.xp || {})[t.sk] || 0); return L >= 7 ? 4 : L >= 3 ? 3 : 2; };
const qTop = t => Math.max(2, ...qSet(t).x.map(q => q.l));
const qLvl = id => { const t = T(id); return Math.min(qTop(t), Math.max(((S.qlv || {})[id]) || 2, qFloor(t))); };
// Several questions per level rotate, so the same one doesn't come back until the others have had a turn.
function qFor(t, lvl, turn) {
  const s = qSet(t); if (!s.x.length) return s.base[lvl >= 2 && s.base[1] ? 1 : 0];
  let pool = s.x.filter(q => q.l === lvl); if (!pool.length) pool = s.x.filter(q => q.l === Math.min(lvl, qTop(t))); if (!pool.length) pool = s.x;
  const n = turn != null ? turn : (((S.qseen || {})[t.id]) || 0); return pool[n % pool.length];
}
function qResult(id, lvl, ok, redo) {
  const t = T(id); S.qlv = S.qlv || {}; S.qseen = S.qseen || {}; const turn = S.qseen[id] || 0; S.qseen[id] = turn + 1;
  if (!ok && !redo) { S.qmiss = S.qmiss || []; if (!S.qmiss.some(m => m.id === id && m.l === lvl && m.turn === turn && !m.done)) S.qmiss.push({ id, l: lvl, turn, d: today(), u: uid() }); }
  S.qlv[id] = ok ? Math.min(qTop(t), lvl + 1) : Math.max(qFloor(t), lvl - 1);
}
// After answering: the note on your pick, then a tap to see why every other option is right or wrong.
function qWhy(q, pick, order) {
  const mine = pick !== q.a && q.x && q.x[pick] ? `<p class="small"><b>Your pick:</b> ${esc(q.x[pick])}</p>` : "";
  const all = q.x ? `<details class="qwhy"><summary>Why each option is right or wrong</summary>${order.map(i => `<p class="small"><b>${i === q.a ? "✓" : "✗"} ${esc(q.o[i])}</b><br>${esc(i === q.a ? q.w : q.x[i] || "")}</p>`).join("")}</details>` : "";
  return mine + all;
}
function qOrder(n, seed) { const rnd = seeded(seed), o = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; }
const LVL = ["", "Recall", "Apply", "Judgment", "Expert"];
const CH = id => IX.ch.find(c => c.id === id);

/* ============ Checkpoints (v32) ============ */
// One per skill per tier. When you've learned every technique in a tier, a checkpoint unlocks: a conversation
// with an AI examiner in situations you've never seen, where it never names the technique. Passing it unlocks
// that skill's next tier on your path. Results live in the play history, so they sync like everything else.
const TEST_PASS = 4;
const isTest = id => /^t-[a-z]\d$/.test(id || "");
const testId = (sk, tier) => "t-" + sk + tier;
const TEST = id => { if (!isTest(id)) return null; const sk = id[2], tier = +id[3];
  const techs = IX.lib.filter(t => t.sk === sk && t.tier === tier); if (!techs.length || !SK[sk]) return null;
  const last = !IX.lib.some(t => t.sk === sk && t.tier > tier);
  return { id, sk, tier, techs, last, t: `${SK[sk].name} · ${TIER[tier]} checkpoint` }; };
function testState(id) {
  const tries = (S.history || []).filter(h => h.type === "test" && h.id === id);
  const pass = tries.filter(h => h.pass).sort((a, b) => (a.at || 0) - (b.at || 0))[0];
  const last = tries.sort((a, b) => (b.at || 0) - (a.at || 0))[0];
  return { tries: tries.length, passed: pass ? pass.d : null, best: tries.reduce((m, h) => Math.max(m, h.avg || h.score || 0), 0), last: last ? last.d : null };
}
const testsFor = sk => [1, 2, 3].map(tr => TEST(testId(sk, tr))).filter(Boolean);
const tierLearned = (sk, tier) => IX.lib.filter(t => t.sk === sk && t.tier === tier && S.learned[t.id]).length;
// Status: locked (still learning the tier), ready, cooldown (not passed today; retake tomorrow), passed
function testStatus(id) {
  const x = TEST(id), st = testState(id);
  if (st.passed) return "passed";
  if (tierLearned(x.sk, x.tier) < x.techs.length) return "locked";
  if (st.last === today()) return "cooldown";
  return "ready";
}
function readyTest(sk) { const x = testsFor(sk).find(x => testStatus(x.id) === "ready"); return x ? x.id : null; }
// A technique is held back on the path until the checkpoint for the tier before it is passed.
function heldBack(id) { const t = T(id); if (!t || t.tier <= 1 || !S.learned) return false; return !testState(testId(t.sk, t.tier - 1)).passed; }
function pickTest() {
  const fs = focusOn() && focusSkill();
  if (fs) { const r = readyTest(fs); return r ? { type: "test", id: r } : null; }
  for (const k of ORDER) { const r = readyTest(k); if (r) return { type: "test", id: r }; }
  return null;
}

/* ============ State ============ */
const blank = () => ({
  v: 1, xp: { q: 0, c: 0, e: 0, n: 0, s: 0, v: 0 }, pos: 0, learned: {}, spoken: {}, chDone: {},
  log: {}, reviews: {}, missions: [], answers: {}, history: [], cur: null,
  mem: {}, lastMain: "new", redoRun: 0, removed: [], xpDev: {}, legacyOwner: "", reps: [], repsGone: [],
  days: {}, takes: [], stories: [], letters: {}, lessons: [],
  settings: { apiKey: "", provider: "anthropic", model: "", gradeApp: "claude", rate: 1, voice: "", transcript: true, ghToken: "", gistId: "", lastSync: 0 }, started: null, savedAt: 0
});
let S = blank();
try { const raw = localStorage.getItem(KEY); if (raw) S = deepMerge(blank(), JSON.parse(raw)); } catch (e) {}
function deepMerge(a, b) { for (const k in b) { if (b[k] && typeof b[k] === "object" && !Array.isArray(b[k]) && a[k] && typeof a[k] === "object") a[k] = deepMerge(a[k], b[k]); else a[k] = b[k]; } return a; }
function save() { S.savedAt = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast("Couldn't save. Storage may be full."); } }

/* ============ Off-phone copies ============ */
// A shareable snapshot never includes secrets (API key, GitHub token).
function nextUpInfo() {
  try {
    const it = nextItem(), t = it.type === "challenge" ? null : T(it.id);
    const firstSentence = x => (String(x).match(/^.*?[.!?](\s|$)/) || [x])[0].trim();
    return { title: itemTitle(it), skill: itemSkills(it).map(k => SK[k].name).join(" + "), label: itemLabel(it), tip: t ? firstSentence(t.idea) : firstSentence(CH(it.id).scene) };
  } catch (e) { return null; }
}
function moveInfo() {
  try { const m = currentMove(); if (!m) return null; const t = T(m.id), lg = loggedToday();
    return { text: missionText({ text: t.m }), when: IX.when[m.id].u, title: t.t, since: m.since, loggedOn: lg ? lg.d : null }; } catch (e) { return null; }
}
function snapshot() { return JSON.stringify(Object.assign({}, S, { nextUp: nextUpInfo(), move: moveInfo(), surpDone: surpriseDone() ? today() : null, learnedN: Object.keys(S.learned).length, surpOff: !!S.settings.surpOff, lastReplay: lastReplay() || null, vacation: vacRange() || null, settings: Object.assign({}, S.settings, { apiKey: "", ghToken: "", gymTok: "", vapidPrivate: "" }) })); }
function adopt(j) {
  const keep = { apiKey: S.settings.apiKey, ghToken: S.settings.ghToken, gistId: S.settings.gistId, lastSync: S.settings.lastSync, gymTok: S.settings.gymTok };
  S = deepMerge(blank(), j);
  Object.assign(S.settings, keep);
  if (typeof initLedger === "function" && typeof DEVICE !== "undefined") initLedger();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
}
/* ---- Multi-device: each device keeps its own XP ledger so merging never double-counts ---- */
const DEV_KEY = "intersection.device";
let DEVICE = ""; try { DEVICE = localStorage.getItem(DEV_KEY) || ""; if (!DEVICE) { DEVICE = "d" + Math.random().toString(36).slice(2, 10); localStorage.setItem(DEV_KEY, DEVICE); } } catch (e) { DEVICE = "d0"; }
// XP is computed from the play history plus completed missions. Those records merge cleanly across devices
// (a union with no duplicates), so XP can never be double-counted or lost by a sync.
function deriveXP() {
  const t = { q: 0, c: 0, e: 0, n: 0, s: 0, v: 0 };
  const sks = id => { if (isTest(id)) return [id[2]]; const x = T(id); if (x) return [x.sk]; const c = CH(id); return c ? c.sk : []; };
  for (const h of S.history || []) { const ks = sks(h.id); if (!ks.length || !h.xp) continue; const each = Math.round(h.xp / ks.length); ks.forEach(k => t[k] = Math.max(0, t[k] + each)); }
  for (const m of S.missions || []) if (m.done && m.awarded) { const x = T(m.id); if (x) t[x.sk] += 15; }
  if (S.cur && !S.cur.finished && S.cur.gained) { const ks = sks(S.cur.item.id); ks.forEach(k => t[k] += Math.round(S.cur.gained / ks.length)); }
  return t;
}
function sumXP() { const t = { q: 0, c: 0, e: 0, n: 0, s: 0, v: 0 }; for (const d of Object.values(S.xpDev || {})) for (const k in t) t[k] += d[k] || 0; S.xp = t; }
function initLedger() {
  S.xp = deriveXP(); return;
  S.xpDev = S.xpDev || {};
  if (!Object.keys(S.xpDev).length && Object.values(S.xp).some(v => v)) S.xpDev[DEVICE] = Object.assign({}, S.xp);
  S.xpDev[DEVICE] = S.xpDev[DEVICE] || { q: 0, c: 0, e: 0, n: 0, s: 0, v: 0 };
  sumXP();
}
S.missions.forEach(m => { if (m.done && m.awarded === undefined) m.awarded = true; });
for (const [id, r] of Object.entries(S.mem || {})) if (r.fives === undefined) r.fives = (S.history || []).filter(h => h.id === id && h.score === 5).length;
initLedger();
// Merge another device's progress into this one: union of history, latest of each record, never losing plays.
function mergeStates(L, R) {
  const maxDate = (a, b) => (!a ? b : !b ? a : a > b ? a : b);
  const M = JSON.parse(JSON.stringify(L));
  for (const [d, n] of Object.entries(R.log || {})) M.log[d] = Math.max(M.log[d] || 0, n);
  for (const f of ["learned", "spoken", "chDone"]) { M[f] = M[f] || {}; for (const [k, v] of Object.entries(R[f] || {})) M[f][k] = maxDate(M[f][k], v); }
  const better = (a, b) => (!a ? b : !b ? a : ((b.n || 0) > (a.n || 0) || ((b.n || 0) === (a.n || 0) && (b.at || b.due || "") > (a.at || a.due || ""))) ? b : a);
  for (const f of ["mem", "reviews"]) { M[f] = M[f] || {}; for (const [k, v] of Object.entries(R[f] || {})) M[f][k] = better(M[f][k], v); }
  M.answers = Object.assign({}, R.answers || {}, M.answers || {});
  if (!M.takeCur && R.takeCur && !(M.takes || []).some(t => t.q === R.takeCur.q)) M.takeCur = R.takeCur;
  M.qlv = M.qlv || {}; for (const [k, v] of Object.entries(R.qlv || {})) M.qlv[k] = Math.max(M.qlv[k] || 0, v); // quiz level per technique
  const mm = new Map(); for (const x of (R.qmiss || []).concat(M.qmiss || [])) { const o = mm.get(x.u); mm.set(x.u, !o ? x : (x.mt || 0) !== (o.mt || 0) ? ((x.mt || 0) > (o.mt || 0) ? x : o) : o.done ? o : x); } M.qmiss = [...mm.values()]; // latest change wins, so a reopened miss stays open
  M.wrapsSeen = Object.assign({}, R.wrapsSeen || {}, M.wrapsSeen || {});
  M.qseen = M.qseen || {}; for (const [k, v] of Object.entries(R.qseen || {})) M.qseen[k] = Math.max(M.qseen[k] || 0, v);
  const ms = new Map((M.missions || []).map(m => [m.key, m]));
  for (const m of R.missions || []) { const a = ms.get(m.key); if (!a || (m.done && !a.done) || (!a.done && !m.done && (m.mt || 0) > (a.mt || 0))) ms.set(m.key, m); }
  M.missions = [...ms.values()].sort((a, b) => (a.key > b.key ? 1 : -1)).slice(-500);
  const hk = h => h.u || [h.d, h.type, h.id, h.xp, h.score, h.kind, h.at || ""].join("|");
  M.removed = [...new Set([...(M.removed || []), ...(R.removed || [])])];
  M.repsGone = [...new Set([...(M.repsGone || []), ...(R.repsGone || [])])];
  const rs = new Map((M.reps || []).map(r => [r.u, r])); for (const r of R.reps || []) if (!rs.has(r.u) || (r.mt || 0) > (rs.get(r.u).mt || 0)) rs.set(r.u, r); // an edited note (newer mt) wins
  M.reps = [...rs.values()].filter(r => !M.repsGone.includes(r.u)).sort((a, b) => (a.at || 0) - (b.at || 0));
  mergeDay(M, L, R);
  const hs = new Map((M.history || []).map(h => [hk(h), h])); for (const h of R.history || []) { const o = hs.get(hk(h)); if (!o || (h.mt || 0) > (o.mt || 0)) hs.set(hk(h), h); }
  M.history = [...hs.values()].filter(h => !M.removed.includes(hk(h))).sort((a, b) => (a.d > b.d ? 1 : a.d < b.d ? -1 : 0)).slice(-5000);
  M.xpDev = M.xpDev || {};
  for (const [dev, x] of Object.entries(R.xpDev || {})) { if (dev === DEVICE) continue; const a = M.xpDev[dev] || {}; M.xpDev[dev] = {}; for (const k of ORDER) M.xpDev[dev][k] = Math.max(a[k] || 0, x[k] || 0); }
  // A pre-multi-device backup carries one unnamed XP ledger. The device it came from claims it (legacyOwner) and from then on
  // its own named ledger replaces it everywhere, so it's never counted twice or dropped by guesswork.

  M.pos = Math.max(M.pos || 0, R.pos || 0);
  // Focus week: the newer one wins (a later start, or more progress in the same week).
  if (R.focus && R.focus.sk && (!M.focus || R.focus.start > M.focus.start || (R.focus.start === M.focus.start && (R.focus.n || 0) > (M.focus.n || 0)))) M.focus = R.focus;
  if (!M.started || (R.started && R.started < M.started)) M.started = R.started;
  if ((R.savedAt || 0) > (M.savedAt || 0)) { M.lastMain = R.lastMain; M.redoRun = R.redoRun; }
  M.savedAt = Math.max(M.savedAt || 0, R.savedAt || 0);
  // Vacation dates: the newer setting wins (set here, or picked up from the gym app on any device).
  if ((R.vacAt || 0) > (M.vacAt || 0)) { M.vac = R.vac; M.vacAt = R.vacAt; }
  if ((R.gymVacAt || 0) > (M.gymVacAt || 0)) { M.gymVac = R.gymVac; M.gymVacAt = R.gymVacAt; }
  return M;
}

// Cloud copy: a private GitHub Gist under the user's own account.
const GIST_FILE = "intersection-progress.json", GIST_DESC = "Intersection app progress (auto-synced)";
function gh(path, opts = {}) {
  return fetch("https://api.github.com" + path, Object.assign({}, opts, { headers: Object.assign({ "Authorization": "Bearer " + S.settings.ghToken.trim(), "Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" }, opts.headers || {}) })).then(r => {
    // Remember when GitHub stops accepting the key, so the app can say so instead of claiming it's synced.
    if (path.startsWith("/gists/")) { const bad = r.status === 401 || r.status === 404 ? r.status : 0; if ((S.settings.syncErr || 0) !== bad) { S.settings.syncErr = bad; save(); if (view === "today" || view === "settings") setTimeout(render, 0); } }
    return r;
  });
}
async function ghConnect() {
  const me = await gh("/user"); if (!me.ok) throw new Error(me.status === 401 ? "GitHub rejected that token. Check it and try again." : "Couldn't reach GitHub (" + me.status + ").");
  let id = "";
  const list = await gh("/gists?per_page=100"); if (list.ok) { const gs = await list.json(); const g = gs.find(x => x.files && x.files[GIST_FILE]); if (g) id = g.id; }
  if (!id) {
    const r = await gh("/gists", { method: "POST", body: JSON.stringify({ description: GIST_DESC, public: false, files: { [GIST_FILE]: { content: snapshot() } } }) });
    if (!r.ok) throw new Error(r.status === 403 || r.status === 404 ? "The token needs the 'gist' permission." : "Couldn't create the backup (" + r.status + ").");
    id = (await r.json()).id;
  }
  S.settings.gistId = id; save();
  return syncPull(true);
}
let syncTimer = null, syncing = false;
function syncSoon() { if (!S.settings.ghToken || !S.settings.gistId) return; clearTimeout(syncTimer); syncTimer = setTimeout(syncPush, 1500); }
async function syncPush() {
  if (!S.settings.ghToken || !S.settings.gistId || syncing) return;
  syncing = true;
  try {
    const r = await gh("/gists/" + S.settings.gistId, { method: "PATCH", keepalive: true, body: JSON.stringify({ files: { [GIST_FILE]: { content: snapshot() } } }) });
    if (r.ok) { S.settings.lastSync = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  } catch (e) {} finally { syncing = false; }
  if (view === "settings") render();
}
// On open: if the cloud copy is newer (e.g. new phone or reinstall), use it; otherwise upload ours.
async function syncPull(announce) {
  if (!S.settings.ghToken || !S.settings.gistId) return;
  try {
    const r = await gh("/gists/" + S.settings.gistId, { cache: "no-store" }); if (!r.ok) return;
    const g = await r.json(), f = g.files && g.files[GIST_FILE]; if (!f) return;
    let content = f.content;
    if (f.truncated && f.raw_url) content = await (await fetch(f.raw_url)).text();
    const remote = JSON.parse(content);
    if (!remote.xp) { await syncPush(); return; }
    // Older backups (before multi-device) have no XP ledger: treat their XP as one other device.
    if (!remote.xpDev || !Object.keys(remote.xpDev).length) {
      remote.xpDev = { legacy: remote.xp };
    }
    const before = JSON.stringify([S.log, S.pos, S.xpDev, Object.keys(S.mem).length, S.reps, S.history.length, S.days, S.takes, S.stories, S.letters, S.lessons]);
    const keepSettings = S.settings, keepCur = S.cur, keepTree = S.treeSeen;
    const hadLocal = Object.keys(S.log).length > 0;
    let merged = mergeStates(S, remote);
    S = deepMerge(blank(), merged); S.settings = keepSettings; S.cur = keepCur; S.treeSeen = keepTree;
    initLedger();
    S.xp = deriveXP(); syncPos();
    S.settings.lastSync = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
    const changed = before !== JSON.stringify([S.log, S.pos, S.xpDev, Object.keys(S.mem).length, S.reps, S.history.length, S.days, S.takes, S.stories, S.letters, S.lessons]);
    if (changed && view !== "session" && !FULLSCREEN.includes(view) && !/TEXTAREA|INPUT/.test((document.activeElement || {}).tagName || "")) render();
    await syncPush();
    if (announce) toast(changed ? "Synced with your other devices" : "Cloud backup connected");
  } catch (e) {}
}
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}

/* ============ Helpers ============ */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = n => String(n).padStart(2, "0");
const dkey = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const today = () => dkey(new Date());
const addDays = (k, n) => { const d = new Date(k + "T12:00:00"); d.setDate(d.getDate() + n); return dkey(d); };
// Level k spans 100 + 50·(k−1) XP, so early bars move steadily (a +15 mission is ~15% of level 1, not 60%).
const lvlFloor = L => 100 * (L - 1) + 25 * (L - 1) * (L - 2);
const lvl = xp => { let L = 1; while (lvlFloor(L + 1) <= xp) L++; return L; };
const rank = L => L >= 11 ? "Master" : L >= 8 ? "Expert" : L >= 5 ? "Practitioner" : L >= 3 ? "Apprentice" : "Novice";
function lvlPct(xp) { const L = lvl(xp), a = lvlFloor(L), b = lvlFloor(L + 1); return Math.round((xp - a) / (b - a) * 100); }
function streak() { let d = today(), n = 0; if (!S.log[d]) d = addDays(d, -1); while (S.log[d] || isRest(d)) { if (S.log[d]) n++; d = addDays(d, -1); } return n; }
function bestStreak() { const ks = Object.keys(S.log).sort(); let best = 0, run = 0, prev = null; for (const k of ks) { run = prev && addDays(prev, 1) === k ? run + 1 : 1; best = Math.max(best, run); prev = k; } return best; }
function toast(t) { const el = $("#toast"); if (!el.hidden && el.querySelector(".undo")) { setTimeout(() => toast(t), 5200); return; } el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => el.hidden = true, 2600); }
function addXP(sks, n) { const list = Array.isArray(sks) ? sks : [sks]; const each = Math.round(n / list.length);
  { const before0 = Object.fromEntries(list.map(k => [k, lvl(S.xp[k] || 0)])); list.forEach(k => S.xp[k] = Math.max(0, (S.xp[k] || 0) + each));
    setTimeout(() => list.forEach(k => { const L = lvl(S.xp[k] || 0); if (L > before0[k]) toast(`🎉 ${SK[k].name} reached Level ${L} · ${rank(L)}`); }), 0); return n; }
  const before = Object.fromEntries(list.map(k => [k, lvl(S.xp[k] || 0)]));
  setTimeout(() => list.forEach(k => { const L = lvl(S.xp[k] || 0); if (L > before[k]) toast(`🎉 ${SK[k].name} reached Level ${L} · ${rank(L)}`); }), 0); const mine = (S.xpDev = S.xpDev || {})[DEVICE] || (S.xpDev[DEVICE] = { q: 0, c: 0, e: 0, n: 0, s: 0, v: 0 }); list.forEach(k => mine[k] = Math.max(0, (mine[k] || 0) + each)); sumXP(); return n; }
function seeded(seed) { let x = Math.abs(seed) % 2147483647 || 7; return () => (x = x * 16807 % 2147483647) / 2147483647; }
function hash(s) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return h; }
function itemSkills(item) { if (item.type === "replay") return ["c"]; return isTest(item.id) ? [item.id[2]] : item.type === "challenge" ? CH(item.id).sk : [T(item.id).sk]; }
function itemTitle(item) { if (item.type === "replay") return "Replay your week"; return isTest(item.id) ? TEST(item.id).t : item.type === "challenge" ? CH(item.id).t : T(item.id).t; }
const typeLabel = { replay: "Weekly replay", surprise: "Surprise situation", test: "Checkpoint · prove it in new situations", learn: "Learn + drill", speak: "Speaking drill", challenge: "Intersection challenge", mastery: "Mastery round", redo: "Strengthen" };
function itemLabel(item) {
  if (item.featured) return "New technique, added for you";
  if (item.redo) { const r = S.mem[item.id]; return "Strengthen" + (item.v ? " · " + VARY_LABEL[item.v] : "") + (r && r.last ? " · last " + r.last + "/5" : ""); }
  return typeLabel[item.mastery ? "mastery" : item.type];
}

/* ============ Speech (TTS) ============ */
let voices = [];
// iOS ships joke voices (Bells, Bubbles, Zarvox…) and low-quality "compact" voices. Keep only real English voices.
const NOVELTY = /Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Deranged|Good News|Hysterical|Jester|Junior|Kathy|Organ|Pipe Organ|Princess|Ralph|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred|Grandma|Grandpa|Eddy|Flo|Reed|Rocko|Sandy|Shelley/i;
function loadVoices() { try { voices = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang) && !NOVELTY.test(v.name)); } catch (e) {} }
if ("speechSynthesis" in window) { loadVoices(); speechSynthesis.onvoiceschanged = () => { loadVoices(); if (view === "settings") render(); }; }
function pickVoice() {
  if (!voices.length) loadVoices();
  const rank = v => (/premium/i.test(v.name) ? 3 : /enhanced/i.test(v.name) ? 2 : 0) + (/en-US/i.test(v.lang) ? 1 : 0) + (/Ava|Samantha|Zoe|Evan|Nathan|Allison/i.test(v.name) ? 0.5 : 0);
  return voices.slice().sort((a, b) => rank(b) - rank(a))[0];
}
// iOS: web audio is muted by the silent switch unless the audio session is "playback".
function setAudioSession(type) { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch (e) {} }
let ttsActive = false, ttsUtt = null, ttsCheck = null;
function say(text, btn) {
  if (!("speechSynthesis" in window)) { toast("This browser can't read aloud."); return; }
  const synth = window.speechSynthesis;
  if (ttsActive) { ttsActive = false; synth.cancel(); $$(".speakbtn").forEach(b => b.classList.remove("on")); return; }
  setAudioSession("playback");
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  ttsUtt = u; // keep a reference: iOS can drop utterances that get garbage-collected
  const v = pickVoice(); if (v) u.voice = v;
  u.lang = v ? v.lang : "en-US"; u.rate = S.settings.rate || 1; u.volume = 1;
  let started = false;
  u.onstart = () => { started = true; ttsActive = true; if (btn) btn.classList.add("on"); };
  u.onend = u.onerror = () => { ttsActive = false; if (btn) btn.classList.remove("on"); };
  ttsActive = true;
  synth.speak(u);
  try { synth.resume(); } catch (e) {}
  clearTimeout(ttsCheck);
  ttsCheck = setTimeout(() => { if (!started && !synth.speaking) { ttsActive = false; toast("No sound? Check your volume, or turn off Silent mode, then tap Listen again."); } }, 2500);
}
const speakIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>`;
const listenBtn = (id, label = "Listen") => `<button class="speakbtn" data-say="${id}" data-label="${label}">${speakIcon}<span class="t mono">${label}</span></button>`;
const sayTexts = {}, sayClips = {};
const NARRATORS = { heart: { name: "Heart · warm, female", dir: "" }, michael: { name: "Michael · calm, male", dir: "m" } };
// Pre-recorded narration (audio/<key>.mp3). Plays through Silent mode; falls back to the device voice if a clip is missing.
// Lock the bottom safe-area once. Safari changes env(safe-area-inset-bottom) as its toolbar hides and
// shows while scrolling, which made the tab bar's spacing jump. Keep the largest value seen; recheck on rotation.
(function lockSafeArea() {
  const probe = document.createElement("div");
  probe.style.cssText = "position:fixed;visibility:hidden;pointer-events:none;height:0;padding-bottom:env(safe-area-inset-bottom)";
  document.documentElement.appendChild(probe);
  let max = 0, w = innerWidth;
  const measure = reset => { if (reset) max = 0; const v = parseFloat(getComputedStyle(probe).paddingBottom) || 0; if (v > max) { max = v; document.documentElement.style.setProperty("--sab", v + "px"); } };
  measure(true);
  addEventListener("orientationchange", () => setTimeout(() => measure(true), 300));
  addEventListener("resize", () => { if (innerWidth !== w) { w = innerWidth; measure(true); } else measure(false); });
  if (!max) document.documentElement.style.setProperty("--sab", "0px");
})();
// Keep the bottom tab bar glued to the bottom of what's on screen. On recent iOS the layout viewport (what
// position:fixed uses) can drift from the visible screen while you scroll, so the bar crept upward. Measure the
// gap on every scroll/resize and shift the bar by it. Paused while typing, when the keyboard owns the bottom.
(function pinBar(){const vv=window.visualViewport, R=document.documentElement;
  // The bottom bar is position:fixed. On iOS the layout viewport can sit a little off the visible screen, so the bar needs a steady
  // nudge to line up with the real bottom edge. That nudge is measured only when things are at rest (on load, after scrolling stops,
  // after the keyboard closes), never during a scroll, so the bar never moves while you scroll.
  const edit=()=>{const a=document.activeElement; return !!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))};
  let last=null, t=0;
  const gap=()=>{if(!vv) return 0; let b=Math.round(vv.offsetTop+vv.height-innerHeight); if(Math.abs(b)<2||Math.abs(b)>420) b=0; return b};
  const apply=()=>{R.classList.toggle("kb",edit()); if(edit()) return; const b=gap(); if(b!==last){last=b; R.style.setProperty("--vvb",b+"px")}};
  const settle=(ms=350)=>{clearTimeout(t); t=setTimeout(apply,ms)};
  addEventListener("scroll",()=>settle(),{passive:true}); if(vv) vv.addEventListener("resize",()=>settle());
  document.addEventListener("focusin",()=>R.classList.toggle("kb",edit()));
  document.addEventListener("focusout",()=>{settle(80); setTimeout(apply,400); setTimeout(apply,900)});
  document.addEventListener("visibilitychange",()=>{if(!document.hidden) settle(200)});
  apply(); setTimeout(apply,500); setTimeout(apply,1500)})();
const player = new Audio(); player.preload = "none";
// List of recorded clips per voice (audio/index.json, rebuilt whenever narration is added).
let CLIPS = null;
fetch("audio/index.json", { cache: "no-cache" }).then(r => r.ok ? r.json() : null).then(j => { if (j && j.f) CLIPS = j; }).catch(() => {});
let playerBtn = null;
function clearPlaying() { $$(".speakbtn").forEach(b => { b.classList.remove("on"); const sp = b.querySelector(".t"); if (sp) sp.textContent = b.dataset.label; }); playerBtn = null; }
player.onended = player.onpause = clearPlaying;
// Show elapsed time on the button so it's obvious whether audio is actually playing
player.ontimeupdate = () => { if (playerBtn) { const sp = playerBtn.querySelector(".t"); if (sp) sp.textContent = fmtTime(Math.floor(player.currentTime)) + " / " + (isFinite(player.duration) ? fmtTime(Math.floor(player.duration)) : "…"); } };
function playClip(key, text, btn) {
  try { speechSynthesis.cancel(); } catch (e) {}
  if (playerBtn === btn && !player.paused) { player.pause(); return; }
  setAudioSession("playback");
  clearPlaying();
  let nar = NARRATORS[S.settings.narrator] || NARRATORS.heart;
  // Known-missing clip: speak with the device voice right away, inside the tap. iOS blocks speech
  // started later from a failed audio load, which is why Listen used to go silent.
  if (CLIPS) {
    const has = d => (CLIPS[d || "f"] || []).includes(key);
    if (!has(nar.dir)) { if (has("")) nar = NARRATORS.heart; else { clearPlaying(); say(text, btn); return; } }
  }
  let triedDefault = !nar.dir;
  player.onerror = () => {
    if (!triedDefault) { triedDefault = true; player.src = "audio/" + key + ".mp3"; player.play().catch(() => {}); return; }
    clearPlaying(); say(text, btn);
  };
  player.src = "audio/" + (nar.dir ? nar.dir + "/" : "") + key + ".mp3";
  player.defaultPlaybackRate = player.playbackRate = S.settings.rate || 1;
  playerBtn = btn; if (btn) btn.classList.add("on");
  const p = player.play();
  if (p && p.catch) p.catch(err => { if (err && err.name === "NotAllowedError") { clearPlaying(); toast("Tap Listen again to play."); } });
}

/* ============ Recording ============ */
const Rec = { stream: null, mr: null, chunks: [], url: null, recog: null, final: "", interim: "", t0: 0, timer: null, secs: 0, on: false };
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
async function startRec() {
  Rec.final = ""; Rec.interim = ""; Rec.secs = 0; Rec.chunks = [];
  if (Rec.url) { URL.revokeObjectURL(Rec.url); Rec.url = null; }
  try {
    setAudioSession("play-and-record");
    Rec.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (e) {
    toast("Microphone blocked. Allow it in Settings, or type your answer instead.");
    return false;
  }
  try {
    const mime = window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported("audio/mp4") ? "audio/mp4" : (window.MediaRecorder && MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "");
    Rec.mr = new MediaRecorder(Rec.stream, mime ? { mimeType: mime } : undefined);
    Rec.mr.ondataavailable = e => { if (e.data && e.data.size) Rec.chunks.push(e.data); };
    Rec.mr.onstop = () => {
      if (Rec.chunks.length) { Rec.url = URL.createObjectURL(new Blob(Rec.chunks, { type: Rec.mr.mimeType || "audio/mp4" })); }
      const a = $("#playback"); if (a && Rec.url) { a.src = Rec.url; a.hidden = false; }
    };
    Rec.mr.start(250);
  } catch (e) { Rec.mr = null; }
  if (SR && S.settings.transcript) {
    try {
      const r = new SR(); Rec.recog = r;
      r.lang = "en-US"; r.continuous = true; r.interimResults = true;
      r.onresult = ev => {
        let interim = "";
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const res = ev.results[i];
          if (res.isFinal) Rec.final += res[0].transcript.trim() + " "; else interim += res[0].transcript;
        }
        Rec.interim = interim;
        const el = $("#liveText"); if (el) el.textContent = (Rec.final + interim).trim() || "Listening…";
      };
      r.onerror = () => {};
      // iOS ends recognition often; restart gently, never in a tight loop
      r.onend = () => {
        if (!Rec.on || Rec.recog !== r) return;
        const now = Date.now();
        if (Rec.restarts >= 6 || now - (Rec.lastRestart || 0) < 1500) return;
        Rec.restarts++; Rec.lastRestart = now;
        setTimeout(() => { if (Rec.on && Rec.recog === r) { try { r.start(); } catch (e) {} } }, 300);
      };
      r.start();
    } catch (e) { Rec.recog = null; }
  }
  Rec.on = true; Rec.t0 = Date.now(); Rec.restarts = 0;
  clearTimeout(Rec.cap); Rec.cap = setTimeout(() => { if (Rec.on) finishRecording(); }, 180000);
  Rec.timer = setInterval(() => { Rec.secs = Math.round((Date.now() - Rec.t0) / 1000); const t = $("#recTime"); if (t) t.textContent = fmtTime(Rec.secs); }, 250);
  return true;
}
function finishRecording() {
  clearTimeout(Rec.cap);
  const text = stopRec();
  if (typeof recordDelivery === "function") recordDelivery(text, Rec.secs);
  if (view === "library" && typeof prac !== "undefined" && prac) { if (text) prac.said = ((prac.said || "") + " " + text).trim(); render(); return; }
  if (view === "case" || view === "wcase") { if (S.caseRun && text) S.caseRun.say = ((S.caseRun.say || "").trim() + " " + text).trim(); save(); render(); return; }
  if (sess) {
    const st = curStep();
    if (st === "drill" && sess.item.type === "learn") { if (text) sess.draft = (sess.draft ? sess.draft.trim() + " " : "") + text; }
    else if (st === "pushback") { if (text) sess.pbAns = (sess.pbAns ? sess.pbAns.trim() + " " : "") + text; }
    else if (st === "grade" && sess.redo) { sess.redoDone = true; award(itemSkills(sess.item), 5); toast("That's the rep. Second tries are where it sticks."); }
    else { sess.secs = Rec.secs; sess.transcript = text; }
    save();
  }
  if (view === "session") render();
}
function stopRec() {
  Rec.on = false; clearInterval(Rec.timer);
  Rec.secs = Math.max(1, Math.round((Date.now() - Rec.t0) / 1000));
  try { Rec.mr && Rec.mr.state !== "inactive" && Rec.mr.stop(); } catch (e) {}
  try { Rec.recog && Rec.recog.stop(); } catch (e) {}
  setTimeout(() => { try { Rec.stream && Rec.stream.getTracks().forEach(t => t.stop()); } catch (e) {} setAudioSession("playback"); }, 300);
  return (Rec.final + " " + Rec.interim).replace(/\s+/g, " ").trim();
}
const fmtTime = s => Math.floor(s / 60) + ":" + pad(s % 60);
const FILLERS = /\b(um+|uh+|erm|like|you know|basically|actually|kind of|sort of|i mean)\b/gi;
function speechMetrics(text, secs) {
  const words = (text.match(/\b[\w']+\b/g) || []).length;
  const fillers = (text.match(FILLERS) || []).length;
  const wpm = secs ? Math.round(words / secs * 60) : 0;
  return { words, fillers, wpm };
}

/* ============ AI grading ============ */
function gradeContext(item) {
  if (item.type === "challenge") {
    const c = CH(item.id);
    return { skill: c.sk.map(k => SK[k].name).join(" + "), technique: "Cross-skill challenge: " + c.t, idea: "", task: c.scene + "\nTask: " + c.ask, rubric: c.rub, model: c.model };
  }
  const t = T(item.id);
  if (item.type === "learn") return { skill: SK[t.sk].name, technique: t.t + " (" + t.src + ")", idea: t.idea, task: t.drill, rubric: t.steps, model: t.model };
  const d = variantScene(item);
  return { skill: SK[t.sk].name, technique: t.t + " (" + t.src + ")", idea: t.idea, task: d.scene + "\nTask: " + d.ask, rubric: d.rub, model: d.model };
}
function gradePrompt(item, answer, spoken) {
  const g = gradeContext(item);
  if (/\nPushback: "/.test(answer || "")) g.rubric = (g.rubric || []).concat(["Holds up under the pushback: answers it directly and builds on the first answer"]);
  return `You're a demanding but encouraging coach helping a young professional (works in AI strategy, aiming for AI product management) master the skill: ${g.skill}.
Technique: ${g.technique}
${g.idea ? "Core idea: " + g.idea + "\n" : ""}Exercise: ${g.task}
Rubric: ${g.rubric.map((r, i) => (i + 1) + ") " + r).join("  ")}
${g.model ? "Reference answer (one good version, not the only one): " + g.model : "There is no reference answer for this one; judge it against the rubric and the technique."}

My ${spoken ? "spoken answer (speech-to-text transcript, so ignore small transcription errors)" : "answer"}:
"""${answer}"""

Grade me honestly against the rubric. Reply in this exact format, plain text, under 150 words:
Score: N/5
What worked: one sentence.
Fix: the single most important improvement.
Stronger version: my answer rewritten, as short as possible.`;
}
// Instant in-app grading with any provider's API key (the key stays on this phone).
const PROVIDERS = {
  anthropic: { name: "Anthropic (Claude)", model: MODEL, ph: "sk-ant-…", where: "console.anthropic.com → API keys" },
  openai: { name: "OpenAI (ChatGPT)", model: "gpt-4o-mini", ph: "sk-…", where: "platform.openai.com → API keys" },
  gemini: { name: "Google (Gemini)", model: "gemini-2.0-flash", ph: "AIza…", where: "aistudio.google.com → Get API key (has a free tier)" },
  openrouter: { name: "OpenRouter (any model)", model: "openai/gpt-4o-mini", ph: "sk-or-…", where: "openrouter.ai → Keys" }
};
// Grade in an app you already pay for: opens it with the prompt filled in where the app supports that, and copies it either way.
const GRADE_APPS = {
  claude: { name: "Claude", url: q => "https://claude.ai/new?q=" + encodeURIComponent(q) },
  chatgpt: { name: "ChatGPT", url: q => "https://chatgpt.com/?q=" + encodeURIComponent(q) },
  gemini: { name: "Gemini", url: () => "https://gemini.google.com/app", paste: true },
  perplexity: { name: "Perplexity", url: q => "https://www.perplexity.ai/search?q=" + encodeURIComponent(q) },
  copilot: { name: "Copilot", url: () => "https://copilot.microsoft.com/", paste: true }
};
const prov = () => PROVIDERS[S.settings.provider] || PROVIDERS.anthropic;
// Who graded a score. The app can't see where you pasted, so you say it with one tap; it remembers your last pick.
const grader = () => S.lastGrader || S.settings.gradeApp || "claude";
const graderName = k => k === "self" ? "You" : k && k.startsWith("api:") ? ((PROVIDERS[k.slice(4)] || {}).name || "API") + " (in app)" : (GRADE_APPS[k] || {}).name || k;
function graderPick() {
  const g = grader(), opts = [...new Set(["claude", "chatgpt", S.settings.gradeApp || "claude", g])].filter(k => GRADE_APPS[k]);
  return `<div class="grby"><span class="small muted">Graded by</span>${opts.map(k => `<button class="grb ${k === g ? "on" : ""}" data-grby="${k}">${GRADE_APPS[k].name}</button>`).join("")}</div>`;
}
// Average score per grader over the last 60 graded plays, shown once two graders each have 3+.
function graderCardHtml() {
  const by = {}; (S.history || []).filter(h => h.by && h.score > 0).slice(-60).forEach(h => (by[h.by] = by[h.by] || []).push(h.score));
  const rows = Object.entries(by).filter(([, v]) => v.length >= 3); if (rows.length < 2) return "";
  return `<section class="panel"><div class="row2"><h3>Who grades you</h3><span class="small muted">average score</span></div><div class="stats">${rows.map(([k, v]) => `<div class="stat"><b class="mono">${(v.reduce((a, b) => a + b, 0) / v.length).toFixed(1)}</b><span>${esc(graderName(k))} · ${v.length}</span></div>`).join("")}</div></section>`;
}
const gradeModel = () => (S.settings.model || "").trim() || prov().model;
async function aiGrade(item, answer, spoken) {
  const text = await aiText(gradePrompt(item, answer, spoken));
  const m = text.match(/Score:\s*([0-5](?:\.\d)?)/i);
  return { text, score: m ? Math.round(+m[1]) : null };
}
let freshBusy = false;
async function genFresh() {
  if (freshBusy || !sess) return; freshBusy = true;
  const s0 = sess, t = T(s0.item.id);
  const used = [t.scene].concat((IX.vars[t.id] || []).map(v => v[0])).concat(s0.prevFresh || []);
  const settings = ["a job interview", "a family or friendship situation", "a side project or app you're building", "a meeting with senior leaders", "a peer at work", "a landlord, vendor or service provider", "a networking event", "a team you lead"];
  const where = settings[(hash(t.id + today()) >>> 0) % settings.length];
  const prompt = `Write one short, realistic practice scenario for the communication technique "${t.t}" (${t.src}). Core idea: ${t.idea}
Setting: ${where}. The person practising is a young professional in Toronto who works in AI strategy at a bank and is working toward an AI product management role.
It must be clearly different from these: ${used.join(" | ")}
Reply with only JSON: {"scene": "1–2 sentences, second person, concrete details", "ask": "one sentence telling them what to say out loud"}`;
  try {
    const raw = await aiText(prompt, 300);
    const j = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1));
    if (!j.scene || !j.ask) throw 0;
    if (sess === s0) { s0.fresh = { scene: String(j.scene), ask: String(j.ask) }; save(); render(); }
  } catch (e) {
    if (sess === s0) { s0.item.v = "v0"; toast("Couldn't write a fresh scenario, so here's a new one from the library."); save(); render(); }
  } finally { freshBusy = false; }
}
async function aiText(prompt, maxTokens = 500) {
  const key = S.settings.apiKey.trim(), P = S.settings.provider || "anthropic", model = gradeModel();
  let url, opts;
  if (P === "anthropic") {
    url = "https://api.anthropic.com/v1/messages";
    opts = { headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
      body: JSON.stringify({ model, max_tokens: maxTokens, messages: [{ role: "user", content: prompt }] }) };
  } else if (P === "gemini") {
    url = "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent";
    opts = { headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { maxOutputTokens: maxTokens + 100 } }) };
  } else {
    url = P === "openrouter" ? "https://openrouter.ai/api/v1/chat/completions" : "https://api.openai.com/v1/chat/completions";
    opts = { headers: { "content-type": "application/json", "Authorization": "Bearer " + key },
      body: JSON.stringify({ model, messages: [{ role: "user", content: prompt }] }) };
  }
  const res = await fetch(url, Object.assign({ method: "POST" }, opts));
  if (!res.ok) {
    let detail = "";
    try { const j = await res.json(); detail = (j.error && (j.error.message || j.error)) || ""; } catch (e) {}
    let msg = "The grader returned an error (" + res.status + ")" + (detail ? ": " + detail : ".");
    if (res.status === 401 || res.status === 403) msg = "Your " + prov().name + " key was rejected. Check it in Settings.";
    if (res.status === 429) msg = "Rate limited or out of credit. Wait a minute, or check your balance with " + prov().name + ".";
    if (res.status === 404) msg = "Model \"" + model + "\" wasn't found. Change the model name in Settings.";
    throw new Error(msg);
  }
  const j = await res.json();
  let text = "";
  if (P === "anthropic") text = (j.content || []).map(b => b.text || "").join("");
  else if (P === "gemini") text = ((j.candidates || [])[0]?.content?.parts || []).map(p => p.text || "").join("");
  else text = (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || "";
  return text.trim();
}
async function copyText(t) { // the clipboard API can refuse in an installed app; fall back to a hidden selection
  try { await navigator.clipboard.writeText(t); return true; } catch (e) {
    try { const ta = document.createElement("textarea"); ta.value = t; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0"; document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, t.length); const ok = document.execCommand("copy"); ta.remove(); return ok; } catch (e2) { return false; } } }

/* ============ Daily notification ============ */
// The phone subscribes to push; the subscription + chosen time go into the private gist.
// A scheduled GitHub Action in the app's repo reads it and sends one nudge a day, skipping days you've already played.
const PUSH_FILE = "intersection-push.json";
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64u = str => { const b = atob(str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4)); return Uint8Array.from(b, c => c.charCodeAt(0)); };
const notifTimes = () => Object.assign({ m: "07:30", d: "12:15", n: "22:00" }, S.settings.times || {});
function pushSupported() { return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window; }
async function writePushFile(extra) {
  const st = S.settings;
  const body = Object.assign({ enabled: !!st.notifOn, hour: st.notifHour ?? 9, times: notifTimes(), midday: !st.midOff, surprise: !st.surpOff, debrief: !st.debriefOff, debriefHour: 20, replay: !st.replayOff, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, vapidPublic: st.vapidPublic, vapidPrivate: st.vapidPrivate, subscription: st.pushSub || null }, extra || {});
  const r = await gh("/gists/" + st.gistId, { method: "PATCH", body: JSON.stringify({ files: { [PUSH_FILE]: { content: JSON.stringify(body) } } }) });
  if (!r.ok) throw new Error("Couldn't save the notification setting to your cloud backup (" + r.status + ").");
}
async function enableNotifications() {
  if (!pushSupported()) throw new Error("This browser doesn't support notifications. Open Intersection from its home-screen icon (iOS 16.4 or newer).");
  if (!S.settings.ghToken || !S.settings.gistId) throw new Error("Turn on Cloud backup first. Notifications use it to know when you've played.");
  const perm = await Notification.requestPermission();
  if (perm !== "granted") throw new Error("Notifications are blocked. Allow them in iPhone Settings → Notifications → Intersection.");
  const st = S.settings;
  if (!st.vapidPublic || !st.vapidPrivate) {
    const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
    st.vapidPublic = b64u(await crypto.subtle.exportKey("raw", kp.publicKey));
    st.vapidPrivate = (await crypto.subtle.exportKey("jwk", kp.privateKey)).d;
  }
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (sub) { const k = sub.options && sub.options.applicationServerKey; if (k && b64u(k) !== st.vapidPublic) { await sub.unsubscribe(); sub = null; } }
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: fromB64u(st.vapidPublic) });
  st.pushSub = sub.toJSON(); st.notifOn = true; if (st.notifHour == null) st.notifHour = 9;
  save(); await writePushFile(); syncPush();
}
async function disableNotifications() {
  S.settings.notifOn = false; save();
  try { const reg = await navigator.serviceWorker.ready; const sub = await reg.pushManager.getSubscription(); if (sub) await sub.unsubscribe(); } catch (e) {}
  S.settings.pushSub = null; save();
  try { await writePushFile({ enabled: false, subscription: null }); } catch (e) {}
}
const fmtHour = h => (h % 12 || 12) + (h < 12 ? " am" : " pm");

/* ============ Mastery model ============ */
// Each technique/challenge has a strength (0–100) and a due date. Your grades move both:
// weak answers come back within a day or two; strong ones get spaced further and further apart.
const MASTERED = 80, WEAK = 60;
function memOf(id) { return S.mem[id]; }
function applyGrade(id, score) {
  if (!id || score == null) return;
  const sc = Math.max(1, Math.min(5, Math.round(score)));
  const r = S.mem[id] || { m: 0, int: 0, n: 0 };
  r.m = r.n ? Math.round(0.55 * r.m + 0.45 * sc * 20) : sc * 20;
  if (sc === 5) r.fives = (r.fives || 0) + 1;
  r.n++; r.last = sc; r.at = today();
  // Until it's mastered, a technique keeps coming back within a week. Only mastered ones get spaced out to months.
  if (isMastered(r)) r.int = Math.min(120, Math.max(10, Math.round((r.int || 5) * 2.5)));
  else r.int = sc <= 2 ? 1 : sc === 3 ? 3 : sc === 4 ? 4 : 6;
  r.due = addDays(today(), r.int);
  S.mem[id] = r;
}
function nudge(id, ok) { // quick quiz reviews nudge strength without overriding drill grades
  const r = S.mem[id]; if (!r) return;
  r.m = Math.max(0, Math.min(100, r.m + (ok ? 4 : -12)));
  if (!ok) { r.due = addDays(today(), 1); r.int = 1; }
}
// Mastered = two 5/5 answers (revisits rotate scenarios, so these are on different situations) and your latest attempt is still 4+.
const FIVES_TO_MASTER = 2;
function isMastered(r) { return !!r && (r.fives || 0) >= FIVES_TO_MASTER && (r.last || 0) >= 4; }
function memStatus(id) {
  const r = S.mem[id];
  if (!r) return S.learned[id] ? { label: "Learned", cls: "" } : { label: "New", cls: "" };
  if (isMastered(r)) return { label: "Mastered", cls: "good" };
  if ((r.fives || 0) >= 1 && (r.last || 0) >= 4) return { label: "★ 1 of 2", cls: "ok" };
  if (r.m >= WEAK) return { label: "Solid", cls: "ok" };
  return { label: "Needs work", cls: "weak" };
}
function dueStrengthen() {
  return Object.entries(S.mem).filter(([, r]) => r.due <= today())
    .sort((a, b) => a[1].m - b[1].m || a[1].due.localeCompare(b[1].due)).map(([id, r]) => ({ id, r }));
}
// Revisits rotate through different formats so you practise the skill, not the memory of one answer.
const VARY_LABEL = { orig: "Original scenario", v0: "New scenario", v1: "New scenario", teach: "Teach it back", real: "Real-life rehearsal", fresh: "Fresh AI scenario" };
// Mostly new scenarios (9 per technique, cycled least-recent first), with a teach-back and a real-life rehearsal mixed in.
function varyCycle() { return S.settings.apiKey ? ["v", "v", "teach", "v", "fresh", "v", "real", "v", "orig"] : ["v", "v", "teach", "v", "v", "real", "v", "orig"]; }
function nextVariant(id) {
  const n = (IX.vars[id] || []).length; if (!n) return "orig";
  const last = {}; let lastV = null, lastAt = -1;
  for (const h of S.history || []) if (h.id === id && h.v && /^v\d+$/.test(h.v)) {
    const i = +h.v.slice(1), at = h.at || 0; last[i] = Math.max(last[i] || 0, at || 1);
    if (at >= lastAt) { lastAt = at; lastV = i; }
  }
  // Before scenarios were tracked in history, the first two were shown by an older rotation.
  const r = S.mem[id]; if (r && (r.vi || 0) >= 1 && last[0] === undefined) last[0] = 1; if (r && (r.vi || 0) >= 3 && last[1] === undefined) last[1] = 1;
  let best = null, bestAt = Infinity;
  for (let i = 0; i < n; i++) { if (i === lastV && n > 1) continue; const at = last[i] === undefined ? -1 : last[i]; if (at < bestAt) { bestAt = at; best = i; } }
  return "v" + best;
}
function strengthenItem(id) {
  if (id.startsWith("x")) return { type: "challenge", id, redo: true };
  const r = S.mem[id], cyc = varyCycle(), f = cyc[((r && r.vi) || 0) % cyc.length];
  return { type: "speak", id, redo: true, v: f === "v" ? nextVariant(id) : f };
}
function variantScene(item) {
  const t = T(item.id), v = item.v || "orig";
  const base = { id: t.id, label: VARY_LABEL[v] || "Scenario" };
  if (v[0] === "v" && IX.vars[t.id] && IX.vars[t.id][+v.slice(1)]) {
    const [scene, ask] = IX.vars[t.id][+v.slice(1)];
    return Object.assign(base, { scene, ask, rub: t.steps.concat(["Fits this specific situation rather than a generic answer"]), model: null, clip: t.id + "_" + v });
  }
  if (v === "teach") return Object.assign(base, { scene: `A friend has never heard of "${t.t}". Explain it so they could use it tomorrow.`, ask: "In under 45 seconds: what it is, when to use it, and one example from your own life.", rub: ["Explains the core idea accurately, in plain words", "Says when it's most useful", "Gives a concrete example of your own, not the lesson's"], model: null, clip: t.id + "_teach" });
  if (v === "real") return Object.assign(base, { scene: `Think of a real conversation, decision or message coming up in the next week where "${t.t}" applies.`, ask: "Say who it's with and what's at stake, then rehearse the exact words you'll use.", rub: t.steps.concat(["Uses real, specific words you'd actually say"]), model: null, clip: t.id + "_real" });
  if (v === "fresh") {
    const f = (sess && sess.item === item && sess.fresh) || {};
    return Object.assign(base, { scene: f.scene || "", ask: f.ask || "", rub: t.steps.concat(["Fits this specific situation rather than a generic answer"]), model: null, clip: null, pending: !f.scene });
  }
  return Object.assign(base, { scene: t.scene, ask: t.ask, rub: t.rub, model: t.model, clip: t.id + "_scene", label: "Original scenario" });
}
// Backfill strength from earlier grades for anyone who started before this existed
(function migrateMem() {
  if (Object.keys(S.mem).length) return;
  for (const h of S.history) if (h.score != null && h.score > 0 && (T(h.id) || CH(h.id))) applyGrade(h.id, h.score);
  for (const id of Object.keys(S.learned)) if (!S.mem[id]) S.mem[id] = { m: 40, int: 2, n: 0, due: today() };
})();
// v24 repair: skipped drills used to be recorded as 1/5. Recalculate any technique that has one.
// v69 repair: on Jan 1 2027 Misses redo crashed on each tap but still marked the question fixed. Reopen those, once.
(function repairRedo() {
  if (S.fixRedo69) return;
  (S.qmiss || []).forEach(m => { if (m.done === "2027-01-01") { delete m.done; m.mt = Date.now(); } });
  S.fixRedo69 = true; save();
})();
(function repairSkips() {
  syncPos();
  if (S.fix24) return;
  const ids = new Set(S.history.filter(h => h.score === 0 && S.mem[h.id]).map(h => h.id));
  // Keep the grade count so this repaired record wins the merge against an older synced copy.
  ids.forEach(id => { const n = S.mem[id].n || 0; rebuildMem(id); if (S.mem[id]) { S.mem[id].n = Math.max(n, S.mem[id].n || 0); S.mem[id].at = today(); } });
  S.fix24 = true; save();
})();

/* ============ Session engine ============ */
let view = "today", sess = null, libSkill = "q", missionLogAll = false, recentAll = false, confirmKey = null;
function newSession(kind, item) {
  const s = { kind, date: today(), item, step: 0, gained: 0, reviews: [], ri: 0, draft: "", transcript: "", secs: 0, quizPick: null, revPick: null, score: null, gradeText: "", rubTicks: [], gradedBy: null, showModel: false };
  if (item.type === "light") s.reviews = item.revs.slice();
  else if (kind === "daily") {
    const due = Object.entries(S.reviews).filter(([, r]) => r.due <= today()).sort((a, b) => a[1].due.localeCompare(b[1].due)).slice(0, 2).map(([id]) => id);
    s.reviews = due;
  }
  return s;
}
const PACE = {
  explore: { name: "Explore", every: 3, weakOnly: true, note: "3 new topics, then 1 revisit. Only topics you scored 3 or lower come back early; the rest wait for Mastery mode." },
  balanced: { name: "Balanced", every: 2, weakOnly: false, note: "2 new topics, then 1 revisit of anything due." },
  deep: { name: "Deep", every: 1, weakOnly: false, note: "Alternate new topics and revisits. Slower, but everything sticks." }
};
function nextItem() {
  const feat = IX.lib.find(l => l.featured && !S.learned[l.id]);
  if (feat && Object.keys(S.learned).length) return { type: "learn", id: feat.id, featured: true };
  const due = dueStrengthen();
  const weakDue = due.filter(d => d.r.m < WEAK);
  const ni = pathPick();
  if (ni >= 0) {
    // Pace (Settings): Explore = 3 new then 1 revisit, and only topics you scored 3 or lower come back early.
    // Balanced = 2 new then 1 revisit of anything due. Deep = alternate. A revisit never follows a revisit.
    const P = PACE[S.settings.pace] || PACE.explore, run = S.newRun || 0;
    let pool = P.weakOnly ? due.filter(d => d.r.m < WEAK || (d.r.last || 0) <= 3) : due;
    const fsk = focusOn() && S.focus && S.focus.sk, inFocus = id => T(id) ? T(id).sk === fsk : CH(id) ? CH(id).sk.includes(fsk) : false;
    if (fsk) pool = pool.filter(d => inFocus(d.id)).concat(pool.filter(d => !inFocus(d.id))); // this week's skill first
    const wantRedo = pool.length && S.lastMain !== "redo" && run >= P.every;
    if (wantRedo) return strengthenItem((P.weakOnly || fsk ? pool[0] : (weakDue[0] || due[0])).id);
    return pickTest() || QUEUE[ni];
  }
  { const tst = pickTest(); if (tst) return tst; }
  if (due.length) return Object.assign(strengthenItem(due[0].id), { mastery: true });
  // Mastery mode: cycle back through spoken drills and challenges, least recently practiced first
  const pool = IX.lib.map(t => ({ type: "speak", id: t.id, last: S.spoken[t.id] || "" })).concat(IX.ch.map(c => ({ type: "challenge", id: c.id, last: S.chDone[c.id] || "" })));
  pool.sort((a, b) => a.last.localeCompare(b.last));
  return { type: pool[0].type, id: pool[0].id, mastery: true };
}
function stepsFor(item) {
  if (item.type === "test") return ["test"];
  if (item.type === "light") return [];
  if (item.type === "surprise") return ["surprise"];
  if (item.type === "replay") return ["replay"];
  if (item.type === "learn") return T(item.id) && T(item.id).form ? ["learn", "quiz", "drill", "grade"] : ["learn", "quiz", "drill", "pushback", "grade"];
  if (item.type === "speak") return ["recap", "scene", "record", "grade"];
  return ["scene", "record", "grade"];
}
function startSession(kind, item) {
  if (S.settings.ghToken && S.settings.gistId && Date.now() - (S.settings.lastSync || 0) > 60000) syncPull(false);
  if (Rec.url) { URL.revokeObjectURL(Rec.url); Rec.url = null; }
  if (kind !== "practice" && S.cur && !S.cur.finished && S.cur.date === today()) { sess = S.cur; }
  else { sess = newSession(kind, item || nextItem()); if (kind !== "practice") S.cur = sess; }
  if (!S.started) S.started = today();
  save(); view = "session"; render(); scrollTo(0, 0);
}
function curStep() { if (sess.ri < sess.reviews.length) return "review"; return stepsFor(sess.item)[sess.step] || "done"; }
function advance() {
  try { speechSynthesis.cancel(); player.pause(); } catch (e) {}
  if (sess.ri < sess.reviews.length) { sess.ri++; sess.revPick = null; sess.revQi = null; sess.revTurn = null; }
  else { sess.step++; }
  if (curStep() === "done") finishSession();
  save(); render(); scrollTo(0, 0);
}
function finishSession() {
  const it = sess.item, d = today();
  if (it.type === "light") return finishLight();
  if (it.type === "learn") {
    const tt = T(it.id), tk = testId(tt.sk, tt.tier), wasLocked = testStatus(tk) === "locked";
    if (!S.learned[it.id]) setTimeout(() => { if (wasLocked && testStatus(tk) !== "locked") toast(`🎯 Checkpoint unlocked: ${TEST(tk).t}`); }, 3200);
    if (!S.learned[it.id]) S.reviews[it.id] = { due: addDays(d, 2), int: 2, n: 0 };
    S.learned[it.id] = d;
  } else if (it.type === "speak") S.spoken[it.id] = d;
  else if (it.type === "test") return finishTest();
  else if (it.type === "surprise") return finishSurprise();
  else if (it.type === "replay") return finishReplay();
  else S.chDone[it.id] = d;
  const had = earnedSet();
  if (sess.score > 0) applyGrade(it.id, sess.score); // a skipped drill (score 0) isn't a grade
  { const now = [...earnedSet()].filter(w => !had.has(w)); if (now.length) setTimeout(() => toast(`🗝 New move earned: ${now[0]}${now.length > 1 ? ` (+${now.length - 1} more)` : ""}`), 2800); }
  if (it.v && S.mem[it.id]) {
    if (!it.direct) S.mem[it.id].vi = (S.mem[it.id].vi || 0) + 1;
    if (/^v\d+$/.test(it.v)) S.mem[it.id].vp = (S.mem[it.id].vp || 0) + 1;
  } else if (it.v && /^v\d+$/.test(it.v)) S.mem[it.id] = Object.assign(S.mem[it.id] || { m: 0, int: 1, n: 0, due: today() }, { vp: 1 });
  else if (it.type === "learn" && !S.mem[it.id]) S.mem[it.id] = { m: sess.quizPick != null && sess.quizPick === qFor(T(it.id), sess.quizLvl || 2, sess.quizTurn).a ? 35 : 20, int: 1, n: 0, due: addDays(d, 1) };
  if (sess.kind !== "practice") {
    if (it.redo) { S.lastMain = "redo"; S.redoRun = (S.redoRun || 0) + 1; S.newRun = 0; }
    else { S.lastMain = "new"; S.redoRun = 0; S.newRun = (S.newRun || 0) + 1; }
  }
  const before = S.pos;
  if (syncPos() > before && !it.redo && !it.mastery) sess.advanced = true;
  if (sess.advanced && focusOn() && S.focus && itemSkills(it).includes(S.focus.sk)) S.focus.n = (S.focus.n || 0) + 1;
  S.log[d] = (S.log[d] || 0) + 1;
  S.history.push({ d, type: it.type, id: it.id, xp: sess.gained, score: sess.score, by: sess.score != null ? (sess.grader || (sess.gradedBy === "self" ? "self" : null)) : null, kind: sess.kind, adv: !!sess.advanced, at: Date.now(), v: it.v || null, u: Math.random().toString(36).slice(2, 10) });
  if (S.history.length > 5000) S.history = S.history.slice(-5000);
  sess.finished = true;
  syncSoon();
}
function exitSession() {
  try { speechSynthesis.cancel(); } catch (e) {}
  if (Rec.on) stopRec();
  ttsActive = false; try { player.pause(); } catch (e) {}
  if (sess && sess.finished && S.cur === sess) S.cur = null;
  syncSoon();
  sess = null; view = "today"; save(); render(); scrollTo(0, 0);
}

/* ============ Views ============ */
// If a screen throws, never leave a blank app: drop the in-progress case and fall back to Today, and if even that
// fails, show the error with a reload button so it can be reported.
function render() {
  try { renderInner(); }
  catch (e) {
    try { console.error(e); } catch (x) {}
    if (view !== "today") { S.caseRun = null; S.mathRun = null; view = "today"; try { save(); renderInner(); return; } catch (e2) { e = e2; } }
    const a = $("#app"); if (a) a.innerHTML = `<section style="padding:28px 20px"><h2>Something broke</h2><p class="small muted">${esc(String((e && e.message) || e))}</p><button class="btn go wide" onclick="location.reload()">Reload</button></section>`;
  }
}
function renderInner() {
  render.day = today();
  document.body.classList.toggle("insession", view === "session" || FULLSCREEN.includes(view));
  $$(".tabs button").forEach(b => b.classList.toggle("sel", b.dataset.tab === view));
  const app = $("#app");
  app.className = "app v-" + view;
  if (view === "today") app.innerHTML = todayView();
  else if (view === "library") app.innerHTML = libraryView();
  else if (view === "plan") app.innerHTML = planView();
  else if (view === "progress") app.innerHTML = progressView();
  else if (view === "settings") app.innerHTML = settingsView();
  else if (view === "take") app.innerHTML = takeView();
  else if (view === "case" || view === "wcase") app.innerHTML = caseView(view === "wcase");
  else if (view === "cmath") app.innerHTML = cmathView();
  else if (view === "iv") app.innerHTML = ivView();
  else if (view === "midday") app.innerHTML = middayView();
  else if (view === "night") app.innerHTML = nightView();
  else if (view === "letter") app.innerHTML = letterView();
  else if (view === "judge") app.innerHTML = judgeView();
  else if (view === "redo") app.innerHTML = redoView();
  else if (view === "wrap") { if (!wrapS) { view = "today"; return render(); } app.innerHTML = wrapView(); }
  else if (view === "session") app.innerHTML = sessionView();
  bind();
}

const flame = `<svg class="flame" viewBox="0 0 18 22"><path d="M9 1c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3-1-3 0-6 1-9z" fill="var(--e)"/></svg>`;
function rings(size = 150, opacity = true) {
  const cx = 75, cy = 75, R = 27, r = 40;
  let out = `<svg viewBox="0 0 150 150" width="${size}" height="${size}" aria-hidden="true">`;
  ORDER.forEach((k, i) => {
    const a = -Math.PI / 2 + i * 2 * Math.PI / ORDER.length, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
    const f = opacity ? Math.min(.5, .07 + (lvl(S.xp[k]) - 1) * .045) : .22;
    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="var(--${k})" fill-opacity="${f.toFixed(2)}" stroke="var(--${k})" stroke-width="1.6"/>`;
  });
  return out + "</svg>";
}
function isStandalone() { return window.matchMedia("(display-mode: standalone)").matches || navigator.standalone; }

function focusPanel() {
  const sk = focusSkill(); if (!sk) return "";
  const f = S.focus, day = dayGap(f.start, today()) + 1, tot = IX.lib.filter(t => t.sk === sk).length, got = skLearned(sk);
  const left = Math.max(0, FOCUS_MIN - (f.n || 0));
  const status = day <= FOCUS_DAYS ? `Day ${day} of ${FOCUS_DAYS} · ${f.n || 0} new this week` : left ? `${left} more new play${left > 1 ? "s" : ""} to finish this week` : "Moves on after your next play";
  return `<section class="panel focuspanel" style="--k:var(--${sk})">
    <div class="row2"><div><div class="eyebrow">This week's focus</div><h3>${SK[sk].name}</h3></div>
      <select id="focusSel" aria-label="Change this week's focus">${ORDER.filter(k => k === sk || skLeft(k)).map(k => `<option value="${k}" ${k === sk ? "selected" : ""}>${SK[k].name}</option>`).join("")}</select></div>
    <div class="bar"><span style="width:${Math.round(got / tot * 100)}%"></span></div>
    <p class="small muted">${status}. ${got} of ${tot} ${SK[sk].name} techniques learned. New topics come from this skill; revisits of weak spots still mix in.</p></section>`;
}
// One compact row per mission: tick to complete, tap the text for how-to, timing and options.
function missionRow(m, queued) {
  const t = T(m.id), k = t ? t.sk : "q";
  return `<li class="mrow" style="--k:var(--${k})">
    ${queued ? `<span class="mdot"></span>` : `<button class="mcheck" data-mission="${esc(m.key)}" aria-label="Mark done"></button>`}
    <details class="mbody"><summary><span class="mtxt">${esc(missionText(m))}</span>
      <span class="mmeta">${esc(t ? t.t : "")}</span></summary>
      <div class="mmore">
        ${t && IX.when && IX.when[t.id] ? `<p class="mbest">Best moment: ${esc(IX.when[t.id].u)}</p>` : ""}
        ${t ? `<ol>${t.steps.map(x => `<li>${esc(x)}</li>`).join("")}</ol>` : ""}
        <div class="mact">${queued ? `<button data-mnext="${esc(m.key)}">Do next</button><button data-mremove="${esc(m.key)}">Remove</button>` : `<button data-mlater="${esc(m.key)}">Later</button><button data-mremove="${esc(m.key)}">Remove</button>`}</div>
      </div></details></li>`;
}

// Moments: your cheat sheet. A move is earned once one of its techniques reaches Solid (strength ≥ WEAK);
// mastered techniques mark it as mastered. Until then it shows what to learn to earn it.
let momentQ = "";
function momentState(m) {
  const ids = m.ids.filter(T);
  if (ids.some(id => isMastered(S.mem[id]))) return "mastered";
  if (ids.some(id => S.mem[id] && S.mem[id].n && S.mem[id].m >= WEAK)) return "earned";
  if (ids.some(id => S.learned[id] || S.mem[id])) return "learning";
  return "locked";
}
const MOMENT_ALL = () => (IX.moments || []).flatMap(g => g.items);
const earnedSet = () => new Set(MOMENT_ALL().filter(m => ["earned", "mastered"].includes(momentState(m))).map(m => m.when));
function momentChart() {
  const all = MOMENT_ALL(), n = all.filter(m => ["earned", "mastered"].includes(momentState(m))).length;
  const rows = (IX.moments || []).map(g => `<div class="mrow"><span class="mg">${esc(g.g.replace(/^When /, ""))}</span><span class="mdots">${g.items.map(m => `<i class="md ${momentState(m)}" title="${esc(m.when)}"></i>`).join("")}</span></div>`).join("");
  return `<section class="panel mchart"><div class="row2"><h3>Your cheat sheet</h3><span class="small muted mono">${n}/${all.length} earned</span></div>
    <div class="bar" style="--k:var(--accent)"><span style="width:${Math.round(n / all.length * 100)}%"></span></div>
    <div class="mrows">${rows}</div>
    <p class="small muted mlegend"><i class="md mastered"></i>Mastered <i class="md earned"></i>Earned <i class="md learning"></i>Learning <i class="md locked"></i>Not started</p>
    <p class="small muted">A move is earned when its technique reaches Solid. Keep practising and the sheet fills in.</p></section>`;
}
let mapPick = null, mapSlice = null;
// The map as a wheel: you in the middle, one coloured slice per kind of situation, filling as you earn its moves.
// Every move is a dot on the edge of its slice. Topic names live in chips under the wheel (27 don't fit around it);
// tap a slice and it turns to the top with its own topic names around it, and its list below.
const SLICE_COL = ["q", "c", "e", "s", "n", "v"];
function momentMap() {
  const G = IX.moments || [], all = MOMENT_ALL(), got = m => ["earned", "mastered"].includes(momentState(m)), n = all.filter(got).length;
  const cx = 180, cy = 180, R0 = 46, R1 = 112, RD = 146, gap = .05, N = G.length, sel = mapSlice;
  const pol = (r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)], f = v => v.toFixed(1);
  const arc = (r0, r1, a0, a1) => { const [x0, y0] = pol(r1, a0), [x1, y1] = pol(r1, a1), [x2, y2] = pol(r0, a1), [x3, y3] = pol(r0, a0), l = a1 - a0 > Math.PI ? 1 : 0; return `M${f(x0)} ${f(y0)}A${r1} ${r1} 0 ${l} 1 ${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}A${r0} ${r0} 0 ${l} 0 ${f(x3)} ${f(y3)}Z`; };
  const rot = sel == null ? 0 : -((sel + .5) / N * 360);
  let h = `<g class="wh-rot ${sel != null ? "focus" : ""}" style="transform:rotate(${rot}deg)">`;
  G.forEach((g, gi) => {
    const a0 = -Math.PI / 2 + gi / N * 2 * Math.PI + gap / 2, a1 = a0 + 2 * Math.PI / N - gap, k = `var(--${SLICE_COL[gi % SLICE_COL.length]})`, e = g.items.filter(got).length / g.items.length;
    const am = (a0 + a1) / 2, [tx, ty] = pol((R0 + R1) / 2 + 4, am);
    h += `<g class="wh-slice ${sel === gi ? "sel" : ""}" data-mslice="${gi}" style="--k:${k}"><path class="wh-base" d="${arc(R0, R1, a0, a1)}"/>${e ? `<path class="wh-fill" d="${arc(R0, R0 + (R1 - R0) * e, a0, a1)}"/>` : ""}
      <text class="wh-name" x="${f(tx)}" y="${f(ty)}" transform="rotate(${-rot} ${f(tx)} ${f(ty)})">${esc(g.gs || g.g)}</text>`;
    g.items.forEach((m, i) => {
      const st = momentState(m), on = st === "earned" || st === "mastered", t = (i + .5) / g.items.length, fan = sel === gi ? Math.min(2.5, .45 * g.items.length) : a1 - a0;
      const a = sel === gi ? am - fan / 2 + fan * t : a0 + (a1 - a0) * t, r = sel === gi ? RD - 4 : i % 2 ? RD + 8 : RD - 6, [x, y] = pol(r, a), [sx, sy] = pol(R1 + 2, Math.max(a0, Math.min(a1, a)));
      if (sel != null && sel !== gi) return;
      h += `<line class="wh-spoke ${on ? "on" : ""}" x1="${f(sx)}" y1="${f(sy)}" x2="${f(x)}" y2="${f(y)}"/><circle class="wh-dot ${st}" cx="${f(x)}" cy="${f(y)}" r="${on ? 6.5 : st === "learning" ? 5 : 3.5}"/>`;
      if (st === "mastered") h += `<circle class="wh-ring" cx="${f(x)}" cy="${f(y)}" r="10"/>`;
      if (sel === gi) { const sa = a + rot * Math.PI / 180, cs = Math.cos(sa), [lx, ly] = pol(r + 11, a), anc = Math.abs(cs) < .3 ? "middle" : cs > 0 ? "start" : "end";
        h += `<text class="wh-lbl ${on ? "" : "dim"}" x="${f(lx)}" y="${f(ly)}" text-anchor="${anc}" dominant-baseline="${Math.sin(sa) < -.85 ? "auto" : "middle"}" transform="rotate(${-rot} ${f(lx)} ${f(ly)})">${esc(m.s || m.when)}</text>`; }
    });
    h += `</g>`;
  });
  h += `</g><circle cx="${cx}" cy="${cy}" r="${R0 - 8}" class="wh-core"/><text x="${cx}" y="${cy}" class="wh-core-t" style="font-size:${sel == null ? 15 : 11.5}px">${sel == null ? "You" : esc(G[sel].gs || G[sel].g)}</text>`;
  const detail = m => { const st = momentState(m), on = st === "earned" || st === "mastered";
    return `<div class="moment ${st}"><div class="when">${st === "mastered" ? "★ " : ""}${esc(m.when)}</div><div class="move ${on ? "" : "dim"}">${on ? esc(m.move) : st === "learning" ? "Get one of these to Solid to earn this move:" : "Learn one of these to start earning this move:"}</div><div class="chips">${m.ids.filter(T).map(id => `<button class="chip" style="--k:var(--${T(id).sk})" data-open="${id}">${esc(T(id).t)} · ${memStatus(id).label}</button>`).join("")}</div></div>`; };
  const stLbl = { mastered: "Mastered", earned: "Earned", learning: "Learning", locked: "Not yet" }, order = { mastered: 0, earned: 1, learning: 2, locked: 3 };
  let below;
  if (sel == null) below = `<p class="small muted wh-hint">Each slice fills as you earn its moves. Tap a slice or a topic.</p>` + G.map((g, gi) => `<div class="wh-grp" style="--k:var(--${SLICE_COL[gi % SLICE_COL.length]})"><div class="wh-gh"><i></i>${esc(g.gs || g.g)}<span>${g.items.filter(got).length}/${g.items.length}</span></div>
      <div class="wh-chips">${g.items.map((m, i) => `<button class="wh-chip ${momentState(m)} ${mapPick === gi + "." + i ? "open" : ""}" data-mchip="${gi}.${i}">${momentState(m) === "mastered" ? "★ " : ""}${esc(m.s || m.when)}</button>`).join("")}</div>
      ${mapPick && +mapPick.split(".")[0] === gi && g.items[+mapPick.split(".")[1]] ? detail(g.items[+mapPick.split(".")[1]]) : ""}</div>`).join("");
  else { const g = G[sel], k = SLICE_COL[sel % SLICE_COL.length];
    below = `<button class="link small wh-back" data-mslice="${sel}">← All situations</button><div class="wh-list">${g.items.map((m, i) => ({ m, i })).sort((a, b) => order[momentState(a.m)] - order[momentState(b.m)]).map(({ m, i }) => { const st = momentState(m), op = mapPick === sel + "." + i;
      return `<div class="wh-mv ${st} ${op ? "open" : ""}" style="--k:var(--${k})"><button class="wh-mvh" data-mchip="${sel}.${i}"><span>${esc(m.when)}</span><em>${stLbl[st]}</em></button>${op ? detail(m) : ""}</div>`; }).join("")}</div>`; }
  return `<section class="panel mmap"><div class="row2"><h3>Your map</h3><span class="small muted mono">${sel == null ? `${n}/${all.length} moves earned` : `${G[sel].items.filter(got).length}/${G[sel].items.length} earned`}</span></div>
    <svg viewBox="-40 0 440 360" class="wheel" role="img" aria-label="Wheel of situations, each slice filling as you earn its moves">${h}</svg>
    <p class="small muted wh-legend"><span><i class="e"></i>Earned</span><span><i class="l"></i>Learning</span><span><i class="x"></i>Not yet</span></p>${below}</section>`;
}
/* ---- When to use it: shown inside every exercise, so each technique is tied to a situation ---- */
function whenRefs(id) {
  const w = IX.when && IX.when[id]; if (!w) return null;
  const alt = (w.n.match(/\{(\w+)\}/g) || []).map(x => x.slice(1, -1)).filter(T);
  return { w, alt, pairs: w.p.filter(x => T(x) && !alt.includes(x)), sits: MOMENT_ALL().filter(m => m.ids.includes(id)) };
}
const techChip = (id, tap) => { const t = T(id), tag = tap ? "button" : "span";
  return `<${tag} class="chip wchip" style="--k:var(--${t.sk})" ${tap ? `data-open="${id}"` : ""}>${esc(t.t)}<small>${memStatus(id).label}</small></${tag}>`; };
function whenCard(id, tap) {
  const r = whenRefs(id); if (!r) return "";
  const n = esc(r.w.n).replace(/\{(\w+)\}/g, (_, x) => T(x) ? `<b>${esc(T(x).t)}</b>` : "");
  return `<div class="whencard"><span class="eyebrow">Use it when</span><p class="wu">${esc(r.w.u)}</p><p class="small wn">${n}</p>
    ${r.sits.length ? `<p class="small muted">On your cheat sheet: ${r.sits.map(m => esc(m.when)).join(" · ")}</p>` : ""}
    <div class="wpairs"><span class="small muted">Pairs with</span><div class="chips">${r.pairs.map(p => techChip(p, tap)).join("")}</div></div></div>`;
}
// Where it fits: this technique in the middle, what it chains with, what to use instead, and the situations it covers.
function fitMap(id) {
  const r = whenRefs(id); if (!r) return "";
  const t = T(id);
  const nodes = r.sits.slice(0, 2).map(m => ({ kind: "sit", m })).concat(r.pairs.slice(0, 3).map(x => ({ kind: "pair", id: x })), r.alt.slice(0, 2).map(x => ({ kind: "alt", id: x })));
  const W = 360, ROW = 34, H = nodes.length * ROW + 10, cx = 26, cy = H / 2, nx = 118;
  const cut = s => s.length > 36 ? s.slice(0, 35) + "…" : s;
  const tag = { sit: "When", pair: "Then", alt: "Instead" };
  let lines = "", dots = "";
  nodes.forEach((nd, i) => {
    const y = 5 + ROW / 2 + i * ROW, tt = nd.id && T(nd.id), known = tt ? !!(S.learned[nd.id] || S.mem[nd.id]) : true;
    const col = tt ? `var(--${tt.sk})` : "var(--muted)", label = tt ? tt.t : nd.m.when;
    lines += `<path d="M${cx} ${cy} C ${cx + 50} ${cy}, ${nx - 50} ${y}, ${nx} ${y}" class="fm-l ${nd.kind}" style="stroke:${col}" fill="none"/>`;
    dots += `<circle cx="${nx}" cy="${y}" r="${nd.kind === "sit" ? 4.5 : 6}" class="fm-n ${known ? "" : "dim"}" style="fill:${col}"/>
      <text x="${nx + 12}" y="${y + 4}" class="mm-label ${known ? "" : "dim"}"><tspan class="fm-tag">${tag[nd.kind]}</tspan> ${esc(cut(label))}</text>`;
  });
  dots += `<circle cx="${cx}" cy="${cy}" r="11" style="fill:var(--${t.sk})"/>`;
  return `<div class="panel fitmap"><span class="eyebrow">Where ${esc(t.t)} fits</span>
    <svg viewBox="0 0 ${W} ${H}" class="fm" role="img" aria-label="How ${esc(t.t)} connects to situations and other techniques">${lines}${dots}</svg>
    <p class="small muted">When: situations it's for. Then: what it chains into. Instead: what to reach for when it's the wrong tool. Faded = not learned yet.</p></div>`;
}
function momentsView() {
  const q = momentQ.trim().toLowerCase();
  const hit = m => !q || (m.when + " " + m.move + " " + (m.k || "") + " " + m.ids.map(id => (T(id) || {}).t || "").join(" ")).toLowerCase().includes(q);
  const chips = m => `<div class="chips">${m.ids.filter(T).map(id => { const t = T(id); return `<button class="chip" style="--k:var(--${t.sk})" data-open="${id}">${esc(t.t)} · ${memStatus(id).label}</button>`; }).join("")}</div>`;
  const card = m => { const st = momentState(m), got = st === "earned" || st === "mastered";
    return `<div class="moment ${st}"><div class="when">${st === "mastered" ? "★ " : ""}${esc(m.when)}</div>${got ? `<div class="move">${esc(m.move)}</div>` : `<div class="move dim">${st === "learning" ? "Get one of these to Solid to earn this move:" : "Learn one of these to start earning this move:"}</div>`}${chips(m)}</div>`; };
  let earned = "", rest = "";
  for (const g of IX.moments || []) {
    const items = g.items.filter(hit); if (!items.length) continue;
    const got = items.filter(m => ["earned", "mastered"].includes(momentState(m))), todo = items.filter(m => !got.includes(m));
    if (got.length) earned += `<section class="panel"><div class="eyebrow tier">${esc(g.g)}</div><div class="moments">${got.map(card).join("")}</div></section>`;
    if (todo.length) rest += `<div class="eyebrow tier msub">${esc(g.g)}</div><div class="moments">${todo.map(card).join("")}</div>`;
  }
  if (!earned && !rest) return `<p class="muted small">No moment matches "${esc(momentQ)}". Try one word, like "vague", "blank" or "email".</p>`;
  return (earned || `<p class="muted small">No moves earned${q ? " for that search" : ""} yet. They appear here as your techniques reach Solid.</p>`) +
    (rest ? `<section class="panel"><div class="eyebrow tier">Still to earn</div>${rest}</section>` : "");
}
function libraryView() {
  const k = libSkill, list = IX.lib.filter(l => l.sk === k);
  const chs = IX.ch.filter(c => c.sk.includes(k));
  if (libTab === "map") return mapView();
  if (libTab === "stories") return storiesView();
  if (libTab === "lessons") return lessonsView();
  let html = `<header><div class="sub">${IX.lib.length} techniques, ${IX.ch.length} challenges</div><h1>Library</h1></header>${libTabs()}
  <div class="seg" style="--k:var(--${k})">${libSegs(k)}</div>
  <p class="muted small">Practise anything here any time. Practice earns XP but doesn't move your daily path forward.</p>`;
  for (let tier = 1; tier <= 3; tier++) {
    if (!list.some(l => l.tier === tier)) continue;
    html += `<section class="panel tierpanel" style="--k:var(--${k})"><div class="eyebrow tier">${TIER[tier]}</div><div>`;
    list.filter(l => l.tier === tier).forEach(l => {
      const st = memStatus(l.id), r = S.mem[l.id];
      html += `<button class="lesson" data-open="${l.id}"><span class="t">${esc(l.t)}</span><span class="s">${esc(l.src)}</span><span class="st"><span class="pill ${st.cls}">${st.label}</span>${r ? `<span class="minibar"><span style="width:${r.m}%"></span></span>` : ""}</span></button>`;
    });
    html += `</div></section>`;
  }
  html += `<section class="panel chpanel" style="--k:var(--${k})"><div class="eyebrow tier">Intersection challenges</div><div class="chgrid">`;
  chs.forEach(c => html += `<button class="lesson" data-opench="${c.id}"><span class="t">${esc(c.t)}</span><span class="s">${c.sk.map(s => SK[s].name).join(" + ")}</span><span class="st">${S.mem[c.id] ? `<span class="pill ${memStatus(c.id).cls}">${memStatus(c.id).label}</span>` : `<span class="pill">Try</span>`}</span></button>`);
  return html + `</div></section>`;
}

function libSegs(k) { return ORDER.map(s => `<button class="${s === k ? "sel" : ""}" style="--k:var(--${s})" data-seg="${s}">${SK[s].name}</button>`).join(""); }
function libDetail(id) {
  const t = T(id);
  view = "detail";
  $("#app").innerHTML = `<div style="--k:var(--${t.sk});display:flex;flex-direction:column;gap:16px">
    <button class="link" data-back style="align-self:flex-start">← Library</button>
    <span class="chip" style="align-self:flex-start">${SK[t.sk].name} · ${TIER[t.tier]}</span>
    <h1>${esc(t.t)}</h1><p class="src">${esc(t.src)}</p>
    <p class="idea">${esc(t.idea)}</p>
    <ul class="list">${t.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ul>
    ${whenCard(id, true)}${fitMap(id)}
    <div class="btnrow"><button class="btn k" data-practice="learn">Practise: written</button><button class="btn ghost" data-practice="speak">Practise: speaking</button></div>
    <button class="btn soft wide" data-vary>Practise in a new situation (${(IX.vars[id] || []).length + 1} available)</button>
    <a class="btn ghost wide" id="surpriseLive" href="#" target="_blank" rel="noopener" style="text-align:center;text-decoration:none;display:flex;align-items:center;justify-content:center">💬 Surprise me: live roleplay, brand-new situation</a>
    <p class="small muted">${(GRADE_APPS[S.settings.gradeApp] || GRADE_APPS.claude).name} invents a situation you've never seen, plays the other person, then grades you. Unlimited.</p>
  </div>`;
  $("[data-back]").onclick = () => { view = "library"; render(); };
  $$(".whencard [data-open]").forEach(b => b.onclick = () => { libDetail(b.dataset.open); scrollTo(0, 0); });
  $$("[data-practice]").forEach(b => b.onclick = () => startSession("practice", { type: b.dataset.practice, id }));
  $("[data-vary]").onclick = () => startSession("practice", { type: "speak", id, redo: true, v: nextVariant(id), direct: true });
  $("#surpriseLive").onclick = e => {
    const GA = GRADE_APPS[S.settings.gradeApp] || GRADE_APPS.claude, p = roleplayPrompt({ type: "speak", id }, true);
    e.currentTarget.href = GA.url(p);
    copyText(p).then(ok => toast(ok ? (GA.paste ? "Roleplay copied. Paste it into " + GA.name + "." : "Roleplay also copied, in case it isn't filled in.") : "Opening " + GA.name + "…"));
  };
  scrollTo(0, 0);
}

// Finish estimate from your real pace: how many path steps you've completed per day recently.
// Until there's a week of data, assume one play a day with roughly 2 in 3 being new material (the rest are revisits).
function pathEta(left) {
  if (!left) return "";
  const days = S.started ? Math.round((Date.parse(today()) - Date.parse(S.started)) / 864e5) + 1 : 0;
  const win = Math.min(28, days), since = addDays(today(), -(win - 1));
  const advanced = S.history.filter(h => h.d >= since && (h.adv || (h.adv === undefined && h.kind !== "practice"))).length;
  let perDay, basis;
  if (win >= 7 && advanced > 0) { perDay = advanced / win; basis = `at your pace over the last ${win} days (${(perDay * 7).toFixed(1)} new plays a week)`; }
  else { perDay = 2 / 3; basis = "at one play a day, with about a third being revisits of weaker techniques"; }
  const daysLeft = Math.ceil(left / perDay), finish = new Date(Date.parse(addDays(today(), daysLeft) + "T12:00:00"));
  const span = daysLeft < 60 ? daysLeft + " days" : Math.round(daysLeft / 30.4) + " months";
  return `Finishing takes about ${span}, around ${finish.toLocaleDateString(undefined, { month: "long", year: "numeric" })}, ${basis}`;
}
function progressView() {
  const total = Object.values(S.xp).reduce((a, b) => a + b, 0);
  const minL = Math.min(...ORDER.map(k => lvl(S.xp[k])));
  const sessions = Object.values(S.log).reduce((a, b) => a + b, 0);
  const scored = S.history.filter(h => h.score != null);
  const avg = scored.length ? (scored.slice(-20).reduce((a, h) => a + h.score, 0) / Math.min(20, scored.length)).toFixed(1) : "–";
  let heat = ""; for (let i = 83; i >= 0; i--) { const k = addDays(today(), -i), n = S.log[k] || 0; heat += `<i class="${n > 1 ? "l2" : n ? "l1" : ""} ${i === 0 ? "t" : ""}" title="${k}"></i>`; }
  const left = Math.max(0, QUEUE.length - S.pos);
  const eta = pathEta(left);
  return youTop() + (typeof deliveryCardHtml === "function" ? deliveryCardHtml() : "") + graderCardHtml() + `<details class="youmore" ${youMore ? "open" : ""}><summary>All your stats</summary><div>
  <section class="panel map">${rings(150, true)}
    <div style="display:flex;flex-direction:column;gap:6px;min-width:0"><span class="eyebrow">Intersection level</span><span class="big mono">L${minL}</span>
    <p class="small muted">Your level is your weakest skill's level. The circles fill in as each one grows.</p></div></section>
  ${testsPanel()}
  <div class="stats">
    <div class="stat"><b class="mono">${streak()}</b><span>Day streak</span></div>
    <div class="stat"><b class="mono">${bestStreak()}</b><span>Best streak</span></div>
    <div class="stat"><b class="mono">${avg}</b><span>Avg score (last 20)</span></div>
  </div>
  ${(() => {
    const learnedIds = Object.keys(S.mem);
    if (!learnedIds.length) return "";
    const cnt = { good: 0, ok: 0, weak: 0 }; learnedIds.forEach(id => { const c = memStatus(id).cls; if (cnt[c] != null) cnt[c]++; });
    const weakest = learnedIds.filter(id => S.mem[id].m < WEAK).sort((x, y) => S.mem[x].m - S.mem[y].m).slice(0, 5);
    const dueN = dueStrengthen().length;
    return `<section class="panel"><div class="row2"><h3>Mastery</h3><span class="small muted mono">${dueN} due to revisit</span></div>
      <div class="stats"><div class="stat"><b class="mono" style="color:var(--good)">${cnt.good}</b><span>Mastered</span></div><div class="stat"><b class="mono">${cnt.ok}</b><span>Solid</span></div><div class="stat"><b class="mono" style="color:var(--bad)">${cnt.weak}</b><span>Needs work</span></div></div>
      ${weakest.length ? `<span class="eyebrow">Weakest right now</span><div>${weakest.map(id => { const k = T(id) ? T(id).sk : CH(id).sk[0];
        return `<button class="lesson" style="--k:var(--${k})" data-strength="${id}"><span class="t">${esc(itemTitle({ type: T(id) ? "learn" : "challenge", id }))}</span><span class="s">Last score ${S.mem[id].last || "–"}/5 · strength ${S.mem[id].m}%</span><span class="st"><span class="pill weak">Practise</span></span></button>`; }).join("")}</div>` : `<p class="small muted">Nothing weak right now. Weak scores show up here.</p>`}
      <p class="small muted">Score 1–2 and it comes back tomorrow; 3–4 and it's back within days, in a new situation. A technique is Mastered after two 5/5s with your latest attempt still 4+; only then does it space out to weeks and months. Your daily play mixes these in with new material.</p></section>`;
  })()}
  <section class="panel"><div class="row2"><h3>Path</h3><span class="small muted mono">${S.pos}/${QUEUE.length}</span></div>
    <div class="bar" style="--k:var(--accent)"><span style="width:${Math.round(S.pos / QUEUE.length * 100)}%"></span></div>
    <p class="small muted">${left ? `${left} plays of new material left. ${eta}. After that, Mastery mode cycles your spoken drills and challenges, with spaced reviews throughout.` : "Path complete. Mastery mode is on."}</p></section>
  <section class="panel"><h3>Skills</h3><div class="ledger">${ORDER.map(k => { const xp = S.xp[k], L = lvl(xp);
    const lc = IX.lib.filter(l => l.sk === k && S.learned[l.id]).length;
    return `<div class="lrow" style="--k:var(--${k})"><span class="name"><i></i>${SK[k].name}</span><span class="lv"><span class="mono">L${L}</span> · ${rank(L)} · ${xp} xp</span><span class="bar"><span style="width:${lvlPct(xp)}%"></span></span><span class="small muted">${lc}/${IX.lib.filter(l => l.sk === k).length} techniques learned · ${lvlFloor(L + 1) - xp} xp to L${L + 1}</span></div>`; }).join("")}</div></section>
  ${(() => {
    return "";
  })()}
  ${realPanel()}
  ${patternsPanel()}
  ${(() => { const q = missionQueue(); return q.length ? `<section class="panel missionspanel"><details class="mqueue"><summary>Saved missions · ${q.length}</summary><p class="small muted">From before Today's move. Tick any you do; remove the rest.</p><ul class="mlist">${q.map(m => missionRow(m)).join("")}</ul></details></section>` : ""; })()}
  ${(() => {
    const done = S.missions.filter(m => m.done).sort((a, b) => (b.doneDate || "").localeCompare(a.doneDate || "") || (b.key > a.key ? 1 : -1));
    if (!done.length) return "";
    const by = {}; done.forEach(m => { const t = T(m.id); const k = t ? t.sk : "q"; by[k] = (by[k] || 0) + 1; });
    const show = missionLogAll ? done : done.slice(0, 8);
    return `<section class="panel missionlog" id="missionlog"><div class="row2"><h3>Mission log</h3><span class="small muted mono">${done.length} done</span></div>
      <div class="chips">${ORDER.filter(k => by[k]).map(k => `<span class="chip" style="--k:var(--${k})">${SK[k].name} · ${by[k]}</span>`).join("")}</div>
      <div>${show.map(m => { const t = T(m.id); const k = t ? t.sk : "q";
        return `<div class="logrow" style="--k:var(--${k})"><span class="box">✓</span><span><span>${esc(m.text)}</span><small>${new Date((m.doneDate || m.date) + "T12:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" })} · ${SK[k].name} · ${esc(t ? t.t : "")}</small></span><button class="link small" data-reopen="${esc(m.key)}">Reopen</button></div>`; }).join("")}</div>
      ${done.length > 8 ? `<button class="link small" data-logall>${missionLogAll ? "Show fewer" : "Show all " + done.length}</button>` : ""}</section>`;
  })()}
  ${(() => {
    const recent = S.history.slice().sort((a, b) => (b.at || 0) - (a.at || 0) || (b.d > a.d ? 1 : -1)).slice(0, recentAll ? 60 : 8);
    if (!recent.length) return "";
    return `<section class="panel recentpanel"><div class="row2"><h3>Recent plays</h3><span class="small muted">Tap Remove to undo a mistake</span></div><div>${recent.map(h => {
      const k = playKey(h), sk = isTest(h.id) ? [h.id[2]] : T(h.id) ? [T(h.id).sk] : CH(h.id) ? CH(h.id).sk : ["q"];
      return `<div class="logrow" style="--k:var(--${sk[0]})"><span class="box">${h.score != null && h.score > 0 ? h.score : "✓"}</span><span><span>${esc(h.type === "rep" && h.what ? h.what : h.type === "case" ? (h.mode === "math" ? "Case math · " + h.pct / 20 + "/5" : h.mode === "live" ? (/^pmq:/.test(h.cid || "") ? "PM question · " + ((typeof PMQ_ALL !== "undefined" && PMQ_ALL.find(x => "pmq:" + x.id === h.cid)) || { q: "" }).q.slice(0, 48) : "Live case · " + ((caseData(h.cid) || {}).title || "PM loop")) + " · " + h.avg + "/5" : "Case · " + ((caseData(h.cid) || {}).title || "") + " · " + h.pct + "%") : h.type === "replay" && !T(h.id) ? "Replay · " + (h.k || "moment") : (h.type === "move" ? "Real world · " : h.type === "surprise" ? "Surprise · " : h.type === "replay" ? "Replay · " : "") + (isTest(h.id) ? (TEST(h.id) ? TEST(h.id).t : "Checkpoint") + (h.pass ? " · passed" : " · not yet") : itemTitle({ type: T(h.id) ? "learn" : "challenge", id: h.id })))}</span><small>${new Date(h.d + "T12:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" })} · ${h.score != null && h.score > 0 ? h.score + "/5" : "no score"} · +${h.xp || 0} xp</small></span>
        ${confirmKey === k ? `<span class="btnrow" style="flex-wrap:nowrap;gap:6px"><button class="link small" style="color:var(--bad)" data-rmyes="${esc(k)}">Remove</button><button class="link small" data-rmno>Keep</button></span>` : `<button class="link small" data-rm="${esc(k)}">Remove</button>`}</div>`; }).join("")}</div>
      ${S.history.length > 8 ? `<button class="link small" data-recentall>${recentAll ? "Show fewer" : "Show more"}</button>` : ""}</section>`;
  })()}
  <section class="panel heatpanel"><div class="row2"><h3>Last 12 weeks</h3><span class="small muted mono">${sessions} plays</span></div><div class="heat">${heat}</div></section></div></details>`;
}

function settingsView() {
  const st = S.settings;
  return `<header><h1>Settings</h1></header>
  <section class="panel">
    <h3>Your account &amp; devices</h3>
    ${st.ghToken && st.gistId ? `${st.syncErr ? `<p class="small"><b style="color:var(--bad)">● Backup stopped.</b> GitHub rejected the key. Disconnect this device, then connect again with a new key.</p>` : ""}<p class="small">${st.syncErr ? "" : `<b style="color:var(--good)">● Synced.</b> `}<span class="muted">Your progress lives in a private Gist on your GitHub account and merges across every device you link: phone, iPad, laptop. Last synced: ${st.lastSync ? new Date(st.lastSync).toLocaleString() : "not yet"}.</span></p>
      <div class="btnrow"><button class="btn soft" id="syncNow">Sync now</button><button class="btn ghost" id="linkDev">Link another device</button></div>
      <div id="linkBox" hidden class="model"><span class="eyebrow">Link code</span><p class="small muted">On your other device: open Intersection → Settings → "Have a link code?" and paste this. It contains your GitHub token, so only send it to yourself (AirDrop, Notes, or a message to yourself).</p>
        <div class="btnrow"><input type="text" readonly id="linkCode" value="${esc(btoa(JSON.stringify({ t: st.ghToken, g: st.gistId })))}" style="flex:1 1 160px"><button class="btn soft" id="copyLink">Copy</button></div></div>
      <button class="link small" id="ghOff">Disconnect this device</button>`
    : `<p class="small muted">Keep a live copy of your progress in a private Gist on your GitHub account. Free, automatic, and it restores itself if you reinstall or switch phones.</p>
      <p class="small muted">One-time setup: on GitHub, go to Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token. Tick only <b>gist</b>, set no expiration, generate, and paste it here.</p>
      <div class="field"><label for="ghtoken">GitHub token</label><input id="ghtoken" type="password" autocomplete="off" placeholder="ghp_…"></div>
      <button class="btn k" style="--k:var(--accent);color:var(--on-accent)" id="ghConnect">Connect</button>
      <div class="field" style="margin-top:6px"><label for="linkIn">Have a link code from another device?</label><input id="linkIn" type="text" autocomplete="off" placeholder="Paste link code"></div>
      <button class="btn soft" id="linkUse">Link this device</button>`}
  </section>
  <section class="panel">
    <h3>Grading app</h3>
    <p class="small muted">Free option: the grade button opens this app with your answer, the rubric and the model answer filled in (or copied, ready to paste), using the subscription you already have.</p>
    <div class="field"><label for="gradeApp">Open grading in</label><select id="gradeApp">${Object.entries(GRADE_APPS).map(([k, a]) => `<option value="${k}" ${k === (st.gradeApp || "claude") ? "selected" : ""}>${a.name}${a.paste ? " (paste the copied prompt)" : ""}</option>`).join("")}</select></div>
  </section>
  <section class="panel">
    <h3>Instant AI grading (optional)</h3>
    <p class="small muted">Add an API key from any provider and answers are graded right inside the app. Billed per use by the provider, typically a fraction of a cent per grade. The key stays on this phone and is never included in backups.</p>
    <div class="field"><label for="provider">Provider</label><select id="provider">${Object.entries(PROVIDERS).map(([k, p]) => `<option value="${k}" ${k === (st.provider || "anthropic") ? "selected" : ""}>${p.name}</option>`).join("")}</select></div>
    <div class="field"><label for="apikey">API key</label><input id="apikey" type="password" autocomplete="off" placeholder="${prov().ph}" value="${esc(st.apiKey)}"></div>
    <div class="field"><label for="model">Model</label><input id="model" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${prov().model}" value="${esc(st.model || "")}"></div>
    <p class="small muted">Leave Model blank for the default (${prov().model}). Get a key at ${prov().where}.</p>
    <div class="btnrow"><button class="btn soft" id="saveKey">Save</button>${st.apiKey ? `<button class="btn ghost" id="testKey">Test key</button><button class="btn ghost" id="clearKey">Remove</button>` : ""}</div>
    <p class="small muted" id="keyMsg"></p>
  </section>
  <section class="panel">
    <h3>Voice</h3>
    <div class="field"><label for="narrator">Narrator</label><select id="narrator">${Object.entries(NARRATORS).map(([k, n]) => `<option value="${k}" ${k === (st.narrator || "heart") ? "selected" : ""}>${n.name}</option>`).join("")}</select></div>
    <button class="btn soft" id="previewVoice">▶ Preview narrator</button>
    <div class="field"><label for="rate">Reading speed: <span class="mono" id="rateVal">${st.rate}×</span></label><input id="rate" type="range" min="0.7" max="1.3" step="0.05" value="${st.rate}"></div>
    <div class="toggle"><label for="trans">Live transcript while recording</label><input id="trans" type="checkbox" ${st.transcript ? "checked" : ""}></div>
    <p class="small muted">If recording misbehaves on your phone, turn the live transcript off. You can still type or dictate what you said afterwards. Lessons and scenarios are pre-recorded. If a recording isn't available yet, your iPhone's best installed voice reads it instead; for a more natural one, download an Enhanced voice in iPhone Settings → Accessibility → Spoken Content → Voices.</p>
    <button class="btn ghost" id="testVoice">Sound check</button>
    <p class="small muted mono" id="soundDiag">App version ${APP_VERSION}</p>
  </section>
  ${vacSettingsHtml()}
  <section class="panel">
    <h3>Pace</h3>
    <div class="field"><label for="pace">How fast new topics arrive</label><select id="pace">${Object.entries(PACE).map(([k, p]) => `<option value="${k}" ${k === (st.pace || "explore") ? "selected" : ""}>${p.name}</option>`).join("")}</select></div>
    <p class="small muted" id="paceNote">${(PACE[st.pace] || PACE.explore).note}</p>
    <div class="field"><label for="pathMode">New topics</label><select id="pathMode"><option value="focus" ${focusOn() ? "selected" : ""}>Focus weeks: one skill per week</option><option value="mixed" ${focusOn() ? "" : "selected"}>Mixed: rotate skills every play</option></select></div>
  </section>
  <section class="panel">
    <h3>Daily nudge</h3>
    ${st.notifOn ? `<p class="small"><b style="color:var(--good)">● On.</b> <span class="muted">Morning, midday and night, every day.</span></p>
      <div class="times">${[["m", "Morning"], ["d", "Midday"], ["n", "Night"]].map(([k, l]) => `<label>${l}<input type="time" data-nt="${k}" value="${notifTimes()[k]}"></label>`).join("")}</div>
      <label class="tgl"><input type="checkbox" id="midOn" ${st.midOff ? "" : "checked"}> Midday: use one move for real</label>
      <label class="tgl"><input type="checkbox" id="surpOn" ${st.surpOff ? "" : "checked"}> Surprise situation on weekdays, at a random time between 11:30 am and 4:30 pm</label>
      <label class="tgl"><input type="checkbox" id="debriefOn" ${st.debriefOff ? "" : "checked"}> Night: one-tap check-in</label>
      <label class="tgl"><input type="checkbox" id="replayOn" ${st.replayOff ? "" : "checked"}> Weekly replay on Sundays at 6 pm</label>
      <div class="btnrow"><button class="btn soft" id="notifPreview">Preview</button><button class="btn ghost" id="notifOff">Turn off</button></div>
      <details class="small"><summary class="muted" style="cursor:pointer">One-time GitHub step (if you haven't done it)</summary>
        <p class="muted" style="margin-top:8px">The nudge is sent by a free scheduled job in your intersection repo. Give it your backup's ID once: open <b>github.com/vivic04/intersection/settings/secrets/actions/new</b>, name it <b>GIST_ID</b>, paste the value below, then tap Add secret.</p>
        <div class="btnrow" style="margin-top:8px"><input type="text" readonly value="${esc(st.gistId)}" id="gistIdBox" style="flex:1 1 160px"><button class="btn soft" id="copyGist">Copy</button></div>
        <p class="muted" style="margin-top:8px">To test it: github.com/vivic04/intersection/actions → Daily nudge → Run workflow.</p></details>`
    : `<p class="small muted">Three short ones a day: the play in the morning, one move at midday, a check-in at night. ${st.ghToken && st.gistId ? "" : "<b>Needs Cloud backup turned on first.</b>"}</p>
      <button class="btn k" style="--k:var(--accent);color:var(--on-accent)" id="notifOn" ${st.ghToken && st.gistId ? "" : "disabled"}>Turn on daily nudge</button>`}
    <p class="small" id="notifMsg"></p>
  </section>
  <section class="panel">
    <h3>Backup file</h3>
    <p class="small muted">Save a copy to Files, iCloud Drive, Notes or email, and restore from it any time.</p>
    <div class="btnrow"><button class="btn soft" id="shareBtn">Save backup…</button><button class="btn ghost" id="fileBtn">Restore from file</button></div>
    <input type="file" id="fileIn" accept="application/json,.json,text/plain" hidden>
    <div class="btnrow"><button class="link" id="exportBtn">Copy as text</button><button class="link" id="importBtn">Paste to restore</button></div>
    <textarea id="importBox" hidden placeholder="Paste a backup here, then tap Paste to restore again"></textarea>
  </section>
  <section class="panel">
    <h3>About the content</h3>
    <p class="small muted">${IX.lib.length} techniques from primary sources (Fisher & Ury, Voss, Rackham, Minto, Cialdini, Kahneman, Christensen, Klein, Gollwitzer and more), written in plain language. Each has a lesson, two scenario quizzes, a written drill with a model answer, a spoken drill with a rubric, and a real-world mission. Plus ${IX.ch.length} cross-skill challenges and spaced review.</p>
    <button class="btn ghost" id="resetBtn">Reset all progress</button>
    <div id="resetConfirm" hidden class="btnrow"><button class="btn" style="background:var(--bad);color:#fff" id="resetYes">Yes, erase everything</button><button class="btn ghost" id="resetNo">Cancel</button></div>
  </section>`;
}

/* ---------- Session views ---------- */
function sessionView() {
  const step = curStep(), it = sess.item;
  const sks = itemSkills(it), k = sks[0];
  const steps = stepsFor(it), total = sess.reviews.length + steps.length;
  const idx = Math.min(sess.ri + (sess.ri >= sess.reviews.length ? sess.step : 0), total);
  const head = `<div class="shead"><button class="link" data-exit>✕ ${sess.finished ? "Close" : "Save & exit"}</button><div class="chips">${sks.map(s => `<span class="chip" style="--k:var(--${s})">${SK[s].name}</span>`).join("")}</div></div>
    <div class="steps">${Array.from({ length: total }, (_, i) => `<i class="${i <= idx ? "on" : ""}"></i>`).join("")}</div>`;
  let body = "";
  if (sess.finished) body = doneStep();
  else if (step === "review") body = reviewStep();
  else body = ({ pushback: pushbackStep, replay: replayStep, surprise: surpriseStep, test: testStep, learn: learnStep, quiz: quizStep, drill: drillStep, grade: gradeStep, mission: missionStep, recap: recapStep, scene: sceneStep, record: recordStep })[step]();
  return `<div style="--k:var(--${k});display:flex;flex-direction:column;gap:16px">${head}<section class="card">${body}</section></div>`;
}
function reviewStep() {
  const id = sess.reviews[sess.ri], t = T(id), r = S.reviews[id];
  if (sess.revQi == null) { sess.revQi = qLvl(id); sess.revTurn = ((S.qseen || {})[id]) || 0; }
  const q = qFor(t, sess.revQi, sess.revTurn);
  const order = qOrder(q.o.length, hash(id + today()));
  const p = sess.revPick;
  return `<div class="eyebrow">Quick review · ${esc(t.t)} · ${LVL[q.l]}</div><h2 style="--k:var(--${t.sk})">${esc(q.q)}</h2>
    <div class="opts" style="--k:var(--${t.sk})">${order.map(i => { let c = ""; if (p != null) { if (i === q.a) c = "right"; else if (i === p) c = "wrong"; } return `<button class="opt ${c}" data-rev="${i}" ${p != null ? "disabled" : ""}>${esc(q.o[i])}</button>`; }).join("")}</div>
    ${p != null ? `<p class="why" style="--k:var(--${t.sk})"><b>${p === q.a ? "Right. +5 xp" : "Not quite."}</b> ${esc(q.w)}</p>${qWhy(q, p, order)}<button class="btn wide" data-next>Continue</button>` : ""}`;
}
function learnStep() {
  const t = T(sess.item.id);
  sayClips.learn = t.id + "_learn";
  sayTexts.learn = t.t + ". " + t.idea + " " + t.steps.join(". ");
  return `<div class="eyebrow">Learn · ${TIER[t.tier]}</div><h1>${esc(t.t)}</h1><p class="src">${esc(t.src)}</p>
    ${listenBtn("learn")}
    <p class="idea">${esc(t.idea)}</p>
    <ul class="list">${t.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ul>
    ${whenCard(t.id)}
    <button class="btn wide" data-next>Quick check →</button>`;
}
function quizStep() {
  const t = T(sess.item.id); if (sess.quizLvl == null) { sess.quizLvl = qLvl(t.id); sess.quizTurn = ((S.qseen || {})[t.id]) || 0; } const q = qFor(t, sess.quizLvl, sess.quizTurn);
  const order = qOrder(q.o.length, hash(t.id + today()));
  const p = sess.quizPick;
  return `<div class="eyebrow">Scenario check · ${LVL[q.l]}</div><h2>${esc(q.q)}</h2>
    <div class="opts">${order.map(i => { let c = ""; if (p != null) { if (i === q.a) c = "right"; else if (i === p) c = "wrong"; } return `<button class="opt ${c}" data-quiz="${i}" ${p != null ? "disabled" : ""}>${esc(q.o[i])}</button>`; }).join("")}</div>
    ${p != null ? `<p class="why"><b>${p === q.a ? "Right. +10 xp" : "Not quite. +3 xp"}</b> ${esc(q.w)}</p>${qWhy(q, p, order)}<button class="btn wide" data-next>Drill →</button>` : ""}`;
}
function drillStep() {
  const t = T(sess.item.id);
  if (t.form) {
    sayClips.drill = t.id + "_drill"; sayTexts.drill = t.drill;
    const f = sess.formVals || {};
    return `<div class="eyebrow">Structured drill · 5 min</div><h2>${esc(t.drill)}</h2>${listenBtn("drill", "Read it to me")}
      <p class="small muted">Work through each part. Rough notes are fine; what matters is that every part is there.</p>
      ${t.form.map(([lab, hint], i) => `<div class="field"><label for="ff${i}">${i + 1}. ${esc(lab)}</label><textarea id="ff${i}" data-ff="${i}" style="min-height:80px" placeholder="${esc(hint)}">${esc(f[i] || "")}</textarea></div>`).join("")}
      <button class="btn wide" data-drilldone>Get graded →</button>
      <p class="small muted">Skipping? <button class="link" data-skipdrill>Skip the drill</button></p>`;
  }
  sayClips.drill = t.id + "_drill"; sayTexts.drill = t.drill;
  // v43: the drill is spoken. Think for 10 seconds, answer out loud for about a minute, no restart.
  // The transcript lands in the box so you can fix misheard words (or just type, as before).
  return `<div class="eyebrow">Say it · about a minute</div><h2>${esc(t.drill)}</h2>${listenBtn("drill", "Read it to me")}${lastTimeFor(t.id)}
    <p class="small muted">Take 10 seconds to think, then tap and answer out loud. No notes, no restart.</p>
    ${recorderHtml("Tap to start, then answer out loud")}
    <label class="small muted" for="ans">Your answer (fix any misheard words, or type it instead)</label>
    <textarea id="ans" placeholder="Your words appear here after you record.">${esc(sess.draft)}</textarea>
    <button class="btn wide" data-drilldone ${Rec.on ? "disabled" : ""}>Next: the pushback →</button>
    <p class="small muted">Skipping? <button class="link" data-skipdrill>Skip the drill</button></p>`;
}
// The pushback: one follow-up that challenges the answer, like a real person would.
const PUSHBACKS = {
  q: ["They give you a vague answer. What's your next question?", "Why that question, and not a more direct one?"],
  c: ["That's too long. Give me the one-sentence version.", "Why should I care about this?"],
  e: ["What's the very first thing you'd do tomorrow morning?", "The deadline just moved up a week. What changes?"],
  n: ["They say that's their final offer. Now what?", "What's your walk-away point, and why?"],
  s: ["Sounds expensive. Why now?", "We're happy with what we have. Why change?"],
  v: ["Why not just do the opposite?", "How confident are you, and what would change your mind?"]
};
const pushbackFor = t => { const arr = PUSHBACKS[t.sk] || ["Why that approach and not another?"]; return arr[dayHash(t.id + today()) % arr.length]; };
function pushbackStep() {
  const t = T(sess.item.id), q = pushbackFor(t);
  return `<div class="eyebrow">Pushback · 30 seconds</div><p class="small muted">They push back:</p><h2>“${esc(q)}”</h2>
    <p class="small muted">Answer out loud, straight away. Don't restart your first answer; build on it.</p>
    ${recorderHtml("Tap and answer the pushback")}
    <textarea id="pbAns" placeholder="Your reply appears here, or type it.">${esc(sess.pbAns || "")}</textarea>
    <button class="btn wide" data-pbdone ${Rec.on ? "disabled" : ""}>Get graded →</button>
    <p class="small muted"><button class="link" data-pbskip>Skip the pushback</button></p>`;
}
function recorderHtml(hint) {
  return `<div class="recorder">
      <button class="recbtn ${Rec.on ? "on" : ""}" id="recBtn" aria-label="${Rec.on ? "Stop recording" : "Start recording"}">
        <svg class="mic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>
        <svg class="sq" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>
      </button>
      <span class="timer" id="recTime">${fmtTime(Rec.on ? Rec.secs : 0)}</span>
      <span class="small muted" id="recHint">${Rec.on ? "Recording… tap to stop" : esc(hint)}</span>
    </div>
    <div class="transcript" id="liveText" ${Rec.on ? "" : "hidden"}></div>
    <button class="btn wide" id="stopRec" style="background:var(--rec);color:#fff" ${Rec.on ? "" : "hidden"}>■ Stop recording</button>${typeof deliveryStripHtml === "function" && view !== "library" && !(view === "session" && sess && ["record", "grade"].includes(curStep())) ? deliveryStripHtml() : ""}`;
}
// Live roleplay: the AI plays the other person, answers only what's asked, then grades strictly.
function roleplayPrompt(item, invent) {
  const d = invent ? { scene: "", ask: "", rub: T(item.id).steps.concat(["Fits this specific situation rather than a generic answer"]) } : item.type === "challenge" ? CH(item.id) : variantScene(item);
  const t = item.type === "challenge" ? null : T(item.id);
  const rub = d.rub || [];
  return `Let's run a live roleplay so I can practise ${t ? `the technique "${t.t}" (${t.src}). Core idea: ${t.idea}` : `several skills at once (${CH(item.id).sk.map(k => SK[k].name).join(" + ")})`}

${invent ? `Scenario: invent a fresh, realistic one for me. I'm a young professional in Toronto working in AI strategy at a bank and working toward AI product management. Pick a setting I wouldn't expect (work, a job interview, friends or family, a landlord or vendor, a side project, mentoring, networking) and make it different from: ${[T(item.id).scene].concat((IX.vars[item.id] || []).map(v => v[0])).slice(0, 6).join(" | ")}. Tell me the situation and my task in two sentences, then start.` : `Scenario: ${d.scene}
My task: ${d.ask}`}

How to play it:
- You play the other person in this scenario. If there isn't one, play the most realistic person I'd be talking to (a friend, colleague, stakeholder or interviewer).
- Stay in character. Reply in 1 to 3 sentences, like a real person would.
- Only answer what I actually ask or say. Don't volunteer the key insight. Decide privately on a realistic hidden answer (for example the real root cause, need or objection) and only reveal it when my questions earn it. Vague questions get vague answers; sharp ones get specifics.
- Be a bit busy and human: push back sometimes, go off on small tangents, and don't make it easy.
- Open with one line in character, then wait for me.

After my 6th turn, or whenever I type "grade", step out of character and grade me strictly against:
${rub.map((r, i) => `${i + 1}) ${r}`).join("\n")}
Reply in this format:
Score: N/5 (5 means I handled it the way a skilled professional would; be fair, not stingy)
What worked: one sentence.
Fix: the single most important improvement, quoting a moment from our conversation.
Better move: what I should have said at that moment.
Hidden answer: what you were holding back, and the question that would have unlocked it fastest.`;
}
function modelPanel(d, cls) {
  if (d.model) return `<div class="${cls}"><span class="eyebrow">Model answer</span><p>${esc(d.model)}</p></div>`;
  const t = T(sess.item.id);
  return `<div class="${cls}"><span class="eyebrow">No single right answer here</span><p class="small muted">Check yourself against the technique: ${t.steps.map(esc).join(" · ")}.</p><p class="small muted" style="margin-top:6px">For comparison, a strong answer in a different scenario:</p><p>${esc(t.model)}</p></div>`;
}
function recapStep() {
  const t = T(sess.item.id);
  sayClips.recap = t.id + "_learn"; sayTexts.recap = t.t + ". " + t.idea;
  return `<div class="eyebrow">Speaking drill · recap</div><h1>${esc(t.t)}</h1><p class="src">${esc(t.src)}</p>${listenBtn("recap")}
    <p class="idea">${esc(t.idea)}</p><ul class="list">${t.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ul>
    ${whenCard(t.id)}
    <button class="btn wide" data-next>Show me the scenario →</button>`;
}
/* ---- Checkpoint session ---- */
function testPrompt(x) {
  const avoid = x.techs.map(t => t.scene.slice(0, 90)).join(" | ");
  const tools = x.techs.map(t => `- ${t.t}: ${t.idea.split(/(?<=[.!?])\s/)[0]} Use it when: ${(IX.when && IX.when[t.id] || {}).u || ""}`).join("\n");
  return `You're my examiner for a skills checkpoint. I've been training "${SK[x.sk].name}" (${SK[x.sk].tag}) and just finished the ${TIER[x.tier]} level. I need to prove I can apply these techniques in situations I've never seen, and reason about which one fits, not just recite them.

The techniques I'm being tested on. Keep this list to yourself and never name or hint at them during the test:
${tools}

About me: a young professional in Toronto working in AI strategy at a bank, working toward AI product management.

How to run it:
- 3 rounds. Each is a brand-new, realistic situation in a different setting (for example a job interview, family or friends, a landlord or vendor, a side project, a meeting with senior leaders, networking, someone I mentor). Make them clearly different from these, which I've already practised: ${avoid}
- Start each round with the situation in 2 to 3 sentences, then ask only: "What's going on here, and what would you do?"
- After my answer, play the other person for 2 to 4 short turns so I have to actually do it. Stay in character, reply in 1 to 3 sentences, and push back like a real person would.
- Then ask one question that probes my reasoning, such as "Why that approach and not another?" or "What would make you change course?"
- Make one round a trap, where the technique that looks obvious is the wrong tool. Don't say which round.
- Don't teach, hint or grade until all 3 rounds are done. If I ask for a hint, say it comes at the end.
- Begin round 1 now.

Grade each round strictly, as if deciding whether I can use these skills like a capable professional: (1) Diagnosis: did I read the real situation? (2) Choice: did I pick a fitting approach and say why, including spotting when the obvious one is wrong? (3) Execution: did I actually do it well in the moment? (4) Transfer: did I adapt it to this situation rather than recite steps?

At the end, reply in exactly this format:
Round 1: N/5 - one line on why
Round 2: N/5 - one line on why
Round 3: N/5 - one line on why
Strongest: one sentence.
Biggest gap: one sentence quoting a moment from our conversation, and what a skilled person would have said instead.
Revisit: the exact names of up to 3 techniques from the list that I should practise more, or "none"
RESULT: PASS x.x/5 if my average is ${TEST_PASS}.0 or higher and no round is below 3, otherwise RESULT: NOT YET x.x/5`;
}
function parseVerdict(txt, x) {
  const m = (txt || "").match(/RESULT:?\s*\**\s*(PASS|NOT\s*YET)\b[^0-9]*([0-5](?:\.\d+)?)\s*\/\s*5/i);
  if (!m) return null;
  const avg = +m[2], rounds = [...txt.matchAll(/Round\s*\d\s*:?\s*\**\s*([0-5])\s*\/\s*5/gi)].map(r => +r[1]);
  const rv = ((txt.match(/Revisit:?\s*(.+)/i) || [])[1] || "").toLowerCase();
  const revisit = x.techs.filter(t => rv.includes(t.t.toLowerCase())).map(t => t.id);
  const pass = /pass/i.test(m[1]) && avg >= TEST_PASS && !rounds.some(r => r < 3);
  return { pass, avg, rounds, revisit };
}
function testStep() {
  const x = TEST(sess.item.id), GA = GRADE_APPS[S.settings.gradeApp] || GRADE_APPS.claude, st = testState(x.id);
  const nextTier = IX.lib.some(t => t.sk === x.sk && t.tier === x.tier + 1) ? TIER[x.tier + 1] : null;
  return `<div class="eyebrow">Checkpoint · ${TIER[x.tier]}${st.tries ? ` · attempt ${st.tries + 1}` : ""}</div>
    <h1>${SK[x.sk].name}: prove it somewhere new</h1>
    <p class="idea">You've learned all ${x.techs.length} ${TIER[x.tier]} techniques. Now show you can use them in situations you've never seen, without being told which one applies.</p>
    <div class="panel"><span class="eyebrow">How it works</span><ol class="list small">
      <li>${GA.name} becomes your examiner and invents 3 new situations, unlike anything in this app. It never names a technique.</li>
      <li>For each one, say what's really going on, which approach fits and why, then do it in a short back-and-forth.</li>
      <li>One round is a trap: the obvious technique is the wrong tool. Spot it.</li>
      <li>To pass: average ${TEST_PASS}/5 or better, with no round below 3. ${nextTier ? `Passing unlocks ${nextTier} ${SK[x.sk].name} topics on your path.` : `It's the final ${SK[x.sk].name} checkpoint.`}</li></ol></div>
    <div><span class="small muted">Covers</span><div class="chips" style="flex-wrap:wrap;margin-top:6px">${x.techs.map(t => techChip(t.id, false)).join("")}</div></div>
    <a class="btn wide" id="testBtn" href="#" target="_blank" rel="noopener" style="text-align:center;text-decoration:none;display:flex;align-items:center;justify-content:center;gap:8px">🎯 Start the test in ${GA.name}</a>
    <p class="small muted">Type or use voice there. Take your time: it's about how you reason, not speed. ${GA.paste ? "The test is copied, so paste it in to begin." : "The test is also copied, in case it isn't filled in."}</p>
    <div class="panel" id="testResult" ${sess.testOpened ? "" : "hidden"}><span class="eyebrow">Your result</span>
      <p class="small muted">When it's done, copy the examiner's final verdict (from "Round 1" to "RESULT") and paste it here. The app reads your result and which techniques to revisit.</p>
      <textarea id="testPaste" style="min-height:110px" placeholder="Round 1: 4/5 - …&#10;…&#10;RESULT: PASS 4.3/5">${esc(sess.testPaste || "")}</textarea>
      <div id="testParsed">${testParsedHtml(sess.testParsed, x)}</div>
      <p class="small muted" style="margin-top:10px">No verdict to paste? Enter it yourself:</p>
      <div class="btnrow"><button class="btn ghost" data-testres="fail">Not yet</button><button class="btn k" data-testres="pass">I passed</button></div>
    </div>`;
}
function testParsedHtml(pv, x) {
  if (!pv) return sess.testPaste ? `<p class="small" style="color:var(--bad)">Couldn't find a "RESULT:" line yet. Paste the whole verdict.</p>` : "";
  return `<div class="tverdict ${pv.pass ? "pass" : "fail"}"><b>${pv.pass ? "Passed" : "Not yet"} · ${pv.avg}/5</b>${pv.rounds.length ? `<span class="small">Rounds: ${pv.rounds.join(", ")}</span>` : ""}
    ${pv.revisit.length ? `<span class="small">Revisit: ${pv.revisit.map(id => esc(T(id).t)).join(", ")}</span>` : ""}</div>
    <button class="btn wide k" data-testsave>Save result</button>`;
}
function finishTest() {
  const it = sess.item, d = today(), r = sess.testRes || { pass: false, avg: 0, revisit: [] }, x = TEST(it.id);
  // Techniques the examiner flagged come back first as revisits.
  for (const id of r.revisit || []) { const m = S.mem[id]; if (m) { m.due = d; m.last = Math.min(m.last || 3, 3); m.at = d; } }
  if (sess.kind !== "practice") { S.lastMain = "new"; S.redoRun = 0; S.newRun = (S.newRun || 0) + 1; }
  if (r.pass && focusOn() && S.focus && S.focus.sk === x.sk) S.focus.n = (S.focus.n || 0) + 1;
  S.log[d] = (S.log[d] || 0) + 1;
  S.history.push({ d, type: "test", id: it.id, xp: sess.gained, score: Math.max(1, Math.round(r.avg || (r.pass ? TEST_PASS : 3))), avg: r.avg || null, pass: !!r.pass, revisit: r.revisit || [], kind: sess.kind, at: Date.now(), u: Math.random().toString(36).slice(2, 10) });
  sess.finished = true; sess.testDone = r;
  syncSoon();
}
function testsPanel() {
  const all = ORDER.flatMap(testsFor), passed = all.filter(x => testStatus(x.id) === "passed").length;
  const rows = ORDER.map(k => `<div class="trow" style="--k:var(--${k})"><span class="tsk">${SK[k].name}</span><span class="tcells">${(() => { const ts = testsFor(k), nx = ts.findIndex(x => testStatus(x.id) !== "passed"); return nx < 0 ? ts : ts.slice(0, nx + 1); })().map(x => {
    const st = testStatus(x.id), lab = TIER[x.tier];
    if (st === "passed") return `<span class="tcell passed">✓ ${lab}</span>`;
    if (st === "ready") return `<button class="tcell ready" data-taketest="${x.id}">Take ${lab} test</button>`;
    if (st === "cooldown") return `<span class="tcell wait">${lab} · retake tomorrow</span>`;
    return `<span class="tcell locked">${lab} · ${tierLearned(k, x.tier)}/${x.techs.length} learned</span>`; }).join("")}</span></div>`).join("");
  return `<section class="panel tests"><div class="row2"><h3>Checkpoints</h3><span class="small muted mono">${passed}/${all.length} passed</span></div>${rows}
    <p class="small muted">Learn every technique in a tier to unlock its checkpoint: a conversation in situations you've never seen. Passing it unlocks that skill's next tier on your path.</p></section>`;
}
function sceneData() { return sess.item.type === "challenge" ? CH(sess.item.id) : variantScene(sess.item); }
function sceneStep() {
  const d = sceneData();
  if (d.pending) { genFresh(); return `<div class="eyebrow">Fresh AI scenario</div><h2>Writing you a new situation…</h2><p class="muted">One you haven't seen before, for the same technique.</p>`; }
  sayClips.scene = d.clip || (d.id + "_scene"); sayTexts.scene = d.scene + " " + d.ask;
  return `<div class="eyebrow">${sess.item.type === "challenge" ? "Intersection challenge" : esc(d.label || "Scenario")}</div>
    ${sess.item.type === "challenge" ? `<h1>${esc(d.t)}</h1>` : ""}
    <div class="scene">${esc(d.scene)}</div>${listenBtn("scene", "Read it to me")}
    <p class="ask">${esc(d.ask)}</p>${sess.item.type === "challenge" ? "" : lastTimeFor(sess.item.id)}
    <div class="panel"><span class="eyebrow">You'll be graded on</span><ul class="list small">${d.rub.map(r => `<li>${esc(r)}</li>`).join("")}</ul></div>
    <button class="btn wide" data-next>I'm ready to answer →</button>
    <div class="livebox">
      <a class="btn ghost wide" id="liveBtn" href="#" target="_blank" rel="noopener" style="text-align:center;text-decoration:none;display:flex;align-items:center;justify-content:center;gap:8px">💬 Practise live in ${(GRADE_APPS[S.settings.gradeApp] || GRADE_APPS.claude).name} instead</a>
      <p class="small muted">${(GRADE_APPS[S.settings.gradeApp] || GRADE_APPS.claude).name} plays the other person, only answers what you ask, then grades you. Come back and tap your score.</p>
      <div id="liveScore" hidden class="panel"><span class="eyebrow">What score did you get?</span>${graderPick()}<div class="scores">${[1, 2, 3, 4, 5].map(n => `<button data-livescore="${n}">${n}</button>`).join("")}</div></div>
    </div>`;
}
function recordStep() {
  const d = sceneData();
  return `<div class="eyebrow">Your turn · speak it</div><p class="ask">${esc(d.ask)}</p>
    <div class="recorder">
      <button class="recbtn ${Rec.on ? "on" : ""}" id="recBtn" aria-label="${Rec.on ? "Stop recording" : "Start recording"}">
        <svg class="mic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>
        <svg class="sq" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>
      </button>
      <span class="timer" id="recTime">${fmtTime(Rec.on ? Rec.secs : sess.secs)}</span>
      <span class="small muted" id="recHint">${Rec.on ? "Recording… tap to stop" : sess.secs ? "Tap to record again" : "Tap to start, then answer out loud"}</span>
    </div>
    <div class="transcript" id="liveText">${esc(sess.transcript) || (SR && S.settings.transcript ? "Your words will appear here as you speak." : "Live transcript is off or not supported here. You can type what you said on the next screen.")}</div>
    <audio id="playback" controls ${Rec.url ? `src="${Rec.url}"` : "hidden"}></audio>
    <button class="btn wide" id="stopRec" style="background:var(--rec);color:#fff" ${Rec.on ? "" : "hidden"}>■ Stop recording</button>
    <div class="btnrow"><button class="btn" data-recdone ${Rec.on ? "disabled" : ""}>${sess.secs ? "Grade it →" : "Skip recording, type instead →"}</button></div>`;
}
function gradeStep() {
  const it = sess.item, spoken = it.type !== "learn";
  const d = it.type === "learn" ? T(it.id) : sceneData();
  const rub = spoken ? d.rub : null;
  const m = spoken && sess.transcript ? speechMetrics(sess.transcript, sess.secs) : null;
  const hasKey = !!S.settings.apiKey.trim();
  let html = `<div class="eyebrow">Grade</div>`;
  if (spoken && sess.gradedBy !== "live") {
    html += `<h2>How did it go?</h2>
      ${Rec.url ? `<audio controls src="${Rec.url}"></audio>` : ""}
      ${m ? `<div class="metrics"><div class="metric"><b class="mono">${fmtTime(sess.secs)}</b><span>Length</span></div><div class="metric"><b class="mono">${m.wpm}</b><span>Words/min</span></div><div class="metric"><b class="mono" style="color:${m.fillers > 3 ? "var(--bad)" : "var(--good)"}">${m.fillers}</b><span>Fillers</span></div>${(() => { const d = deliveryStats(sess.transcript, sess.secs); return `<div class="metric"><b class="mono" style="color:${d.i >= d.we || d.i + d.we < 3 ? "var(--good)" : "var(--e)"}">${d.i}:${d.we}</b><span>I : we</span></div>`; })()}</div>
      <p class="small muted">${esc(deliveryVerdict(deliveryStats(sess.transcript, sess.secs), false))}</p>` : ""}
      <label class="small muted" for="ans">${sess.transcript ? "Transcript (fix any mistakes before grading)" : "Type or dictate what you said, so it can be graded"}</label>
      <textarea id="ans" style="min-height:110px">${esc(sess.transcript || sess.draft)}</textarea>`;
  } else {
    html += `<h2>Your answer</h2><div class="model" style="background:var(--surface);border:1px solid var(--line)">${esc(sess.draft) || "<i>No answer written.</i>"}</div>`;
  }
  if (sess.score != null) {
    html += `<div class="result"><div class="row2"><span class="eyebrow">${sess.gradedBy === "ai" ? "AI coach" : sess.gradedBy === "live" ? "Live roleplay" : sess.gradedBy === "claude" || sess.gradedBy === "app" ? (GRADE_APPS[S.settings.gradeApp] || GRADE_APPS.claude).name : "Self-check"}</span><span class="score">${sess.score}/5</span></div>${sess.gradeText ? `<div>${esc(sess.gradeText)}</div>` : ""}</div>
      ${modelPanel(d, "panel")}
      ${it.type === "learn" && !(T(it.id) || {}).form ? (sess.redoDone ? `<p class="small" style="color:var(--good)">✓ Second try done.</p>` : sess.redo ? `<div class="panel"><span class="eyebrow">Say it again, better</span><p class="small muted">Use what you just saw. Out loud, about a minute.</p>${recorderHtml("Tap and go again")}</div>` : `<button class="btn ghost wide" data-redo>Say it again, better (+5 xp)</button>`) : ""}
      <button class="btn wide" data-next>${stepsFor(it).length - 1 === sess.step ? "Finish ✓" : "Continue →"}</button>`;
    return html;
  }
  const GA = GRADE_APPS[S.settings.gradeApp] || GRADE_APPS.claude;
  html += `<div class="btnrow">${hasKey ? `<button class="btn k" id="aiGrade">Grade with AI</button>` : ""}<a class="btn ${hasKey ? "ghost" : "k"}" id="claudeGrade" href="${GA.url("")}" target="_blank" rel="noopener" style="text-align:center;text-decoration:none;display:flex;align-items:center;justify-content:center">Grade in ${GA.name}</a></div>
    <p class="small muted">Switch grading apps or add an API key in Settings.</p>
    <div id="aiOut"></div>
    <div id="claudeScore" hidden class="panel"><span class="eyebrow">What score did you get?</span>${graderPick()}<div class="scores">${[1, 2, 3, 4, 5].map(n => `<button data-cscore="${n}">${n}</button>`).join("")}</div></div>
    <details class="panel"><summary style="font-weight:700;cursor:pointer">Or check yourself</summary>
      ${rub ? `<p class="small muted">Tick what you actually did:</p><div class="rub">${rub.map((r, i) => `<label><input type="checkbox" data-tick="${i}"><span>${esc(r)}</span></label>`).join("")}</div>` : `<p class="small muted">Compare with the model answer, then rate yourself.</p>`}
      ${modelPanel(d, "model")}
      ${rub ? `<button class="btn soft wide" id="selfRub">Score my ticks</button>` : `<div class="scores">${[1, 2, 3, 4, 5].map(n => `<button data-self="${n}">${n}</button>`).join("")}</div>`}
    </details>`;
  return html;
}
function missionStep() {
  const t = T(sess.item.id), w = IX.when && IX.when[t.id], full = missionQueue().length >= MISSION_MAX;
  return `<div class="eyebrow">Use it for real this week</div><h2>${esc(missionText({ text: t.m }))}</h2>
    ${w ? `<p class="muted">Best moment: ${esc(w.u)}</p>` : ""}
    <p class="small muted">${full ? `Your ${MISSION_MAX} missions are full, so this one joins the queue and moves up as you finish the others.` : "It goes on your Today screen. Tick it off once you've done it."}</p>
    <div class="btnrow"><button class="btn ghost" data-mskip>Skip</button><button class="btn k" data-maccept>Add mission</button></div>`;
}
function doneStep() {
  const nx = nextItem();
  return `<div class="row2"><div class="eyebrow">Play complete</div>${pet("sharp", 76)}</div>
    <div class="row2" style="align-items:flex-end"><span class="xpbig" style="color:var(--k)">+${sess.gained}</span><span class="streak">${flame}<b class="mono">${streak()}</b></span></div>
    <p class="muted">xp earned. ${sess.kind === "practice" ? "Practice logged." : `Next time: <b>${esc(itemTitle(nx))}</b> (${itemLabel(nx)}).`}</p>
    ${sess.score != null && S.mem[sess.item.id] ? (() => { const r = S.mem[sess.item.id], st = memStatus(sess.item.id);
      return `<div class="panel"><div class="row2"><span class="eyebrow">${esc(itemTitle(sess.item))}</span><span class="pill ${st.cls}">${st.label}</span></div>
        <div class="bar"><span style="width:${r.m}%"></span></div>
        <p class="small muted">${isMastered(r) ? `Mastered. Next check-in in ${r.int} days to keep it sharp.`
          : r.last <= 2 ? "This one needs more plays. It'll come back tomorrow, in a different situation."
          : r.last === 3 ? `Getting there. Back in ${r.int} days with a new scenario.`
          : r.last === 4 ? `Close. A 5/5 is what counts toward Mastered. Back in ${r.int} days.`
          : `5/5! That's ${r.fives} of ${FIVES_TO_MASTER} toward Mastered. ${r.fives < FIVES_TO_MASTER ? "Do it again on a different scenario." : ""}`}</p></div>`; })() : ""}
    ${sess.testDone ? (() => { const x = TEST(sess.item.id), r = sess.testDone, nt = IX.lib.some(t => t.sk === x.sk && t.tier === x.tier + 1) ? TIER[x.tier + 1] : null;
      return `<div class="tverdict ${r.pass ? "pass" : "fail"}"><b>${r.pass ? "Checkpoint passed" : "Not yet"}${r.avg ? " · " + r.avg + "/5" : ""}</b><span class="small">${r.pass ? (nt ? `${nt} ${SK[x.sk].name} topics are now unlocked on your path.` : `That's the final ${SK[x.sk].name} checkpoint. Well earned.`) : `${r.revisit && r.revisit.length ? "The techniques the examiner flagged come back first as revisits. " : ""}You can retake it from tomorrow, with brand-new situations.`}</span></div>`; })() : ""}
    ${T(sess.item.id) ? fitMap(sess.item.id) : ""}
    <div class="confetti">${ORDER.map(k => `<i style="background:var(--${k})"></i>`).join("")}</div>
    <button class="btn wide" data-exit>Done</button>`;
}

/* ============ Binding ============ */
function bind() {
  $$("[data-tab]").forEach(b => b.onclick = () => { if (view === "session") return; view = b.dataset.tab; if (view === "library") storyEdit = null; render(); scrollTo(0, 0); });
  $$("[data-say]").forEach(b => b.onclick = () => playClip(sayClips[b.dataset.say], sayTexts[b.dataset.say], b));
  if (view === "today") {
    const st = $("[data-start]"); if (st) st.onclick = () => S.cur && !S.cur.finished && S.cur.date === today() ? startSession(S.cur.kind) : startSession("daily", moodItem(dayOf(today()).m));
    bindDay();
    const bo = $("[data-bonus]"); if (bo) bo.onclick = () => startSession("bonus");
    $$("[data-newtopic]").forEach(b => b.onclick = () => { const i = pathPick(); if (i >= 0) startSession(b.dataset.newtopic, QUEUE[i]); });
    bindMoves();
    bindPlanToday();
    $$("[data-mission]").forEach(b => b.onclick = () => completeMission(b.dataset.mission, b.closest(".mrow")));
    $$("[data-mlater]").forEach(b => b.onclick = () => laterMission(b.dataset.mlater, b.closest(".mrow")));
    $$("[data-mnext]").forEach(b => b.onclick = () => nextMission(b.dataset.mnext));
    $$("[data-mremove]").forEach(b => b.onclick = () => removeMission(b.dataset.mremove));
    $$("[data-setwhen]").forEach(b => b.onclick = () => setWhen(b.dataset.setwhen, b.dataset.w));
    const gm = $("[data-gomissions]"); if (gm) gm.onclick = () => { view = "progress"; render(); setTimeout(() => { const el = $("#missionlog"); if (el) el.scrollIntoView({ behavior: "smooth" }); }, 50); };
  }
  if (view === "progress") {
    $$("[data-rm]").forEach(b => b.onclick = () => { confirmKey = b.dataset.rm; render(); const el = $(".recentpanel"); if (el) el.scrollIntoView({ block: "nearest" }); });
    $$("[data-rmno]").forEach(b => b.onclick = () => { confirmKey = null; render(); });
    $$("[data-rmyes]").forEach(b => b.onclick = () => { const k = b.dataset.rmyes; confirmKey = null; removePlay(k); });
    const ra = $("[data-recentall]"); if (ra) ra.onclick = () => { recentAll = !recentAll; render(); };
    $$("[data-reopen]").forEach(b => b.onclick = () => reopenMission(b.dataset.reopen));
    $$("[data-mission]").forEach(b => b.onclick = () => completeMission(b.dataset.mission, b.closest(".mrow")));
    $$("[data-mlater]").forEach(b => b.onclick = () => laterMission(b.dataset.mlater, b.closest(".mrow")));
    $$("[data-mremove]").forEach(b => b.onclick = () => removeMission(b.dataset.mremove));
    const la = $("[data-logall]"); if (la) la.onclick = () => { missionLogAll = !missionLogAll; render(); const el = $("#missionlog"); if (el) el.scrollIntoView(); };
  }
  if (view === "progress") {
    $$("[data-taketest]").forEach(b => b.onclick = () => startSession("practice", { type: "test", id: b.dataset.taketest }));
    $$("[data-strength]").forEach(b => b.onclick = () => startSession("practice", strengthenItem(b.dataset.strength)));
  }
  if (view === "progress") bindYou();
  if (view === "take") bindTake();
  if (view === "case" || view === "wcase") bindCase(view === "wcase");
  if (view === "cmath") bindCmath();
  if (view === "iv") bindIv();
  if (view === "midday") bindMidday();
  if (view === "night") bindNight();
  if (view === "letter") bindLetter();
  if (view === "judge") bindJudge();
  if (view === "redo") bindRedo();
  if (view === "wrap") bindWrap();
  $$("[data-wrapopen]").forEach(b => b.onclick = () => openWrap(b.dataset.wrapopen));
  if (view === "library") {
    bindLibTabs();
    $$("[data-mslice]").forEach(g => g.onclick = () => { const v = +g.dataset.mslice; mapSlice = mapSlice === v ? null : v; mapPick = null; const y = scrollY; render(); scrollTo(0, y); });
    $$("[data-mchip]").forEach(g => g.onclick = () => { mapPick = mapPick === g.dataset.mchip ? null : g.dataset.mchip; const y = scrollY; render(); scrollTo(0, y); });
    $$("[data-seg]").forEach(b => b.onclick = () => { libSkill = b.dataset.seg; render(); });
    const bindOpen = () => $$("[data-open]").forEach(b => b.onclick = () => libDetail(b.dataset.open));
    bindOpen();
    const mq = $("#momentq"); if (mq) mq.oninput = () => { momentQ = mq.value; $("#momentlist").innerHTML = momentsView(); bindOpen(); };
    $$("[data-opench]").forEach(b => b.onclick = () => startSession("practice", { type: "challenge", id: b.dataset.opench }));
  }
  if (view === "plan") bindPlan();
  if (view === "settings") bindSettings();
  if (view === "session") bindSession();
}
function bindSettings() {
  bindVacSettings();
  $("#gradeApp").onchange = e => { S.settings.gradeApp = e.target.value; save(); toast("Grading opens in " + GRADE_APPS[e.target.value].name); };
  $("#provider").onchange = e => { S.settings.provider = e.target.value; S.settings.model = ""; save(); render(); };
  $("#saveKey").onclick = () => { S.settings.apiKey = $("#apikey").value.trim(); S.settings.model = $("#model").value.trim(); save(); toast(S.settings.apiKey ? "Saved on this phone" : "Key cleared"); render(); };
  const ck = $("#clearKey"); if (ck) ck.onclick = () => { S.settings.apiKey = ""; save(); render(); };
  const tk = $("#testKey"); if (tk) tk.onclick = async () => {
    const msg = $("#keyMsg"); tk.disabled = true; msg.textContent = "Testing with a sample answer…";
    try { const r = await aiGrade({ type: "learn", id: IX.lib[0].id }, "The report was late because data came Thursday, because finance refreshes on Thursdays. Fix: use Wednesday's snapshot.", false);
      msg.innerHTML = `<b style="color:var(--good)">Works.</b> ${esc(prov().name)} · ${esc(gradeModel())} gave the sample ${r.score ?? "?"}/5.`; }
    catch (e) { msg.innerHTML = `<b style="color:var(--bad)">Didn't work.</b> ${esc(e.message)}`; }
    tk.disabled = false;
  };
  $("#narrator").onchange = e => { S.settings.narrator = e.target.value; save(); playClip("q1_learn", "", $("#previewVoice")); };
  $("#previewVoice").onclick = e => playClip("q1_learn", "Here's how lessons will sound.", e.currentTarget);
  $("#rate").oninput = e => { S.settings.rate = +e.target.value; $("#rateVal").textContent = S.settings.rate + "×"; player.playbackRate = S.settings.rate; save(); };
  $("#trans").onchange = e => { S.settings.transcript = e.target.checked; save(); };
  $("#testVoice").onclick = () => {
    const out = $("#soundDiag"); const a = new Audio("audio/q1_learn.mp3"); setAudioSession("playback");
    const t0 = Date.now(); let log = "v" + APP_VERSION + " · audioSession: " + (navigator.audioSession ? navigator.audioSession.type : "n/a");
    out.textContent = log + " · loading…";
    a.onerror = () => { out.textContent = log + " · clip error " + (a.error ? a.error.code : "?"); };
    a.play().then(() => {
      setTimeout(() => { out.textContent = log + " · playing, at " + a.currentTime.toFixed(1) + "s after 3s, volume " + a.volume + (a.currentTime > 1 ? ". Audio IS playing. If you heard nothing, check media volume, Silent mode, or a connected Bluetooth device." : ". Audio isn't advancing."); a.pause(); }, 3000);
    }).catch(e => { out.textContent = log + " · play blocked: " + e.name; });
  };
  const gc = $("#ghConnect"); if (gc) gc.onclick = async () => {
    const t = $("#ghtoken").value.trim(); if (!t) { toast("Paste your GitHub token first"); return; }
    S.settings.ghToken = t; gc.disabled = true; gc.textContent = "Connecting…";
    try { await ghConnect(); render(); }
    catch (e) { S.settings.ghToken = ""; S.settings.gistId = ""; save(); gc.disabled = false; gc.textContent = "Connect"; toast(e.message || "Couldn't connect"); }
  };
  const ld = $("#linkDev"); if (ld) ld.onclick = () => { $("#linkBox").hidden = !$("#linkBox").hidden; };
  const cl = $("#copyLink"); if (cl) cl.onclick = async () => { if (await copyText($("#linkCode").value)) toast("Link code copied"); else $("#linkCode").select(); };
  const lu = $("#linkUse"); if (lu) lu.onclick = async () => {
    let j; try { j = JSON.parse(atob($("#linkIn").value.trim())); } catch (e) {}
    if (!j || !j.t || !j.g) { toast("That doesn't look like a link code. Copy the whole code again."); return; }
    S.settings.ghToken = j.t; S.settings.gistId = j.g; lu.disabled = true; lu.textContent = "Linking…";
    try { const me = await gh("/user"); if (!me.ok) throw new Error("GitHub rejected the token in that code."); await syncPull(true); render(); }
    catch (e) { S.settings.ghToken = ""; S.settings.gistId = ""; save(); lu.disabled = false; lu.textContent = "Link this device"; toast(e.message || "Couldn't link"); }
  };
  const sn = $("#syncNow"); if (sn) sn.onclick = async () => { sn.disabled = true; await syncPull(false); await syncPush(); toast(S.settings.syncErr ? "GitHub rejected the key. Reconnect below." : "Synced"); render(); };
  const go = $("#ghOff"); if (go) go.onclick = () => { S.settings.ghToken = ""; S.settings.gistId = ""; S.settings.lastSync = 0; save(); toast("Cloud backup off. Your Gist is still on GitHub."); render(); };
  const no = $("#notifOn"); if (no) no.onclick = async () => {
    no.disabled = true; no.textContent = "Turning on…";
    try { await enableNotifications(); toast("Daily nudge on"); render(); }
    catch (e) { no.disabled = false; no.textContent = "Turn on daily nudge"; $("#notifMsg").innerHTML = `<span style="color:var(--bad)">${esc(e.message || "Couldn't turn on notifications.")}</span>`; }
  };
  const nf = $("#notifOff"); if (nf) nf.onclick = async () => { await disableNotifications(); toast("Daily nudge off"); render(); };
  const pm = $("#pathMode"); if (pm) pm.onchange = e => { S.settings.path = e.target.value; save(); syncSoon(); toast(focusOn() ? "Focus weeks on" : "Mixed order on"); };
  const pc = $("#pace"); if (pc) pc.onchange = e => { S.settings.pace = e.target.value; save(); syncSoon(); $("#paceNote").textContent = PACE[S.settings.pace].note; toast("Pace set to " + PACE[S.settings.pace].name); };
  const so = $("#surpOn"); if (so) so.onchange = async () => { S.settings.surpOff = !so.checked; save(); syncSoon(); try { await writePushFile(); } catch (err) { toast(err.message); } };
  const rpo = $("#replayOn"); if (rpo) rpo.onchange = async () => { S.settings.replayOff = !rpo.checked; save(); syncSoon(); try { await writePushFile(); } catch (err) { toast(err.message); } };
  const dbo = $("#debriefOn"); if (dbo) dbo.onchange = async () => { S.settings.debriefOff = !dbo.checked; save(); syncSoon(); try { await writePushFile(); } catch (err) { toast(err.message); } };
  $$("[data-nt]").forEach(i => i.onchange = async () => { if (!i.value) return; S.settings.times = Object.assign(notifTimes(), { [i.dataset.nt]: i.value }); save(); try { await writePushFile(); toast("Time saved"); } catch (err) { toast(err.message); } });
  const mo = $("#midOn"); if (mo) mo.onchange = async () => { S.settings.midOff = !mo.checked; save(); try { await writePushFile(); } catch (err) { toast(err.message); } };
  const np = $("#notifPreview"); if (np) np.onclick = async () => {
    try { const reg = await navigator.serviceWorker.ready; const n = nextUpInfo() || {};
      (await reg.getNotifications()).forEach(x => x.close());
      await reg.showNotification("Today's play: " + (n.title || "ready"), { body: n.tip || "About five minutes. Tap to start.", icon: "icons/icon-192.png", badge: "icons/icon-192.png", tag: "daily" }); }
    catch (e) { toast("Couldn't show a preview. Check notification permission."); }
  };
  const cgi = $("#copyGist"); if (cgi) cgi.onclick = async () => { if (await copyText(S.settings.gistId)) toast("Copied"); else { $("#gistIdBox").select(); } };
  $("#shareBtn").onclick = async () => {
    const name = "intersection-backup-" + today() + ".json";
    const file = new File([snapshot()], name, { type: "application/json" });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: "Intersection backup" }); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    if (await copyText(snapshot())) toast("Sharing isn't available here, so the backup was copied as text instead.");
  };
  $("#fileBtn").onclick = () => $("#fileIn").click();
  $("#fileIn").onchange = async e => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    try { const j = JSON.parse(await f.text()); if (!j.xp) throw 0; adopt(j); save(); syncSoon(); toast("Progress restored"); view = "today"; render(); }
    catch (err) { toast("That file isn't an Intersection backup."); }
  };
  $("#exportBtn").onclick = async () => {
    const data = snapshot();
    if (await copyText(data)) toast("Backup copied. Paste it into Notes.");
    else { const box = $("#importBox"); box.hidden = false; box.value = data; box.select(); toast("Select all and copy the text below"); }
  };
  $("#importBtn").onclick = () => {
    const box = $("#importBox");
    if (box.hidden || !box.value.trim()) { box.hidden = false; box.value = ""; box.focus(); return; }
    try { const j = JSON.parse(box.value); if (!j.xp) throw 0; adopt(j); save(); syncSoon(); toast("Progress restored"); view = "today"; render(); }
    catch (e) { toast("That doesn't look like a backup. Paste the whole copied text."); }
  };
  $("#resetBtn").onclick = () => { $("#resetConfirm").hidden = false; };
  $("#resetNo").onclick = () => { $("#resetConfirm").hidden = true; };
  $("#resetYes").onclick = () => { const st = S.settings; S = blank(); S.settings = st; initLedger(); save(); toast("Progress reset"); view = "today"; render(); };
}
function award(sks, n) { const g = addXP(sks, n); if (sess) sess.gained += g; return g; } // works outside a play too (Misses redo opens straight from Today)
function bindSession() {
  const sks = itemSkills(sess.item);
  bindSurprise();
  bindReplay();
  $$("[data-exit]").forEach(b => b.onclick = exitSession);
  $$("[data-next]").forEach(b => b.onclick = advance);
  $$("[data-rev]").forEach(b => b.onclick = () => {
    const id = sess.reviews[sess.ri], t = T(id), r = S.reviews[id] || { int: 2, n: 0 };
    const qq = qFor(t, sess.revQi, sess.revTurn), ok = +b.dataset.rev === qq.a; qResult(id, qq.l, ok);
    sess.revPick = +b.dataset.rev;
    r.n = (r.n || 0) + 1;
    if (ok) { r.int = Math.min(180, Math.round(r.int * 2.5)); award(t.sk, 5); } else { r.int = 2; }
    nudge(id, ok);
    r.due = addDays(today(), r.int); S.reviews[id] = r; save(); render();
  });
  $$("[data-quiz]").forEach(b => b.onclick = () => {
    const t = T(sess.item.id), i = +b.dataset.quiz, qq = qFor(t, sess.quizLvl || 2, sess.quizTurn); sess.quizPick = i; qResult(t.id, qq.l, i === qq.a);
    award(t.sk, i === qq.a ? 10 : 3); save(); render();
  });
  const ans = $("#ans"); if (ans) ans.oninput = () => { if (curStep() === "grade" && sess.item.type !== "learn") sess.transcript = ans.value; else sess.draft = ans.value; save(); };
  $$("[data-ff]").forEach(ta => ta.oninput = () => { sess.formVals = sess.formVals || {}; sess.formVals[ta.dataset.ff] = ta.value; save(); });
  const dd = $("[data-drilldone]"); if (dd) dd.onclick = () => {
    const tt = T(sess.item.id);
    if (tt && tt.form) {
      const vals = tt.form.map((_, i) => ($("#ff" + i) || {}).value || "");
      const empty = vals.map((v, i) => v.trim() ? null : tt.form[i][0]).filter(Boolean);
      if (empty.length) { toast("Fill in: " + empty.join(", ") + ". Even one line each."); return; }
      sess.draft = tt.form.map(([lab], i) => lab + ": " + vals[i].trim()).join("\n\n");
      S.answers[sess.item.id] = sess.draft; award(sks, 15); advance(); return;
    }
    sess.draft = $("#ans").value.trim();
    if (sess.draft.length < 15) { toast("Say or write a bit more first."); return; }
    sess.mainAns = sess.draft; S.answers[sess.item.id] = sess.draft; award(sks, 10); advance();
  };
  const pbA = $("#pbAns"); if (pbA) pbA.oninput = () => { sess.pbAns = pbA.value; save(); };
  const pbd = $("[data-pbdone]"); if (pbd) pbd.onclick = () => {
    const a = ($("#pbAns").value || "").trim(); sess.pbAns = a;
    sess.draft = (sess.mainAns || sess.draft) + (a ? `\n\nPushback: "${pushbackFor(T(sess.item.id))}"\nMy reply: ${a}` : "");
    if (a) award(sks, 5); advance();
  };
  const pbs = $("[data-pbskip]"); if (pbs) pbs.onclick = () => { sess.draft = sess.mainAns || sess.draft; advance(); };
  const sk = $("[data-skipdrill]"); if (sk) sk.onclick = () => { sess.draft = ""; sess.score = 0; sess.gradedBy = "self"; sess.step = stepsFor(sess.item).indexOf("grade"); advance(); };
  const rb = $("#recBtn"); if (rb) rb.onclick = async () => {
    if (Rec.busy) return;
    if (!Rec.on) {
      Rec.busy = true;
      try { speechSynthesis.cancel(); player.pause(); } catch (e) {}
      const ok = await startRec(); Rec.busy = false; if (!ok) return;
      rb.classList.add("on"); $("#recHint").textContent = "Recording… tap the button or Stop to finish"; $("#liveText").textContent = SR && S.settings.transcript ? "Listening…" : "Recording. Transcript is off.";
      const nb = $("[data-recdone]"); if (nb) nb.disabled = true;
      const st = $("#stopRec"); if (st) st.hidden = false;
    } else finishRecording();
  };
  const rdo = $("[data-redo]"); if (rdo) rdo.onclick = () => { sess.redo = true; save(); render(); };
  const sr2 = $("#stopRec"); if (sr2) sr2.onclick = () => { if (Rec.on) finishRecording(); };
  const rd = $("[data-recdone]"); if (rd) rd.onclick = () => { if (sess.secs) award(sks, 10); advance(); };
  const ai = $("#aiGrade"); if (ai) ai.onclick = async () => {
    const answer = ($("#ans") ? $("#ans").value : sess.draft).trim() || sess.draft;
    if (!answer) { toast("There's nothing to grade yet. Type what you said."); return; }
    if (sess.item.type !== "learn") sess.transcript = answer;
    ai.disabled = true; $("#aiOut").innerHTML = `<p class="small muted">Grading…</p>`;
    try {
      const r = await aiGrade(sess.item, answer, sess.item.type !== "learn");
      sess.gradeText = r.text.replace(/^Score:.*\n?/i, "").trim(); sess.score = r.score ?? 3; sess.gradedBy = "ai"; sess.grader = "api:" + (S.settings.provider || "anthropic");
      award(sks, sess.score * 5); save(); render();
    } catch (e) { ai.disabled = false; $("#aiOut").innerHTML = `<p class="small" style="color:var(--bad)">${esc(e.message || "Couldn't reach the grader. Check your connection.")}</p>`; }
  };
  const tb = $("#testBtn"); if (tb) tb.onclick = () => {
    const GA = GRADE_APPS[S.settings.gradeApp] || GRADE_APPS.claude, p = testPrompt(TEST(sess.item.id));
    tb.href = GA.url(p);
    copyText(p).then(ok => toast(ok ? (GA.paste ? "Test copied. Paste it into " + GA.name + "." : "Test also copied, in case it isn't filled in.") : "Opening " + GA.name + "…"));
    sess.testOpened = true; save(); $("#testResult").hidden = false;
  };
  const tp = $("#testPaste"); if (tp) tp.oninput = () => {
    sess.testPaste = tp.value; sess.testParsed = parseVerdict(tp.value, TEST(sess.item.id)); save();
    $("#testParsed").innerHTML = testParsedHtml(sess.testParsed, TEST(sess.item.id)); bindTestSave();
  };
  const testDone = r => { sess.testRes = r; award(sks, r.pass ? 100 : 20); advance(); };
  const bindTestSave = () => { const b = $("[data-testsave]"); if (b) b.onclick = () => testDone(sess.testParsed); };
  bindTestSave();
  $$("[data-testres]").forEach(b => b.onclick = () => testDone({ pass: b.dataset.testres === "pass", avg: 0, rounds: [], revisit: [] }));
  const lb = $("#liveBtn"); if (lb) lb.onclick = e => {
    const GA = GRADE_APPS[S.settings.gradeApp] || GRADE_APPS.claude, p = roleplayPrompt(sess.item);
    lb.href = GA.url(p);
    copyText(p).then(ok => toast(ok ? (GA.paste ? "Roleplay copied. Paste it into " + GA.name + "." : "Roleplay also copied, in case it isn't filled in.") : "Opening " + GA.name + "…"));
    $("#liveScore").hidden = false;
  };
  $$("[data-livescore]").forEach(b => b.onclick = () => {
    const GA = GRADE_APPS[S.settings.gradeApp] || GRADE_APPS.claude;
    sess.score = +b.dataset.livescore; sess.gradedBy = "live"; sess.grader = grader(); sess.gradeText = "Practised live with " + GA.name + ".";
    award(itemSkills(sess.item), 10 + sess.score * 5);
    sess.step = stepsFor(sess.item).indexOf("grade"); save(); render(); scrollTo(0, 0);
  });
  const cg = $("#claudeGrade"); if (cg) cg.onclick = e => {
    const answer = ($("#ans") ? $("#ans").value : sess.draft).trim() || sess.draft;
    if (!answer) { e.preventDefault(); toast("There's nothing to grade yet. Type what you said."); return; }
    if (sess.item.type !== "learn") sess.transcript = answer;
    const p = gradePrompt(sess.item, answer, sess.item.type !== "learn");
    const GA = GRADE_APPS[S.settings.gradeApp] || GRADE_APPS.claude;
    cg.href = GA.url(p);
    copyText(p).then(ok => toast(ok ? (GA.paste ? "Prompt copied. Paste it into " + GA.name + "." : "Prompt also copied, in case it isn't filled in.") : "Opening " + GA.name + "…"));
    $("#claudeScore").hidden = false; save();
  };
  $$("[data-grby]").forEach(b => b.onclick = () => { S.lastGrader = b.dataset.grby; save(); $$("[data-grby]").forEach(x => x.classList.toggle("on", x === b)); });
  $$("[data-cscore]").forEach(b => b.onclick = () => { sess.score = +b.dataset.cscore; sess.gradedBy = "app"; sess.grader = grader(); sess.gradeText = ""; award(sks, sess.score * 5); save(); render(); });
  $$("[data-self]").forEach(b => b.onclick = () => { sess.score = +b.dataset.self; sess.gradedBy = "self"; award(sks, sess.score * 4); save(); render(); });
  const sr = $("#selfRub"); if (sr) sr.onclick = () => {
    const ticks = $$("[data-tick]").filter(x => x.checked).length, n = $$("[data-tick]").length;
    sess.score = Math.max(1, Math.round(ticks / n * 5)); sess.gradedBy = "self"; award(sks, sess.score * 4); save(); render();
  };
  $$("[data-mwhen]").forEach(b => b.onclick = () => { sess.mWhen = b.dataset.mwhen; save(); render(); });
  const mo = $("#mWhenOther"); if (mo) mo.oninput = () => { sess.mWhen = mo.value.trim(); $$("[data-mwhen]").forEach(b => b.classList.remove("sel")); const ma = $("[data-maccept]"); if (ma) ma.disabled = !sess.mWhen; };
  const ma = $("[data-maccept]"); if (ma) ma.onclick = () => {
    const t = T(sess.item.id);
    if (!S.missions.some(m => m.id === t.id && !m.done && !m.exp))
      S.missions.push({ key: "m" + Date.now(), id: t.id, text: t.m, date: today(), done: false, q: Date.now(), mt: Date.now() });
    if (S.missions.length > 500) S.missions = S.missions.slice(-500);
    advance();
  };
  const ms = $("[data-mskip]"); if (ms) ms.onclick = advance;
}

/* ============ Use it for real (v38) ============ */
// Council verdict: one move at a time attached to real moments, a 3-tap evening check-in, and a once-a-day
// surprise at a random time. Real use (not quizzes) is the route to "Owned". Results go into the play history,
// so they sync and count toward XP like everything else. Nothing here builds a backlog: a missed day just passes.
const MOVE_DAYS = 3, OWN_USES = 3;
const dayHash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
// Today's surprise time: same formula as scripts/nudge.mjs, between 11:30 and 16:30 (clear of the commute and the gym).
const surpriseMin = date => 11 * 60 + 30 + dayHash("surp" + date) % (5 * 60);
const fmtMin = m => fmtHour(Math.floor(m / 60)).replace(" ", ":" + String(m % 60).padStart(2, "0") + " ");
const moveLogs = id => (S.history || []).filter(h => h.type === "move" && (!id || h.id === id));
const realUses = id => new Set(moveLogs(id).filter(h => h.r === "used").map(h => h.d)).size;
const isOwned = id => realUses(id) >= OWN_USES;
const loggedToday = () => moveLogs().find(h => h.d === today());
const uid = () => Math.random().toString(36).slice(2, 10);

function pickMove(exclude) {
  const pool = IX.lib.filter(t => S.learned[t.id] && IX.when && IX.when[t.id] && t.id !== exclude);
  if (!pool.length) return null;
  const fsk = focusOn() && S.focus && S.focus.sk, recent = moveLogs().slice(-20).map(h => h.id), d = today();
  const score = t => (t.sk === fsk ? 3 : 0) + (roughIds(10).includes(t.id) ? 3 : 0)
    + (S.mem[t.id] && S.mem[t.id].m < WEAK ? 2 : 0) - (isOwned(t.id) ? 6 : 0) - (recent.includes(t.id) ? 3 : 0)
    + (dayHash(d + t.id) % 100) / 100;
  return pool.sort((a, b) => score(b) - score(a))[0].id;
}
// A move stays for up to 3 days. It changes the day after you use it, or after 3 days without a chance.
// Work or everyday life: alternates day by day, everyday life on weekends, and you can flip it for today.
function moveIsLife(m) {
  if (!IX.life || !IX.life[m.id]) return false;
  const d = today(), o = (S.moveMode || {})[d];
  if (o) return o === "life";
  const wd = new Date(d + "T12:00:00").getDay();
  return wd === 0 || wd === 6 || dayGap(m.since || d, d) % 2 === 1;
}
function currentMove() {
  const d = today(), m = S.move;
  if (m && T(m.id) && m.since) {
    const logs = moveLogs(m.id).filter(h => h.d >= m.since);
    const usedBefore = logs.some(h => h.r === "used" && h.d < d);
    if (!usedBefore && dayGap(m.since, d) < MOVE_DAYS) return m;
  }
  const id = pickMove(m && m.id); if (!id) return null;
  S.move = { id, since: d }; save(); syncSoon();
  return S.move;
}
function swapMove() { const m = currentMove(); const id = pickMove(m && m.id); if (!id) return; S.move = { id, since: today() }; save(); syncSoon(); render(); toast("New move"); }
function logMove(r) {
  const m = currentMove(); if (!m) return;
  const t = T(m.id), xp = r === "used" ? 15 : r === "missed" ? 5 : 0;
  S.history = S.history.filter(h => !(h.type === "move" && h.d === today()));
  const h = { d: today(), type: "move", id: m.id, r, xp, at: Date.now(), u: uid() };
  S.history.push(h);
  // A missed moment is the best signal there is: bring the technique back as a revisit tomorrow.
  if (r === "missed" && S.mem[m.id]) { S.mem[m.id].due = addDays(today(), 1); S.mem[m.id].last = Math.min(S.mem[m.id].last || 3, 3); }
  S.xp = deriveXP(); save(); syncSoon(); render();
  if (r === "used" && isOwned(m.id)) toast(`🏅 Owned: ${t.t}`);
}
function rateMove(o) { const h = loggedToday(); if (!h) return; const nt = $("#mvNote"); if (nt && nt.value.trim()) h.note = nt.value.trim(); h.o = o; h.mt = Date.now(); save(); syncSoon(); render(); }
function sawMove() { const h = loggedToday(); if (h) { h.saw = !h.saw; } else { S.history.push({ d: today(), type: "move", id: currentMove().id, r: "none", saw: true, xp: 5, at: Date.now(), u: uid() }); } S.xp = deriveXP(); save(); syncSoon(); render(); }
function undoMove() { S.history = S.history.filter(h => !(h.type === "move" && h.d === today())); S.xp = deriveXP(); save(); syncSoon(); render(); }

function movePanel() {
  const m = currentMove();
  if (!m) return `<section class="panel movepanel"><h3>Today's move</h3><p class="small muted">Learn a few techniques and your first real-world move shows up here.</p></section>`;
  const t = T(m.id), w = IX.when[m.id], lg = loggedToday(), uses = realUses(m.id), day = dayGap(m.since, today()) + 1;
  const evening = new Date().getHours() >= 12;
  const dots = Array.from({ length: OWN_USES }, (_, i) => `<i class="${i < uses ? "on" : ""}"></i>`).join("");
  let check = "";
  if (lg && lg.r === "used") check = `<div class="mvdone">✓ Used it${lg.o ? " · " + { worked: "it worked", mixed: "mixed", flop: "it flopped" }[lg.o] : ""}${lg.saw ? " · spotted it too" : ""}
      ${lg.o ? "" : `<span class="mvrate">How did it land? <button data-mvrate="worked">Worked</button><button data-mvrate="mixed">Mixed</button><button data-mvrate="flop">Flopped</button></span>`}
      <button class="mvundo" data-mvundo>Undo</button></div>${moveNoteHtml(lg)}`;
  else if (lg && lg.r) check = `<div class="mvdone">${lg.r === "missed" ? "Noted: the moment came and went. It comes back tomorrow." : "No chance today. Same move tomorrow."}${lg.saw ? " Spotted someone else use it." : ""} <button class="mvundo" data-mvundo>Undo</button></div>`;
  else check = `<div class="mvcheck"><span>${evening ? "How did it go today?" : "Tonight, log how it went:"}</span>
      <div><button data-mvlog="used">Used it</button><button data-mvlog="missed">Moment came, missed it</button><button data-mvlog="none">No chance</button></div>
      <button class="mvsaw" data-mvsaw>Saw someone else use it</button></div>`;
  const life = moveIsLife(m), L = IX.life && IX.life[m.id];
  return `<section class="panel movepanel" style="--k:var(--${t.sk})">
    <div class="row2"><h3>Today's move</h3><button class="roll mvdice" data-mvswap aria-label="Roll a different move"><svg class="die" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path class="pips" d="${PIPS[dayHash(m.id) % 6]}" stroke-width="3" stroke-linecap="round"/></svg></button></div>
    <p class="mvmode">${life ? "Everyday life" : "At work"}${L ? ` · <button class="link small" data-mvmode>${life ? "Work version instead" : "Everyday version instead"}</button>` : ""}</p>
    <p class="mvwhen">Best moment: ${esc(life && L ? L[0] : w.u)}</p>
    <p class="mvdo">${esc(life && L ? L[1] : missionText({ text: t.m }))}</p>
    <details class="mvhow"><summary>${esc(t.t)} · day ${Math.min(day, MOVE_DAYS)} of ${MOVE_DAYS} · <span class="mvdots" title="Real uses toward Owned">${dots}</span></summary>
      <ol>${t.steps.map(x => `<li>${esc(x)}</li>`).join("")}</ol></details>
    ${lg && lg.r === "used" ? "" : lastTimeFor(m.id)}
    ${check}
  </section>`;
}

/* ---- Surprise: once a day at a random time, a 60-second situation from what you've covered ---- */
const surpriseDone = () => (S.history || []).some(h => h.type === "surprise" && h.d === today());
function surpriseReady() {
  if (S.settings.surpOff || surpriseDone()) return false;
  if (IX.lib.filter(t => S.learned[t.id]).length < 3) return false;
  return nowMin() >= surpriseMin(today());
}
function surpriseItem() {
  const d = today(), learned = IX.lib.filter(t => S.learned[t.id]);
  // Replay a moment you missed recently, otherwise anything you've covered that hasn't come up lately.
  const missed = roughIds(3).find(id => S.learned[id]);
  const recent = (S.history || []).filter(h => h.type === "surprise").slice(-6).map(h => h.id);
  const pool = learned.filter(t => !recent.includes(t.id));
  const id = missed || (pool.length ? pool : learned).sort((a, b) => dayHash(d + a.id) - dayHash(d + b.id))[0].id;
  const altOf = x => ((IX.when[x] && IX.when[x].n || "").match(/\{(\w+)\}/g) || []).map(y => y.slice(1, -1)).find(y => T(y) && y !== x);
  // Formats rotate day to day: pick the move, spot the mistake, this-or-that, rapid fire, say it, rewrite, quiz, dare.
  const fmts = ["pick", "spot", "pair", "rapid", "say", "rewrite", "quiz", "dare"];
  let fmt = missed ? "say" : fmts[dayHash("fmt" + d) % fmts.length];
  if (fmt === "pair" && !altOf(id)) fmt = "pick";
  const byTitle = arr => (arr || []).map(e => ({ e, t: IX.lib.find(x => x.t === e[0]) })).filter(x => x.t && S.learned[x.t.id]);
  if (fmt === "spot") { const pool = byTitle(IX.spot); if (pool.length) { const x = pool[dayHash("spot" + d) % pool.length]; return { type: "surprise", id: x.t.id, fmt, spot: x.e }; } fmt = "pick"; }
  if (fmt === "rewrite") { const pool = byTitle(IX.rewrite); if (pool.length) { const x = pool[dayHash("rw" + d) % pool.length]; return { type: "surprise", id: x.t.id, fmt, scene: `The line: "${x.e[1]}"`, ask: x.e[2] }; } fmt = "say"; }
  if (fmt === "rapid") {
    const mine = new Set(learned.map(t => t.sk)), all = (IX.rapid || []).map((r, i) => i), pref = all.filter(i => mine.has(IX.rapid[i][0]));
    const pool = (pref.length >= 5 ? pref : all).sort((a, b) => dayHash("rf" + d + a) - dayHash("rf" + d + b)).slice(0, 5);
    if (pool.length) return { type: "surprise", id, fmt, rapid: pool };
    fmt = "pick";
  }
  const vars = IX.vars[id] || [], v = vars.length ? vars[dayHash("v" + d) % vars.length] : null;
  return { type: "surprise", id, fmt, alt: fmt === "pair" ? altOf(id) : null, scene: v ? v[0] : T(id).scene, ask: v ? v[1] : T(id).ask, replay: !!missed };
}
function openSurprise() { if (surpriseDone()) return toast("Today's surprise is done. Another one tomorrow."); view = "today"; startSession("practice", surpriseItem()); }
function surpriseOptions(it) {
  const t = T(it.id), learned = IX.lib.filter(x => S.learned[x.id] && x.id !== it.id && IX.when[x.id]);
  const same = learned.filter(x => x.sk === t.sk), other = learned.filter(x => x.sk !== t.sk);
  const pick = (arr, n, salt) => arr.slice().sort((a, b) => dayHash(salt + a.id) - dayHash(salt + b.id)).slice(0, n);
  let ds = pick(same, 1, "d1" + it.id).concat(pick(other, 2, "d2" + it.id)).slice(0, 2);
  if (ds.length < 2) ds = ds.concat(pick(IX.lib.filter(x => x.id !== it.id && !ds.includes(x) && IX.when[x.id]), 2 - ds.length, "d3"));
  return [t].concat(ds).sort((a, b) => dayHash("o" + a.id) - dayHash("o" + b.id));
}
function surpriseStep() {
  const it = sess.item, t = T(it.id), sp = sess.sp || (sess.sp = S.spDraft && S.spDraft.d === today() && S.spDraft.id === it.id ? S.spDraft.sp : {});
  const head = `<div class="eyebrow">⚡ Surprise${it.replay ? " · a moment you missed" : ""}</div>`;
  const scene = `<p class="spscene">${esc(it.scene)}</p>`;
  if (it.fmt === "quiz") {
    if (sp.lvl == null) { sp.lvl = qLvl(it.id); sp.turn = ((S.qseen || {})[it.id]) || 0; }
    const q = qFor(t, sp.lvl, sp.turn), order = qOrder(q.o.length, dayHash("sq" + today()));
    if (sp.pick == null) return head + `<h2>${esc(q.q)}</h2><div class="opts">${order.map(i => `<button class="opt" data-sppick="${i}">${esc(q.o[i])}</button>`).join("")}</div>`;
    const ok = sp.pick === q.a;
    if (!sp.scored) { sp.scored = 1; qResult(it.id, q.l, ok); }
    return head + `<h2>${esc(q.q)}</h2><div class="opts">${order.map(i => `<div class="opt ${i === q.a ? "right" : i === sp.pick ? "wrong" : ""}">${esc(q.o[i])}</div>`).join("")}</div>
      <p class="${ok ? "good" : ""}"><b>${ok ? "Right." : "Not quite."}</b> ${esc(q.w)}</p>${qWhy(q, sp.pick, order)}<p class="small muted">From: ${esc(t.t)}</p>
      <button class="btn wide k" data-spdone="${ok ? 4 : 2}">Done</button>`;
  }
  if (it.fmt === "spot" && it.spot) {
    const [, msg, opts, ans, why] = it.spot, order = qOrder(opts.length, dayHash("so" + today()));
    const box = `<div class="spotmsg">${esc(msg)}</div>`;
    if (sp.pick == null) return head + `<h2>Spot the mistake</h2><p class="small muted">One thing undercuts this. What is it?</p>${box}<div class="opts">${order.map(i => `<button class="opt" data-sppick="${i}">${esc(opts[i])}</button>`).join("")}</div>`;
    const ok = +sp.pick === ans;
    return head + `<h2>Spot the mistake</h2>${box}<div class="opts">${order.map(i => `<div class="opt ${i === ans ? "right" : i === +sp.pick ? "wrong" : ""}">${esc(opts[i])}</div>`).join("")}</div>
      <p class="${ok ? "good" : ""}"><b>${ok ? "Sharp eye." : "Not quite."}</b> ${esc(why)}</p><p class="small muted">The move: ${esc(t.t)}</p>
      <button class="btn wide k" data-spdone="${ok ? 4 : 2}">Done</button>`;
  }
  if (it.fmt === "rapid" && it.rapid) {
    const R = it.rapid.map(i => IX.rapid[i]), ans = sp.rf || (sp.rf = []), left = sp.t0 ? Math.max(0, 60 - Math.floor((Date.now() - sp.t0) / 1000)) : 60;
    if (!sp.t0) return head + `<h2>Rapid fire</h2><p>Five calls, true or false, in 60 seconds. Mixed skills. Go with your gut.</p><button class="btn wide k" data-rfgo>Start the clock</button>`;
    if (ans.length < R.length && left > 0) { const r = R[ans.length];
      return head + `<div class="row2"><span class="eyebrow">Rapid fire · ${ans.length + 1} of ${R.length}</span><b class="mono rftime" id="rfT">${left}s</b></div><div class="rfbar"><i style="width:${left / 60 * 100}%"></i></div>
        <h2 class="rfq">${esc(r[1])}</h2><div class="yn rfyn"><button data-rf="1">True</button><button data-rf="0">False</button></div>`; }
    const right = R.filter((r, i) => ans[i] != null && ans[i] === r[2]).length, score = Math.max(1, right);
    return head + `<h2>${right} of ${R.length}${right === R.length ? ". Flawless." : right >= 3 ? ". Solid." : ". Worth a second look."}</h2>${left === 0 && ans.length < R.length ? `<p class="small muted">Time ran out after ${ans.length}.</p>` : ""}
      <div class="rflist">${R.map((r, i) => { const a = ans[i], ok = a === r[2]; return `<div class="rfrow ${a == null ? "skip" : ok ? "ok" : "no"}"><b>${a == null ? "–" : ok ? "✓" : "✗"}</b><span>${esc(r[1])}<small>${r[2] ? "True" : "False"}. ${esc(r[3])}</small></span></div>`; }).join("")}</div>
      <button class="btn wide k" data-spdone="${score}">Done</button>`;
  }
  if (it.fmt === "dare") {
    const w = IX.when[it.id];
    if (sp.pick == null) return head + `<h2>Dare: use it for real today</h2><section class="panel dare" style="--k:var(--${t.sk})"><b class="big2">${esc(t.t)}</b><p>${esc(w ? w.u : t.idea)}</p>${t.m ? `<p class="small"><b>Try:</b> ${esc(missionText({ text: t.m }))}</p>` : ""}</section>
      <p class="small muted">Accept and it becomes today's move. Log how it went at midday.</p>
      <div class="btnrow"><button class="btn ghost" data-sppick="no">Not today</button><button class="btn k" data-sppick="yes">Dare accepted</button></div>`;
    if (sp.pick === "yes" && !sp.set) { sp.set = 1; S.move = { id: it.id, since: today(), dare: 1 }; save(); syncSoon(); }
    return head + `<h2>${sp.pick === "yes" ? "It's on." : "Fair. Another day."}</h2><p>${sp.pick === "yes" ? `${esc(t.t)} is your move today. I'll ask at midday whether you used it.` : "No penalty. The next dare will find you."}</p>
      <button class="btn wide k" data-spdone="${sp.pick === "yes" ? 3 : 0}">Done</button>`;
  }
  if (it.fmt === "pair" && T(it.alt)) {
    const alt = T(it.alt), opts = [t, alt].sort((a, b) => dayHash("o" + a.id) - dayHash("o" + b.id));
    const why = esc(IX.when[it.id].n).replace(/\{(\w+)\}/g, (_, x) => T(x) ? `<b>${esc(T(x).t)}</b>` : "");
    if (sp.pick == null) return head + scene + `<h2>This or that?</h2><p class="small muted">Two moves that look alike. Which one fits here, and why not the other?</p>
      <div class="opts">${opts.map(o => `<button class="opt" data-sppick="${o.id}"><b>${esc(o.t)}</b></button>`).join("")}</div>`;
    const ok = sp.pick === it.id;
    return head + scene + `<h2>This or that?</h2><div class="opts">${opts.map(o => `<div class="opt ${o.id === it.id ? "right" : o.id === sp.pick ? "wrong" : ""}"><b>${esc(o.t)}</b><small>Fits: ${esc(IX.when[o.id] ? IX.when[o.id].u : "")}</small></div>`).join("")}</div>
      <p><b>${ok ? "Right." : "Not this time."}</b> ${esc(t.t)} fits here. The difference: ${why}</p>
      <button class="btn wide k" data-spdone="${ok ? 4 : 2}">Done</button>`;
  }
  if (it.fmt === "pick") {
    const opts = surpriseOptions(it);
    if (sp.pick == null) return head + scene + `<h2>Which move fits?</h2><div class="opts">${opts.map(o => `<button class="opt" data-sppick="${o.id}">${esc(o.t)}</button>`).join("")}</div>`;
    const ok = sp.pick === it.id, chosen = T(sp.pick);
    return head + scene + `<h2>Which move fits?</h2><div class="opts">${opts.map(o => `<div class="opt ${o.id === it.id ? "right" : o.id === sp.pick ? "wrong" : ""}">${esc(o.t)}</div>`).join("")}</div>
      <p><b>${ok ? "Right." : "Not this time."}</b> ${esc(t.t)} fits: ${esc(IX.when[it.id].u)}</p>
      ${ok ? "" : `<p class="small muted">${esc(chosen.t)} fits: ${esc(IX.when[chosen.id].u)}</p>`}
      <button class="btn wide k" data-spdone="${ok ? 4 : 2}">Done</button>`;
  }
  // "say" and "rewrite": answer in your own words, then your AI app grades it.
  if (it.fmt === "rewrite") return head + `<h2>Rewrite this</h2><div class="spotmsg">${esc(it.scene.replace(/^The line: /, ""))}</div><p><b>${esc(it.ask)}</b></p><p class="small muted">Use: ${esc(t.t)}</p>${aiCheck({ id: it.id, scene: it.scene, ask: it.ask }, sp)}`;
  return head + scene + `<h2>${esc(it.ask)}</h2>${aiCheck({ id: it.id, scene: it.scene, ask: it.ask }, sp)}`;
}
/* Anything that needs judging goes out to your AI app, like the drills do: it grades, you tap the score it gave (v44).
   c = {id, scene, ask}; st holds the answer, whether the AI app was opened, and any self-check ticks. */
const gradeApp = () => GRADE_APPS[S.settings.gradeApp] || GRADE_APPS.claude;
const tickToScore = (n, of) => Math.max(1, Math.round(n / of * 5));
function surpriseScene(id, d) { const vars = IX.vars[id] || [], v = vars.length ? vars[dayHash("v" + d) % vars.length] : null; return { id, scene: v ? v[0] : T(id).scene, ask: v ? v[1] : T(id).ask }; }
function surprisePrompt(c, ans) {
  const t = T(c.id);
  return `You're a demanding but encouraging coach helping a young professional (works in AI strategy, aiming for AI product management) master the skill: ${SK[t.sk].name}.
Technique: ${t.t} (${t.src})
Core idea: ${t.idea}
Situation: ${c.scene}
Task: ${c.ask}
Checklist: ${t.steps.map((r, i) => (i + 1) + ") " + r).join("  ")}

My answer (may be dictated, so ignore small transcription errors):
"""${ans}"""

Grade me honestly against the checklist. Only count what's in my words, not what I might have meant. Reply in this exact format, plain text, under 150 words:
Score: N/5
What worked: one sentence.
Fix: the single most important improvement.
Stronger version: my answer rewritten, as short as possible.`;
}
function aiCheck(c, st) {
  const GA = gradeApp(), t = T(c.id), ticks = st.ticks || [];
  return `<div class="aicheck"><textarea id="spAns" aria-label="Your answer" placeholder="Tap the mic on your keyboard and say it. Rough is fine.">${esc(st.ans || "")}</textarea>
    <a class="btn go wide" id="spGrade" href="${GA.url("")}" target="_blank" rel="noopener">Grade in ${GA.name}</a>
    ${st.sent ? `<div class="panel"><b>What score did ${GA.name} give you?</b><div class="scores">${[1, 2, 3, 4, 5].map(n => `<button data-spscore="${n}">${n}</button>`).join("")}</div></div>` : ""}
    <details class="panel" id="spSelf" ${st.self ? "open" : ""}><summary style="font-weight:700;cursor:pointer">Or check yourself</summary>
      <p class="small"><b>The move: ${esc(t.t)}</b></p><p class="small muted">Tick only what you actually said.</p>
      <div class="rub">${t.steps.map((r, i) => `<label><input type="checkbox" data-sptick="${i}" ${ticks.includes(i) ? "checked" : ""}><span>${esc(r)}</span></label>`).join("")}</div>
      <button class="btn soft wide" data-spscore="${tickToScore(ticks.length, t.steps.length)}">Save my ticks: ${tickToScore(ticks.length, t.steps.length)}/5</button></details></div>`;
}
function bindAiCheck(c, st, keep, done) {
  const again = () => { const y = scrollY; render(); scrollTo(0, y); }, a = $("#spAns");
  a.oninput = () => { st.ans = a.value; keep(); };
  $("#spSelf").ontoggle = e => { st.self = e.target.open; keep(); };
  $$("[data-sptick]").forEach(x => x.onchange = () => { const i = +x.dataset.sptick, k = st.ticks || []; st.ticks = x.checked ? k.concat(i) : k.filter(y => y !== i); keep(); again(); });
  $("#spGrade").onclick = e => {
    const ans = a.value.trim(), GA = gradeApp();
    if (!ans) { e.preventDefault(); toast("Say or type your answer first"); a.focus(); return; }
    const p = surprisePrompt(c, ans); e.currentTarget.href = GA.url(p); st.ans = ans; st.sent = true; keep();
    copyText(p).then(ok => toast(ok ? (GA.paste ? "Copied. Paste it into " + GA.name + "." : "Also copied, in case it isn't filled in.") : "Opening " + GA.name));
    setTimeout(again, 400);
  };
  $$("[data-spscore]").forEach(b => b.onclick = () => done(+b.dataset.spscore));
}
let recheck = null; // regrading today's or yesterday's surprise
function surpriseDoneRow() {
  const h = (S.history || []).filter(x => x.type === "surprise" && x.fmt === "say" && T(x.id) && x.d >= addDays(today(), -1)).sort((a, b) => (b.at || 0) - (a.at || 0))[0]; if (!h) return "";
  if (!recheck || recheck.u !== h.u) return `<div class="row2 sprow"><span class="small muted">⚡ Surprise: ${esc(T(h.id).t)}${h.score ? `, ${h.score}/5` : ""}</span><button class="link small" data-recheck="${esc(h.u)}">Grade again</button></div>`;
  const c = surpriseScene(h.id, h.d);
  return `<section class="panel recheck"><div class="row2"><h3>Grade that surprise again</h3><button class="link small" data-rcx>Cancel</button></div><p class="spscene">${esc(c.scene)}</p><p><b>${esc(c.ask)}</b></p>${aiCheck(c, recheck)}</section>`;
}
function bindRecheck() {
  $$("[data-recheck]").forEach(b => b.onclick = () => { const h = S.history.find(y => y.u === b.dataset.recheck); recheck = { u: h.u, ans: h.ans || "" }; const y = scrollY; render(); scrollTo(0, y); });
  if (!recheck || !$(".recheck")) return;
  $("[data-rcx]").onclick = () => { recheck = null; render(); };
  const h = S.history.find(y => y.u === recheck.u);
  bindAiCheck(surpriseScene(h.id, h.d), recheck, () => {}, score => {
    const n = S.mem[h.id] ? S.mem[h.id].n || 0 : 0;
    h.score = score; h.ans = recheck.ans || h.ans || ""; h.mt = Date.now(); rebuildMem(h.id); if (S.mem[h.id]) S.mem[h.id].n = Math.max(n, S.mem[h.id].n || 0);
    recheck = null; save(); syncSoon(); render(); toast(`Changed to ${score}/5`);
  });
}
function finishSurprise() {
  const it = sess.item, d = today();
  if (sess.score > 0 && it.fmt !== "dare" && it.fmt !== "rapid") applyGrade(it.id, sess.score);
  S.history.push({ d, type: "surprise", id: it.id, fmt: it.fmt, score: sess.score || null, xp: sess.gained, kind: "practice", at: Date.now(), u: uid(), ...(it.fmt === "say" ? { ans: (sess.sp || {}).ans || "" } : {}) });
  S.spDraft = null;
  sess.finished = true; S.xp = deriveXP(); syncSoon();
}
function surpriseStrip() {
  if (!surpriseReady()) return "";
  return `<button class="surprise" data-surprise><span>⚡</span><span><b>Surprise situation</b><small>About 60 seconds · from what you've covered</small></span><span class="go">Go</span></button>`;
}
function bindMoves() {
  const mm = $("[data-mvmode]"); if (mm) mm.onclick = () => { const m = currentMove(); if (!m) return; S.moveMode = Object.assign({}, S.moveMode, { [today()]: moveIsLife(m) ? "work" : "life" }); save(); const y = scrollY; render(); scrollTo(0, y); };
  $$("[data-mvlog]").forEach(b => b.onclick = () => logMove(b.dataset.mvlog));
  $$("[data-mvrate]").forEach(b => b.onclick = () => rateMove(b.dataset.mvrate));
  // The die tumbles, lands, then the new move appears (instantly with Reduce Motion on).
  const sw = $("[data-mvswap]"); if (sw) sw.onclick = () => { if (sw.classList.contains("rolling")) return;
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return swapMove();
    sw.classList.add("rolling"); let f = 0; const pip = sw.querySelector(".pips"), tick = setInterval(() => { if (pip) pip.setAttribute("d", PIPS[f++ % 6]); }, 90);
    setTimeout(() => { clearInterval(tick); swapMove(); const d = $(".movepanel .mvdo"); if (d) d.classList.add("ideain"); }, 560); };
  const sa = $("[data-mvsaw]"); if (sa) sa.onclick = sawMove;
  const un = $("[data-mvundo]"); if (un) un.onclick = undoMove;
  const su = $("[data-surprise]"); if (su) su.onclick = () => startSession("practice", surpriseItem());
  const rpb = $("[data-replay]"); if (rpb) rpb.onclick = () => startSession("practice", { type: "replay", id: "replay" });
}
function bindSurprise() {
  const sp = sess && sess.sp; if (!sp) return;
  $$("[data-sppick]").forEach(b => b.onclick = () => { sp.pick = ["quiz", "spot"].includes(sess.item.fmt) ? +b.dataset.sppick : b.dataset.sppick; save(); render(); });
  // Kept on the phone, so your answer is still there if iOS reloads the app while you're off in the AI app.
  if ($(".aicheck")) bindAiCheck({ id: sess.item.id, scene: sess.item.scene, ask: sess.item.ask }, sp, () => { S.spDraft = { d: today(), id: sess.item.id, sp }; save(); }, score => { sess.score = score; award(itemSkills(sess.item), 10); advance(); });
  $$("[data-spdone]").forEach(b => b.onclick = () => { clearInterval(rapidTick); sess.score = +b.dataset.spdone; award(itemSkills(sess.item), sess.score ? 10 : 2); advance(); });
  const rg = $("[data-rfgo]"); if (rg) rg.onclick = () => { sp.t0 = Date.now(); save(); render(); };
  $$("[data-rf]").forEach(b => b.onclick = () => { sp.rf.push(b.dataset.rf === "1"); save(); render(); });
  clearInterval(rapidTick);
  if (sess.item.fmt === "rapid" && sp.t0 && $("#rfT")) rapidTick = setInterval(() => {
    const left = Math.max(0, 60 - Math.floor((Date.now() - sp.t0) / 1000)), el = $("#rfT"); if (!el) return clearInterval(rapidTick);
    el.textContent = left + "s"; const bar = $(".rfbar i"); if (bar) bar.style.width = (left / 60 * 100) + "%"; if (!left) { clearInterval(rapidTick); render(); }
  }, 250);
}
let rapidTick = null;
// Real-world record for Progress: techniques you've used for real, and which are Owned.
function realPanel() {
  const logs = moveLogs(); if (!logs.length) return "";
  const ids = [...new Set(logs.filter(h => h.r === "used").map(h => h.id))];
  const used = logs.filter(h => h.r === "used").length, missed = logs.filter(h => h.r === "missed").length, saw = logs.filter(h => h.saw).length;
  return `<section class="panel realpanel"><div class="row2"><h3>Used for real</h3><span class="small muted mono">${ids.filter(isOwned).length} owned</span></div>
    <p class="small muted">${used} real uses · ${missed} missed moments · ${saw} spotted. A technique is Owned after ${OWN_USES} real uses on different days.</p>
    ${ids.length ? `<ul class="reallist">${ids.sort((a, b) => realUses(b) - realUses(a)).map(id => { const t = T(id); return `<li style="--k:var(--${t.sk})"><span>${esc(t.t)}</span><span class="mvdots">${Array.from({ length: OWN_USES }, (_, i) => `<i class="${i < realUses(id) ? "on" : ""}"></i>`).join("")}</span>${isOwned(id) ? `<b>Owned</b>` : ""}</li>`; }).join("")}</ul>` : ""}
  </section>`;
}

/* ============ Weekly replay (v39) ============ */
// Once a week (Saturday to Monday), tag up to 3 real moments: what kind of moment, how it went, which move fit.
// Only tags are stored (plus an optional general one-liner), never names or details. "Could've gone better"
// moments feed next week's Today's move and the surprise replay. Each moment is its own history entry,
// so it syncs, counts for XP and shows up in Recent plays.
const MOMENT_TYPES = [
  ["1:1 with my manager", ["v", "c", "q"]],
  ["Team meeting", ["q", "c", "v"]],
  ["Presenting or giving an update", ["c", "s", "v"]],
  ["Email or Slack message", ["c", "e"]],
  ["Asking for something", ["n", "s", "c"]],
  ["Negotiating a trade-off", ["n", "s"]],
  ["Pushback or disagreement", ["n", "c", "v"]],
  ["Selling an idea or pitching", ["s", "c", "v"]],
  ["Vague task handed to me", ["e", "q", "v"]],
  ["Prioritizing or juggling work", ["e", "v"]],
  ["Giving or getting feedback", ["c", "q"]],
  ["Meeting someone new", ["s", "q", "c"]],
  ["Making a decision", ["v", "e", "q"]],
  ["Outside work", ["q", "c", "n"]]
];
const replays = () => (S.history || []).filter(h => h.type === "replay");
const lastReplay = () => replays().reduce((m, h) => (h.d > m ? h.d : m), "");
function replayDue() {
  if (S.settings.replayOff) return false;
  if (IX.lib.filter(t => S.learned[t.id]).length < 3) return false;
  const wd = new Date().getDay(), lr = lastReplay();
  return [6, 0, 1].includes(wd) && (!lr || dayGap(lr, today()) >= 5);
}
// Moves that recently went badly, from replays and missed check-ins: they come back first.
const roughIds = days => [...new Set((S.history || []).filter(h => dayGap(h.d, today()) <= days && ((h.type === "replay" && h.o === "worse") || (h.type === "move" && h.r === "missed"))).map(h => h.id))];
function replaySuggest(k) {
  const type = MOMENT_TYPES.find(x => x[0] === k), sks = type ? type[1] : ORDER;
  const learned = IX.lib.filter(t => S.learned[t.id] && IX.when[t.id]);
  const rank = t => { const i = sks.indexOf(t.sk); return (i < 0 ? 9 : i) * 10 - (roughIds(14).includes(t.id) ? 3 : 0) - (S.move && S.move.id === t.id ? 5 : 0) + (dayHash(k + t.id) % 10) / 10; };
  return learned.filter(t => sks.includes(t.sk)).sort((a, b) => rank(a) - rank(b)).slice(0, 3);
}
function replayStep() {
  const rp = sess.rp || (sess.rp = { i: 0, list: [{}] }), m = rp.list[rp.i], n = rp.i + 1;
  const head = `<div class="eyebrow">Replay your week · moment ${n} of 3</div>`;
  if (!m.k) return head + `<h2>What kind of moment was it?</h2><p class="small muted">Think of one real moment from this week. Big or small.</p>
    <div class="rpchips">${MOMENT_TYPES.map(([k]) => `<button data-rpk="${esc(k)}">${esc(k)}</button>`).join("")}</div>`;
  if (!m.o) return head + `<p class="rptag">${esc(m.k)}</p><h2>How did it go?</h2>
    <div class="btnrow"><button class="btn ghost" data-rpo="worse">Could've gone better</button><button class="btn k" data-rpo="well">Went well</button></div>`;
  if (!m.id) {
    const sug = replaySuggest(m.k), q = (rp.q || "").toLowerCase();
    const all = q ? IX.lib.filter(t => S.learned[t.id] && (t.t.toLowerCase().includes(q) || (IX.when[t.id] && IX.when[t.id].u.toLowerCase().includes(q)))).slice(0, 8) : [];
    return head + `<p class="rptag">${esc(m.k)} · ${m.o === "well" ? "went well" : "could've gone better"}</p>
      <h2>${m.o === "well" ? "Which move did you use?" : "Which move would have fit?"}</h2>
      <div class="opts">${sug.map(t => `<button class="opt rpopt" data-rpid="${t.id}"><b>${esc(t.t)}</b><small>${esc(IX.when[t.id].u)}</small></button>`).join("")}</div>
      <input id="rpSearch" placeholder="Or search everything you've learned" value="${esc(rp.q || "")}">
      ${all.length ? `<div class="opts" style="margin-top:8px">${all.map(t => `<button class="opt rpopt" data-rpid="${t.id}"><b>${esc(t.t)}</b><small>${esc(IX.when[t.id] ? IX.when[t.id].u : "")}</small></button>`).join("")}</div>` : ""}
      <button class="link small" data-rpid="none" style="margin-top:10px">Not sure, skip this one</button>`;
  }
  const t = T(m.id);
  return head + `<p class="rptag">${esc(m.k)} · ${m.o === "well" ? "went well" : "could've gone better"}${t ? " · " + esc(t.t) : ""}</p>
    <h2>${m.o === "well" ? "What did you say that worked?" : "Next time, what would you say?"}</h2>
    <textarea id="rpLine" placeholder="One line, in general terms. No names. Optional.">${esc(m.line || "")}</textarea>
    <div class="btnrow">${n < 3 ? `<button class="btn ghost" data-rpnext>Add another moment</button>` : ""}<button class="btn k" data-rpdone>${n < 3 ? "Finish" : "Done"}</button></div>`;
}
function finishReplay() {
  const d = today(), rp = sess.rp || { list: [] };
  for (const m of rp.list.filter(x => x.k && x.o)) {
    const id = m.id && m.id !== "none" ? m.id : null;
    S.history.push({ d, type: "replay", id: id || "", k: m.k, o: m.o, line: (m.line || "").trim().slice(0, 200), xp: id ? 10 : 5, kind: "practice", at: Date.now(), u: uid() });
    // A rough moment brings its move back soon, as a revisit.
    if (id && m.o === "worse" && S.mem[id]) { S.mem[id].due = addDays(d, 1); S.mem[id].last = Math.min(S.mem[id].last || 3, 3); }
  }
  sess.finished = true; S.xp = deriveXP(); syncSoon();
}
function bindReplay() {
  const rp = sess && sess.rp; if (!rp) return;
  const m = rp.list[rp.i];
  $$("[data-rpk]").forEach(b => b.onclick = () => { m.k = b.dataset.rpk; save(); render(); scrollTo(0, 0); });
  $$("[data-rpo]").forEach(b => b.onclick = () => { m.o = b.dataset.rpo; save(); render(); scrollTo(0, 0); });
  $$("[data-rpid]").forEach(b => b.onclick = () => { m.id = b.dataset.rpid; rp.q = ""; save(); render(); scrollTo(0, 0); });
  const se = $("#rpSearch"); if (se) se.oninput = () => { rp.q = se.value; const pos = se.selectionStart; render(); const s2 = $("#rpSearch"); if (s2) { s2.focus(); s2.setSelectionRange(pos, pos); } };
  const ln = $("#rpLine"); if (ln) ln.oninput = () => { m.line = ln.value; save(); };
  const nx = $("[data-rpnext]"); if (nx) nx.onclick = () => { rp.list.push({}); rp.i++; save(); render(); scrollTo(0, 0); };
  const dn = $("[data-rpdone]"); if (dn) dn.onclick = () => { sess.gained = rp.list.filter(x => x.k && x.o).reduce((a, x) => a + (x.id && x.id !== "none" ? 10 : 5), 0); advance(); };
}
function replayStrip() {
  if (!replayDue()) return "";
  return `<button class="surprise" data-replay><span>🎞️</span><span><b>Replay your week</b><small>Tag up to 3 real moments · about 2 minutes</small></span><span class="go">Go</span></button>`;
}
// Patterns from the last 8 weeks of replays, for Progress.
function patternsPanel() {
  const rs = replays().filter(h => dayGap(h.d, today()) <= 56); if (!rs.length) return "";
  const by = {};
  for (const h of rs) { const b = by[h.k] || (by[h.k] = { well: 0, worse: 0, ids: {} }); b[h.o]++; if (h.id) b.ids[h.id] = (b.ids[h.id] || 0) + 1; }
  const rows = Object.entries(by).sort((a, b) => (b[1].worse - a[1].worse) || ((b[1].well + b[1].worse) - (a[1].well + a[1].worse)));
  const top = rows.find(r => r[1].worse >= 2 && r[1].worse >= r[1].well);
  const usual = b => { const e = Object.entries(b.ids).sort((x, y) => y[1] - x[1])[0]; return e && T(e[0]) ? T(e[0]).t : ""; };
  return `<section class="panel patterns"><div class="row2"><h3>Your patterns</h3><span class="small muted mono">${rs.length} moments · 8 weeks</span></div>
    ${top ? `<p class="small"><b>Toughest:</b> ${esc(top[0])}. Most often fixed with ${esc(usual(top[1]) || "a move you haven't tagged yet")}.</p>` : ""}
    <ul class="reallist">${rows.map(([k, b]) => `<li><span>${esc(k)}</span><span class="small muted">${b.well} went well · ${b.worse} rough${usual(b) ? " · " + esc(usual(b)) : ""}</span></li>`).join("")}</ul></section>`;
}

/* ============ Removing a play (e.g. an accidental score) ============ */
const playKey = h => h.u || [h.d, h.type, h.id, h.xp, h.score, h.kind, h.at || ""].join("|");
function rebuildMem(id) {
  if (isTest(id)) return;
  const keep = S.mem[id] ? { vi: S.mem[id].vi, vp: S.mem[id].vp } : {};
  delete S.mem[id];
  for (const h of S.history.filter(x => x.id === id && x.score > 0).sort((a, b) => (a.at || 0) - (b.at || 0))) applyGrade(id, h.score);
  if (S.mem[id]) Object.assign(S.mem[id], keep);
  else if (S.learned[id]) S.mem[id] = Object.assign({ m: 30, int: 1, n: 0, due: today() }, keep);
}
function removePlay(key) {
  const h = S.history.find(x => playKey(x) === key); if (!h) return;
  S.removed = S.removed || []; S.removed.push(key);
  S.history = S.history.filter(x => playKey(x) !== key);
  if (S.log[h.d] && h.type !== "move" && h.type !== "surprise") { S.log[h.d]--; if (!S.log[h.d]) delete S.log[h.d]; }
  rebuildMem(h.id); S.xp = deriveXP();
  save(); syncSoon(); render(); toast("Play removed. Scores and XP recalculated.");
}

/* ============ Missions ============ */
// v34: nothing retires. Up to 3 missions are active; the rest wait in a queue and move up as you finish
// active ones. "Later" sends one to the back of the queue; only "Remove" takes one away for good.
// Queue order is m.q (when it joined the queue). m.mt is the last change, so syncs keep the newest state.
const MISSION_MAX = 3;
const MOMENTS = ["My next 1:1", "A team meeting", "An email or message", "A call or partner meeting", "Outside work"];
const missionText = m => (m.text || "").replace(/\s+today\b(?!['’])/gi, "");
const missionQueue = () => S.missions.filter(m => !m.done && !m.exp).sort((a, b) => (a.q || 0) - (b.q || 0) || (a.key > b.key ? 1 : -1));
const openMissions = () => missionQueue().slice(0, MISSION_MAX);
const waitingMissions = () => missionQueue().slice(MISSION_MAX);
const touch = m => { m.mt = Date.now(); };
(function restoreMissions() {
  // v33 retired missions automatically. Bring them all back into the queue, oldest first.
  if (S.fix34) return;
  const base = Date.now();
  S.missions.filter(m => !m.done).sort((a, b) => (a.date || "").localeCompare(b.date || "") || (a.key > b.key ? 1 : -1))
    .forEach((m, i) => { m.exp = false; delete m.expDate; m.q = base + i; touch(m); });
  S.fix34 = true; save();
})();
function laterMission(key, el) {
  const m = S.missions.find(x => x.key === key); if (!m || m.done) return;
  const prev = m.q; m.q = Date.now(); touch(m); save(); syncSoon();
  if (el) { el.classList.add("leaving"); setTimeout(render, 380); } else render();
  undoToast(waitingMissions().length ? "Moved to the back of your queue" : "Saved for later", () => { m.q = prev; touch(m); save(); syncSoon(); render(); });
}
function nextMission(key) { const m = S.missions.find(x => x.key === key); if (!m) return; m.q = Math.min(...missionQueue().map(x => x.q || 0)) - 1; touch(m); save(); syncSoon(); render(); toast("Moved into this week's missions"); }
function removeMission(key) {
  const m = S.missions.find(x => x.key === key); if (!m || m.done) return;
  m.exp = true; touch(m); save(); syncSoon(); render();
  undoToast("Mission removed", () => { m.exp = false; touch(m); save(); syncSoon(); render(); });
}
function setWhen(key, when) { const m = S.missions.find(x => x.key === key); if (!m) return; m.when = when; touch(m); save(); syncSoon(); render(); }
function completeMission(key, el) {
  const m = S.missions.find(x => x.key === key); if (!m || m.done) return;
  const t = T(m.id), k = t ? t.sk : "q";
  m.done = true; m.doneDate = today(); touch(m);
  let gained = false;
  if (!m.awarded) { m.awarded = true; addXP(k, 15); gained = true; }
  save(); syncSoon();
  if (el) { el.classList.add("leaving"); setTimeout(render, 380); } else render();
  undoToast("Mission complete" + (gained ? " · +15 xp" : ""), () => {
    m.done = false; m.doneDate = null;
    if (gained) { m.awarded = false; addXP(k, -15); }
    save(); syncSoon(); render();
  });
}
function reopenMission(key) {
  const m = S.missions.find(x => x.key === key); if (!m) return;
  m.done = false; m.doneDate = null; save(); syncSoon(); render(); toast("Moved back to your active missions");
}
function undoToast(msg, onUndo) {
  const el = $("#toast"); el.innerHTML = ""; el.append(msg + "  ");
  const b = document.createElement("button"); b.className = "undo"; b.textContent = "Undo";
  b.onclick = () => { clearTimeout(toast.t); el.hidden = true; onUndo(); };
  el.append(b); el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => el.hidden = true, 5000);
}

/* ============ Keyboard (laptop) ============ */
document.addEventListener("keydown", e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const typing = /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || "");
  if (e.key === "Escape" && view === "session") { e.preventDefault(); exitSession(); return; }
  if (typing) return;
  if (view !== "session") {
    const tabs = { t: "today", n: "plan", l: "library", p: "progress", s: "settings" };
    if (tabs[e.key]) { view = tabs[e.key]; render(); scrollTo(0, 0); }
    if (e.key === "Enter" && view === "today") { const b = $("[data-start]") || $("[data-bonus]"); if (b) { e.preventDefault(); b.click(); } }
    return;
  }
  const opts = $$("[data-quiz]:not([disabled]), [data-rev]:not([disabled])");
  if (/^[1-3]$/.test(e.key) && opts[+e.key - 1]) { e.preventDefault(); opts[+e.key - 1].click(); return; }
  if (e.key === "r" || e.key === "R") { const rb = $("#recBtn"); if (rb) { e.preventDefault(); rb.click(); } return; }
  if (e.key === "Enter" || e.key === "ArrowRight") {
    const b = $("[data-next]") || $("[data-recdone]:not([disabled])") || $("[data-maccept]") || $("[data-exit].btn");
    if (b) { e.preventDefault(); b.click(); }
  }
});

/* ============ Boot ============ */
if (S.cur && S.cur.date !== today() && !S.cur.finished) { /* stale unfinished session from a previous day: keep item, reset reviews */ S.cur.date = today(); S.cur.reviews = []; S.cur.ri = 0; }
render();
if ("serviceWorker" in navigator) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(r => r.update()).catch(() => {});
  // When a new version takes over, reload once so the update shows immediately (never mid-session)
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (hadController && view !== "session" && !FULLSCREEN.includes(view) && !/TEXTAREA|INPUT/.test((document.activeElement || {}).tagName || "")) location.reload(); });
}
function openFromNotification(url) {
  if (view === "session") return;
  const fs = (url || "").match(/#(take|midday|night|letter)/); if (fs) return go(fs[1]);
  if (/#move/.test(url || "")) return go("midday");
  if (/#replay/.test(url || "")) { if (replayDue()) startSession("practice", { type: "replay", id: "replay" }); else { view = "today"; render(); } return; }
  if (/#surprise/.test(url || "")) { if (surpriseReady()) openSurprise(); else { view = "today"; render(); } }
}
if ("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message", e => { if (e.data && e.data.type === "open") openFromNotification(e.data.url); });
if (location.hash) { const h = location.hash; history.replaceState(null, "", location.pathname); openFromNotification(h); }
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { if (S.settings.ghToken && S.settings.gistId) syncPush(); }
  else { // back in the app: a new day starts fresh, even if you left the take or check-in open overnight
    if (render.day && render.day !== today() && ["take", "midday", "night"].includes(view)) { view = "today"; takeDraft = null; nightDraft = null; }
    if (view === "today") render(); syncPull(false); pullGymVac(); }
});
pullGymVac();
syncPull(false);
