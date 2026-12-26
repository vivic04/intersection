/* ============ Plan (v42) ============ */
// The growth plan: one thing this week, the current phase, reps with real people, and whether scores are moving.
// Reps live in S.reps (synced like history).
const PLAN = [
  { id: "p1", t: "Interviews, speaking, presenting", s: "2026-12-25", e: "2027-01-31", goals: { mock: 4, present: 2, story: 5 } },
  { id: "p2", t: "Product basics", s: "2027-02-01", e: "2027-04-30", goals: { user: 10, ship: 1, mock: 6 }, note: "Master's application due Mar 15" },
  { id: "p3", t: "Evals", s: "2027-05-01", e: "2027-06-30", goals: { evals: 2, mock: 4 } },
  { id: "p4", t: "Master's, if you still want it", s: "2027-07-01", e: "2027-08-31", goals: { mock: 4 }, note: "Classes start Aug 23" }
];
const REP = {
  mock: { one: "Live mock interview", many: "live mocks", do: "Do one 30-minute mock with a real person.", how: "Message two people today. The first to say yes gets the slot. Speak from three bullets, never full sentences.", live: true },
  present: { one: "Short presentation", many: "presentations", do: "Give one 3-minute presentation, no script.", how: "Three bullets, one take. To a person if you can, recorded if you can't." },
  story: { one: "Work story out loud", many: "stories told", do: "Tell one work story out loud from three bullets.", how: "What was the problem, what did you decide, what changed? Under two minutes." },
  user: { one: "User chat", many: "user chats", do: "Talk to one person who uses your platform.", how: "Ask about the last time they used it. Listen for what they did, not what they'd like.", live: true },
  ship: { one: "Fix shipped", many: "fixes shipped", do: "Ship one fix a user asked for.", how: "Pick the smallest one that came up more than once." },
  evals: { one: "Quality measured", many: "quality checks", do: "Measure the quality of your platform's answers.", how: "Thirty real questions with known good answers. Count what's right, then group what's wrong." }
};
// Quiet day? Moments you can create in minutes, by skill. The move of the day gets used inside one.
const MAKE = {
  q: ["Ask a friend about a decision they're making. Stay three questions deep before you give an opinion.", "Ask a colleague how a process you don't touch really works.", "Ask someone at the gym or a cafe how they got into what they do.", "Call family and ask about a time they changed direction."],
  c: ["Send a voice note explaining something you learned this week, in under 45 seconds.", "Rewrite one message before you send it today.", "Explain your job to someone outside tech.", "Give a friend a one-minute recommendation for a film, game or place."],
  e: ["Pick one thing you've been avoiding and finish the first piece today.", "Take one loose plan with a friend and turn it into who, what and when.", "Close one open loop: reply, book, cancel or decide.", "Write what done looks like for one task, then do 20 minutes of it."],
  n: ["Ask for something small: a better rate, a swap, an extra day.", "Settle where to eat or what to watch so both of you get what matters most.", "Call your phone or internet provider and ask what they can do on price.", "Agree on a split of chores or costs with someone, and name what you each care about."],
  s: ["Get one friend to try something you love, starting from what they'd want.", "Ask someone for a 15-minute coffee chat and say why them.", "Show someone one of your apps and find out what would make them use it.", "Pitch a plan for the weekend and handle the first no."],
  v: ["Take one headline and say your view out loud in 30 seconds, with one reason.", "Tell a friend which option you'd pick, and what would change your mind.", "Disagree politely with one opinion you hear today, and say why.", "Write one prediction and how sure you are. Check it in a month."]
};
const repsOf = (g, from, to) => (S.reps || []).filter(r => (!g || r.g === g) && (!from || r.d >= from) && (!to || r.d <= to));
const planPhase = () => PLAN.find(p => today() <= p.e) || PLAN[PLAN.length - 1];
const weekStart = () => { const n = new Date(today() + "T12:00:00").getDay(); return addDays(today(), -((n + 6) % 7)); };
const fmtDay = d => new Date(d + "T12:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" });
const phaseReps = (p, g) => Math.min(p.goals[g], repsOf(g, p.s, p.e).length);
const phasePct = p => { const gs = Object.keys(p.goals); return Math.round(gs.reduce((a, g) => a + phaseReps(p, g) / p.goals[g], 0) / gs.length * 100); };
// Practice counts as live when another person was there; using a move for real counts too.
const liveN = () => repsOf().filter(r => r.live).length + moveLogs().filter(h => h.r === "used").length;
let repOpen = null, repDraft = null;

