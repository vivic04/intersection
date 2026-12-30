/* ============ Story bank (v55) ============ */
// The behavioural and opener questions almost every interview asks, as templates. Tap a question to write a story
// for it; one story can answer several. Themes stay folded so the page stays short. Add your own questions too.
// "Practise one" picks a random question you've covered and shows your story after you've said it.
const BQ = [
  ["Openers", [
    ["bq24", "Tell me about yourself.", "60–90 seconds: now, how you got here, why this role.", ["Where you are now", "How you got here", "Why this role, next"]],
    ["bq25", "Why product management?", "A real moment that pulled you in, plus proof you already do the work.", ["The moment it clicked", "Proof you already do it", "What you want to own next"]],
    ["bq4", "What's the project you're most proud of?", "Your part (say I), the scale, the result in numbers."],
  ]],
  ["Ownership and delivery", [
    ["bq1", "A time you took ownership of something outside your role.", "You stepped up without being asked, and saw it through."],
    ["bq2", "A time you delivered against a tight deadline.", "How you prioritised, what you cut, and what shipped."],
    ["bq3", "A time you acted without all the information.", "Speed with judgment: how you limited the risk of being wrong."],
  ]],
  ["Ambiguity and judgment", [
    ["bq5", "A time you faced an ambiguous problem.", "How you structured it, and what you did first."],
    ["bq6", "A time you used data to make a decision.", "The number that changed your mind, or someone else's."],
    ["bq7", "A time you simplified something complex.", "Before and after, and who it helped."],
    ["bq8", "A time you came up with a new idea or approach.", "Why the old way fell short, and what your idea changed."],
  ]],
  ["Failure and growth", [
    ["bq9", "A time you failed.", "Own it fully, what you learned, what you do differently now."],
    ["bq10", "A mistake you made and how you handled it.", "How fast you flagged it and fixed it."],
    ["bq11", "A time you got tough feedback.", "What you heard, what you changed, and the proof it stuck."],
    ["bq12", "A time you had to learn something fast.", "How you learned it, and what you delivered with it."],
  ]],
  ["People and conflict", [
    ["bq13", "A time you disagreed with your manager.", "Disagree with respect and data, then commit to the decision."],
    ["bq14", "A conflict with a teammate or stakeholder.", "Their side in fairness, how you found common ground, the outcome."],
    ["bq15", "A time you influenced someone without authority.", "What they cared about, and how you framed it for them."],
    ["bq19", "A time you said no or pushed back.", "Why, how you said it, and what you offered instead."],
  ]],
  ["Leadership and teamwork", [
    ["bq17", "A time you led a team or an initiative.", "How you set direction, kept people moving, and the result."],
    ["bq18", "A time you helped someone else succeed.", "What they needed and what changed for them."],
    ["bq16", "A time you worked with a difficult person.", "Stay generous about them; focus on what you did."],
  ]],
  ["Product and customers", [
    ["bq22", "A product or feature you launched.", "The problem, the users, your decisions, the metric that moved."],
    ["bq21", "A time you prioritised between competing requests.", "Your criteria, the trade-off, and how you told people."],
    ["bq20", "A time you put the user or customer first.", "What you learned from them and what you changed."],
    ["bq23", "A time you used AI or new tech to solve a problem.", "Why that tool, how you checked it worked, the result."],
  ]],
  ["Closing", [
    ["bq26", "Why should we hire you?", "The problem they need solved, your proof you've solved it, why you over the next person.", ["The problem they need solved", "Your proof", "Why you, not the next person"]],
    ["bq27", "What are your salary expectations?", "A researched range, anchored at the top, open on the full package. Never a single low number.", ["Your researched range", "Anchor it to the role's scope", "Open to the whole package"]],
    ["bq28", "Do you have any questions for us?", "Always yes. Three sharp ones, about the work, not perks.", ["The hardest problem in this role", "How success is measured", "The team or the interviewer"]],
    ["bq29", "Where do you see yourself in three years?", "Ambitious, but tied to this role and this company.", ["Skills you'll have built", "The scope you want", "How this role gets you there"]],
  ]],
];
// Product questions, practised live like interview cases. Each uses one of the case types, so live scores and
// "fix this" notes land in the same history your cases use, and both feed each other's prompts.
const PMQ = [
  ["AI product", [
    ["pa1", "Should this banking feature use AI at all? How do you decide?", "newproduct"],
    ["pa2", "Your chatbot is 92% accurate in testing. Is that good enough to launch?", "evals"],
    ["pa3", "A cheaper model is 3% worse on your evals. Do you switch?", "evals"],
    ["pa4", "How would you measure whether an AI copilot actually saves people time?", "northstar"],
    ["pa5", "How would you handle hallucinations in a customer-facing AI product?", "launch"],
    ["pa6", "Build, buy or fine-tune: how do you choose for a new AI feature?", "buildbuy"],
    ["pa7", "How would you price a feature whose cost goes up with every use?", "pricing"],
    ["pa8", "Design an AI agent that does a task end to end. Where do you keep a human in the loop?", "design"],
    ["pa9", "Usage of your AI feature fell 30% after the launch buzz. Why, and what now?", "retention"],
    ["pa10", "Users say the AI assistant 'feels off' but your metrics look fine. What do you do?", "metricdrop"],
  ]],
  ["Product sense", [
    ["pq1", "Design a product that helps first-time investors get started.", "design"],
    ["pq2", "Pick an app you use every day. How would you improve it?", "design"],
    ["pq3", "Design a feature that helps people stick to a budget.", "design"],
    ["pq4", "Build an AI assistant for small-business owners. What do you build first?", "newproduct"],
    ["pq5", "How would you make a banking app more useful for students?", "design"],
    ["pq6", "Design a product for people new to Canada.", "design"],
  ]],
  ["Metrics and execution", [
    ["pq7", "Daily active users dropped 15% this week. Walk me through it.", "metricdrop"],
    ["pq8", "Pick the success metric for a new savings goals feature.", "northstar"],
    ["pq9", "An A/B test shows +2% sign-ups but −1% retention. Do you ship?", "experiment"],
    ["pq10", "Launch is in two weeks and a key feature is behind. What do you do?", "mvp"],
    ["pq11", "How would you know whether an AI chatbot is actually working?", "evals"],
    ["pq12", "Engineering, design and sales all want different things next quarter. How do you prioritise?", "backlog"],
  ]],
  ["Strategy", [
    ["pq13", "Should a big bank build its own AI assistant or partner with someone?", "buildbuy"],
    ["pq14", "A rival launches for free a feature you charge for. How do you respond?", "competition"],
    ["pq15", "Should we expand our product to the US?", "entry"],
    ["pq16", "How would you price a new AI feature?", "pricing"],
    ["pq17", "How would you grow this product's revenue 30% in two years?", "growth"],
    ["pq18", "Our biggest customer wants a custom feature. Do we build it?", "request"],
  ]],
  ["Estimation", [
    ["pq19", "How many credit cards are there in Canada?", "sizing"],
    ["pq20", "Estimate the market for EV chargers in Toronto condos.", "sizing"],
    ["pq21", "How many coffees does a busy downtown café sell in a day?", "sizing"],
    ["pq22", "What would it cost to run an AI chatbot for a million customers a month?", "sizing"],
  ]],
];
const PMQ_ALL = PMQ.flatMap(([th, qs]) => qs.map(([id, q, arch]) => ({ id, q, arch, th })));
const pmqLast = id => casesRun().filter(h => h.cid === "pmq:" + id && h.mode === "live").slice(-1)[0];
let bankTab = "beh", pmOpen = null, pmBankOpen = {};
function pmPrompt(q) {
  const f = FRAMES[q.arch];
  return `You're interviewing me for an AI product manager role. This is a product interview. I'm an analyst in AI strategy and operations at a large bank's AI centre of excellence.

Ask me: "${q.q}"

How to run it:
- Let me ask clarifying questions first and answer them briefly and realistically. If I don't ask any, note it.
- Let me drive. Don't give me a structure. If I ask for data, make up realistic numbers. Show each piece of data as a real case exhibit, the way consulting and PM interviews do: draw it as a chart (bars to compare, a line for a trend, a funnel for drop-off) or a clean table, as a visual or artifact if you can, with a title, units and a source line like \"Exhibit 2\". Then stop and let me read it.
${q.arch === "sizing" ? "- Make me say every assumption and do the maths out loud. Check my arithmetic.\n" : ""}- Push back once on my reasoning, like a real interviewer.
- Keep your turns short. No hints or feedback until the end.
${f ? `\nA strong answer covers (keep this to yourself): ${f.good.join("; ")}.` : ""}${q.th === "AI product" ? `\nThis is an AI product question. Also probe the AI judgment a strong AI PM shows: when not to use AI at all, how they'd evaluate quality (test sets, failure cases, human review), what happens when the model is wrong, cost per use and latency, trust, safety and privacy, and where a human stays in the loop.` : ""}
${feedbackBlock(q.arch)}
At the end, ask for a 30-second summary of my recommendation. Then score me 1–5 on Structure, Asking the right questions, Insight and analysis, and Communication. Put the scores on one line like "Scores: 4 3 4 3", say what landed, name the one thing to fix, and show what a strong answer would have covered.`;
}
function pmBankHtml() {
  const done = PMQ_ALL.filter(x => pmqLast(x.id)).length, L = S.livePm, lq = L && PMQ_ALL.find(x => x.id === L.id);
  const back = lq && Date.now() - L.at < 3 * 864e5 ? `<section class="panel clive"><b>Back from the live round? Log the scores</b><span class="small muted">${esc(lq.q)}</span>
    ${["Structure", "Questions", "Insight", "Communication"].map((k, i) => `<div class="clrow"><span>${k}</span><div>${[1, 2, 3, 4, 5].map(n => `<button class="${(L.v || [])[i] === n ? "on" : ""}" data-pmv="${i}:${n}">${n}</button>`).join("")}</div></div>`).join("")}
    <input type="text" id="pmfix" placeholder="The one thing to fix it named (optional)" value="${esc(L.fix || "")}">
    <div class="btnrow"><button class="btn k" data-pmsave ${(L.v || []).filter(Boolean).length < 4 ? "disabled" : ""}>Save</button><button class="link" data-pmskip>Didn't finish it</button></div></section>` : "";
  return `${back}<button class="btn go wide" data-pmmock>PM mock · 3 questions, live</button>
  <section class="panel"><h3>Product questions</h3><div class="cbar2"><i style="width:${Math.round(done / PMQ_ALL.length * 100)}%"></i></div><p class="small muted">${done} of ${PMQ_ALL.length} practised live. Scores feed the same history as your cases.</p>
  ${PMQ.map(([th]) => { const qs = PMQ_ALL.filter(x => x.th === th), n = qs.filter(x => pmqLast(x.id)).length;
    return `<details class="bqg" ${pmBankOpen[th] ? "open" : ""} data-pmg="${esc(th)}"><summary><span>${esc(th)}</span><small class="${n === qs.length ? "ok" : ""}">${n}/${qs.length}</small></summary>
    ${qs.map(x => { const h = pmqLast(x.id), op = pmOpen === x.id, f = FRAMES[x.arch], pf = pastFeedback(x.arch);
      return `<div class="bqline"><button class="bqrow" data-pmopen="${x.id}"><span>${esc(x.q)}</span><small class="${h ? "ok" : ""}">${h ? h.avg + "/5 last" : "Try"}</small></button><button class="bqlive" data-pmlive="${x.id}" aria-label="Practise live">▶</button></div>
      ${op ? `<div class="pmd"><b class="small">A strong answer covers</b><ol class="stl small">${(f ? f.good : []).map(g => `<li>${esc(g)}</li>`).join("")}</ol>${pf.one ? `<p class="small cwatch">↺ ${esc(pf.one)}</p>` : ""}${h && h.fix ? `<p class="small cwatch">Last time: ${esc(h.fix)}</p>` : ""}
        <a class="btn go wide" href="#" target="_blank" rel="noopener" data-pmlivebtn="${x.id}" style="text-align:center;text-decoration:none">Practise live with an interviewer</a></div>` : ""}`; }).join("")}</details>`; }).join("")}
  </section>`;
}
function openPmLive(ids, el) {
  const GA = GRADE_APPS[S.settings.gradeApp] || GRADE_APPS.claude, qs = ids.map(id => PMQ_ALL.find(x => x.id === id));
  const p = qs.length === 1 ? pmPrompt(qs[0]) : pmPrompt(qs[0]).replace(`Ask me: "${qs[0].q}"`, `Ask me these ${qs.length} questions one at a time, giving each about 10 minutes:\n${qs.map((q, i) => `${i + 1}. ${q.q}`).join("\n")}`).replace("score me 1–5", "for each question, score me 1–5");
  S.livePm = { id: qs[0].id, ids, at: Date.now(), v: [] }; save();
  copyText(p).then(() => toast(GA.paste ? "Copied. Paste it into " + GA.name + "." : "Opening " + GA.name + "…"));
  if (el && el.tagName === "A") el.href = GA.url(p); else window.open(GA.url(p), "_blank");
}
function bindPmBank() {
  $$("[data-pmopen]").forEach(b => b.onclick = () => { pmOpen = pmOpen === b.dataset.pmopen ? null : b.dataset.pmopen; render(); });
  $$("[data-pmg]").forEach(d => d.ontoggle = () => { pmBankOpen[d.dataset.pmg] = d.open; });
  $$("[data-pmlive]").forEach(b => b.onclick = e => { e.preventDefault(); openPmLive([b.dataset.pmlive]); render(); });
  $$("[data-pmlivebtn]").forEach(a => a.onclick = () => openPmLive([a.dataset.pmlivebtn], a));
  const mk = $("[data-pmmock]"); if (mk) mk.onclick = () => { // one from three different themes, weakest types first
    const fresh = qs => qs.slice().sort((a, b) => (pmqLast(a.id) ? 1 : 0) - (pmqLast(b.id) ? 1 : 0) || Math.random() - 0.5)[0];
    const ai = fresh(PMQ_ALL.filter(x => x.th === "AI product")), rest = PMQ.filter(([th]) => th !== "AI product").map(([th]) => fresh(PMQ_ALL.filter(x => x.th === th))).sort(() => Math.random() - 0.5).slice(0, 2);
    const pick = [ai].concat(rest);
    openPmLive(pick.map(x => x.id)); render(); };
  $$("[data-pmv]").forEach(b => b.onclick = () => { const [i, n] = b.dataset.pmv.split(":").map(Number); const f = $("#pmfix"); if (f) S.livePm.fix = f.value; S.livePm.v[i] = n; save(); render(); });
  const pf = $("#pmfix"); if (pf) pf.oninput = () => { S.livePm.fix = pf.value; save(); };
  const ps = $("[data-pmsave]"); if (ps) { ps.onmousedown = e => e.preventDefault(); ps.onclick = () => { const L = S.livePm, q = PMQ_ALL.find(x => x.id === L.id), avg = Math.round(L.v.reduce((a, b) => a + b, 0) / 4 * 10) / 10, fix = (($("#pmfix") || {}).value || L.fix || "").trim() || null;
    const entry = { d: today(), type: "case", id: "q15", cid: "pmq:" + q.id, arch: q.arch, mode: "live", pct: Math.round(avg * 20), avg, scores: L.v, fix, xp: 25, kind: "practice", at: Date.now() };
    const same = S.history.find(h => h.cid === entry.cid && h.mode === "live" && h.d === today()); if (same) Object.assign(same, entry); else S.history.push(Object.assign(entry, { u: uid() }));
    S.livePm = null; S.xp = deriveXP(); save(); syncSoon(); toast("+25 xp. Logged."); render(); }; }
  const pk = $("[data-pmskip]"); if (pk) pk.onclick = () => { S.livePm = null; save(); render(); };
}
// A story form left open (say, while practising live in Claude) comes back if iOS closed the app meanwhile.
let draftChecked = false; // restored once, the first time the story screen opens after the app starts
// Adds a lesson unless the same note is already there.
function addLesson(l) { const k = s => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); S.lessons = S.lessons || [];
  if (S.lessons.some(x => !x.gone && k(x.note) === k(l.note))) return; S.lessons.push(Object.assign({ u: uid(), d: today(), at: Date.now(), mt: Date.now() }, l)); }
