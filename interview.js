/* ============ Interview prep (v57) ============ */
// Only when a real interview is on the calendar. Add it in Plan (company, role, date, round, the posting) and,
// from 7 days out, the case of the day steps aside for that day's prep step. Steps: research, why them, map stories
// to their values, two live mocks, a run-through, a day-of glance. Afterwards a two-minute debrief: the questions
// they asked join your bank, and the one thing to fix goes to Lessons and into the next mock.
// Nothing else in the day changes; with no interview coming up, everything runs exactly as before.
const IV_ROUNDS = ["Recruiter screen", "Hiring manager", "Behavioural", "Product case", "Final"];
const IV_STEPS = [
  ["research", 7, "Research the company", "One tap sends your AI app a research brief. Paste their values back here."],
  ["why", 6, "Why this company", "Three lines you can say in 30 seconds."],
  ["stories", 5, "Map stories to their values", "One story for each value they care about."],
  ["mock1", 4, "First live mock", "A mock tuned to this job. Log the one thing to fix."],
  ["mock2", 2, "Second live mock", "Same company, new questions. Check the fix stuck."],
  ["run", 1, "Run-through", "Your three stories, your why, your questions. Out loud, once."],
  ["day", 0, "Interview day", "A one-minute glance. Then go."],
];
const ivLive = () => (S.interviews || []).filter(x => !x.gone);
// Interviews that are live right now: within 7 days, or already happened and waiting for a debrief (that stays
// until you do it or skip it). Several can overlap; each gets its own row.
const ivActives = (d = today()) => ivLive().filter(x => !x.debrief && x.date && dayGap(d, x.date) <= 7).sort((a, b) => a.date < b.date ? -1 : 1);
function ivActive(d = today()) { return ivActives(d)[0] || null; }
// Steps fit the round: a recruiter screen skips the story map and the second mock. Booked late, only the
// essentials stay (research, why, one mock, the day itself).
function ivSteps(iv) {
  let keep = /screen/i.test(iv.round || "") ? ["research", "why", "mock1", "run", "day"] : IV_STEPS.map(s => s[0]);
  if (iv.at && iv.date && dayGap(new Date(iv.at).toISOString().slice(0, 10), iv.date) < 3) keep = keep.filter(k => ["research", "why", "mock1", "day"].includes(k));
  return IV_STEPS.filter(s => keep.includes(s[0]));
}
const ivDaysLeft = (iv, d = today()) => dayGap(d, iv.date);
const ivAwaitingDebrief = (iv, d = today()) => d > iv.date;
function ivStepToday(iv, d = today()) {
  if (ivAwaitingDebrief(iv, d)) return null;
  const left = ivDaysLeft(iv, d), done = iv.done || {};
  return ivSteps(iv).find(([k, at]) => !done[k] && at >= left && (k !== "day" || left === 0)) || null;
}
const ivDoneToday = (iv, d = today()) => Object.values(iv.done || {}).includes(d);
const ivRowLabel = iv => { const st = ivStepToday(iv); return ivAwaitingDebrief(iv) ? "Debrief: how did it go?" : st ? st[2] : "Prep done for today"; };
function ivTodayRow() { return ivActives().slice(0, 3).map(ivRowFor).join(""); }
function ivRowFor(iv) {
  const left = ivDaysLeft(iv), st = ivStepToday(iv), deb = ivAwaitingDebrief(iv);
  const when = deb ? "After" : left === 0 ? "Today" : left === 1 ? "Tomorrow" : left + " days";
  return `<button class="ivrow" data-ivhub="${iv.u}"><span class="ivd"><b>${deb ? "✓" : left}</b><small>${deb ? "done" : left === 1 ? "day" : left === 0 ? "today" : "days"}</small></span>
    <span class="ivt"><b>${esc(iv.company)} · ${esc(iv.round || "interview")}</b><small>${esc(when === "After" ? "Debrief while it's fresh" : (st ? "Today: " + lc1(st[2]) : "Prep done for today"))}</small></span><span class="go">${deb ? "2 min" : st ? "Go" : "✓"}</span></button>`;
}
let ivDraft = null, ivEdit = null;
function ivPlanHtml() {
  const list = ivLive().filter(x => !x.debrief && (!x.date || x.date >= addDays(today(), -4))).sort((a, b) => (a.date || "") < (b.date || "") ? -1 : 1);
  const past = ivLive().filter(x => x.debrief).slice(-3).reverse();
  const D = ivDraft;
  const form = D ? `<div class="ivform">
      <div class="field"><label for="ivCo">Company</label><input type="text" id="ivCo" value="${esc(D.company || "")}" placeholder="Company"></div>
      <div class="field"><label for="ivRole">Role</label><input type="text" id="ivRole" value="${esc(D.role || "")}" placeholder="Product Manager"></div>
      <div class="field"><label for="ivDate">Date</label><input type="date" id="ivDate" value="${esc(D.date || "")}"></div>
      <div class="fchips">${IV_ROUNDS.map(r => `<button class="fchip ${D.round === r ? "on" : ""}" data-ivround="${esc(r)}">${esc(r)}</button>`).join("")}</div>
      <div class="field"><label for="ivPost">Job posting (optional)</label><textarea id="ivPost" placeholder="Paste the posting. Live mocks use it.">${esc(D.posting || "")}</textarea></div>
      <div class="btnrow"><button class="btn go" data-ivsave>${D.u ? "Save" : "Start my prep"}</button><button class="btn ghost" data-ivcancel>Cancel</button></div>
      ${D.u ? `<button class="link small" data-ivdel>Delete this interview</button>` : ""}</div>` : "";
  return `<section class="panel"><div class="row2"><h3>Interviews</h3>${D ? "" : `<button class="link small" data-ivnew>Add one</button>`}</div>
    ${list.length ? list.map(x => { const l = x.date ? ivDaysLeft(x) : null;
      return `<div class="ivline"><button class="ivopen" data-ivopen="${x.u}"><b>${esc(x.company)}</b><small>${esc(x.round || "")}${x.date ? " · " + fmtDay(x.date) : ""}</small></button><span class="small ${l != null && l <= 7 ? "ivsoon" : "muted"}">${l == null ? "" : l < 0 ? "debrief" : l === 0 ? "today" : l + "d"}</span><button class="link small" data-ivedit="${x.u}">Edit</button></div>`; }).join("")
      : D ? "" : `<p class="small muted">Add a real interview and Today turns into a 7-day prep plan for it. Until then, you're on general prep.</p>`}
    ${form}
    ${past.length ? `<div style="margin-top:8px">${past.map(x => `<div class="ivline"><span class="ivopen"><b>${esc(x.company)}</b><small>${x.debrief.r ? x.debrief.r + "/5 · " : ""}${esc(x.debrief.out || "Waiting to hear")}</small></span>${x.debrief.skipped ? "" : `<button class="link small" data-ivout="${x.u}">Update result</button>`}</div>`).join("")}</div>` : ""}</section>`;
}
// The prompts
function ivContext(iv) {
  const vals = (iv.values || []).filter(Boolean), map = iv.storyMap || {};
  const st = u => storiesLive().find(s => s.u === u);
  const fixes = (S.lessons || []).filter(l => !l.gone && /^Interview/.test(l.about || "")).slice(-3).map(l => l.note)
    .concat(casesRun().filter(h => h.mode === "live" && h.fix).slice(-2).map(h => h.fix));
  return `Company: ${iv.company}\nRole: ${iv.role || "Product manager"}\nRound: ${iv.round || "Interview"}${iv.date ? `\nDate: ${iv.date}` : ""}
${iv.posting ? `\nJob posting:\n"""\n${iv.posting.slice(0, 3500)}\n"""\n` : ""}${vals.length ? `\nTheir values: ${vals.join("; ")}` : ""}
${vals.length && Object.keys(map).length ? `\nStories I plan to use (keep these to yourself; check I hit their key points):\n${vals.map(v => { const s = st(map[v]); return s ? `- For "${v}": ${s.t}. ${s.b.filter(Boolean).join(" / ")}` : ""; }).filter(Boolean).join("\n")}` : ""}
${iv.why && iv.why.some(Boolean) ? `\nMy "why ${iv.company}" notes: ${iv.why.filter(Boolean).join(" / ")}` : ""}
${fixes.length ? `\nThings I've been told to fix (check whether I've fixed them, and say so at the end): ${fixes.join("; ")}` : ""}`;
}
function ivResearchPrompt(iv) {
  return `I have a ${iv.round || ""} interview at ${iv.company} for a ${iv.role || "product manager"} role${iv.date ? " on " + iv.date : ""}. Research them and give me a tight brief:

1. What they do, who they serve and how they make money, in 3 lines.
2. Their stated values or principles. Put them on one line starting "Values:", separated by semicolons, so I can paste them into my app.
3. Their products, and anything they launched or announced in the last 6 months.
4. Their main competitors and how they're different.
5. What this role probably owns, and what a strong first 90 days would look like.
6. The 8 questions I'm most likely to get in this round, and what they're really testing.
7. 5 sharp questions to ask them, about the work, not perks.
${iv.posting ? `\nThe job posting:\n"""\n${iv.posting.slice(0, 3500)}\n"""` : ""}
Use current sources and say how sure you are about anything you can't verify. Keep it skimmable.`;
}
function ivMockPrompt(iv, n) {
  const kind = /case/i.test(iv.round || "") ? "product case and product sense" : /screen/i.test(iv.round || "") ? "recruiter screen" : "behavioural and fit";
  return `Run a realistic mock ${iv.round || "interview"} for me. You're the interviewer at ${iv.company}. Ask 5 questions, one at a time, the kind this round really asks${n > 1 ? " (different from a first mock: go harder and include one curveball)" : ""}: mostly ${kind}, plus "Why ${iv.company}?" and a closing "Any questions for us?".

After each answer, ask one or two follow-ups a real interviewer would. Keep your turns short. No hints or feedback until the end.

${ivContext(iv)}

At the end, score each answer 1–5 on Answers the question, Structure, Specifics and numbers, and Fit with ${iv.company}. Put an overall score on one line like "Overall: 4/5". Say what landed, name the one thing to fix before the real interview, and rewrite my weakest answer as a tight 90-second version using only facts I gave you.`;
}
const ivWhyPrompt = iv => `Practise one question with me as an interviewer at ${iv.company}: "Why ${iv.company}, and why this role?" Let me answer, ask one follow-up, then score me 1–5 on Specific to them, Proof I fit, and Delivery, name the one thing to fix, and give a tighter 30-second version using only what I said.

My notes (keep to yourself): ${(iv.why || []).filter(Boolean).join(" / ") || "none yet"}
${iv.posting ? `\nThe posting:\n"""\n${iv.posting.slice(0, 2000)}\n"""` : ""}`;
function ivOpen(p, el, what) {
  const GA = GRADE_APPS[S.settings.gradeApp] || GRADE_APPS.claude;
  copyText(p).then(() => toast(GA.paste ? "Copied. Paste it into " + GA.name + "." : "Opening " + GA.name + "…"));
  if (what) { S.liveIv = { u: ivHub().u, what, at: Date.now() }; save(); }
  if (el && el.tagName === "A") el.href = GA.url(p); else window.open(GA.url(p), "_blank");
}
let ivHubU = null, ivPanel = null;
const ivHub = () => ivLive().find(x => x.u === ivHubU) || ivActive() || ivLive().slice(-1)[0];
function ivView() {
  const iv = ivHub(); if (!iv) { view = "plan"; return planView(); }
  const left = iv.date ? ivDaysLeft(iv) : null, done = iv.done || {}, deb = iv.date && ivAwaitingDebrief(iv) && !iv.debrief;
  const st = ivStepToday(iv), panel = ivPanel || (deb ? "debrief" : st ? st[0] : null);
  const L = S.liveIv && S.liveIv.u === iv.u && Date.now() - S.liveIv.at < 3 * 864e5 ? S.liveIv : null;
  const back = L ? `<section class="panel clive"><b>Back from the mock?</b><input type="text" id="ivFix" placeholder="The one thing to fix it named (optional)">
    <div class="btnrow"><button class="btn k" data-ivback>Save</button><button class="link" data-ivbackskip>Skip</button></div></section>` : "";
  const steps = ivSteps(iv);
  const bar = `<div class="ivsteps" style="grid-template-columns:repeat(${steps.length},minmax(0,1fr))">${steps.map(([k, , t]) => `<button class="${done[k] ? "on" : st && st[0] === k ? "cur" : ""}" data-ivpanel="${k}"><i></i><span>${esc(t.split(" ")[0] === "Map" ? "Stories" : t.split(" ").slice(0, 2).join(" ").replace("Research the", "Research").replace("Why this", "Why"))}</span></button>`).join("")}</div>`;
  const vals = iv.values || [], map = iv.storyMap || {}, stories = storiesLive();
  const P = {
    research: `<p class="small muted">Send the brief, read it, then paste their values back here.</p>
      <a class="btn go wide" href="#" target="_blank" rel="noopener" data-ivresearch style="text-align:center;text-decoration:none">Research brief in your AI app</a>
      <div class="field"><label for="ivVals">Their values (paste the "Values:" line)</label><input type="text" id="ivVals" value="${esc(vals.join("; "))}" placeholder="Values: customers first; simple over clever; …"></div>`,
    why: `${["What they do that matters to you", "Proof you fit what they need", "What you'd want to own there"].map((l, i) => `<div class="field"><label for="ivW${i}">${l}</label><input type="text" id="ivW${i}" value="${esc((iv.why || [])[i] || "")}" placeholder="One short line"></div>`).join("")}
      <a class="btn ghost wide" href="#" target="_blank" rel="noopener" data-ivwhy style="text-align:center;text-decoration:none">Practise it live</a>`,
    stories: vals.length ? `${vals.map((v, i) => `<div class="field"><label for="ivS${i}">${esc(v)}</label><select id="ivS${i}" data-ivmap="${esc(v)}"><option value="">Pick a story</option>${stories.map(s => `<option value="${s.u}" ${map[v] === s.u ? "selected" : ""}>${esc(s.t)}</option>`).join("")}</select></div>`).join("")}
      ${stories.length ? "" : `<p class="small muted">No stories yet. Write a few in Library, Interview questions.</p>`}`
      : `<p class="small muted">Add their values first (Research step), then map a story to each.</p>`,
    mock1: `<p class="small muted">A full mock tuned to ${esc(iv.company)}, the posting, their values and your stories.</p><a class="btn go wide" href="#" target="_blank" rel="noopener" data-ivmock="1" style="text-align:center;text-decoration:none">Start mock 1, live</a>`,
    mock2: `<p class="small muted">Harder, with a curveball, and it checks last mock's fix.</p><a class="btn go wide" href="#" target="_blank" rel="noopener" data-ivmock="2" style="text-align:center;text-decoration:none">Start mock 2, live</a>`,
    run: `<ol class="stl"><li>Say your why out loud: ${esc((iv.why || []).filter(Boolean).join(" / ") || "write it in the Why step")}</li><li>Tell your three best stories, under 2 minutes each: ${esc(vals.map(v => (stories.find(s => s.u === map[v]) || {}).t).filter(Boolean).slice(0, 3).join(", ") || "map them in the Stories step")}</li><li>Pick 3 questions to ask them.</li><li>Check the time, the link or address, and what you'll wear.</li></ol>`,
    day: `<div class="cdata"><b>Before you go in</b><p>Answer first, then the why. Say "I", not "we". Pause instead of filling.</p>
      ${vals.length ? `<p class="small">${vals.map(v => { const s = stories.find(x => x.u === map[v]); return s ? `<b>${esc(v)}:</b> ${esc(s.t)}` : ""; }).filter(Boolean).join("<br>")}</p>` : ""}
      ${(iv.why || []).some(Boolean) ? `<p class="small"><b>Why ${esc(iv.company)}:</b> ${esc(iv.why.filter(Boolean).join(" / "))}</p>` : ""}</div>`,
    debrief: `<p class="small muted">Two minutes, while it's fresh. It feeds the next one.</p>
      <div class="ivrate">${[1, 2, 3, 4, 5].map(n => `<button class="${(iv.dDraft || {}).r === n ? "on" : ""}" data-ivr="${n}">${n}</button>`).join("")}</div>
      <div class="field"><label for="ivQ">What did they ask? One per line</label><textarea id="ivQ">${esc((iv.dDraft || {}).q || "")}</textarea></div>
      <div class="field"><label for="ivLand">What landed?</label><input type="text" id="ivLand" value="${esc((iv.dDraft || {}).land || "")}"></div>
      <div class="field"><label for="ivFixD">One thing to fix</label><input type="text" id="ivFixD" value="${esc((iv.dDraft || {}).fix || "")}"></div>
      <button class="btn go wide" data-ivdebrief ${(iv.dDraft || {}).r ? "" : "disabled"}>Save debrief</button><button class="link small" data-ivdskip>Skip the debrief</button>`,
  };
  const title = panel === "debrief" ? "How did it go?" : (IV_STEPS.find(s => s[0] === panel) || [, , "Prep"])[2];
  const sub = panel === "debrief" ? "" : (IV_STEPS.find(s => s[0] === panel) || [, , , ""])[3];
  return `${closeBar("today", "Close")}<section class="casev ivv">
    <div class="sub">${esc(iv.round || "Interview")}${iv.date ? " · " + fmtDay(iv.date) : ""}${left != null ? " · " + (left > 1 ? left + " days" : left === 1 ? "tomorrow" : left === 0 ? "today" : "done") : ""}</div>
    <h1>${esc(iv.company)}${iv.role ? `<small> ${esc(iv.role)}</small>` : ""}</h1>${bar}${back}
    ${panel ? `<section class="panel"><small class="ststat">${panel === (st && st[0]) ? "TODAY" : panel === "debrief" ? "AFTER" : done[panel] ? "DONE" : "AHEAD"}</small><h2>${esc(title)}</h2>${sub ? `<p class="small muted">${esc(sub)}</p>` : ""}${P[panel]}
      ${panel !== "debrief" ? `<button class="btn ${done[panel] ? "ghost" : "go"} wide" data-ivdone="${panel}">${done[panel] ? "Mark not done" : "Done"}</button>` : ""}</section>`
      : `<section class="panel"><h2>Prep done for today</h2><p class="small muted">Tomorrow's step shows up on Today.</p></section>`}
    <div class="ivquick"><a href="#" target="_blank" rel="noopener" data-ivresearch>Research brief</a><a href="#" target="_blank" rel="noopener" data-ivmock="${done.mock1 ? 2 : 1}">Mock it live</a><button data-ivpanel="why">Why ${esc(iv.company)}</button><button data-ivpanel="run">Run-through</button></div>
  </section>`;
}
function ivSaveFields(iv) {
  const v = $("#ivVals"); if (v) iv.values = v.value.replace(/^\s*values:\s*/i, "").split(/;|\n|•/).map(x => x.trim().replace(/\.$/, "")).filter(Boolean).slice(0, 8);
  if ($("#ivW0")) iv.why = [0, 1, 2].map(i => $("#ivW" + i).value.trim());
  $$("[data-ivmap]").forEach(s => { iv.storyMap = iv.storyMap || {}; iv.storyMap[s.dataset.ivmap] = s.value; });
  if ($("#ivQ")) iv.dDraft = Object.assign(iv.dDraft || {}, { q: $("#ivQ").value, land: $("#ivLand").value, fix: $("#ivFixD").value });
  iv.mt = Date.now();
}
function bindIv() {
  const iv = ivHub(); if (!iv) return;
  $$("[data-go]").forEach(b => b.onclick = () => { ivSaveFields(iv); save(); ivPanel = null; go(b.dataset.go); });
  $$(".ivv input, .ivv textarea, .ivv select").forEach(el => el.onchange = () => { ivSaveFields(iv); save(); syncSoon(); });
  $$("[data-ivpanel]").forEach(b => b.onclick = () => { ivSaveFields(iv); ivPanel = b.dataset.ivpanel; save(); render(); });
  $$("[data-ivdone]").forEach(b => b.onclick = () => { ivSaveFields(iv); const k = b.dataset.ivdone; iv.done = iv.done || {};
    if (iv.done[k]) delete iv.done[k]; else { iv.done[k] = today(); petSpin++; const nx = ivStepToday(iv); toast(k === "day" ? "Go get it." : nx ? "Done. Next: " + lc1(nx[2]) : "Done. Next step tomorrow."); }
    iv.mt = Date.now(); ivPanel = null; save(); syncSoon(); render(); scrollTo(0, 0); });
  $$("[data-ivresearch]").forEach(a => a.onclick = () => ivOpen(ivResearchPrompt(iv), a));
  $$("[data-ivmock]").forEach(a => a.onclick = () => { ivSaveFields(iv); save(); ivOpen(ivMockPrompt(iv, +a.dataset.ivmock), a, "mock" + a.dataset.ivmock); setTimeout(render, 50); });
  $$("[data-ivwhy]").forEach(a => a.onclick = () => { ivSaveFields(iv); save(); ivOpen(ivWhyPrompt(iv), a, "why"); setTimeout(render, 50); });
  const bk = $("[data-ivback]"); if (bk) { bk.onmousedown = e => e.preventDefault(); bk.onclick = () => { const L = S.liveIv, fix = ($("#ivFix").value || "").trim();
    if (fix) { S.lessons = S.lessons || []; S.lessons.push({ u: uid(), d: today(), at: Date.now(), mt: Date.now(), note: fix, about: "Interview · " + iv.company, qid: null }); }
    if (/^mock/.test(L.what)) { iv.done = iv.done || {}; iv.done[L.what] = iv.done[L.what] || today(); }
    S.reps.push({ u: uid(), d: today(), g: "mock", live: false, o: "", note: fix, at: Date.now() });
    S.history.push({ d: today(), type: "rep", id: "c1", what: "Interview mock · " + iv.company, xp: 25, kind: "practice", at: Date.now(), u: uid() }); S.xp = deriveXP();
    S.liveIv = null; iv.mt = Date.now(); save(); syncSoon(); render(); toast(fix ? "Saved. The next mock checks it" : "Logged"); }; }
  const dk = $("[data-ivdskip]"); if (dk) dk.onclick = () => { iv.debrief = { skipped: true, d: today() }; iv.mt = Date.now(); ivPanel = null; save(); syncSoon(); go("today"); };
  const bs = $("[data-ivbackskip]"); if (bs) bs.onclick = () => { S.liveIv = null; save(); render(); };
  $$("[data-ivr]").forEach(b => b.onclick = () => { ivSaveFields(iv); iv.dDraft = Object.assign(iv.dDraft || {}, { r: +b.dataset.ivr }); save(); render(); });
  const db = $("[data-ivdebrief]"); if (db) { db.onmousedown = e => e.preventDefault(); db.onclick = () => { ivSaveFields(iv); const D = iv.dDraft || {};
    iv.debrief = { r: D.r, q: (D.q || "").trim(), land: (D.land || "").trim(), fix: (D.fix || "").trim(), d: today() }; delete iv.dDraft;
    (D.q || "").split(/\n/).map(x => x.trim()).filter(x => x.length > 8).slice(0, 8).forEach(q => { S.storyQs = S.storyQs || []; if (!S.storyQs.some(x => x.q === q)) S.storyQs.push({ u: uid(), q, at: Date.now(), mt: Date.now() }); });
    if (iv.debrief.fix) { S.lessons = S.lessons || []; S.lessons.push({ u: uid(), d: today(), at: Date.now(), mt: Date.now(), note: iv.debrief.fix, about: "Interview · " + iv.company, qid: null }); }
    S.reps.push({ u: uid(), d: today(), g: "mock", live: true, o: "", note: iv.debrief.fix, at: Date.now() });
    S.history.push({ d: today(), type: "rep", id: "e19", what: "Interview debrief · " + iv.company, xp: 15, kind: "real", at: Date.now(), u: uid() }); S.xp = deriveXP();
    iv.mt = Date.now(); ivPanel = null; save(); syncSoon(); toast("Saved. Their questions are in your bank."); go("today"); }; }
}
function bindIvPlan() {
  const keep = () => { if (!ivDraft) return; ivDraft.company = $("#ivCo").value; ivDraft.role = $("#ivRole").value; ivDraft.date = $("#ivDate").value; ivDraft.posting = $("#ivPost").value; };
  // The real result, once you hear back: so you can see whether prep is working.
  $$("[data-ivout]").forEach(b => b.onclick = () => { const x = ivLive().find(y => y.u === b.dataset.ivout), O = ["Waiting to hear", "Next round", "Offer", "No"], i = O.indexOf(x.debrief.out || O[0]);
    x.debrief.out = O[(i + 1) % O.length]; x.mt = Date.now(); save(); syncSoon(); render(); toast(x.company + ": " + x.debrief.out); });
  const nw = $("[data-ivnew]"); if (nw) nw.onclick = () => { ivDraft = { round: "Hiring manager" }; render(); };
  $$("[data-ivedit]").forEach(b => b.onclick = () => { const x = ivLive().find(y => y.u === b.dataset.ivedit); ivDraft = Object.assign({}, x); render(); });
  $$("[data-ivopen]").forEach(b => b.onclick = () => { ivHubU = b.dataset.ivopen; ivPanel = null; go("iv"); });
  $$("[data-ivround]").forEach(b => b.onclick = () => { keep(); ivDraft.round = b.dataset.ivround; const y = scrollY; render(); scrollTo(0, y); });
  const c = $("[data-ivcancel]"); if (c) c.onclick = () => { ivDraft = null; render(); };
  const sv = $("[data-ivsave]"); if (sv) { sv.onmousedown = e => e.preventDefault(); sv.onclick = () => { keep(); const D = ivDraft;
    if (!D.company || !D.company.trim()) return toast("Add the company"); if (!D.date) return toast("Add the date");
    S.interviews = S.interviews || [];
    const fields = { company: D.company.trim(), role: (D.role || "").trim(), date: D.date, round: D.round || "", posting: (D.posting || "").trim(), mt: Date.now() };
    if (D.u) Object.assign(S.interviews.find(x => x.u === D.u), fields); else S.interviews.push(Object.assign({ u: uid(), at: Date.now(), done: {}, values: [], storyMap: {}, why: [] }, fields));
    ivDraft = null; save(); syncSoon(); render(); toast(dayGap(today(), fields.date) <= 7 ? "Prep starts today on Today" : "Prep starts " + fmtDay(addDays(fields.date, -7))); }; }
  const dl = $("[data-ivdel]"); if (dl) dl.onclick = () => { const x = S.interviews.find(y => y.u === ivDraft.u); x.gone = true; x.mt = Date.now(); ivDraft = null; save(); syncSoon(); render();
    undoToast("Interview deleted", () => { x.gone = false; x.mt = Date.now(); save(); syncSoon(); render(); }); };
}
