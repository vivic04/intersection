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
/* ---- The details behind each thing in the plan (v45). Rounds change each time, so rep 2 isn't rep 1 again. ----
   who: who to ask · msg: ready to send · run: how it goes, minute by minute · ask: what they (or you) ask · start: first words · good: what good looks like */
const MOCK_OPEN = "\"I work in strategy and operations on an AI team, and I studied computer science. I sit between the engineers and the business. Recently I ___. I'm moving toward product because ___.\"";
const MOCK_BLANK = "If you blank: stop, say \"let me take a second\", look at your next bullet. A pause sounds confident. A restart doesn't.";
const GUIDE = {
  mock: { rounds: [
    { t: "AI product manager, first screen", role: "an AI product manager job at a mid-size tech company", stage: "the first call with a recruiter or hiring manager",
      who: ["A friend who has interviewed people, in any field", "Someone from uni now in tech, product or consulting", "They don't need to know product. The sheet below tells them what to ask."],
      ask: ["Tell me about yourself.", "Why product, and why now?", "What have you built or launched, and what was your part in it?", "Tell me about a time you worked with engineers.", "Explain something technical as if I'm not technical.", "What questions do you have for me?"],
      good: ["Your intro lands in under 60 seconds", "Every answer starts with the answer, then the reason", "You finish with one good question of your own"] },
    { t: "Product operations, behavioural", role: "a product operations or AI strategy job", stage: "a second round about how you work",
      who: ["Someone two to five years ahead of you", "A friend in operations, consulting or project work", "A former colleague who'll be honest with you"],
      ask: ["Tell me about a time you were handed something vague.", "Tell me about a disagreement at work. How did it end?", "What's something you got wrong?", "How do you decide what to do first when everything's urgent?", "Tell me about changing someone's mind.", "What would your manager say you need to work on?"],
      good: ["Each story has a problem, your decision and a result", "You say \"I\" for your part, not \"we\"", "No story runs past two minutes"] },
    { t: "Product case, out loud", role: "an associate or AI product manager job", stage: "a product case with no slides and no prep",
      who: ["Someone who works in product, design or consulting", "No one like that? Ask in a product community or on ADPList", "A sharp friend works too, if they keep asking why"],
      ask: ["Pick an app you use every day. What would you improve first?", "Who is that for, and what are they trying to do?", "How would you know it worked?", "You can only build one of your ideas. Which one?", "Your engineers say it'll take three months. Now what?", "What could go wrong if AI did this part?"],
      good: ["You ask one or two questions before answering", "You say your structure first: user, problem, options, pick, measure", "You make a clear choice and defend it"] },
    { t: "Final round, with pushback", role: "an AI product manager job", stage: "the last round with a senior leader who interrupts",
      who: ["The most senior person who'd say yes", "Someone you find a little intimidating", "A stranger is best. It should feel uncomfortable."],
      ask: ["Why you, and not someone with product experience?", "I don't buy that. Convince me.", "What's your view on AI agents: useful now or hype?", "Give me that in one sentence.", "Tell me about your hardest month at work.", "What would you do in your first 90 days?"],
      good: ["You stay calm when interrupted and answer the actual question", "You have a view and one reason for it", "You change your mind only when they give you a reason"] },
    { t: "Metrics and trade-offs", role: "a product manager job", stage: "a round on numbers and judgment",
      who: ["Someone in product, data or finance", "A friend who likes arguing about numbers"],
      ask: ["Sign-ups are up but usage is down. What's going on?", "What one number would you watch for this product?", "How could that number go up while the product gets worse?", "Two teams want the same engineer. How do you decide?", "How would you test this before building it?"],
      good: ["You name the user behaviour behind the number", "You check one cause at a time", "You say what you'd do next, not only what you'd look at"] },
    { t: "AI quality round", role: "an AI product manager job", stage: "a round on whether an AI feature is good enough to launch",
      who: ["An engineer or data scientist", "Anyone who has shipped an AI feature"],
      ask: ["How would you know this AI feature is good enough to launch?", "It's right 95% of the time. Do we ship?", "What kinds of mistakes matter most here?", "How would you test it with no users yet?", "Quality dropped last week. Walk me through what you'd check."],
      good: ["You start from what a wrong answer costs the user", "You describe real test examples, not only a percentage", "You say who decides, and what would make you stop the launch"] } ] },
  present: { rounds: [
    { t: "Explain something you know well", topic: "One thing you've built or launched, for someone who's never heard of it" },
    { t: "Recommend something", topic: "One change you'd make to a product you use, and why" },
    { t: "Teach something", topic: "One AI idea your friends keep getting wrong" } ],
    who: ["One friend on a call is enough", "No one free? Record it in one take on your phone"],
    run: ["10 minutes: write three bullets, five words each. No sentences.", "3 minutes: present it standing up, one take", "2 minutes: ask what they'd tell someone else you said"],
    start: "Say the point first: \"By the end of this you'll know why ___.\"",
    good: ["You looked at the bullets, not a script", "They can repeat your main point back", "You finished inside three minutes"] },
  story: { rounds: [
    { t: "Something you launched", topic: "What was missing, what you made, who uses it now" },
    { t: "Something vague you made clear", topic: "What you were handed, how you broke it down, what came out" },
    { t: "Something you got wrong", topic: "What happened, what you missed, what you do differently now" },
    { t: "A disagreement", topic: "What each of you wanted, what you did, how it ended" },
    { t: "Something you dropped or said no to", topic: "What it was, how you decided, what that freed up" } ],
    who: ["Alone out loud counts", "Better: tell a friend who doesn't know the background"],
    run: ["2 minutes: write three lines in Library, Stories: the problem, what you did, what changed", "2 minutes: tell it out loud without reading", "1 minute: tell it again, shorter"],
    start: "Start in the middle: \"We had ___, and nobody could ___.\"",
    good: ["Under two minutes", "One clear decision that was yours", "It ends on what changed, with a number if you have one"] },
  user: { rounds: [
    { t: "Someone who uses it often", topic: "Find out what they come back for" }, { t: "Someone who stopped", topic: "Find out what made them stop. Don't defend it." }, { t: "Someone who never started", topic: "Find out what they do instead" } ],
    who: ["Colleagues who opened your platform in the last month", "Friends who use one of your own apps", "One person at a time, 15 minutes"],
    msg: "Hey, could I steal 15 minutes this week? I'm trying to make this more useful and I'd love to hear how you actually use it. No prep needed, and honest is better than nice.",
    run: ["2 minutes: say you're here to learn, not to sell", "10 minutes: ask about the last time they used it, step by step", "3 minutes: read back what you heard and ask what you got wrong"],
    ask: ["When did you last open it? What were you trying to do?", "What happened next?", "What did you do before this existed?", "What nearly made you give up?", "Who else should I talk to?"],
    askT: "What to ask", start: "\"Take me back to the last time you used it. What was going on?\"",
    good: ["They talked more than you did", "You got one real example, not an opinion", "You wrote down one thing to fix"] },
  ship: { rounds: [{ t: "One small fix someone asked for", topic: "Small enough to finish in a week" }],
    who: ["Start with what came up more than once in your user chats"],
    run: ["Write one line: who it's for, what's annoying, what changes", "Decide how you'll know it worked before you build", "Ship it, then tell the person who asked"],
    start: "\"You mentioned ___. I changed it. Does it work better now?\"",
    good: ["It's live, not nearly done", "The person who asked has tried it", "You can say what changed for them"] },
  evals: { rounds: [
    { t: "First quality check", topic: "Find out how often your AI is right, and how it goes wrong" }, { t: "Fix one kind of mistake and measure again", topic: "Same questions, before and after" } ],
    who: ["You, plus one person who knows the right answers"],
    run: ["Collect 30 real questions people ask", "Write what a good answer must include for each one", "Run them and mark each pass or fail. No maybes.", "Group the fails by cause and count each group"],
    start: "Start with the mistakes, not the score. Read 10 bad answers before you count anything.",
    good: ["You can name the biggest type of mistake", "Someone else would mark the answers the same way", "You know what you'd fix first, and why"] }
};
const roundOf = (g, n = repsOf(g).length) => GUIDE[g].rounds[n % GUIDE[g].rounds.length];
const doText = g => g === "mock" ? `30-minute mock: ${roundOf(g).t}` : REP[g].do;
const howText = g => g === "mock" ? `Pretend it's ${roundOf(g).stage}. Speak from three bullets, never full sentences.` : `This time: ${roundOf(g).t.toLowerCase()}.`;
const mockMsg = r => `Hey, random favour. Could you do a 30-minute practice interview with me this week? I'm practising for ${r.role}. You'd be the interviewer, and I'll send you the questions, so no prep needed. Would Wednesday or Thursday evening work?`;
const mockSheet = r => `Thanks for doing this! Here's everything you need.

You're interviewing me for ${r.role}. It's ${r.stage}.

0 to 2 min: say hi, then go straight in
2 to 20 min: ask these, in any order, and follow up with "why?" or "give me an example"
${r.ask.map(q => "- " + q).join("\n")}
20 to 30 min: drop the act and tell me:
- Would you move me to the next round? Yes or no
- Where did I lose you?
- What's the one thing I should fix?

Please don't be nice. If I ramble, cut me off.`;
const listH = (t, a) => a && a.length ? `<h4>${t}</h4><ul>${a.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : "";
const sendH = (t, text, key) => `<h4>${t}</h4><p class="sendbox">${esc(text)}</p><button class="btn soft" data-send="${key}">Send or copy</button>`;
let guideOpen = {};
function guideHtml(g, where) {
  const G = GUIDE[g], r = roundOf(g), k = where + g, m = g === "mock";
  const body = m ? `<p><b>Pretend it's:</b> ${esc(r.stage)}, for ${esc(r.role)}.</p>${listH("Who to ask", r.who)}${sendH("Message to send", mockMsg(r), "msg:mock")}
      ${listH("How the 30 minutes go", ["2 minutes: say hi, then start as if it's real", "18 minutes: they ask, you answer from three bullets", "10 minutes: feedback, and you write down one thing to fix"])}
      <h4>Your first words</h4><p>${esc(MOCK_OPEN)}</p>${listH("What they'll ask", r.ask)}<p>${esc(MOCK_BLANK)}</p>${listH("What good looks like", r.good)}
      <h4>The sheet for your interviewer</h4><p>It has the role, the questions and how to give feedback.</p><button class="btn soft" data-send="sheet:mock">Send or copy the sheet</button>`
    : `<p><b>This time:</b> ${esc(r.t)}. ${esc(r.topic)}.</p>${listH(g === "ship" ? "Where to look" : "Who with", G.who)}${G.msg ? sendH("Message to send", G.msg, "msg:" + g) : ""}
      ${listH("How it goes", G.run)}<h4>${g === "evals" ? "Where to start" : "Your first words"}</h4><p>${esc(G.start)}</p>${listH(G.askT, G.ask)}${listH("What good looks like", G.good)}`;
  return `<details class="guide" data-guide="${k}" ${guideOpen[k] ? "open" : ""}><summary>${where === "h" ? "How to do it" : "Details"}</summary><div>${body}
      ${G.rounds.length > 1 ? `<p class="small muted">Next time: ${esc(roundOf(g, repsOf(g).length + 1).t)}.</p>` : ""}</div></details>`;
}
async function sendText(t) {
  if (navigator.share) { try { await navigator.share({ text: t }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
  toast(await copyText(t) ? "Copied" : "Couldn't copy. Press and hold the text instead.");
}
function bindGuide() {
  $$("[data-guide]").forEach(d => d.ontoggle = () => { guideOpen[d.dataset.guide] = d.open; });
  $$("[data-send]").forEach(b => b.onclick = () => { const [what, g] = b.dataset.send.split(":"), r = roundOf(g); sendText(what === "sheet" ? mockSheet(r) : g === "mock" ? mockMsg(r) : GUIDE[g].msg); });
}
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
  // src says where each lesson lives, so editing or deleting it changes the original note.
  const a = repsOf().filter(r => r.note).map(r => ({ d: r.d, at: r.at, g: r.g, label: REP[r.g] ? REP[r.g].one : "Practice", note: r.note, o: r.o, src: "rep:" + r.u }));
  const b = moveLogs().filter(h => h.note && T(h.id)).map(h => ({ d: h.d, at: h.at, id: h.id, label: T(h.id).t, note: h.note, o: h.o, src: "move:" + h.u }));
  // Lessons you add yourself, and the "fix this" note from live case rounds.
  const c = (S.lessons || []).filter(l => !l.gone && l.note).map(l => ({ d: l.d, at: l.at, id: l.id || null, label: l.about || "Your lesson", note: l.note, mine: l.u, src: "mine:" + l.u }));
  // Live rounds: only the latest fix per case or question, however many times it was logged.
  const lastFix = new Map(); (S.history || []).filter(h => h.type === "case" && h.mode === "live" && h.fix).forEach(h => { const k = h.cid || h.u; if (!lastFix.has(k) || (h.at || 0) >= (lastFix.get(k).at || 0)) lastFix.set(k, h); });
  const e = [...lastFix.values()].map(h => ({ d: h.d, at: h.at, label: (/^pmq:/.test(h.cid || "") ? "PM question" : "Live case") + (typeof caseData === "function" && caseData(h.cid) ? " · " + caseData(h.cid).title : ""), note: h.fix, src: "fix:" + h.u }));
  // One lesson per idea: the same note logged twice (or saved both as a lesson and a rep note) shows once,
  // keeping the copy you can delete, then the one tied to a technique, then the newest.
  const best = new Map(), key = n => String(n.note).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(), rank = n => (n.mine ? 4 : 0) + (n.id ? 2 : 0);
  a.concat(b, c, e).forEach(n => { const k = key(n), cur = best.get(k); if (!cur || rank(n) > rank(cur) || (rank(n) === rank(cur) && (n.at || 0) > (cur.at || 0))) best.set(k, n); });
  // Near-repeats too: if one note is just a longer or shorter version of another, keep one.
  const out = [...best.values()].sort((x, y) => (y.at || 0) - (x.at || 0)), kept = [];
  out.forEach(n => { const k = key(n); if (k.length >= 12 && kept.some(m => { const j = key(m); return j.includes(k) || k.includes(j); })) return; kept.push(n); });
  return kept;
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
  return `<button class="surprise planstrip" data-goplan><span>🎯</span><span><b>${g ? esc(doText(g)) : "This week's thing is done"}</b><small>This week · ${esc(planPhase().t)}</small></span><span class="go">Plan</span></button>`;
}
function planView() {
  const p = planPhase(), g = weekThing();
  const goalRow = x => { const got = phaseReps(p, x), tot = p.goals[x];
    return `<div class="goal ${got >= tot ? "done" : ""}"><div class="row2"><span><b>${got >= tot ? "✓ " : ""}${esc(REP[x].many[0].toUpperCase() + REP[x].many.slice(1))}</b> <span class="mono muted small">${got}/${tot}</span></span><button class="link small" data-rep="${x}">Log one</button></div>
      <div class="bar" style="--k:var(--accent)"><span style="width:${got / tot * 100}%"></span></div>${repOpen === x ? repForm(x) : ""}${got >= tot || x === g ? "" : guideHtml(x, "r")}</div>`; };
  return `<header><div class="sub">Your plan</div><h1>Plan</h1></header>
  ${ivActive() || ivDraft ? ivPlanHtml() : ""}
  <section class="dayhero" style="--k:var(--v)"><div class="dhtop"><i></i><span>This week's one thing</span></div>
    <h2>${g ? esc(doText(g)) : "Done for this week."}</h2>
    <p class="small" style="opacity:.85">${g ? esc(howText(g)) : "Anything else you do is a bonus."}</p>
    ${g ? `${(() => { const n = lastNote(x => x.g === g); return n ? `<p class="small" style="opacity:.85"><b>Last time:</b> ${esc(n.note)}</p>` : ""; })()}<button class="btn go" data-rep="${g}">I did it</button>${guideHtml(g, "h")}` : ""}</section>
  ${focusPanel()}
  <section class="panel phasepanel"><div class="row2"><div><div class="eyebrow">Now · to ${fmtDay(p.e)}</div><h3>${esc(p.t)}</h3></div><b class="mono">${phasePct(p)}%</b></div>
    ${Object.keys(p.goals).map(goalRow).join("")}
    ${p.note ? `<p class="small muted">${esc(p.note)}</p>` : ""}</section>
  <section class="panel"><div class="row2"><h3>Reps with real people</h3><b class="mono">${liveN()}</b></div>
    <p class="small muted">${repsOf().filter(r => r.live).length} in practice, ${moveLogs().filter(h => h.r === "used").length} in real life.</p></section>
  <section class="panel"><h3>The road</h3><div>${PLAN.map(x => { const cur = x.id === p.id, past = x.e < p.s;
    return `<div class="road ${cur ? "cur" : past ? "past" : ""}"><i></i><span><b>${esc(x.t)}</b><small>${fmtDay(x.s)} to ${fmtDay(x.e)}${x.note ? " · " + esc(x.note) : ""}</small></span>${cur || past ? `<span class="mono small">${phasePct(x)}%</span>` : ""}</div>${cur || past ? "" : `<details class="guide roadd" data-guide="p${x.id}" ${guideOpen["p" + x.id] ? "open" : ""}><summary>What's in it</summary><div><ul>${Object.keys(x.goals).map(k => `<li><b>${x.goals[k]} ${esc(x.goals[k] === 1 ? REP[k].one.toLowerCase() : REP[k].many)}.</b> ${k === "mock" ? "One every two weeks, to stay warm." : esc(GUIDE[k].rounds.map(r => r.t).join(", ")) + "."}</li>`).join("")}</ul></div></details>`}`; }).join("")}</div></section>
  ${ivActive() || ivDraft ? "" : ivPlanHtml()}
  ${repsOf().length ? `<section class="panel"><h3>Recent reps</h3><div>${repsOf().slice().sort((a, b) => b.at - a.at).slice(0, 5).map(r => `<div class="noterow row2"><span class="small">${fmtDay(r.d)} · ${esc(REP[r.g] ? REP[r.g].one : r.g)}</span><button class="link small" data-reprm="${esc(r.u)}">Remove</button></div>`).join("")}</div></section>` : ""}`;
}
function openRep(g) { repOpen = g; repDraft = { live: !!REP[g].live, o: "", note: "" }; render(); const el = $(".repform"); if (el) el.scrollIntoView({ behavior: "smooth", block: "center" }); }
function bindPlan() {
  bindGuide(); bindIvPlan();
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
  // The die tumbles for half a second, lands on a new face, and the challenge changes.
  const mo = $("[data-makeother]"); if (mo) mo.onclick = () => { if (mo.classList.contains("rolling")) return;
    const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches, done = () => { S.makeN = (S.makeN || 0) + 1; save(); const y = scrollY; render(); scrollTo(0, y); const t = $("#ideat"); if (t && !reduce) t.classList.add("ideain"); };
    if (reduce) return done(); mo.classList.add("rolling"); let f = 0; const die = mo.querySelector(".pips"), tick = setInterval(() => { if (die) die.setAttribute("d", PIPS[(f++ + (S.makeN || 0)) % 6]); }, 90); setTimeout(() => { clearInterval(tick); done(); }, 560); };
  const ns = $("[data-notesave]"); if (ns) ns.onclick = () => { const h = S.history.find(x => x.u === ns.dataset.notesave), v = $("#mvNote").value.trim(); if (!h) return;
    if (!v) return toast("Write a line first"); h.note = v; h.mt = Date.now(); noteEdit = null; save(); syncSoon(); render(); toast("Saved. It comes back next time."); };
  const ne = $("[data-noteedit]"); if (ne) ne.onclick = () => { noteEdit = ne.dataset.noteedit; render(); };
}