const BQ_ALL = BQ.flatMap(([th, qs]) => qs.map(([id, q, hint, L]) => ({ id, q, hint, L, th })));
const myQs = () => (S.storyQs || []).filter(x => !x.gone).map(x => ({ id: x.u, q: x.q, hint: "", th: "Your questions", mine: true }));
const allQs = () => BQ_ALL.concat(myQs());
const qById = id => allQs().find(x => x.id === id);
const storiesFor = id => storiesLive().filter(s => (s.qs || []).includes(id));
let bankOpen = {}, qAdd = false, prac = null, storyOpen = null, qDraft = "";
// Practise a question live with your AI app: it plays the interviewer, probes like a real one, then scores you.
// Your saved story lines and past feedback on that question go in, so it checks you hit your own key points.
const pastFix = id => (S.lessons || []).filter(l => !l.gone && l.qid === id).slice(-3).map(l => l.note);
function storyPrompt(ids) {
  const qs = ids.map(qById).filter(Boolean), multi = qs.length > 1;
  const block = q => { const st = storiesFor(q.id)[0], fx = pastFix(q.id);
    return `Question: "${q.q}"${q.hint ? `\nWhat strong looks like: ${q.hint}` : ""}${st ? `\nMy notes for the story I plan to use (don't read them to me; use them to check I hit my key points, and to nudge me if I blank): ${st.t}. ${st.b.filter(Boolean).join(" / ")}` : "\nI don't have a story prepared for this one, so help me find one if I get stuck."}${fx.length ? `\nFeedback I got on this question before (check whether I fixed it): ${fx.join("; ")}` : ""}`; };
  return `You're interviewing me for an AI product manager role. This is the behavioural round. I'm an analyst in AI strategy and operations at a large bank's AI centre of excellence.

${multi ? `Ask me these ${qs.length} questions one at a time, in this order.` : "Ask me this question."} After each answer, ask one or two follow-up probes a real interviewer would: my specific part, a number, what I'd do differently, or a challenge to a decision I made. Keep your turns short. Don't coach me or give feedback until the end.

${qs.map(block).join("\n\n")}

At the end, for ${multi ? "each answer" : "my answer"}, score me 1–5 on: Answers the question, Structure (situation, action, result), Specifics and numbers, My role (I, not we), and Length and delivery (under 2 minutes, no rambling). Put the scores on one line like "Scores: 4 3 3 5 4". Say what landed and name the one thing to fix. Then write a tighter 90-second version using only facts I gave you; don't invent any.${multi ? " Finish with my strongest and weakest answer overall." : ""}`;
}
function openStoryLive(ids, el) {
  const GA = GRADE_APPS[S.settings.gradeApp] || GRADE_APPS.claude, p = storyPrompt(ids);
  S.liveStory = { ids, at: Date.now() }; save();
  copyText(p).then(() => toast(GA.paste ? "Copied. Paste it into " + GA.name + "." : "Opening " + GA.name + "…"));
  if (el && el.tagName === "A") el.href = GA.url(p); else window.open(GA.url(p), "_blank");
}
const liveBtn = (ids, label) => `<a class="btn ghost wide" href="#" target="_blank" rel="noopener" data-qlivebtn="${esc(ids.join(","))}" style="text-align:center;text-decoration:none">${label}</a>`;
function liveStoryBackHtml() {
  const L = S.liveStory; if (!L) return "";
  if (Date.now() - L.at > 3 * 864e5) { S.liveStory = null; return ""; }
  const q = qById(L.ids[0]); if (!q) return "";
  return `<section class="panel clive"><b>Back from practice?</b><span class="small muted">${esc(L.ids.length > 1 ? L.ids.length + "-question mock" : q.q)}</span>
    <input type="text" id="lsFix" placeholder="The one thing to fix it named (optional)">
    <div class="btnrow"><button class="btn k" data-lsback>Save</button><button class="link" data-lsskip>Skip</button></div></section>`;
}
function storyFormHtml(E) {
  const q = E.qid && qById(E.qid), L = (q && q.L) || ["What was the problem?", "What did you decide or do?", "What changed?"];
  const qs = E.qs || [];
  return `<section class="panel"><h3>${E.u ? "Edit story" : "New story"}</h3>
    ${q ? `<p class="stq">“${esc(q.q)}”</p>${q.hint ? `<p class="small muted">${esc(q.hint)}</p>` : ""}` : ""}
    <div class="field"><label for="stT">Name it</label><input type="text" id="stT" value="${esc(E.t)}" placeholder="Launching a platform in my first month"></div>
    ${L.map((l, i) => `<div class="field"><label for="st${i}">${esc(l)}</label><input type="text" id="st${i}" value="${esc(E.b[i] || "")}" placeholder="One short line"></div>`).join("")}
    <details class="stalso"><summary>Also answers · ${qs.length}</summary><div class="fchips">${allQs().map(x => `<button class="fchip ${qs.includes(x.id) ? "on" : ""}" data-stq="${esc(x.id)}">${esc(x.q.replace(/^A time you /, "…").replace(/\.$/, ""))}</button>`).join("")}</div></details>
    <p class="small muted">Leave out anything confidential from work.</p><div class="btnrow"><button class="btn go" data-stsave>Save</button><button class="btn ghost" data-stcancel>Cancel</button></div>
    ${q ? liveBtn([q.id], "Practise this question live") : ""}${E.u ? `<button class="link small" data-stdel>Delete story</button>` : ""}</section>`;
}
function storyBankView() {
  if (!draftChecked) { draftChecked = true; if (S.storyDraft && !storyEdit) { storyEdit = S.storyDraft; bankTab = "beh"; } }
  const E = storyEdit, list = storiesLive(), all = allQs(), covered = all.filter(x => storiesFor(x.id).length).length, base = BQ_ALL.filter(x => storiesFor(x.id).length).length;
  if (E) return `<header><div class="sub">Library</div><h1>Interview questions</h1></header>${libTabs()}${storyFormHtml(E)}`;
  const pr = prac && qById(prac.id), ps = pr && storiesFor(pr.id)[0];
  const practice = pr ? `<section class="panel prac"><small class="ststat">Say it out loud first</small><h2>${esc(pr.q)}</h2>
      ${prac.show && ps ? `<p class="small muted">${esc(ps.t)}</p><ol class="stl">${ps.b.map(b => `<li>${esc(b || "…")}</li>`).join("")}</ol>
        <div class="btnrow"><button class="btn soft" data-told="${ps.u}">I told it out loud</button><button class="btn ghost" data-pracnext>Another</button></div>${liveBtn([pr.id], "Practise it live with follow-ups")}`
      : ps ? `${recorderHtml("Tap and say it, then compare")}${prac.said ? `<p class="small muted">“${esc(prac.said.length > 160 ? prac.said.slice(0, 158) + "…" : prac.said)}”</p>` : ""}${deliveryStripHtml()}<div class="btnrow"><button class="btn go" data-pracshow>Show my story</button><button class="btn ghost" data-pracnext>Skip</button></div>`
      : `<p class="small muted">No story for this one yet.</p><div class="btnrow"><button class="btn go" data-qopen="${esc(pr.id)}">Write it</button><button class="btn ghost" data-pracnext>Another</button></div>`}</section>` : "";
  const mine = list.length ? `<section class="panel"><h3>Your stories · ${list.length}</h3>${list.map(s => { const full = s.b.filter(Boolean).length === 3, op = storyOpen === s.u;
      return `<div class="strow"><button class="strowh" data-stopen="${s.u}"><span>${esc(s.t)}</span><small class="ststat ${full ? "ok" : ""}">${!full ? "No ending yet" : s.told ? `Told ${s.told}×` : "Ready"}</small></button>
      ${op ? `<ol class="stl">${s.b.map((b, i) => b ? `<li>${esc(b)}</li>` : `<li class="muted">${["The problem", "What you did", "What changed"][i]}?</li>`).join("")}</ol>
        ${(s.qs || []).length ? `<p class="small muted">Answers: ${(s.qs || []).map(id => qById(id)).filter(Boolean).map(x => esc(x.q.replace(/\.$/, ""))).join(" · ")}</p>` : s.g ? `<p class="small muted">Good for: ${esc(s.g)}</p>` : ""}
        <div class="btnrow">${full ? `<button class="btn soft" data-told="${s.u}">I told it out loud</button>` : ""}<button class="btn ghost" data-stedit="${s.u}">${full ? "Edit" : "Finish it"}</button></div>` : ""}</div>`; }).join("")}</section>` : "";
  const groups = BQ.map(([th]) => [th, BQ_ALL.filter(x => x.th === th)]).concat(myQs().length ? [["Your questions", myQs()]] : []);
  const bank = `<section class="panel"><h3>Questions you'll get</h3>
    <div class="cbar2"><i style="width:${Math.round(base / BQ_ALL.length * 100)}%"></i></div><p class="small muted">${base} of ${BQ_ALL.length} common questions have a story.</p>
    ${groups.map(([th, qs]) => { const n = qs.filter(x => storiesFor(x.id).length).length;
      return `<details class="bqg" ${bankOpen[th] ? "open" : ""} data-bqg="${esc(th)}"><summary><span>${esc(th)}</span><small class="${n === qs.length ? "ok" : ""}">${n}/${qs.length}</small></summary>
      ${qs.map(x => { const st = storiesFor(x.id)[0]; return `<div class="bqline"><button class="bqrow" data-qopen="${esc(x.id)}"><span>${esc(x.q)}</span><small class="${st ? "ok" : ""}">${st ? "✓ " + esc(st.t) : "Write it"}</small></button><button class="bqlive" data-qlive="${esc(x.id)}" aria-label="Practise live">▶</button></div>`; }).join("")}
      <button class="link small" data-qlive="${esc(qs.map(x => x.id).join(","))}">Mock this theme live (${qs.length} questions)</button></details>`; }).join("")}
    ${qAdd ? `<div class="btnrow" style="margin-top:10px"><input type="text" id="qNew" enterkeyhint="done" value="${esc(qDraft)}" placeholder="Tell me about a time you…" style="flex:1 1 200px"><button class="btn soft" data-qsave>Add</button></div>` : `<button class="link" data-qadd>Add your own question</button>`}
  </section>`;
  const seg = `<div class="seg2" role="group" aria-label="Question type"><button class="${bankTab === "beh" ? "on" : ""}" data-bank="beh">Behavioural</button><button class="${bankTab === "pm" ? "on" : ""}" data-bank="pm">Product</button></div>`;
  if (bankTab === "pm") return `<header><div class="sub">Library</div><h1>Interview questions</h1></header>${libTabs()}${seg}${pmBankHtml()}`;
  const used = new Set(storiesLive().map(s => s.from).filter(Boolean)), harvest = (S.history || []).filter(h => h.type === "move" && h.r === "used" && h.note && h.note.length > 25 && !used.has(h.u) && !(S.harvestSkip || []).includes(h.u)).slice(-2).reverse();
  const harvestHtml = harvest.length ? `<section class="panel"><h3>From your real life</h3><p class="small muted">Moves you used and wrote down. Each could become an interview story.</p>
    ${harvest.map(h => `<div class="noterow"><p>${esc(h.note)}</p><small>${fmtDay(h.d)} · ${esc(T(h.id) ? T(h.id).t : "")}</small> <button class="link small" data-harvest="${h.u}">Make it a story</button> <button class="link small" data-harvestno="${h.u}">Not a story</button></div>`).join("")}</section>` : "";
  return `<header><div class="sub">Library</div><h1>Interview questions</h1></header>${libTabs()}${seg}${harvestHtml}
  <p class="small muted">Your interview answers, three lines each. Tap a question to write one, practise when your plan asks for a story, and run through them before a mock.</p>
  ${liveStoryBackHtml()}
  ${practice || (covered ? `<button class="btn go wide" data-pracnext>Practise one</button>` : "")}
  <button class="btn ghost wide" data-qmock>Mock interview · 5 questions, live</button>
  ${mine}${bank}<button class="btn ghost wide" data-stnew>Write a story without a question</button>`;
}
function bindStoryBank() {
  $$("[data-bank]").forEach(b => b.onclick = () => { bankTab = b.dataset.bank; storyEdit = null; render(); });
  if (bankTab === "pm") { bindPmBank(); return; }
  if (typeof bindCaseRec === "function") bindCaseRec();
  const openForm = e => { storyEdit = e; libTab = "stories"; render(); scrollTo(0, 0); };
  $$("[data-qopen]").forEach(b => b.onclick = () => { const id = b.dataset.qopen, st = storiesFor(id)[0];
    openForm(st ? { u: st.u, t: st.t, b: st.b.slice(), g: st.g, qs: (st.qs || []).slice(), qid: id } : { t: "", b: ["", "", ""], g: "", qs: [id], qid: id }); });
  $$("[data-stedit]").forEach(b => b.onclick = () => { const s = storiesLive().find(x => x.u === b.dataset.stedit); openForm({ u: s.u, t: s.t, b: s.b.slice(), g: s.g, qs: (s.qs || []).slice(), qid: (s.qs || [])[0] }); });
  const nw = $("[data-stnew]"); if (nw) nw.onclick = () => openForm({ t: "", b: ["", "", ""], g: "", qs: [] });
  $$("[data-stq]").forEach(b => b.onclick = e => { e.preventDefault(); const id = b.dataset.stq; storyEdit.t = $("#stT").value; storyEdit.b = [0, 1, 2].map(i => $("#st" + i).value);
    storyEdit.qs = storyEdit.qs.includes(id) ? storyEdit.qs.filter(x => x !== id) : storyEdit.qs.concat(id); render(); const d = $(".stalso"); if (d) d.open = true; });
  const keepDraft = () => { if (!storyEdit || !$("#stT")) return; storyEdit.t = $("#stT").value; storyEdit.b = [0, 1, 2].map(i => ($("#st" + i) || {}).value || ""); S.storyDraft = storyEdit; save(); };
  ["#stT", "#st0", "#st1", "#st2"].forEach(sel => { const el = $(sel); if (el) el.oninput = keepDraft; });
  $$("[data-qlivebtn]").forEach(a => { const o = a.onclick; a.onclick = e => { keepDraft(); return o && o.call(a, e); }; });
  const sv = $("[data-stsave]"); if (sv) sv.onclick = () => {
    const t = $("#stT").value.trim(); if (!t) return toast("Give it a name first");
    const v = { t, b: [0, 1, 2].map(i => $("#st" + i).value.trim()), g: storyEdit.g || "", qs: storyEdit.qs || [], mt: Date.now() }, s = storyEdit.u && S.stories.find(x => x.u === storyEdit.u);
    if (storyEdit.from) v.from = storyEdit.from;
    if (s) Object.assign(s, v); else S.stories.push(Object.assign({ u: uid(), told: 0, at: Date.now() }, v));
    storyEdit = null; S.storyDraft = null; save(); syncSoon(); render(); toast("Story saved");
  };
  const scn = $("[data-stcancel]"); if (scn) scn.onclick = () => { storyEdit = null; S.storyDraft = null; save(); render(); };
  $$("[data-harvest]").forEach(b => b.onclick = () => { const h = S.history.find(x => x.u === b.dataset.harvest); openForm({ t: "", b: ["", "", h.note], g: "", qs: [], from: h.u }); });
  $$("[data-harvestno]").forEach(b => b.onclick = () => { S.harvestSkip = (S.harvestSkip || []).concat(b.dataset.harvestno); save(); render(); });
  $$("[data-stopen]").forEach(b => b.onclick = () => { storyOpen = storyOpen === b.dataset.stopen ? null : b.dataset.stopen; render(); });
  $$("[data-bqg]").forEach(d => d.ontoggle = () => { bankOpen[d.dataset.bqg] = d.open; });
  const qa = $("[data-qadd]"); if (qa) qa.onclick = () => { qAdd = true; render(); setTimeout(() => { const i = $("#qNew"); if (i) i.focus(); }, 50); };
  const qi = $("#qNew"); if (qi) { qi.oninput = () => { qDraft = qi.value; }; qi.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); addQ(); } }; }
  const qs = $("[data-qsave]"); if (qs) { qs.onmousedown = e => e.preventDefault(); qs.onpointerdown = e => { if (e.pointerType === "mouse") e.preventDefault(); }; qs.onclick = () => addQ(); }
  function addQ() { const q = (qDraft || ($("#qNew") || {}).value || "").trim(); if (!q) return toast("Type the question first"); qDraft = ""; S.storyQs = S.storyQs || []; S.storyQs.push({ u: uid(), q, at: Date.now(), mt: Date.now() }); qAdd = false; bankOpen["Your questions"] = true; save(); syncSoon(); render(); toast("Question added"); };
  // Spaced: the question whose story you practised longest ago comes up first (ties broken at random).
  $$("[data-pracnext]").forEach(b => b.onclick = () => { const cov = allQs().filter(x => storiesFor(x.id).length), pool = cov.length ? cov : allQs(), cur = prac && prac.id;
    const opts = pool.filter(x => x.id !== cur), list = opts.length ? opts : pool, age = x => { const s = storiesFor(x.id)[0]; return s ? (s.pAt || 0) : 0; };
    const pick = list.slice().sort((a, b) => age(a) - age(b) || Math.random() - 0.5)[0]; prac = { id: pick.id, show: false }; render(); scrollTo(0, 0); });
  const ps = $("[data-pracshow]"); if (ps) ps.onclick = () => { if (Rec.on) finishRecording(); prac.show = true; render(); };
  $$("[data-qlive]").forEach(b => b.onclick = e => { e.preventDefault(); openStoryLive(b.dataset.qlive.split(",")); render(); });
  $$("[data-qlivebtn]").forEach(a => a.onclick = () => openStoryLive(a.dataset.qlivebtn.split(","), a));
  const mk = $("[data-qmock]"); if (mk) mk.onclick = () => { // the opener, then four more: favour ones you've prepared, plus one you haven't
    const rest = allQs().filter(x => x.id !== "bq24"), cov = rest.filter(x => storiesFor(x.id).length), un = rest.filter(x => !storiesFor(x.id).length);
    const sh = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
    const pick = sh(cov).slice(0, 3).concat(sh(un).slice(0, 1)); const more = sh(rest.filter(x => !pick.includes(x))).slice(0, 4 - pick.length);
    openStoryLive(["bq24"].concat(pick.concat(more).map(x => x.id))); render(); };
  const lb = $("[data-lsback]"); if (lb) lb.onclick = () => { const L = S.liveStory, fix = ($("#lsFix").value || "").trim(), q = qById(L.ids[0]);
    if (fix) addLesson({ note: fix, about: L.ids.length > 1 ? "Mock interview" : q.q, qid: L.ids.length > 1 ? null : q.id });
    S.reps.push({ u: uid(), d: today(), g: "story", live: false, o: "", note: fix, at: Date.now() });
    S.history.push({ d: today(), type: "rep", id: "c1", what: "Live story practice", xp: 20, kind: "practice", at: Date.now(), u: uid() }); S.xp = deriveXP();
    L.ids.forEach(id => storiesFor(id).forEach(s => { s.pAt = Date.now(); s.mt = Date.now(); }));
    S.liveStory = null; save(); syncSoon(); render(); toast(fix ? "Saved to Lessons. It'll come up next time" : "Counted in your plan"); };
  const lk = $("[data-lsskip]"); if (lk) lk.onclick = () => { S.liveStory = null; save(); render(); };
}