// One thing this week: the first unfinished goal you haven't touched since Monday.
function weekThing() {
  const p = planPhase(), ws = weekStart();
  const open = Object.keys(p.goals).filter(g => phaseReps(p, g) < p.goals[g]);
  const every2 = g => g === "mock" && p.id !== "p1" ? addDays(today(), -13) : ws; // one mock every two weeks after January
  return open.sort((a, b) => (p.id === "p1" ? 0 : (a === "mock") - (b === "mock"))).find(g => !repsOf(g, every2(g)).length) || null;
}
function lastNote(match) {
  return allNotes().find(match) || null;
}
function allNotes() {
  const a = repsOf().filter(r => r.note).map(r => ({ d: r.d, at: r.at, g: r.g, label: REP[r.g] ? REP[r.g].one : "Practice", note: r.note, o: r.o }));
  const b = moveLogs().filter(h => h.note && T(h.id)).map(h => ({ d: h.d, at: h.at, id: h.id, label: T(h.id).t, note: h.note, o: h.o }));
  return a.concat(b).sort((x, y) => (y.at || 0) - (x.at || 0));
}
function lastTimeHtml(n) { return n ? `<p class="lasttime"><b>Last time, ${fmtDay(n.d)}:</b> ${esc(n.note)}</p>` : ""; }
// Shown inside a play when you've used this technique in real life before.
function lastTimeFor(id) { return lastTimeHtml(lastNote(n => n.id === id)); }

function makePrompt(sk) { const a = MAKE[sk] || MAKE.q; return a[(dayHash("make" + today()) + (S.makeN || 0)) % a.length]; }
function moveNoteHtml(h) {
  if (!h || h.r !== "used") return "";
  if (h.note && noteEdit !== h.u) return `<p class="lasttime"><b>You noted:</b> ${esc(h.note)} <button class="mvundo" data-noteedit="${esc(h.u)}">Edit</button></p>`;
  return `<div class="notebox"><textarea id="mvNote" aria-label="What happened, and what you'd do next time" placeholder="What happened? What would you do next time? No names or work details.">${esc(h.note || "")}</textarea><button class="btn soft" data-notesave="${esc(h.u)}">Save for next time</button></div>`;
}
let noteEdit = null;

function repForm(g) {
  const r = REP[g], d = repDraft;
  return `<div class="repform">
    ${r.live || g === "ship" || g === "evals" ? "" : `<div class="rpchips" role="group" aria-label="Who was there"><button class="${d.live ? "on" : ""}" data-replive="1">To a person</button><button class="${d.live ? "" : "on"}" data-replive="0">On my own</button></div>`}
    <div class="rpchips" role="group" aria-label="How it went">${[["worked", "Went well"], ["mixed", "Mixed"], ["flop", "Rough"]].map(([k, l]) => `<button class="${d.o === k ? "on" : ""}" data-repo="${k}">${l}</button>`).join("")}</div>
    <textarea id="repNote" aria-label="One thing to do differently next time" placeholder="One thing to do differently next time. No names or work details.">${esc(d.note)}</textarea>
    <div class="btnrow"><button class="btn" data-repsave>Save</button><button class="btn ghost" data-repcancel>Cancel</button></div></div>`;
}
function scoreTrend() {
  const sc = (S.history || []).filter(h => h.score > 0 && h.type !== "surprise" && h.type !== "move").sort((a, b) => (a.d > b.d ? 1 : a.d < b.d ? -1 : (a.at || 0) - (b.at || 0)));
  if (sc.length < 10) return `<section class="panel"><h3>Are you improving?</h3><p class="small muted">Shows up after 10 graded plays. You have ${sc.length}.</p></section>`;
  const n = Math.min(10, Math.floor(sc.length / 2)), avg = a => a.reduce((x, h) => x + h.score, 0) / a.length;
  const a = avg(sc.slice(0, n)), b = avg(sc.slice(-n)), diff = b - a;
  const by = {}; sc.forEach(h => (by[h.d.slice(0, 7)] = by[h.d.slice(0, 7)] || []).push(h));
  const months = Object.keys(by).sort().slice(-6);
  const verdict = diff >= .3 ? "Yes. Your scores are moving up." : diff <= -.3 ? "Lower than when you started. New scenarios may be harder." : "About level so far.";
  return `<section class="panel"><div class="row2"><h3>Are you improving?</h3><span class="mono small muted">${sc.length} graded</span></div>
    <p>${verdict}</p>
    <div class="stats two"><div class="stat"><b class="mono">${a.toFixed(1)}</b><span>First ${n}</span></div><div class="stat"><b class="mono">${b.toFixed(1)}</b><span>Latest ${n}</span></div></div>
    <div class="mbars" role="img" aria-label="Average score by month: ${months.map(m => m + " " + avg(by[m]).toFixed(1)).join(", ")}">${months.map(m => `<div><b class="mono">${avg(by[m]).toFixed(1)}</b><span class="mb"><i style="height:${avg(by[m]) / 5 * 100}%"></i></span><small>${new Date(m + "-15T12:00:00").toLocaleDateString(undefined, { month: "short" })}</small></div>`).join("")}</div></section>`;
}
function planStrip() {
  const g = weekThing();
  return `<button class="surprise planstrip" data-goplan><span>🎯</span><span><b>${g ? esc(REP[g].do) : "This week's thing is done"}</b><small>This week · ${esc(planPhase().t)}</small></span><span class="go">Plan</span></button>`;
}
function planView() {
  const p = planPhase(), g = weekThing();
  const goalRow = x => { const got = phaseReps(p, x), tot = p.goals[x];
    return `<div class="goal ${got >= tot ? "done" : ""}"><div class="row2"><span><b>${got >= tot ? "✓ " : ""}${esc(REP[x].many[0].toUpperCase() + REP[x].many.slice(1))}</b> <span class="mono muted small">${got}/${tot}</span></span><button class="link small" data-rep="${x}">Log one</button></div>
      <div class="bar" style="--k:var(--accent)"><span style="width:${got / tot * 100}%"></span></div>${repOpen === x ? repForm(x) : ""}</div>`; };
  return `<header><div class="sub">Your plan</div><h1>Plan</h1></header>
  <section class="dayhero" style="--k:var(--v)"><div class="dhtop"><i></i><span>This week's one thing</span></div>
    <h2>${g ? esc(REP[g].do) : "Done for this week."}</h2>
    <p class="small" style="opacity:.85">${g ? esc(REP[g].how) : "Anything else you do is a bonus."}</p>
    ${g ? `${(() => { const n = lastNote(x => x.g === g); return n ? `<p class="small" style="opacity:.85"><b>Last time:</b> ${esc(n.note)}</p>` : ""; })()}<button class="btn go" data-rep="${g}">I did it</button>` : ""}</section>
  ${focusPanel()}
  <section class="panel phasepanel"><div class="row2"><div><div class="eyebrow">Now · to ${fmtDay(p.e)}</div><h3>${esc(p.t)}</h3></div><b class="mono">${phasePct(p)}%</b></div>
    ${Object.keys(p.goals).map(goalRow).join("")}
    ${p.note ? `<p class="small muted">${esc(p.note)}</p>` : ""}</section>
  <section class="panel"><div class="row2"><h3>Reps with real people</h3><b class="mono">${liveN()}</b></div>
    <p class="small muted">${repsOf().filter(r => r.live).length} in practice, ${moveLogs().filter(h => h.r === "used").length} in real life.</p></section>
  <section class="panel"><h3>The road</h3><div>${PLAN.map(x => { const cur = x.id === p.id, past = x.e < p.s;
    return `<div class="road ${cur ? "cur" : past ? "past" : ""}"><i></i><span><b>${esc(x.t)}</b><small>${fmtDay(x.s)} to ${fmtDay(x.e)}${x.note ? " · " + esc(x.note) : ""}</small></span>${cur || past ? `<span class="mono small">${phasePct(x)}%</span>` : ""}</div>`; }).join("")}</div></section>
  ${repsOf().length ? `<section class="panel"><h3>Recent reps</h3><div>${repsOf().slice().sort((a, b) => b.at - a.at).slice(0, 5).map(r => `<div class="noterow row2"><span class="small">${fmtDay(r.d)} · ${esc(REP[r.g] ? REP[r.g].one : r.g)}</span><button class="link small" data-reprm="${esc(r.u)}">Remove</button></div>`).join("")}</div></section>` : ""}`;
}
function openRep(g) { repOpen = g; repDraft = { live: !!REP[g].live, o: "", note: "" }; render(); const el = $(".repform"); if (el) el.scrollIntoView({ behavior: "smooth", block: "center" }); }
function bindPlan() {
  const keepNote = () => { const n = $("#repNote"); if (n && repDraft) repDraft.note = n.value; };
  const redraw = () => { keepNote(); const y = scrollY; render(); scrollTo(0, y); };
  $$("[data-rep]").forEach(b => b.onclick = () => openRep(b.dataset.rep));
  $$("[data-replive]").forEach(b => b.onclick = () => { repDraft.live = b.dataset.replive === "1"; redraw(); });
  $$("[data-repo]").forEach(b => b.onclick = () => { repDraft.o = b.dataset.repo; redraw(); });
  const c = $("[data-repcancel]"); if (c) c.onclick = () => { repOpen = null; render(); };
  const s = $("[data-repsave]"); if (s) s.onclick = () => {
    keepNote(); const g = repOpen;
    S.reps.push({ u: uid(), d: today(), g, live: repDraft.live, o: repDraft.o, note: repDraft.note.trim(), at: Date.now() });
    repOpen = null; save(); syncSoon(); render();
    petSpin += 2; toast("Logged");
  };
  $$("[data-reprm]").forEach(b => b.onclick = () => { const r = S.reps.find(x => x.u === b.dataset.reprm); if (!r) return;
    S.reps = S.reps.filter(x => x !== r); S.repsGone.push(r.u); save(); syncSoon(); render();
    undoToast("Rep removed", () => { S.repsGone = S.repsGone.filter(u => u !== r.u); S.reps.push(r); save(); syncSoon(); render(); }); });
  const fsel = $("#focusSel"); if (fsel) fsel.onchange = () => { setFocus(fsel.value); render(); toast("This week: " + SK[fsel.value].name); };
}
function bindPlanToday() {
  const gp = $("[data-goplan]"); if (gp) gp.onclick = () => { view = "plan"; render(); scrollTo(0, 0); };
  const mo = $("[data-makeother]"); if (mo) mo.onclick = () => { S.makeN = (S.makeN || 0) + 1; save(); const y = scrollY; render(); scrollTo(0, y); };
  const ns = $("[data-notesave]"); if (ns) ns.onclick = () => { const h = S.history.find(x => x.u === ns.dataset.notesave), v = $("#mvNote").value.trim(); if (!h) return;
    if (!v) return toast("Write a line first"); h.note = v; h.mt = Date.now(); noteEdit = null; save(); syncSoon(); render(); toast("Saved. It comes back next time."); };
  const ne = $("[data-noteedit]"); if (ne) ne.onclick = () => { noteEdit = ne.dataset.noteedit; render(); };
}
